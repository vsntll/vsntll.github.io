// Per-project glyph icon, keyed by resume.js's project id. Geometric
// Shapes block characters — reliable monospace-font rendering across
// platforms, unlike emoji/dingbats which can fall back inconsistently.
// Shared by the projects grid, the featured-project spotlight, and the
// project detail page.
export const GLYPHS = {
  'rtos-kernel': '◈',
  'telemetry-gateway': '▤',
  'plc-training-cell': '⌗',
  'image-compression': '▦',
  'scheduled-processor': '⌬',
  'memory-allocator': '▣',
  'riscv-pipeline': '⧉',
};

export function dateRange(project) {
  return project.start === project.end
    ? project.start.toUpperCase()
    : `${project.start.toUpperCase()} – ${project.end.toUpperCase()}`;
}
