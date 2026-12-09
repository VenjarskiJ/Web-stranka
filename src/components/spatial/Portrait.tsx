import { useEffect, useRef } from 'react';
import { identity } from '../../content/site';
import { useRichMotion } from './runtime';
import type { attachPortrait } from './portraitGL';
export default function Portrait({ lang }: { lang: 'en' | 'sk' }) {
  const holder = useRef<HTMLSpanElement>(null),
    photo = useRef<HTMLImageElement>(null),
    plane = useRef<HTMLCanvasElement>(null);
  const rich = useRichMotion();
  useEffect(() => {
    const el = holder.current,
      img = photo.current,
      canvas = plane.current;
    if (!rich || !el || !img || !canvas) return;
    let view: ReturnType<typeof attachPortrait> = null,
      disposed = false,
      pending = false,
      broken = false,
      frame = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      start = 0;
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      el!.removeAttribute('data-on');
    }
    function draw(now: number) {
      frame = 0;
      if (!view || disposed || document.hidden || !el!.matches(':hover')) {
        stop();
        return;
      }
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      const t = Math.min(1, (now - start) / 820);
      view.draw(x, y, 1, t * 1.25 - 0.125);
      el!.dataset.on = '';
      if (t < 1 || Math.abs(tx - x) + Math.abs(ty - y) > 0.004)
        frame = requestAnimationFrame(draw);
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    async function enter() {
      start = performance.now();
      if (!view && !pending && !broken) {
        pending = true;
        try {
          const [m] = await Promise.all([
            import('./portraitGL'),
            img!.decode(),
          ]);
          if (!disposed) {
            view = m.attachPortrait(canvas!, img!);
            broken = !view;
          }
        } catch {
          broken = true;
        } finally {
          pending = false;
        }
      }
      if (view && !disposed) wake();
    }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = 1 - ((e.clientY - r.top) / r.height) * 2;
      if (view) wake();
    };
    const loss = () => {
      broken = true;
      stop();
      view?.dispose();
      view = null;
    };
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
    });
    io.observe(el);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', stop);
    canvas.addEventListener('webglcontextlost', loss);
    document.addEventListener('visibilitychange', stop);
    return () => {
      disposed = true;
      stop();
      io.disconnect();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', stop);
      canvas.removeEventListener('webglcontextlost', loss);
      document.removeEventListener('visibilitychange', stop);
      view?.dispose();
    };
  }, [rich]);
  const p = identity.portrait;
  return (
    <span className="optical-portrait" ref={holder} data-cursor="view">
      <img
        ref={photo}
        src={'./' + p.file}
        alt={p.alt[lang]}
        width={p.width}
        height={p.height}
        loading="lazy"
        decoding="async"
      />
      {rich && <canvas ref={plane} aria-hidden="true" />}
    </span>
  );
}
