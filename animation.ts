import { seatedArt } from "./seated-art";
const cats = ["naihuang", "zhima", "xueqiu", "mashu"];
const embedded: Record<string, string> = JSON.parse(
  document.getElementById("packed-art")?.textContent || "{}",
);
const asset = (file: string) => seatedArt[file] ?? embedded[file] ?? "assets/" + file;
export function frames(actor: string) {
  const cat = actor.startsWith("cat"),
    id = Number(actor.at(-1));
  const prefix = cat ? "cat-" + cats[id] : "visitor-" + (id + 1);
  const actions = [
    "idle",
    "walk-1",
    "walk-2",
    "walk-3",
    "walk-4",
    ...(cat ? ["happy", "sleep"] : ["sit", "sit-coffee", "sit-cake", "sit-pudding"]),
  ];
  return Object.fromEntries(
    actions.map((p) => [p, asset(prefix + "-" + p + ".webp")]),
  );
}
export const portrait = (id: number, action = "idle") =>
  frames("cat" + id)[action];
type Image = Phaser.GameObjects.Image;

// Measure the lower edge once per source frame. Ignore faint fringe pixels.
// Tail variants share idle contact so moving the tail cannot lift the body.
const margins = new WeakMap<Phaser.Textures.Texture, number>();
const strip = document.createElement("canvas");
const context = strip.getContext("2d", { willReadFrequently: true })!;
function bottomMargin(texture: Phaser.Textures.Texture) {
  const cached = margins.get(texture);
  if (cached !== undefined) return cached;
  const src = texture.getSourceImage() as HTMLImageElement;
  const w = (strip.width = src.width);
  const h = (strip.height = Math.ceil(src.height * 0.15));
  context.drawImage(src, 0, h - src.height);
  const pixels = context.getImageData(0, 0, w, h).data;
  let margin = 0;
  for (let a = pixels.length - 1; a >= 0; a -= 4) {
    if (pixels[a] > 100) {
      margin = h - 1 - Math.floor(a / (4 * w));
      break;
    }
  }
  margins.set(texture, margin);
  return margin;
}

// Align the label to the painted head, including the extra clear space
// above seated poses. Each source frame is measured only once.
const tops = new WeakMap<Phaser.Textures.Texture, number>();
export function headY(obj: Image) {
  let top = tops.get(obj.texture);
  if (top === undefined) {
    const src = obj.texture.getSourceImage() as HTMLImageElement;
    strip.width = src.width;
    strip.height = src.height;
    context.drawImage(src, 0, 0);
    const pixels = context.getImageData(0, 0, src.width, src.height).data;
    let a = 3;
    while (a < pixels.length && pixels[a] <= 100) a += 4;
    top = Math.floor(a / (4 * src.width));
    tops.set(obj.texture, top);
  }
  return obj.y - (obj.height - top) * obj.scaleY;
}

// Each curled tail ends just below the front paws. Lift only its tip,
// tapering toward the rump and paws so the body stays planted.
export function tailFrames(scene: Phaser.Scene) {
  cats.forEach((_, id) => {
    const key = "cat" + id;
    const src = scene.textures
      .get(key + "-idle")
      .getSourceImage() as HTMLImageElement;
    const w = src.width,
      h = src.height,
      top = Math.floor(h * 0.81);
    for (let level = 1; level <= 5; level++) {
      const tex = scene.textures.createCanvas(key + "-tail" + level, w, h)!;
      const ctx = tex.context;
      ctx.drawImage(src, 0, 0, w, top, 0, 0, w, top);
      for (let x = 0; x < w; x++) {
        const weight = Math.exp(-Math.pow((x / w - 0.65) / 0.15, 2));
        const lift = Math.round(weight * level * h * 0.012);
        ctx.drawImage(src, x, top, 1, h - top, x, top, 1, h - top - lift);
      }
      tex.refresh();
    }
  });
}
export function setup(obj: Image, actor: string, size: number) {
  obj.setData({ actor, size, home: obj.x });
  obj.setOrigin(0.5, 1);
  obj.y += size / 2;
  obj.setData("floor", obj.y);
  pose(obj, "idle", 0);
  return obj;
}
export function pose(obj: Image, action: string, t: number) {
  const { actor, size, floor } = obj.data.values;
  const cat = actor.startsWith("cat");
  let lift = 0,
    scale = 1;
  if (action === "wait") {
    action = "walk-2";
  } else if (action === "walk") {
    action = "walk-" + (1 + (Math.floor(t * 7) % 4));
  } else if (action === "happy") {
    lift = 0.25 * Math.sin(Math.PI * Math.min(1, t / 0.58));
  } else {
    scale += 0.01 * (1 - Math.cos(t * Math.PI));
    if (cat && action === "idle") {
      if (t % 4 > 3.76) action = "happy";
      else {
        const wag = Math.round(
          5 * Math.sin(Math.PI * Math.min(1, (t % 2.4) / 1.3)) ** 2,
        );
        if (wag) action = "tail" + wag;
      }
    }
  }
  const key = actor + "-" + action;
  if (obj.texture.key !== key) {
    obj.setTexture(key);
    if (obj.input) obj.input.hitArea.setTo(0, 0, obj.width, obj.height);
  }
  obj.setScale(size / obj.height, (size / obj.height) * scale);
  const source = action.startsWith("tail")
    ? obj.scene.textures.get(actor + "-idle")
    : obj.texture;
  obj.y = floor + bottomMargin(source) * obj.scaleY - size * lift;
}
