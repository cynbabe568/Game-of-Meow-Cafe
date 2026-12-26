// The 1672 × 941 illustration ends its counter at x≈33% and starts
// the sofa at x≈68%. Keep paths in room coordinates even while panning.
export function floorPlan(w: number, h: number) {
  const portrait = w <= h;
  const width = Math.max(w, (h * 1672) / 941);
  const height = w >= 2 * h ? h : (width * 941) / 1672;
  const left = portrait ? -0.365 * h : 0;
  const back = h / 2 + height * 0.18;
  const front = h / 2 + height * 0.24;
  const size = Math.min(
    Math.min(w * 0.22, h * 0.18, 170) * 1.58 * 1.4,
    Math.max(80, back - 169),
  );
  const stop = left + width * 0.33 + size * 0.34 + 7;
  const entry = Math.min(
    left + width * 0.67 - size * 0.34 - 7,
    stop + (portrait ? 0.19 * w : width * 0.17),
    portrait ? Infinity : w - size * 0.35,
  );
  const homePan = portrait ? w * 0.51 - stop : 0;
  return {
    portrait,
    width,
    stop,
    entry,
    back,
    front,
    size,
    homePan,
    laneLeft: stop - size * 0.34 - 4,
    laneRight: entry + size * 0.34 + 4,
  };
}

export function catSpot(i: number, w: number, h: number) {
  const plan = floorPlan(w, h);
  const size = 0.85 * Math.min(w * 0.21, h * 0.16, 156);
  const gap = size * 0.55 + 6;
  const left = plan.laneLeft - gap,
    right = Math.max(
      plan.laneRight + gap,
      plan.portrait ? w * 1.14 - plan.homePan : 0,
    );
  const x = [
    left,
    right,
    Math.min(left - size * 1.65, w * 0.115),
    Math.max(right + size * 1.65, w * 0.885),
  ][i];
  const floor = Math.min(0.89 * h, h - (h <= 500 ? 81 : w <= 700 ? 132 : 136));
  return [x, floor - size / 2, size] as const;
}
