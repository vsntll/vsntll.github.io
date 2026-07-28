import { useEffect, useRef } from 'react';

const ACCENT = '#9fb4c7';

/**
 * Ambient canvas animation used behind the hero and contact sections.
 *
 * variant="scope"  — a scrolling oscilloscope-style waveform trace.
 * variant="field"  — faint drifting scan lines for an ambient background.
 *
 * Respects prefers-reduced-motion by drawing a single static frame instead
 * of animating.
 */
function SignalCanvas({ variant = 'scope', opacity = 1, style }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let raf = null;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawScope = (t) => {
      ctx.clearRect(0, 0, width, height);
      ctx.beginPath();
      const mid = height / 2;
      const amp = height * 0.32;
      const step = Math.max(2, Math.floor(width / 260));
      for (let x = 0; x <= width; x += step) {
        const nx = x / width;
        const y =
          mid +
          amp *
            (Math.sin(nx * 14 + t * 0.0016) * 0.55 +
              Math.sin(nx * 3.2 + t * 0.0009) * 0.3 +
              Math.sin(nx * 41 - t * 0.003) * 0.08);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = ACCENT;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = ACCENT;
      ctx.shadowBlur = 6;
      ctx.stroke();
    };

    const drawField = (t) => {
      ctx.clearRect(0, 0, width, height);
      const lines = 5;
      for (let i = 0; i < lines; i += 1) {
        const speed = 0.012 + i * 0.004;
        const cycle = (t * speed + i * 137) % (height + 80);
        const y = cycle - 40;
        const fade = 1 - Math.abs(y - height / 2) / (height / 2 + 40);
        ctx.strokeStyle = ACCENT;
        ctx.globalAlpha = Math.max(0, fade) * 0.14;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const draw = variant === 'field' ? drawField : drawScope;

    const loop = (t) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    resize();
    if (reduceMotion) {
      draw(0);
    } else {
      raf = requestAnimationFrame(loop);
    }

    const ro = new ResizeObserver(() => {
      resize();
      if (reduceMotion) draw(0);
    });
    ro.observe(canvas);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [variant]);

  return <canvas ref={canvasRef} style={{ opacity, ...style }} />;
}

export default SignalCanvas;
