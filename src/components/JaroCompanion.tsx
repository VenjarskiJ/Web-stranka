import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { Mail, Moon, X } from 'lucide-react';

type Action = 'idle' | 'wave' | 'jump' | 'walk-left' | 'walk-right';
const actions = {
  idle: { row: 0, durations: [280, 110, 110, 140, 140, 320] },
  wave: { row: 3, durations: [140, 140, 140, 280] },
  jump: { row: 4, durations: [140, 140, 140, 140, 280] },
  'walk-left': { row: 2, durations: [120, 120, 120, 120, 120, 120, 120, 220] },
  'walk-right': { row: 1, durations: [120, 120, 120, 120, 120, 120, 120, 220] },
};

export default function JaroCompanion({ lang, onContact, onHide }: {
  lang: 'en' | 'sk'; onContact: () => void; onHide: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const [spriteVisible, setSpriteVisible] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [action, setAction] = useState<Action>('wave');
  const [frame, setFrame] = useState(0);
  const [look, setLook] = useState<number | null>(null);
  const [steppedLeft, setSteppedLeft] = useState(false);
  const [mobileHost, setMobileHost] = useState<Element | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sk = lang === 'sk';
  const active = pageVisible && spriteVisible;

  useEffect(() => {
    if (!ready || !buttonRef.current) return;
    const observer = new IntersectionObserver(([entry]) => setSpriteVisible(entry.isIntersecting));
    observer.observe(buttonRef.current);
    return () => observer.disconnect();
  }, [ready, mobileHost]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 820px)');
    const place = () => setMobileHost(media.matches ? document.querySelector('.hero-companion-host') : null);
    place();
    media.addEventListener('change', place);
    return () => media.removeEventListener('change', place);
  }, []);

  useEffect(() => {
    const start = window.setTimeout(() => setReady(true), 3500);
    const visibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', visibility);
    return () => { clearTimeout(start); clearTimeout(reactionTimer.current); document.removeEventListener('visibilitychange', visibility); };
  }, []);

  useEffect(() => {
    if (!ready || !active || reducedMotion) return;
    const animation = actions[action];
    let index = 0;
    let timer: ReturnType<typeof setTimeout>;
    setFrame(0);
    const advance = () => {
      index += 1;
      if (index >= animation.durations.length) {
        if (action === 'wave' || action === 'jump') { setAction('idle'); return; }
        index = 0;
      }
      setFrame(index);
      timer = setTimeout(advance, animation.durations[index]);
    };
    timer = setTimeout(advance, animation.durations[0]);
    return () => clearTimeout(timer);
  }, [action, ready, active, reducedMotion]);

  useEffect(() => {
    if (!ready || reducedMotion || expanded || !active || window.matchMedia('(max-width: 820px)').matches) return;
    const timer = window.setInterval(() => {
      setLook(null);
      setSteppedLeft(current => !current);
      setAction(steppedLeft ? 'walk-right' : 'walk-left');
      clearTimeout(reactionTimer.current);
      reactionTimer.current = setTimeout(() => setAction('idle'), 1600);
    }, 36000);
    return () => clearInterval(timer);
  }, [ready, reducedMotion, expanded, active, steppedLeft, mobileHost]);

  useEffect(() => {
    if (!ready || reducedMotion || action !== 'idle' || expanded || !active) { setLook(null); return; }
    let last = 0;
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || performance.now() - last < 100) return;
      last = performance.now();
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height * 0.38);
      const distance = Math.hypot(dx, dy);
      if (distance < 55 || distance > 600) { setLook(null); return; }
      const degrees = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
      setLook(Math.round(degrees / 22.5) % 16);
    };
    const leave = () => setLook(null);
    window.addEventListener('pointermove', pointer, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => { window.removeEventListener('pointermove', pointer); document.removeEventListener('pointerleave', leave); };
  }, [ready, reducedMotion, action, expanded, active]);

  if (!ready) return null;
  const row = reducedMotion ? 0 : look === null ? actions[action].row : 9 + Math.floor(look / 8);
  const column = reducedMotion ? 0 : look === null ? Math.min(frame, actions[action].durations.length - 1) : look % 8;

  const companion = (
    <aside className={`jaro-companion${steppedLeft ? ' jaro-companion--left' : ''}`} aria-label={sk ? 'Jaro, sprievodca stránkou' : 'Jaro, your site companion'}>
      {expanded && <div className="jaro-companion__bubble">
        <button type="button" className="jaro-companion__close" onClick={() => setExpanded(false)} aria-label={sk ? 'Zavrieť ponuku' : 'Close menu'}><X size={16} /></button>
        <span className="jaro-companion__eyebrow">{sk ? 'MALÝ JARO, VEĽKÉ NÁPADY' : 'LITTLE JARO, BIG IDEAS'}</span>
        <p>{sk ? 'Máte nápad, ktorý stojí za preskúmanie?' : 'Have an idea worth exploring?'}</p>
        <button type="button" className="jaro-companion__contact" onClick={() => { setExpanded(false); onContact(); }}><Mail size={17} />{sk ? 'Porozprávajme sa' : 'Let’s talk'}</button>
        <button type="button" className="jaro-companion__hide" onClick={onHide}><Moon size={14} />{sk ? 'Nechať Jara oddychovať' : 'Let Jaro rest'}</button>
      </div>}
      <button ref={buttonRef} type="button" className="jaro-companion__character" aria-expanded={expanded} aria-label={sk ? 'Jaro — otvoriť možnosti spolupráce' : 'Jaro — explore collaboration'} onClick={() => { setLook(null); setAction('jump'); setExpanded(value => !value); }}>
        <span className="jaro-companion__sprite" aria-hidden="true" style={{ backgroundPosition: `${column / 7 * 100}% ${row / 10 * 100}%` }} />
        <span className="jaro-companion__name" aria-hidden="true">Jaro</span>
      </button>
    </aside>
  );
  return mobileHost ? createPortal(companion, mobileHost) : companion;
}
