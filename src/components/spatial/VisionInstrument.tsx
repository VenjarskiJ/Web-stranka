import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { clamp, useRichMotion, type VisionInput } from './runtime';
import SceneBoundary from './SceneBoundary';
const VisionCanvas = lazy(() => import('./VisionCanvas'));
const files = ['sensor', 'depth', 'mesh'];
const labels = {
  en: {
    title: 'The optical knot',
    tag: 'Spatial optics',
    states: ['Optical sensor', 'Depth cloud', 'Wireframe'],
    details: [
      'A surface recorded in reflected light.',
      'The same surface, sampled as points in space.',
      'Neighbouring samples connected into triangles.',
    ],
    controls: 'Choose a representation',
    orbit: 'Drag to orbit, or use the left and right arrow keys',
    hint: 'Scroll to reconstruct',
    zap: 'Zap the flying probe',
    hit: 'Signal lost · rebuilding',
    coord: 'Orbit coordinates',
  },
  sk: {
    title: 'Optický uzol',
    tag: 'Priestorová optika',
    states: ['Optický snímač', 'Hĺbkové body', 'Sieť'],
    details: [
      'Povrch zachytený v odrazenom svetle.',
      'Ten istý povrch ako súbor bodov v priestore.',
      'Susedné body prepojené do trojuholníkov.',
    ],
    controls: 'Zvoliť zobrazenie',
    orbit: 'Potiahni pre otočenie alebo použi šípky vľavo a vpravo',
    hint: 'Posúvaním zrekonštruuješ tvar',
    zap: 'Zostreliť lietajúcu sondu',
    hit: 'Signál prerušený · obnova',
    coord: 'Súradnice otáčania',
  },
};

export default function VisionInstrument({
  lang,
  theme,
}: {
  lang: 'sk' | 'en';
  theme: 'dark' | 'light';
}) {
  const t = labels[lang],
    rich = useRichMotion();
  const field = useRef<HTMLDivElement>(null),
    orbit = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLButtonElement>(null),
    readout = useRef<HTMLSpanElement>(null);
  const live = useRef<VisionInput>({
    progress: 0,
    x: 0,
    y: 0,
    inside: false,
    centerX: 0.5,
    centerY: 0,
    span: 0.5,
    light: false,
    yaw: 0,
  });
  const manual = useRef<number | null>(null),
    drag = useRef<number | null>(null);
  const [mode, setMode] = useState(0),
    lastMode = useRef(0);
  const [visible, setVisible] = useState(false),
    [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false),
    [destroyed, setDestroyed] = useState(false);
  const ready = useCallback(() => setLoaded(true), []);
  const fail = useCallback(() => {
    setLoaded(false);
    setFailed(true);
  }, []);
  const setProgress = useCallback((p: number) => {
    live.current.progress = p;
    const m = Math.round(p * 2);
    if (m !== lastMode.current) {
      lastMode.current = m;
      setMode(m);
    }
  }, []);
  useEffect(() => {
    live.current.light = theme === 'light';
  }, [theme]);
  useEffect(() => {
    if (!rich) setLoaded(false);
  }, [rich]);
  useEffect(() => {
    if (destroyed) {
      const id = setTimeout(() => setDestroyed(false), 6000);
      return () => clearTimeout(id);
    }
  }, [destroyed]);
  useEffect(() => {
    const canvas = field.current,
      region = orbit.current,
      story = canvas?.closest<HTMLElement>('.vision-sequence');
    if (!canvas || !region || !story) return;
    let frame = 0,
      inView = false;
    const sync = () => {
      frame = 0;
      const rect = canvas.getBoundingClientRect(),
        r = region.getBoundingClientRect(),
        s = story.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const v = live.current;
      v.centerX = (2 * (r.left + r.width / 2 - rect.left)) / rect.width - 1;
      v.centerY = 1 - (2 * (r.top + r.height / 2 - rect.top)) / rect.height;
      v.span = (0.88 * Math.min(r.width, r.height)) / rect.height;
      if (manual.current !== null && Math.abs(scrollY - manual.current) < 12)
        return;
      manual.current = null;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const travel = s.height - rect.height;
      const p =
        travel > 40
          ? -s.top / travel
          : innerWidth > 820
            ? -s.top / Math.max(170, rect.height * 0.42)
            : (innerHeight * 0.72 - r.top - r.height * 0.4) /
              Math.max(180, r.height * 0.85);
      setProgress(clamp(p));
    };
    const schedule = () => {
      if (inView && !frame) frame = requestAnimationFrame(sync);
    };
    const visibility = () => {
      setVisible(inView && !document.hidden);
      schedule();
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      visibility();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(schedule);
    ro.observe(region);
    ro.observe(canvas);
    ro.observe(story);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    document.addEventListener('visibilitychange', visibility);
    sync();
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [setProgress]);
  const gpu = rich && !failed;
  const interactive = gpu && loaded;
  return (
    <>
      <div className="vision-field" ref={field} aria-hidden="true">
        {gpu && (visible || loaded) && (
          <SceneBoundary onFail={fail}>
            <Suspense fallback={null}>
              <VisionCanvas
                live={live}
                active={visible}
                target={target}
                destroyed={destroyed}
                ready={ready}
                failed={fail}
              />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      {interactive && (
        <div className="vision-probe-layer">
          <button
            ref={target}
            className="hero-drone__target"
            disabled={destroyed}
            onClick={() => setDestroyed(true)}
            aria-label={t.zap}
          >
            <span>{t.zap}</span>
          </button>
        </div>
      )}
      <div
        className="vision-instrument"
        data-mode={files[mode]}
        data-renderer={interactive ? 'webgl' : 'plate'}
      >
        <div className="vision-index">
          <span>
            <i /> {t.tag}
          </span>
          <span>JV / OPT–01</span>
        </div>
        <div
          ref={orbit}
          className="vision-orbit"
          data-cursor={interactive ? 'orbit' : undefined}
          role={interactive ? 'slider' : undefined}
          tabIndex={interactive ? 0 : undefined}
          aria-label={interactive ? t.orbit : undefined}
          aria-valuemin={interactive ? -180 : undefined}
          aria-valuemax={interactive ? 180 : undefined}
          aria-valuenow={
            interactive
              ? Math.round((live.current.yaw * 180) / Math.PI)
              : undefined
          }
          onKeyDown={(e) => {
            if (
              !interactive ||
              !['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)
            )
              return;
            e.preventDefault();
            live.current.yaw =
              e.key === 'Home'
                ? 0
                : clamp(
                    live.current.yaw + (e.key === 'ArrowRight' ? 0.2 : -0.2),
                    -Math.PI,
                    Math.PI,
                  );
            e.currentTarget.setAttribute(
              'aria-valuenow',
              String(Math.round((live.current.yaw * 180) / Math.PI)),
            );
          }}
          onPointerDown={(e) => {
            if (!interactive || e.pointerType !== 'mouse' || e.button !== 0)
              return;
            drag.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onLostPointerCapture={() => {
            drag.current = null;
            live.current.inside = false;
          }}
          onPointerUp={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId))
              e.currentTarget.releasePointerCapture(e.pointerId);
          }}
          onPointerLeave={() => {
            if (drag.current === null) live.current.inside = false;
          }}
          onPointerMove={(e) => {
            if (!interactive || e.pointerType !== 'mouse' || !field.current)
              return;
            const v = live.current,
              b = field.current.getBoundingClientRect(),
              r = e.currentTarget.getBoundingClientRect();
            v.x = ((e.clientX - b.left) / b.width) * 2 - 1;
            v.y = 1 - ((e.clientY - b.top) / b.height) * 2;
            v.inside = true;
            if (drag.current !== null) {
              v.yaw = clamp(
                v.yaw + (e.clientX - drag.current) * 0.009,
                -Math.PI,
                Math.PI,
              );
              drag.current = e.clientX;
              e.currentTarget.setAttribute(
                'aria-valuenow',
                String(Math.round((v.yaw * 180) / Math.PI)),
              );
            }
            const x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1),
              y = clamp(1 - ((e.clientY - r.top) / r.height) * 2, -1, 1);
            if (readout.current)
              readout.current.textContent =
                'X ' +
                x.toFixed(2) +
                '   Y ' +
                y.toFixed(2) +
                '   Z ' +
                Math.sqrt(Math.max(0, 1 - x * x - y * y)).toFixed(2);
          }}
        >
          <div className="vision-reticle" aria-hidden="true">
            <i />
            <b />
            <span>+</span>
            <span>+</span>
          </div>
          {!interactive && (
            <img
              className="vision-plate"
              src={'./optics/' + files[mode] + '.svg'}
              alt=""
              width="400"
              height="400"
              draggable="false"
            />
          )}
        </div>
        <div className="vision-coordinates" aria-hidden="true">
          <span ref={readout} title={t.coord}>
            {interactive ? 'X 0.00   Y 0.00   Z 1.00' : 'X / Y / Z'}
          </span>
          <span>{destroyed ? t.hit : interactive ? t.hint : t.controls}</span>
        </div>
        <div className="vision-caption">
          <strong>{t.title}</strong>
          <span>{t.details[mode]}</span>
        </div>
        <div className="vision-modes" role="group" aria-label={t.controls}>
          {t.states.map((label, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={mode === i}
              onClick={() => {
                manual.current = scrollY;
                setProgress(i / 2);
              }}
            >
              <i />
              {label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
