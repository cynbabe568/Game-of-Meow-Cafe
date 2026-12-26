const isRecord = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
function number(v: unknown, fallback = 0, min = 0, max = 1e12, integer = true) {
  return typeof v === "number" &&
    Number.isFinite(v) &&
    v >= min &&
    v <= max &&
    (!integer || Number.isSafeInteger(v))
    ? v
    : fallback;
}
export function readSave(raw: string) {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(data)) return null;
  const lang = data.lang;
  if (lang !== "en" && lang !== "fr" && lang !== "zh" && lang !== "ja")
    return null;
  const places: Record<number, [number, number]> = {};
  if (isRecord(data.places)) {
    for (let i = 0; i < 5; i++) {
      const xy = data.places[i];
      if (!Array.isArray(xy) || xy.length !== 2) continue;
      const [x, y] = xy.map((n) => number(n, -1, 0, 1, false));
      if (x >= 0 && y >= 0) places[i] = [x, y];
    }
  }
  const bond = [0, -1, -1, -1].map((defaultValue, i) =>
    number(
      Array.isArray(data.bond) ? data.bond[i] : null,
      defaultValue,
      defaultValue,
      100,
    ),
  );
  return {
    lang,
    opened: data.opened === true,
    coins: number(data.coins, 500),
    xp: number(data.xp),
    reviews: number(data.reviews),
    time: number(data.time, 0, 0, 1e10, false),
    age: number(data.age, 0, 0, 1e10, false),
    wait: number(data.wait, 0, 0, 4, false),
    guest: number(data.guest, 0, 0, 3),
    order: number(data.order, 0, -1, 4),
    bond,
    places,
    seenGuest: data.seenGuest === true,
  };
}
