/// <reference types="vite/client" />
import { kitten, visitor } from "./art";

// Use one complete set per character. Never mix painted and placeholder poses.
const files = import.meta.glob<string>("./characters/*/*.png", {
  eager: true,
  query: "?inline",
  import: "default",
});
const shared = ["idle", "blink", "walk1", "walk2", "walk3", "walk4"];
const cache = new Map<string, Record<string, string>>();
export function frames(actor: string) {
  const existing = cache.get(actor);
  if (existing) return existing;
  const cat = actor.startsWith("cat");
  const poses = cat ? [...shared, "happy", "sleep", "tail"] : shared;
  const file = (pose: string) =>
    files["./characters/" + actor + "/" + pose + ".png"];
  const painted = poses.every(file);
  const id = Number(actor.at(-1));
  const set = Object.fromEntries(
    poses.map((p) => [
      p,
      painted ? file(p) : cat ? kitten(id, p) : visitor(id, p),
    ]),
  );
  cache.set(actor, set);
  return set;
}
export const portrait = (id: number, pose = "idle") => frames("cat" + id)[pose];
type Image = Phaser.GameObjects.Image;

// Anchor every pose at the feet. Advance the gait by ground distance (fraction of trip for cats, pixels for guests).
export function pose(obj: Image, action: string, t: number, distance = 0) {
  const { actor, size, floor } = obj.data.values;
  let lift = 0,
    stretch = 1;
  if (action === "walk") {
    const phase = actor.startsWith("cat")
      ? distance * 8
      : distance / (size * 0.23);
    action = "walk" + (1 + (Math.floor(phase) % 4));
    lift = 0.042 * Math.sin((Math.PI * phase) / 2) ** 2;
  } else if (action === "happy") {
    lift = 0.27 * Math.sin(Math.PI * t);
  } else {
    stretch += 0.028 * Math.sin(t * 3);
    if (action === "idle") {
      if (t % 3.6 < 0.16) action = "blink";
      else if (actor.startsWith("cat") && t % 1.4 < 0.56) action = "tail";
    } else if (action === "sleep") stretch *= 0.79;
  }
  const key = actor + "-" + action;
  if (obj.texture.key !== key) obj.setTexture(key);
  obj.setDisplaySize(size, size * stretch);
  obj.y = floor - size * (stretch / 2 + lift);
}
export function setup(obj: Image, actor: string, size: number) {
  obj.setData({ actor, size, floor: obj.y + size / 2, home: obj.x });
  obj.setDisplaySize(size, size);
  return obj;
}
