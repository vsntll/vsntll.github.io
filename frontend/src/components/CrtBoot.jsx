/**
 * A one-shot CRT power-on flash played over the whole viewport on first
 * load. Purely decorative; `pointer-events: none` throughout and honors
 * prefers-reduced-motion via the global rule in theme.css.
 */
function CrtBoot() {
  return (
    <div className="crt-boot" aria-hidden="true">
      <div className="crt-boot__shutter crt-boot__shutter--top" />
      <div className="crt-boot__shutter crt-boot__shutter--bottom" />
      <div className="crt-boot__line" />
      <div className="crt-boot__flash" />
    </div>
  );
}

export default CrtBoot;
