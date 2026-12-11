import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Camera, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supportsWebGL, useRichMotion } from './spatial/runtime';
import SceneBoundary from './spatial/SceneBoundary';
const LabCanvas = lazy(() => import('./spatial/LabCanvas'));

function RigDiagram({angles}: {angles:number[]}) {
  return <svg className="lab-rig-diagram" viewBox="0 0 320 260" aria-hidden="true">
    <g fill="none" stroke="currentColor" opacity=".32"><circle cx="160" cy="112" r="87"/><circle cx="160" cy="112" r="55" strokeDasharray="2 5"/><path d="M22 112h276M160 12v220" strokeDasharray="4 4"/></g>
    <circle cx="160" cy="112" r="8" fill="currentColor"/>
    {angles.map((a,i)=>{const rad=a*Math.PI/180,x=160+Math.sin(rad)*104,y=112+Math.cos(rad)*104;
      return <g key={i} style={{color:['var(--cyan)','var(--violet)','var(--pink)'][i]}}>
        <path d={`M${x} ${y} L160 112`} stroke="currentColor" fill="none"/><circle cx={x} cy={y} r="5" fill="currentColor"/>
        <text x={x} y={y+23} textAnchor="middle" fill="currentColor" fontSize="13">{String.fromCharCode(65+i)}</text>
      </g>})}
  </svg>;
}

type Language = 'en' | 'sk';
type Theme = 'dark' | 'light';

const translations = {
  en: {
    mission: 'MISSION / CALIBRATE THE ARRAY',
    title: 'Build a virtual camera rig.',
    description: 'Spread three viewpoints across the scene. Better angular coverage reveals more of the latent 3D reconstruction.',
    guideLabel: 'WHAT TO DO',
    guide: 'Move cameras A, B, and C with the sliders. Spread them around the subject to create stronger parallax and reach at least 92% coverage.',
    coverage: 'FIELD COVERAGE',
    camera: 'Camera',
    randomize: 'New challenge',
    assist: 'Auto-calibrate',
    contact: 'Apply this thinking to your project',
    statuses: ['DEGENERATE BASELINE', 'PARALLAX IMPROVING', 'NEAR STABLE', 'VIRTUAL VIEW LOCKED'],
    solved: 'Calibration complete. The hidden viewpoint is stable.',
  },
  sk: {
    mission: 'MISIA / KALIBRÁCIA POĽA',
    title: 'Zostavte virtuálnu kamerovú sústavu.',
    description: 'Rozmiestnite tri pohľady okolo scény. Lepšie uhlové pokrytie odhalí väčšiu časť latentnej 3D rekonštrukcie.',
    guideLabel: 'ČO TREBA UROBIŤ',
    guide: 'Posúvajte kamery A, B a C pomocou ovládačov. Rozmiestnite ich okolo objektu tak, aby vytvorili silnejšiu paralaxu a aspoň 92 % pokrytie.',
    coverage: 'POKRYTIE POĽA',
    camera: 'Kamera',
    randomize: 'Nová výzva',
    assist: 'Automatická kalibrácia',
    contact: 'Použiť tento prístup vo vašom projekte',
    statuses: ['DEGENEROVANÁ BÁZA', 'PARALAXA SA ZLEPŠUJE', 'TAKMER STABILNÉ', 'VIRTUÁLNY POHĽAD UZAMKNUTÝ'],
    solved: 'Kalibrácia dokončená. Skrytý pohľad je stabilný.',
  },
} as const;


export default function ResearchPlayground({ lang, theme, onContact }: { lang: Language; theme: Theme; onContact: () => void }) {
  const t = translations[lang];
  const rich = useRichMotion();
  const [unavailable, setUnavailable] = useState(false);
  const onLoss = useCallback(()=>setUnavailable(true),[]);
  const visualRef = useRef<HTMLDivElement>(null);
  const [isVisualActive, setIsVisualActive] = useState(false);
  const [angles, setAngles] = useState([-18, 7, 24]);
  const sortedAngles = useMemo(() => [...angles].sort((a, b) => a - b), [angles]);
  const score = useMemo(() => {
    const ideal = [-62, 0, 62];
    const error = sortedAngles.reduce((total, angle, index) => total + Math.abs(angle - ideal[index]), 0);
    return Math.max(8, Math.min(100, Math.round(100 - error * 0.88)));
  }, [sortedAngles]);
  const quality = score / 100;
  const statusIndex = score >= 92 ? 3 : score >= 72 ? 2 : score >= 44 ? 1 : 0;
  const solved = score >= 92;

  const setAngle = (index: number, value: number) => {
    setAngles((current) => current.map((angle, cameraIndex) => cameraIndex === index ? value : angle));
  };

  const randomize = () => {
    const seed = Date.now() % 29;
    setAngles([-28 + seed % 17, -8 + seed % 13, 18 + seed % 19]);
  };

  useEffect(() => {
    const node = visualRef.current;
    if (!node) return;
    let visible=false;
    const sync=()=>setIsVisualActive(visible&&!document.hidden);
    const observer = new IntersectionObserver(([entry]) => {visible=entry.isIntersecting;sync()});
    document.addEventListener('visibilitychange',sync);
    observer.observe(node);
    return () => { observer.disconnect();document.removeEventListener('visibilitychange',sync) };
  }, []);

  return (
    <div className={`research-playground research-playground--${theme} cyber-panel`}>
      <div ref={visualRef} className="research-playground__visual">
        <div className="research-playground__hud"><span>NEURAL FIELD / LIVE</span><span>{String(score).padStart(3, '0')}% RESOLVED</span></div>
        {rich && isVisualActive && !unavailable && supportsWebGL() ? <SceneBoundary onFail={onLoss}><Suspense fallback={<RigDiagram angles={angles}/>}>
          <LabCanvas angles={angles} quality={quality} theme={theme} reducedMotion={false} onLoss={onLoss}/>
        </Suspense></SceneBoundary> : <RigDiagram angles={angles}/>}
        <div className="research-playground__reticle" aria-hidden="true"><i /><i /></div>
      </div>

      <div className="research-playground__console">
        <p className="research-playground__mission"><Sparkles size={15} />{t.mission}</p>
        <h3>{t.title}</h3>
        <p className="research-playground__description">{t.description}</p>
        <div className="research-playground__guide">
          <strong>{t.guideLabel}</strong>
          <p>{t.guide}</p>
        </div>

        <div className="coverage-readout">
          <div><span>{t.coverage}</span><strong>{score}%</strong></div>
          <i><b style={{ width: `${score}%` }} /></i>
          <p className={`coverage-status status-${statusIndex}`} aria-live="polite">{t.statuses[statusIndex]}</p>
        </div>

        <div className="camera-controls">
          {angles.map((angle, index) => (
            <label key={index}>
              <span><Camera size={14} />{t.camera} {String.fromCharCode(65 + index)}<strong>{angle > 0 ? '+' : ''}{angle}°</strong></span>
              <input
                type="range"
                min="-70"
                max="70"
                step="1"
                value={angle}
                onChange={(event) => setAngle(index, Number(event.target.value))}
                aria-label={`${t.camera} ${String.fromCharCode(65 + index)}`}
              />
            </label>
          ))}
        </div>

        <div className="research-playground__actions">
          <button type="button" onClick={randomize}><RefreshCw size={15} />{t.randomize}</button>
          <button type="button" onClick={() => setAngles([-62, 0, 62])}><Sparkles size={15} />{t.assist}</button>
        </div>

        <AnimatePresence mode="wait">
          {solved ? (
            <motion.div className="calibration-complete" key="solved" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <p><CheckCircle2 size={17} />{t.solved}</p>
              <button type="button" onClick={onContact}>{t.contact}<ArrowUpRight size={16} /></button>
            </motion.div>
          ) : (
            <motion.p className="calibration-hint" key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>−62° · 0° · +62°</motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
