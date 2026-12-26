import { floorPlan, catSpot as catPosition } from "./floor";
import Phaser from "phaser";
import { headY, tailFrames, frames, portrait, pose, setup } from "./animation";
import { readSave } from "./save";
import { furniture } from "./art";
import zh from "./locales/zh.json";
import ja from "./locales/ja.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";
const locales = { zh, en, ja, fr };
type Lang = keyof typeof locales;
const key = "meow-cafe-v1";
const recipes = [
  [0, 1],
  [0, 2, 3],
  [4, 2],
  [5, 6, 7],
  [2, 8, 9],
];
const prices = [20, 35, 40, 60, 50],
  costs = [50, 150, 300, 500, 1000];
const adoption = [0, 180, 260, 320];
const dishes = ["☕", "🧋", "🍵", "🍰", "🍮"];
const ingredients = [
  "🫘",
  "💧",
  "🥛",
  "🧊",
  "🍃",
  "🍓",
  "🥣",
  "🍰",
  "🥚",
  "🍬",
];
const state = {
  lang: "zh" as Lang,
  opened: false,
  coins: 500,
  xp: 0,
  reviews: 0,
  time: 0,
  bond: [0, -1, -1, -1],
  places: {} as Record<number, [number, number]>,
  order: 0,
  guest: 0,
  age: 0,
  wait: 0,
  seenGuest: false,
};
let servedDish = 0;
const sitAction = () =>
  servedDish === 3 ? "sit-cake" : servedDish === 4 ? "sit-pudding" : "sit-coffee";
let chosen = false,
  storage = true;
try {
  const data = localStorage.getItem(key);
  const clean = data && readSave(data);
  if (clean) {
    Object.assign(state, clean);
    chosen = true;
  }
} catch {
  storage = false;
}
let l = locales[state.lang];
const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const panel = $<HTMLDialogElement>("dialog"),
  bubble = $("#bubble"),
  out = $("output");
const unlocks = { decor: 2, adoption: 3 } as const;
const level = () => 1 + Math.floor(state.xp / 2);
const owns = (i: number) => state.bond[i] >= 0;
const has = (i: number) => i in state.places;
const period = () => Math.floor(state.time / 60) % 5;
const gold = (n: number) => `<i class="gold"></i>${n}`;
const img = (src: string) => `<img alt="" src="${src}">`;
const label = (i: number) => dishes[i] + " " + l.menu[i];
const lv = (n: number) => l.level.replace("#", String(n));
let scene: Cafe | undefined,
  toastTimer = 0;
// Portrait panorama pan: shifts background, scene camera and DOM overlays
// together; header/nav stay fixed. pan=0 is the original framing.
let pan = floorPlan(innerWidth, innerHeight).homePan;
const panRange = (): [number, number] => {
  const w = innerWidth,
    h = innerHeight;
  if (w > h) return [0, 0];
  return [-(h * (1672 / 941) - w) + h * 0.365, h * 0.365];
};
function applyPan() {
  const [lo, hi] = panRange();
  pan = Math.min(hi, Math.max(lo, pan));
  document.body.style.setProperty("--pan", pan + "px");
  scene?.cameras.main.setScroll(-pan, 0);
  layoutTags();
  scene?.positionBubble();
}
function toast(message: string) {
  out.hidden = false;
  out.innerHTML = message;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (out.hidden = true), 3000);
}
function save() {
  if (!chosen) return;
  try {
    localStorage.setItem(key, JSON.stringify(state));
    storage = true;
  } catch {
    if (storage) toast(l.error);
    storage = false;
  }
}
function layoutTags() {
  const w = innerWidth,
    h = innerHeight;
  $("#tags").innerHTML =
    state.bond
      .map((bond, i) => {
        if (!state.opened || bond < 0) return "";
        const [x, y, s] = catPosition(i, w, h);
        return `<button class="tag" data-a="cat:${i}" style="top:${y + s / 2 + 2}px;left:${x + pan}px">${l.names[i]} <b>♥ ${bond}</b></button>`;
      })
      .join("") +
    (state.opened && (state.order >= 0 || scene?.customer)
      ? `<button class="tag guest-tag" id="guest-tag" data-a="prep">${l.guest} · ${l.guestNames[state.guest]}</button>`
      : "");
}
function hud() {
  document.body.classList.toggle("playing", state.opened);
  $("#counter").innerHTML = "☕ " + l.orders + " ›";
  $("section").onclick = prep;
  $("section").title = l.orders;
  layoutTags();
  $("section").innerHTML =
    l.title +
    l.menu
      .map(
        (name, i) => `<div><span>${name}</span><span>${prices[i]}</span></div>`,
      )
      .join("");
  document.title = l.title;
  document.documentElement.lang = state.lang === "zh" ? "zh-Hans" : state.lang;
  $("header").innerHTML =
    `<button data-a="progress">${lv(level())}<meter min="0" max="2" value="${state.xp % 2}"></meter></button>
<div class="pill">${["🌤️", "☀️", "🌥️", "🌇", "🌙"][period()]} ${l.day.replace("#", String(1 + Math.floor(state.time / 300)))}<small>${l.times[period()]}</small></div>
<div class="pill push">${gold(state.coins)}</div><button data-a="settings" aria-label="${l.settings}">⚙️</button>`;
  $("nav").innerHTML = [
    ["prep", "<span>☕</span>", l.orders],
    ["cats", img(portrait(0)), l.cats],
    ["shop", img(furniture[2]), l.decor],
    ["progress", "<span>⭐</span>", l.progress],
  ]
    .map(([a, icon, name]) => `<button data-a="${a}">${icon}${name}</button>`)
    .join("");
  bubble.hidden = !state.opened || (state.order < 0 && !scene?.customer);
  bubble.innerHTML = state.order < 0 ? l.thanks : label(state.order) + " ›";
  bubble.dataset.a = state.order < 0 ? "" : "prep";
  scene?.positionBubble();
}
function btn(a: string, name: string, primary = false, disabled = false) {
  return `<button data-a="${a}" class="${primary ? "primary" : ""}" ${disabled ? "disabled" : ""}>${name}</button>`;
}
function show(title: string, body: string, required = false) {
  panel.innerHTML =
    (required
      ? ""
      : `<button class="close" aria-label="${l.close}" data-a="close">×</button>`) +
    (title ? `<h2>${title}</h2>` : "") +
    body;
  if (!panel.open) panel.showModal();
  // The scene also receives document pointer events. A modal owns all
  // input until it closes, including taps directly above a moving guest.
  if (scene) scene.input.enabled = false;
  panel.scrollTop = 0;
}
panel.onclose = () => {
  if (scene && !panel.open) scene.input.enabled = true;
};
panel.oncancel = (e) => {
  if (!state.opened) e.preventDefault();
};
function languages() {
  show(
    "",
    `<img class="hero" alt="" src="${portrait(0)}"><h1>${l.title}</h1>

<div class="grid">${Object.entries(locales)
      .map(([k, x]) =>
        btn(
          "lang:" + k,
          x.language + "<small>" + x.choose + "</small>",
          k === state.lang,
        ),
      )
      .join("")}</div>`,
    !chosen,
  );
}
function help() {
  show(
    l.title,
    `<img class="hero" alt="" src="${portrait(0)}"><p>${l.intro}</p><p>${l.guide}</p>${btn("start", l.start, true)}<p><small>${storage ? l.saved : l.error}</small></p>`,
    !state.opened,
  );
}
function settings() {
  show(
    l.settings,
    `<div class="grid">${btn("languages", "🌐 " + l.choose)}${btn("help", l.help)}</div><p>${storage ? l.saved : l.error}</p>`,
  );
}
let selection = new Set<number>();
function prep() {
  const i = state.order;
  if (i < 0) {
    toast(l.wait);
    return;
  }
  show(
    l.orders,
    `<small>${state.guest === 3 ? l.rich : l.ask}</small><h3>${label(i)} · ${gold(prices[i])}</h3>
<p>${recipes[i].map((j) => l.items[j]).join(" + ")}</p>
<div class="grid">${ingredients.map((v, j) => btn("item:" + j, v + " " + l.items[j], selection.has(j))).join("")}</div>
<p id="feedback">${Array.from(selection, (j) => ingredients[j]).join(" + ")}</p>${btn("serve", l.serve, true)}`,
  );
}
function serve() {
  const i = state.order;
  if (i < 0) return;
  if (
    selection.size !== recipes[i].length ||
    !recipes[i].every((j) => selection.has(j))
  ) {
    $("#feedback").textContent = l.retry;
    return;
  }
  const tip =
    state.guest === 3
      ? 500
      : (state.age < (owns(2) ? 36 : 30) ? 11 : 0) +
        (has(0) ? 1 : 0) +
        (has(2) ? 5 : 0);
  state.coins += prices[i] + tip;
  state.reviews++;
  state.xp += has(4) ? 2 : 1;
  state.wait =
    (period() === 1 ? 2 : 4) / (owns(3) ? 1.15 : 1) / (has(1) ? 2 : 1);
  servedDish = i;
  state.order = -1;
  selection.clear();
  panel.close();
  toast(
    `${l.thanks} +${gold(prices[i])} ${tip ? " · " + l.tip + " +" + tip : ""}`,
  );
  scene?.sit();
  save();
  hud();
}
function arrive() {
  const pool =
    level() < 3
      ? [0, 1, 2]
      : [0, 1, 2, 3, 4, ...(period() === 2 ? [3, 4] : [])];
  state.order =
    state.reviews === 1 ? 1 : pool[Math.floor(Math.random() * pool.length)];
  state.guest =
    owns(1) && Math.random() < (period() === 3 ? 0.35 : 0.1)
      ? 3
      : state.reviews % 3;
  state.age = 0;
  scene?.enter();
  hud();
  save();
}
function progress() {
  show(
    l.progress,
    `<h3>${lv(level())} · ⭐ ${l.reviews} ${state.reviews}</h3><meter max="2" value="${state.xp % 2}"></meter>
<p>${lv(unlocks.decor)} · ${l.decor}<br>${lv(unlocks.adoption)} · ${l.adopt}<br>${lv(3)} · ${label(3)} / ${label(4)}</p>
${recipes.map((r, i) => `<div class="row"><div>${label(i)}<small>${r.map((j) => l.items[j]).join(" + ")}</small></div>${gold(prices[i])}</div>`).join("")}`,
  );
}
function store(cats: boolean) {
  const required = cats ? unlocks.adoption : unlocks.decor;
  const locked = level() < required;
  const lockText = "🔒 " + l.unlock.replace("#", String(required));
  const names = cats ? l.names : l.shop;
  show(
    cats ? l.cats : l.decor,
    `<p>${gold(state.coins)} · ${locked ? lockText : cats ? "♥" : l.drag}</p>` +
      names
        .map((name, i) => {
          const price = (cats ? adoption : costs)[i];
          const owned = cats ? owns(i) : has(i);
          const action = (cats ? "adopt:" : "buy:") + i;
          const purchase = locked
            ? btn(action, "🔒 " + lv(required), false, true)
            : btn(
                action,
                (cats ? l.adopt + " " : "") + gold(price),
                true,
                state.coins < price,
              );
          const control = owned
            ? cats
              ? btn("cat:" + i, "♥ " + state.bond[i], true)
              : "✓"
            : purchase;
          return `<div class="row">${img(cats ? portrait(i) : furniture[i])}<div>${name}<small>${(cats ? l.traits : l.effects)[i]}</small>${locked && !owned ? gold(price) : ""}</div>${control}</div>`;
        })
        .join(""),
  );
}
let active = 0;
function care(i: number, message = "") {
  active = i;
  show(
    l.names[i],
    `<img class="hero" src="${portrait(i)}" alt=""><p>${l.traits[i]}</p>♥ ${state.bond[i]} / 100 · ${gold(state.coins)}
<meter max="100" value="${state.bond[i]}"></meter>
<p>${message || (state.bond[i] >= 30 ? l.story : "")}</p>
<div class="actions">${btn("love:0", l.pet, true)}${btn("love:1", l.brush)}${btn("food", l.feed)}</div>
<p>${btn("cats", l.allCats)}</p>`,
  );
}
function love(n: number) {
  if (n === 0 || n >= 2) {
    scene?.pet(active);
    requestAnimationFrame(() => {
      const hero = panel.querySelector<HTMLImageElement>(".hero");
      if (!hero) return;
      hero.src = portrait(active, "happy");
      hero.classList.add("hop");
      const hearts = document.createElement("span");
      hearts.className = "hearts";
      hearts.textContent = "♥";
      hero.after(hearts);
      hearts.onanimationend = () => hearts.remove();
      hero.onanimationend = () => {
        hero.src = portrait(active);
        hero.classList.remove("hop");
      };
    });
  }
  const price = [0, 0, 3, 6, 10][n];
  if (state.coins < price || state.bond[active] >= 100)
    return care(active, l.purr + " ♥");
  state.coins -= price;
  const before = state.bond[active];
  state.bond[active] = Math.min(
    100,
    before + [2, 3, 6, 10, 16][n] + (has(3) ? 2 : 0),
  );
  const gift = before < 60 && state.bond[active] >= 60;
  if (gift) state.coins += 50;
  save();
  hud();
  care(
    active,
    gift
      ? l.gift + " +" + gold(50)
      : before < 30 && state.bond[active] >= 30
        ? l.story
        : l.purr + " ♥ +" + (state.bond[active] - before),
  );
}
function toggleIngredient(b: HTMLButtonElement, i: number) {
  if (selection.has(i)) selection.delete(i);
  else selection.add(i);
  b.classList.toggle("primary");
  b.setAttribute("aria-pressed", String(selection.has(i)));
  $("#feedback").innerHTML = Array.from(selection, (j) => ingredients[j]).join(
    " + ",
  );
}
document.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest("button");
  if (!b) return;
  const [a, v] = (b.dataset.a || "").split(":");
  const i = Number(v);
  switch (a) {
    case "close":
      panel.close();
      break;
    case "languages":
      languages();
      break;
    case "lang":
      chosen = true;
      state.lang = v as Lang;
      l = locales[state.lang];
      out.hidden = true;
      save();
      hud();
      state.opened ? settings() : help();
      break;
    case "settings":
      settings();
      break;
    case "help":
      help();
      break;
    case "start":
      state.opened = true;
      panel.close();
      save();
      hud();
      scene?.refresh();
      break;
    case "progress":
      progress();
      break;
    case "prep":
      prep();
      break;
    case "item":
      toggleIngredient(b, i);
      break;
    case "serve":
      serve();
      break;
    case "cats":
      store(true);
      break;
    case "shop":
      store(false);
      break;
    case "cat":
      care(i);
      break;
    case "food":
      show(
        l.feed,
        `<div class="actions">${l.food.map((name, j) => btn("love:" + (j + 2), name + " " + gold([3, 6, 10][j]), false, state.coins < [3, 6, 10][j] || state.bond[active] >= 100)).join("")}</div>`,
      );
      break;
    case "love":
      love(i);
      break;
    case "adopt":
    case "buy": {
      const cat = a === "adopt",
        price = (cat ? adoption : costs)[i];
      if (
        level() < (cat ? unlocks.adoption : unlocks.decor) ||
        state.coins < price ||
        (cat ? owns(i) : has(i))
      )
        break;
      state.coins -= price;
      if (cat) {
        state.bond[i] = 0;
        care(i);
      } else {
        state.places[i] = [
          [0.14, 0.68],
          [0.8, 0.7],
          [0.22, 0.78],
          [0.88, 0.73],
          [0.48, 0.72],
        ][i] as [number, number];
        panel.close();
        toast(l.drag);
      }
      save();
      hud();
      scene?.refresh();
    }
  }
});
bubble.dataset.a = "prep";
class Cafe extends Phaser.Scene {
  customer?: Phaser.GameObjects.Image;
  preload() {
    for (let i = 0; i < 4; i++) {
      for (const actor of ["cat" + i, "guest" + i]) {
        for (const [p, url] of Object.entries(frames(actor)))
          this.load.image(actor + "-" + p, url);
      }
    }
    furniture.forEach((url, i) => this.load.image("decor" + i, url));
  }
  create() {
    scene = this;
    tailFrames(this);
    this.input.enabled = !panel.open;
    this.input.dragDistanceThreshold = 10;
    this.scale.on("resize", () => {
      pan = floorPlan(innerWidth, innerHeight).homePan;
      this.refresh();
    });
    this.input.on(
      "drag",
      (_: unknown, obj: Phaser.GameObjects.Image, x: number, y: number) => {
        this.positionDecor(obj, x, y);
      },
    );
    this.input.on("dragend", (_: unknown, obj: Phaser.GameObjects.Image) => {
      state.places[Number(obj.name)] = [
        obj.x / this.scale.width,
        obj.y / this.scale.height,
      ];
      save();
      toast(storage ? "✓ " + l.saved : l.error);
    });
    this.refresh();
  }
  get unit() {
    return Math.min(this.scale.width * 0.22, this.scale.height * 0.18, 170);
  }
  get plan() {
    return floorPlan(this.scale.width, this.scale.height);
  }
  // Keep movable furniture out of the walking and seating corridor.
  positionDecor(obj: Phaser.GameObjects.Image, x: number, y: number) {
    const { laneLeft, laneRight, front, size } = this.plan;
    const r = obj.displayWidth / 2;
    const w = this.scale.width,
      h = this.scale.height;
    const [lo, hi] = panRange();
    let px = Phaser.Math.Clamp(x, r - hi, w - r - lo);
    const py = Phaser.Math.Clamp(y, r + 68, h - r - (h < 500 ? 0 : 92));
    if (
      py + r > front - size - 110 &&
      py - r < front + 6 &&
      px + r > laneLeft &&
      px - r < laneRight
    ) {
      const left = laneLeft - r,
        right = laneRight + r;
      px = px - left < right - px ? left : right;
    }
    obj.setPosition(px, py);
  }

  positionBubble() {
    if (!this.customer) return;
    bubble.dataset.phase = this.customer.getData("walking")
      ? this.customer.getData("seated") === undefined
        ? "enter"
        : "exit"
      : state.order < 0
        ? "sit"
        : "wait";
    const head = headY(this.customer);
    const x = this.customer.x + pan;
    // Name tag sits just above the guest's head, speech bubble above the
    // tag, so the tag never covers the cat at the guest's feet.
    const gtag = document.getElementById("guest-tag");
    const tagH = gtag?.offsetHeight || 30;
    let bubbleTop = head - 10 - tagH - 14 - bubble.offsetHeight;
    bubbleTop = Math.max(8, bubbleTop);
    if (!bubble.hidden) {
      bubble.style.left = x + "px";
      bubble.style.top = bubbleTop + "px";
    }
    if (gtag) {
      gtag.style.opacity = String(this.customer.alpha);
      bubble.style.opacity = String(this.customer.alpha);
      gtag.style.left = x + "px";
      gtag.style.top = bubbleTop + bubble.offsetHeight + 12 + "px";
    }
  }
  enter(resume?: number) {
    const { stop, entry, back, front, size: s } = this.plan;
    const floor = resume === undefined ? back : front;
    const y = floor - s / 2;
    const actor = "guest" + state.guest;
    this.customer = setup(this.add.image(entry, y, actor + "-idle"), actor, s)
      .setDepth(3)
      .setInteractive({ useHandCursor: true })
      .on("pointerup", (p: Phaser.Input.Pointer) => {
        if (!panel.open && Math.hypot(p.x - p.downX, p.y - p.downY) < 10)
          prep();
      });
    if (resume !== undefined) {
      this.customer.x = stop;
      this.sit(resume);
    } else {
      this.walkGuest(this.customer, false);
      if (!state.seenGuest) {
        state.seenGuest = true;
        toast(l.arrived);
        showGuestArrow();
        save();
      }
    }
    this.positionBubble();
  }
  walkGuest(obj: Phaser.GameObjects.Image, exit: boolean) {
    const { entry, stop, back, front, size } = this.plan;
    obj.setData("walking", true).setFlipX(!exit);
    const progress = { t: 0 };
    const step = () => {
      const depth = exit ? 1 - progress.t : progress.t;
      obj.x = entry + (stop - entry) * depth;
      obj.setData("floor", back + (front - back) * depth);
      obj.setData("size", size * (0.89 + 0.11 * depth));
      obj.setAlpha(Math.min(1, depth * 6));
      pose(obj, "walk", progress.t * 1.25);
    };
    step();
    this.tweens.add({
      targets: progress,
      t: 1,
      duration: 1250,
      onUpdate: step,
      onComplete: () => {
        if (exit) {
          obj.destroy();
          this.customer = undefined;
        } else {
          obj.setData("walking", false).setFlipX(false);
          if (state.order < 0) this.sit();
        }
      },
    });
  }
  chair?: Phaser.GameObjects.Graphics;
  sit(elapsed = 0) {
    const obj = this.customer;
    if (!obj || obj.getData("walking")) return;
    obj.disableInteractive();
    obj.setData("seated", elapsed);
    pose(obj, sitAction(), 0);
    const s = obj.getData("size");
    const chair = this.add
      .graphics({ x: obj.x - s * 0.07, y: obj.getData("floor") })
      .setDepth(2);
    this.chair = chair;
    chair.fillStyle(0x975c3b);
    for (const x of [-0.135, 0.095])
      chair.fillRoundedRect(x * s, -0.21 * s, 0.04 * s, 0.21 * s, 3);
    chair
      .fillStyle(0x984c36)
      .fillRoundedRect(-0.2 * s, -0.28 * s, 0.4 * s, 0.09 * s, 8);
    chair
      .fillStyle(0xf6ad82)
      .fillRoundedRect(-0.19 * s, -0.28 * s, 0.38 * s, 0.065 * s, 7);
  }
  pet(id: number) {
    this.cats.get(id)?.setData("pet", state.time);
  }
  cats = new Map<number, Phaser.GameObjects.Image>();
  refresh() {
    applyPan();
    const resume =
      state.order < 0 && this.customer
        ? (this.customer.getData("seated") ?? 0)
        : undefined;
    layoutTags();
    this.tweens.killAll();
    this.children.removeAll(true);
    this.cats.clear();
    this.customer = undefined;
    if (!state.opened) return;
    const { width: w, height: h } = this.scale;
    for (const [i, [x, y]] of Object.entries(state.places)) {
      const s = this.unit * (i === "0" ? 0.85 : 1.25);
      const obj = this.add
        .image(x * w, y * h, "decor" + i)
        .setName(i)
        .setDisplaySize(s, s)
        .setInteractive({ draggable: true, useHandCursor: true })
        .on("pointerdown", () => {
          decorDrag = true;
          toast("✥ " + l.drag);
        });
      this.positionDecor(obj, x * w, y * h);
    }
    if (state.order >= 0 || resume !== undefined) this.enter(resume);
    state.bond.forEach((bond, i) => {
      if (bond < 0) return;
      const [x, y, s] = catPosition(i, w, h);
      const cat = this.add
        .image(x, y, "cat" + i + "-idle")
        .setDepth(4)
        .setDisplaySize(s, s)
        .setInteractive({ useHandCursor: true })
        .on("pointerup", (p: Phaser.Input.Pointer) => {
          if (!panel.open && Math.hypot(p.x - p.downX, p.y - p.downY) < 10)
            care(i);
        });
      this.cats.set(i, setup(cat, "cat" + i, s));
    });
  }
  lastFrame = performance.now();
  update() {
    const now = performance.now();
    const elapsed = now - this.lastFrame;
    this.lastFrame = now;
    if (!state.opened || document.hidden) return;
    const previous = period(),
      sec = elapsed / 1000;
    state.time += sec;
    if (state.order >= 0) state.age += sec;
    // Keep arrival bonuses meaningful even when dining outlasts the queue delay.
    else if (!this.customer && (state.wait -= sec * 4) <= 0) arrive();
    if (previous !== period()) {
      hud();
      save();
    }
    const guest = this.customer;
    const gtag = document.getElementById("guest-tag");
    if (gtag) gtag.style.display = guest ? "" : "none";
    if (!guest) bubble.hidden = true;
    else if (state.opened && !panel.open) {
      bubble.hidden = false;
      this.positionBubble();
    }
    if (arrowUntil > performance.now() && guest && state.order >= 0) {
      arrow.style.display = "";
      arrow.style.left = guest.x + pan + "px";
      arrow.style.top = Math.max(64, bubble.offsetTop - 42) + "px";
    } else arrow.style.display = "none";
    if (guest && !guest.getData("walking")) {
      if (state.order >= 0) {
        guest.setFlipX(true);
        pose(guest, "wait", state.time);
      } else {
        // Count visible frames only. A dialog or long background stall must
        // never consume the whole meal behind the player's back.
        const seated =
          guest.getData("seated") + (panel.open ? 0 : Math.min(sec, 0.25));
        guest.setData("seated", seated);
        pose(guest, sitAction(), seated);
        if (seated >= 4.5) {
          this.chair?.destroy();
          this.walkGuest(guest, true);
        }
      }
    }
    for (const [id, cat] of this.cats) {
      const { size, home, pet } = cat.data.values;
      const t = (state.time + id * 3) % 18;
      const jump = state.time - pet;
      const tag = document.querySelector<HTMLElement>(
        '#tags [data-a="cat:' + id + '"]',
      );
      if (tag)
        tag.classList.toggle(
          "asleep",
          !(jump >= 0 && jump < 1) && (period() === 4 || t >= 13),
        );
      if (jump >= 0 && jump < 1) pose(cat, "happy", jump);
      else if (period() === 4) pose(cat, "sleep", t);
      else {
        const direction = id === 0 || id === 3 ? -1 : 1;
        const travel = Math.min(
          size * 0.3,
          this.scale.width * (this.scale.width <= 700 ? 0.032 : 0.055),
        );
        const offset =
          Phaser.Math.Clamp(t - 4, 0, 1) - Phaser.Math.Clamp(t - 9, 0, 1);
        cat.x = home + direction * travel * offset;
        if (offset > 0 && offset < 1) {
          cat.setFlipX(direction * (t < 9 ? 1 : -1) < 0);
          pose(cat, "walk", t < 9 ? offset : 1 - offset);
        } else pose(cat, t >= 13 ? "sleep" : "idle", t);
      }
      if (tag) tag.style.left = cat.x + pan + "px";
    }
  }
}
const arrow = document.createElement("div");
arrow.id = "guest-arrow";
arrow.textContent = "▼";
arrow.style.display = "none";
document.body.append(arrow);
let arrowUntil = 0;
function showGuestArrow() {
  arrowUntil = performance.now() + 5000;
}
let decorDrag = false;
{
  const world = $("#world");
  let startX = 0,
    startPan = 0,
    down = false;
  world.addEventListener("pointerdown", (e) => {
    down = true;
    startX = e.clientX;
    startPan = pan;
  });
  world.addEventListener("pointermove", (e) => {
    if (!down || decorDrag || panel.open) return;
    if (Math.abs(e.clientX - startX) < 10) return;
    pan = startPan + (e.clientX - startX);
    applyPan();
  });
  const end = () => {
    down = false;
    decorDrag = false;
  };
  world.addEventListener("pointerup", end);
  world.addEventListener("pointercancel", end);
}
hud();
if (!chosen) languages();
else if (!state.opened) help();
new Phaser.Game({
  type: Phaser.CANVAS,
  parent: "world",
  transparent: true,
  scale: { mode: Phaser.Scale.RESIZE, width: "100%", height: "100%" },
  scene: Cafe,
});
window.addEventListener("pagehide", save);
document.addEventListener("visibilitychange", () => {
  if (scene) scene.lastFrame = performance.now();
  save();
});
setInterval(save, 5000);
