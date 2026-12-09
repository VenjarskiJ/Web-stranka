import { useEffect, useRef } from 'react';
import { useRichMotion } from './runtime';
import type { startScroll } from './scrollEngine';

export default function MotionSystem({
  blocked,
  lang,
}: {
  blocked: boolean;
  lang: 'en' | 'sk';
}) {
  const rich = useRichMotion(),
    cursor = useRef<HTMLSpanElement>(null),
    engine = useRef<ReturnType<typeof startScroll> | null>(null);
  const lock = useRef(blocked);
  useEffect(() => {
    lock.current = blocked;
    engine.current?.block(blocked);
  }, [blocked]);
  useEffect(() => {
    const shell = document.querySelector<HTMLElement>('.site-shell');
    if (!rich || !shell) return;
    let done = false;
    import('./scrollEngine')
      .then(({ startScroll }) => {
        if (!done) {
          engine.current = startScroll(shell);
          engine.current.block(lock.current);
        }
      })
      .catch(() => {
        /* Native scroll remains usable. */
      });
    return () => {
      done = true;
      engine.current?.dispose();
      engine.current = null;
    };
  }, [rich]);
  useEffect(() => {
    const label = cursor.current;
    if (!rich || blocked || !label) return;
    let frame = 0,
      card: HTMLElement | null = null,
      subject: HTMLElement | null = null,
      px = 0,
      py = 0;
    const clearCard = () => {
      if (card) {
        for (const k of ['--mx', '--my', '--rx', '--ry', '--sx', '--sy'])
          card.style.removeProperty(k);
        card = null;
      }
    };
    const hide = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      subject = null;
      clearCard();
      label.hidden = true;
    };
    const flush = () => {
      frame = 0;
      if (!subject) {
        hide();
        return;
      }
      const active = subject.getAttribute('data-cursor');
      label.textContent =
        lang === 'en'
          ? ({ orbit: '[ORBIT]', explore: '[EXPLORE]', view: '[VIEW]' }[
              active
            ] ?? '')
          : ({ orbit: '[OTOČIŤ]', explore: '[PRESKÚMAŤ]', view: '[ZOBRAZIŤ]' }[
              active
            ] ?? '');
      label.hidden = false;
      label.style.transform =
        'translate3d(' +
        Math.min(px + 18, innerWidth - label.offsetWidth - 8) +
        'px,' +
        Math.min(py + 19, innerHeight - 32) +
        'px,0)';
      if (subject.classList.contains('project-card')) {
        if (card !== subject) {
          clearCard();
          card = subject;
        }
        const r = card.getBoundingClientRect(),
          x = (px - r.left) / r.width - 0.5,
          y = (py - r.top) / r.height - 0.5;
        const values = {
          '--mx': x * 5 + 'px',
          '--my': y * 5 + 'px',
          '--rx': -y * 3 + 'deg',
          '--ry': x * 4 + 'deg',
          '--sx': (x + 0.5) * 100 + '%',
          '--sy': (y + 0.5) * 100 + '%',
        };
        for (const [k, v] of Object.entries(values))
          card.style.setProperty(k, v);
      } else clearCard();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        hide();
        return;
      }
      const next =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>('[data-cursor]')
          : null;
      if (!next) {
        if (subject) hide();
        return;
      }
      subject = next;
      px = e.clientX;
      py = e.clientY;
      if (!frame) frame = requestAnimationFrame(flush);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('scroll', hide, { passive: true });
    document.addEventListener('keydown', hide);
    return () => {
      hide();
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      window.removeEventListener('scroll', hide);
      document.removeEventListener('keydown', hide);
    };
  }, [rich, blocked, lang]);
  return (
    <span aria-hidden="true" ref={cursor} hidden className="vision-cursor" />
  );
}
