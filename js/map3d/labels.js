// Which station labels to show: nearest first; a label that overlaps a shown one is hidden.
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export function cull(items) {
  const shown = [], out = items.map(() => false);
  for (const i of items.map((_, i) => i).sort((a, b) => items[a].depth - items[b].depth)) {
    if (shown.some((j) => hit(items[i], items[j]))) continue;
    shown.push(i); out[i] = true;
  }
  return out;
}
