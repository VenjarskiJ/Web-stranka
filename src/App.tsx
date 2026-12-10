import { AnimatePresence, motion, useScroll } from 'framer-motion';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  Check,
  ChevronDown,
  Code2,
  Cpu,
  ExternalLink,
  Globe2,
  GraduationCap,
  Layers3,
  Mail,
  Menu,
  Moon,
  Network,
  ScanLine,
  Sun,
  X,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import ContactModal from './components/ContactModal';
import { DecodeText, NearViewport, Reveal, SectionHeading } from './components/MotionPrimitives';
import PublicationList from './components/PublicationList';
import { identity } from './content/site';
import { readPreference, savePreference } from './lib/preferences';
import SignalRoom from './components/studio/SignalRoom';
import Portrait from './components/spatial/Portrait';
import MotionSystem from './components/spatial/MotionSystem';

const InteractiveCharts = lazy(() => import('./components/InteractiveCharts'));
const ResearchPlayground = lazy(() => import('./components/ResearchPlayground'));
const JaroCompanion = lazy(() => import('./components/JaroCompanion'));

type Language = 'en' | 'sk';
type Theme = 'dark' | 'light';
type ContactIntent = { subject: string; message: string };

type Project = {
  index: string;
  title: string;
  description: string;
  detail: string;
  tags: string[];
  metric: string;
  metricLabel: string;
  accent: 'cyan' | 'violet' | 'pink' | 'emerald';
  icon: typeof ScanLine;
};

const copy = {
  en: {
    nav: { about: 'About', skills: 'Expertise', research: 'Research', lab: 'Lab', publications: 'Publications', contact: 'Contact' },
    status: 'Open to research & project collaboration',
    role: 'Researcher · Educator · Research Engineer',
    heroLead: 'Researching what',
    heroAccent: 'machines can see.',
    heroTail: 'Building what people can experience.',
    heroDescription:
      'I connect computer vision, signal processing, 3D technologies, and research engineering to turn demanding ideas into clear, working systems.',
    viewResearch: 'See how I work',
    contactMe: 'Start a conversation',
    scroll: 'Scroll to explore',
    visualLabel: 'SPATIAL RESEARCH INTERFACE',
    heroMetrics: [
      { value: 'Research', label: 'from questions to evidence' },
      { value: 'Engineering', label: 'from concepts to working systems' },
      { value: 'Education', label: 'from complexity to understanding' },
    ],
    aboutEyebrow: 'Research profile',
    aboutTitle: 'Between pixels and spatial intelligence',
    aboutDescription: 'A researcher, educator, and developer working where geometry, vision, and signals converge.',
    aboutP1:
      'I earned my M.S. in Telecommunications at the Slovak University of Technology in Bratislava in 2021 and continued there with doctoral research in 3D computer vision, getting my Ph.D.',
    aboutP2:
      'At the Institute of Multimedia Information and Communication Technologies, I combine fundamental research, robust software pipelines, and university teaching.',
    aboutP3:
      'My current work focuses on depth-aware image stitching and robust feature matching for Novel View Synthesis — generating convincing virtual viewpoints from sparse camera arrays for real-time telepresence.',
    education: 'Academic trajectory',
    phd: 'Ph.D. · Telecommunications',
    phdDate: 'Slovak University of Technology · 2021–2026',
    masters: 'M.S. · Telecommunications',
    mastersDate: 'Slovak University of Technology · 2019–2021',
    base: 'Bratislava, Slovakia',
    institute: 'IMICT · Faculty of Electrical Engineering & IT',
    skillsEyebrow: 'Capability map',
    skillsTitle: 'A technical stack built for 3D problems',
    skillsDescription: 'From signal foundations to neural rendering and real-time implementation.',
    interactiveLabel: 'Interactive research data',
    researchEyebrow: 'Selected systems',
    researchTitle: 'Research translated into working methods',
    researchDescription: 'Focused projects that turn difficult spatial-vision problems into measurable, efficient pipelines.',
    inspect: 'Inspect system',
    labEyebrow: 'Playable research',
    labTitle: 'Don’t just read about spatial vision. Operate it.',
    labDescription: 'A small interactive experiment that turns camera geometry and reconstruction quality into something you can feel directly.',
    labContactSubject: '3D research or prototype collaboration',
    labContactMessage: 'I explored the virtual camera lab and would like to discuss how a spatial-vision approach could help with our project.\n\nProject or challenge:\n',
    publicationsEyebrow: 'Research output',
    publicationsTitle: 'Selected publications',
    publicationsDescription: 'Peer-reviewed work spanning feature matching, virtual views, segmentation, and depth-aware imaging.',
    abstract: 'Contribution',
    viewProfile: 'Research profile',
    contactEyebrow: 'Initialize collaboration',
    contactTitle: 'Let’s build the next viewpoint.',
    contactDescription:
      'Research partnership, computer vision consultation, academic collaboration, or an ambitious 3D product — tell me what you are trying to see.',
    collaborationModes: [
      { code: 'R&D', title: 'Research partnership', text: 'Joint experiments, papers, grants, and validation of new computer-vision methods.', subject: 'Research partnership', message: 'I would like to discuss a potential research collaboration.\n\nResearch question or opportunity:\n' },
      { code: 'POC', title: 'Prototype & feasibility', text: 'From a difficult 3D or imaging idea to a measurable proof of concept.', subject: '3D / computer vision prototype', message: 'I would like to discuss a technical prototype or feasibility study.\n\nProblem and desired outcome:\n' },
      { code: 'EDU', title: 'Teaching & knowledge transfer', text: 'Workshops, lectures, supervision, and clear technical communication.', subject: 'Teaching, workshop, or supervision', message: 'I would like to discuss a teaching, workshop, or supervision opportunity.\n\nContext and audience:\n' },
    ],
    sendMessage: 'Send a message',
    footer: 'Researching the space between captured pixels and reconstructed reality.',
    close: 'Close',
  },
  sk: {
    nav: { about: 'O mne', skills: 'Expertíza', research: 'Výskum', lab: 'Lab', publications: 'Publikácie', contact: 'Kontakt' },
    status: 'Otvorený výskumnej a projektovej spolupráci',
    role: 'Výskumník · Pedagóg · Výskumný vývojár',
    heroLead: 'Skúmam, čo dokážu',
    heroAccent: 'vidieť stroje.',
    heroTail: 'Tvorím to, čo môžu zažiť ľudia.',
    heroDescription:
      'Prepájam počítačové videnie, spracovanie signálov, 3D technológie a výskumný vývoj, aby som náročné myšlienky menil na zrozumiteľné a funkčné systémy.',
    viewResearch: 'Pozrieť, ako pracujem',
    contactMe: 'Začať rozhovor',
    scroll: 'Posuňte sa a preskúmajte',
    visualLabel: 'PRIESTOROVÉ VÝSKUMNÉ ROZHRANIE',
    heroMetrics: [
      { value: 'Výskum', label: 'od otázok k dôkazom' },
      { value: 'Vývoj', label: 'od konceptov k funkčným systémom' },
      { value: 'Vzdelávanie', label: 'od zložitosti k porozumeniu' },
    ],
    aboutEyebrow: 'Výskumný profil',
    aboutTitle: 'Medzi pixelmi a priestorovou inteligenciou',
    aboutDescription: 'Výskumník, pedagóg a vývojár na prieniku geometrie, počítačového videnia a signálov.',
    aboutP1:
      'Inžiniersky titul v odbore telekomunikácie som získal na Slovenskej technickej univerzite v Bratislave v roku 2021. Nadviazal som doktorandským výskumom v oblasti 3D počítačového videnia a získal titul PhD.',
    aboutP2:
      'Na Ústave multimediálnych informačných a komunikačných technológií prepájam základný výskum, robustné softvérové riešenia a univerzitné vzdelávanie.',
    aboutP3:
      'V súčasnosti sa venujem spájaniu obrazov s využitím hĺbkových informácií a robustnému párovaniu príznakov pre syntézu nových pohľadov z riedkych kamerových polí v teleprezencii v reálnom čase.',
    education: 'Akademická dráha',
    phd: 'PhD. · Telekomunikácie',
    phdDate: 'Slovenská technická univerzita · 2021–2026',
    masters: 'Ing. · Telekomunikácie',
    mastersDate: 'Slovenská technická univerzita · 2019–2021',
    base: 'Bratislava, Slovensko',
    institute: 'ÚMKT · Fakulta elektrotechniky a informatiky',
    skillsEyebrow: 'Mapa schopností',
    skillsTitle: 'Technický základ pre náročné 3D problémy',
    skillsDescription: 'Od teórie signálov cez neurónové vykresľovanie až po implementáciu v reálnom čase.',
    interactiveLabel: 'Interaktívne výskumné dáta',
    researchEyebrow: 'Vybrané systémy',
    researchTitle: 'Výskum pretavený do funkčných metód',
    researchDescription: 'Projekty, ktoré premieňajú náročné úlohy priestorového videnia na merateľné a efektívne riešenia.',
    inspect: 'Preskúmať systém',
    labEyebrow: 'Hrateľný výskum',
    labTitle: 'O priestorovom videní iba nečítajte. Ovládajte ho.',
    labDescription: 'Malý interaktívny experiment, ktorý premieňa geometriu kamier a kvalitu rekonštrukcie na priamy zážitok.',
    labContactSubject: 'Spolupráca na 3D výskume alebo prototype',
    labContactMessage: 'Vyskúšal/a som virtuálne kamerové laboratórium a rád/rada by som prediskutoval/a využitie priestorového videnia v našom projekte.\n\nProjekt alebo výzva:\n',
    publicationsEyebrow: 'Výskumné výstupy',
    publicationsTitle: 'Vybrané publikácie',
    publicationsDescription: 'Recenzované práce z oblasti párovania príznakov, virtuálnych pohľadov, segmentácie a hĺbkového zobrazovania.',
    abstract: 'Prínos',
    viewProfile: 'Výskumný profil',
    contactEyebrow: 'Inicializovať spoluprácu',
    contactTitle: 'Vytvorme ďalší pohľad.',
    contactDescription:
      'Výskumné partnerstvo, konzultácia v oblasti počítačového videnia, akademická spolupráca alebo ambiciózny 3D produkt — povedzte mi, čo potrebujete vidieť.',
    collaborationModes: [
      { code: 'R&D', title: 'Výskumné partnerstvo', text: 'Spoločné experimenty, publikácie, granty a validácia nových metód počítačového videnia.', subject: 'Výskumné partnerstvo', message: 'Rád/rada by som prediskutoval/a možnú výskumnú spoluprácu.\n\nVýskumná otázka alebo príležitosť:\n' },
      { code: 'POC', title: 'Prototyp a uskutočniteľnosť', text: 'Od náročnej 3D alebo obrazovej myšlienky k merateľnému proof of concept.', subject: '3D / computer vision prototyp', message: 'Rád/rada by som prediskutoval/a technický prototyp alebo štúdiu uskutočniteľnosti.\n\nProblém a očakávaný výsledok:\n' },
      { code: 'EDU', title: 'Výučba a prenos poznatkov', text: 'Workshopy, prednášky, vedenie prác a zrozumiteľná technická komunikácia.', subject: 'Výučba, workshop alebo vedenie práce', message: 'Rád/rada by som prediskutoval/a príležitosť v oblasti výučby, workshopu alebo vedenia práce.\n\nKontext a publikum:\n' },
    ],
    sendMessage: 'Napísať správu',
    footer: 'Skúmam priestor medzi zachytenými pixelmi a rekonštruovanou realitou.',
    close: 'Zavrieť',
  },
} as const;

const expertise = {
  en: [
    { code: 'CV.01', title: 'Computer Vision & 3D', icon: ScanLine, accent: 'cyan', skills: ['Novel View Synthesis', '3D Reconstruction', 'Feature Matching', 'Depth Estimation', 'Image Stitching'] },
    { code: 'SP.02', title: 'Signal Processing', icon: Activity, accent: 'pink', skills: ['Analog & Digital Signals', 'Fourier Analysis', 'Frequency-domain Filtering', 'Multimedia Processing', 'DSP Education'] },
    { code: 'AI.03', title: 'AI & Neural Rendering', icon: BrainCircuit, accent: 'violet', skills: ['NeRF', '3D Gaussian Splatting', 'PyTorch', 'MediaPipe & YOLO', 'DeepLabV3'] },
    { code: 'SE.04', title: 'Research Engineering', icon: Code2, accent: 'emerald', skills: ['Python & C++', 'OpenCV & NumPy', 'React', 'CUDA Optimization', 'Git'] },
  ],
  sk: [
    { code: 'CV.01', title: 'Počítačové videnie a 3D', icon: ScanLine, accent: 'cyan', skills: ['Syntéza nových pohľadov', '3D rekonštrukcia', 'Párovanie príznakov', 'Odhad hĺbky', 'Spájanie obrazov'] },
    { code: 'SP.02', title: 'Spracovanie signálov', icon: Activity, accent: 'pink', skills: ['Analógové a digitálne signály', 'Fourierova analýza', 'Frekvenčné filtrovanie', 'Spracovanie multimédií', 'Výučba DSP'] },
    { code: 'AI.03', title: 'UI a neurónové vykresľovanie', icon: BrainCircuit, accent: 'violet', skills: ['NeRF', '3D Gaussian Splatting', 'PyTorch', 'MediaPipe a YOLO', 'DeepLabV3'] },
    { code: 'SE.04', title: 'Výskumný softvér', icon: Code2, accent: 'emerald', skills: ['Python a C++', 'OpenCV a NumPy', 'React', 'Optimalizácia CUDA', 'Git'] },
  ],
} as const;

const projects: Record<Language, Project[]> = {
  en: [
    { index: '01', title: 'KRAFT Algorithm', description: 'Robust, adaptive keypoint tracking for small-baseline stereo.', detail: 'KRAFT combines adaptive gradient thresholding with Quadrant Normalized Cross-Correlation to deliver computationally efficient feature matching for human-centric, small-baseline stereo scenarios.', tags: ['Feature Matching', 'Q-NCC', 'Stereo Vision'], metric: '98.9%', metricLabel: 'precision', accent: 'cyan', icon: Network },
    { index: '02', title: 'Novel View Synthesis', description: 'Virtual camera perspectives from only two to four physical cameras.', detail: 'Multiple lightweight pipelines combine landmark-based warping, DIBR, semantic completion, and pose-aware synthesis to correct gaze and generate convincing intermediate viewpoints for telepresence.', tags: ['DIBR', 'MediaPipe', 'Delaunay'], metric: '2–4', metricLabel: 'camera inputs', accent: 'violet', icon: Layers3 },
    { index: '03', title: 'Depth-Aware Stitching', description: '2.5D scene stitching designed for pronounced parallax.', detail: 'Layered Depth Images, SGBM, and RAFT-Stereo replace a single global homography with depth-aware warping, reducing geometric artifacts in close-range 3D reconstruction.', tags: ['OpenCV', 'LDI', 'RAFT-Stereo'], metric: '2.5D', metricLabel: 'scene model', accent: 'pink', icon: ScanLine },
    { index: '04', title: 'Academic Supervision', description: 'Teaching and guiding applied computer vision and signal-processing projects.', detail: 'Supervision of bachelor and team projects at STU, including depth-map interpolation, Instant-NGP scene reconstruction, and real-time computer-vision pipelines, alongside core DSP courses.', tags: ['Mentorship', 'DSP', 'Research'], metric: 'DSP', metricLabel: 'courses 1 & 2', accent: 'emerald', icon: GraduationCap },
  ],
  sk: [
    { index: '01', title: 'Algoritmus KRAFT', description: 'Robustné adaptívne sledovanie kľúčových bodov pre stereo s malou bázou.', detail: 'KRAFT kombinuje adaptívne prahovanie gradientu s kvadrantovou normalizovanou krížovou koreláciou a prináša výpočtovo efektívne párovanie príznakov v stereo scénach zameraných na človeka.', tags: ['Párovanie príznakov', 'Q-NCC', 'Stereo videnie'], metric: '98,9 %', metricLabel: 'presnosť', accent: 'cyan', icon: Network },
    { index: '02', title: 'Syntéza nových pohľadov', description: 'Virtuálne kamerové pohľady iba z dvoch až štyroch fyzických kamier.', detail: 'Ľahké riešenia kombinujú deformáciu podľa orientačných bodov, DIBR, sémantické dopĺňanie a syntézu podľa pózy na korekciu pohľadu a tvorbu vierohodných medzipohľadov pre teleprezenciu.', tags: ['DIBR', 'MediaPipe', 'Delaunay'], metric: '2–4', metricLabel: 'vstupné kamery', accent: 'violet', icon: Layers3 },
    { index: '03', title: 'Hĺbkovo orientované spájanie', description: 'Spájanie 2,5D scén navrhnuté pre výraznú paralaxu.', detail: 'Vrstvené hĺbkové obrazy, SGBM a RAFT-Stereo nahrádzajú jednu globálnu homografiu deformáciou rešpektujúcou hĺbku, čím znižujú geometrické artefakty pri 3D rekonštrukcii zblízka.', tags: ['OpenCV', 'LDI', 'RAFT-Stereo'], metric: '2,5D', metricLabel: 'model scény', accent: 'pink', icon: ScanLine },
    { index: '04', title: 'Akademické vedenie', description: 'Výučba a vedenie projektov z počítačového videnia a spracovania signálov.', detail: 'Vedenie bakalárskych a tímových projektov na STU v oblastiach interpolácie hĺbkových máp, rekonštrukcie pomocou Instant-NGP a spracovania obrazu v reálnom čase spolu s výučbou profilových predmetov DSP.', tags: ['Mentorovanie', 'DSP', 'Výskum'], metric: 'DSP', metricLabel: 'predmety 1 a 2', accent: 'emerald', icon: GraduationCap },
  ],
};

const publications = [
  { year: '2026', title: 'KRAFT: Keypoint Robust and Adaptive Feature Tracking', authors: 'Jaroslav Venjarski, Gregor Rozinaj, Ivan Minárik, Šimon Tibenský', venue: 'IEEE Access · Vol. 14', summary: 'An efficient feature-matching method for small-baseline stereo that combines adaptive gradient thresholds with Q-NCC and reaches 98.9% precision on human-centric datasets.', url: 'https://doi.org/10.1109/ACCESS.2025.3649147' },
  { year: '2025', title: 'Novel View Synthesis using Landmark-based Warping', authors: 'Jaroslav Venjarski, Richard Filák, Vivek Dwivedi, Stanislav Šidla, Gregor Rozinaj', venue: 'ELMAR · Zadar, Croatia', summary: 'A lightweight real-time method for synthesizing a seamless middle facial view using extended face landmarks, Delaunay triangulation, and affine warping.', url: 'https://doi.org/10.1109/ELMAR66948.2025.11194026' },
  { year: '2024', title: 'Keypoint-Based Foreground-Background Image Segmentation', authors: 'Jaroslav Venjarski, Ľuboš Likó, Šimon Tibenský, Marek Vančo, Gregor Rozinaj', venue: 'ELMAR · Zadar, Croatia', summary: 'A practical segmentation method that combines keypoints and contours for precise foreground extraction in shifted stereo imagery.', url: 'https://doi.org/10.1109/ELMAR62909.2024.10694427' },
  { year: '2023', title: 'Analyzing Classical and LDI Depth-Aware Image Stitching for Enhanced Virtual View Representation', authors: 'Jaroslav Venjarski, Šimon Tibenský, Gregor Rozinaj', venue: 'IWSSIP · 30th International Conference', summary: 'A comparative analysis showing how Layered Depth Images reduce artifacts and geometric distortion compared with classical stitching.', url: 'https://doi.org/10.1109/IWSSIP58668.2023.10180242' },
  { year: '2022', title: 'Automatic image stitching for stereo spherical image', authors: 'Jaroslav Venjarski, Vivek Dwivedi, Gregor Rozinaj', venue: 'ELMAR · Zadar, Croatia', summary: 'An investigation of automated local-feature stitching and the depth-related limitations of traditional 2D methods in close-range 3D scenes.', url: 'https://doi.org/10.1109/ELMAR55880.2022.9899821' },
];

const navIds = ['about', 'skills', 'research', 'lab', 'publications', 'contact'] as const;

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => readPreference('theme', ['dark', 'light'], 'dark'));
  const [lang, setLang] = useState<Language>(() => readPreference('lang', ['en', 'sk'], 'en'));
  const [isJaroHidden, setIsJaroHidden] = useState(() => readPreference('companion', ['shown', 'hidden'], 'shown') === 'hidden');
  const [activeSection, setActiveSection] = useState<(typeof navIds)[number]>('about');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [contactIntent, setContactIntent] = useState<ContactIntent | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const t = copy[lang];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    savePreference('theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#050508' : '#f1f7fb');
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    savePreference('lang', lang);
    document.title = lang === 'sk' ? 'Jaroslav Venjarski | Počítačové videnie a výskumný vývoj' : identity.title;
  }, [lang]);

  useEffect(() => {
    savePreference('companion', isJaroHidden ? 'hidden' : 'shown');
  }, [isJaroHidden]);

  useEffect(() => {
    if (!selectedProject) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const button = document.querySelector<HTMLButtonElement>('.project-modal__close');
    button?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedProject(null);
      if (event.key === 'Tab') { event.preventDefault(); button?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKey); previousFocus?.focus(); };
  }, [selectedProject]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id as (typeof navIds)[number]);
      },
      { rootMargin: '-22% 0px -60%', threshold: [0.08, 0.3, 0.6] },
    );

    navIds.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  const nav = useMemo(() => navIds.map((id) => ({ id, label: t.nav[id] })), [t]);
  const toggleLanguage = () => setLang((current) => current === 'en' ? 'sk' : 'en');
  const openContact = (intent?: ContactIntent) => {
    setContactIntent(intent ?? null);
    setIsContactOpen(true);
  };

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">{lang === 'sk' ? 'Prejsť na obsah' : 'Skip to content'}</a>
      <div className="optical-atmosphere" aria-hidden="true"/>
      <MotionSystem blocked={isContactOpen || !!selectedProject || isMenuOpen} lang={lang}/>
      <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} />

      <nav className="top-nav" aria-label="Primary navigation">
        <a className="brand-mark" href="#top" aria-label="Jaroslav Venjarski — home">
          <span>JV</span><i />
        </a>

        <div className="nav-links">
          {nav.map(({ id, label }) => (
            <a key={id} href={`#${id}`} className={activeSection === id ? 'is-active' : ''}>
              <span>0{navIds.indexOf(id) + 1}</span>{label}
            </a>
          ))}
        </div>

        <div className="nav-actions">
          <button onClick={toggleLanguage} className="utility-button" aria-label={lang === 'en' ? 'Switch to Slovak' : 'Prepnúť do angličtiny'}>
            <Globe2 size={16} />
            <span>{lang.toUpperCase()}</span>
          </button>
          <button onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')} className="icon-button" aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}>
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button onClick={() => setIsMenuOpen(true)} className="icon-button mobile-menu-button" aria-label="Open navigation">
            <Menu size={19} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div className="mobile-menu" initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }}>
            <button onClick={() => setIsMenuOpen(false)} className="icon-button mobile-menu__close" aria-label="Close navigation"><X size={20} /></button>
            {nav.map(({ id, label }, index) => (
              <a key={id} href={`#${id}`} onClick={() => setIsMenuOpen(false)}><span>0{index + 1}</span>{label}</a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <main id="top" className="site-content">
        <div id="main-content" tabIndex={-1} />
        <div className="studio-sequence">
        <section className="studio-cover" aria-labelledby="hero-title">
          <div className="cover-imprint"><span><i/> JV / STUDIO</span><span>{lang === 'sk' ? 'Bratislava · Optika a zvuk' : 'Bratislava · Optics & sound'}</span><span>VOL. 01 — STEREO</span></div>
          <div className="hero-copy">
            <motion.div className="availability-pill" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <span className="availability-pill__pulse" />{t.status}
            </motion.div>
            <p className="hero-identity">{identity.name}</p>
            <motion.p className="hero-role" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }}>{t.role}</motion.p>
            <h1 id="hero-title">
              <span>{t.heroLead}</span>
              <span className="hero-gradient"><DecodeText text={t.heroAccent} /></span>
              <span>{t.heroTail}</span>
            </h1>
            <motion.p className="hero-description" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38, duration: 0.7 }}>
              {t.heroDescription}
            </motion.p>
            <motion.div className="hero-actions" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.52 }}>
              <a className="button-primary" href="#research">{t.viewResearch}<ArrowDownRight size={18} /></a>
              <button className="button-secondary" onClick={() => openContact()}>{t.contactMe}<ArrowUpRight size={18} /></button>
            </motion.div>
            <a className="hero-direct-contact" href={`mailto:${identity.email}`}><Mail size={15} />{identity.email}</a>
          </div>
          <SignalRoom lang={lang} theme={theme} blocked={isContactOpen || !!selectedProject || isMenuOpen}/>

          {!isJaroHidden && <div className="hero-companion-host" />}

          <div className="hero-metrics">
            {t.heroMetrics.map((metric, index) => (
              <motion.div key={metric.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 + index * 0.1 }}>
                <strong>{metric.value}</strong><span>{metric.label}</span>
              </motion.div>
            ))}
          </div>

          <a className="scroll-cue" href="#about"><ChevronDown size={16} /><span>{t.scroll}</span></a>
        </section>
        </div>

        <div className="signal-rail" aria-hidden="true">
          <span>NERF</span><i /><span>3DGS</span><i /><span>NVS</span><i /><span>DEPTH</span><i /><span>Q-NCC</span><i /><span>CUDA</span>
        </div>

        <section id="about" className="content-section">
          <SectionHeading index="01" eyebrow={t.aboutEyebrow} title={t.aboutTitle} description={t.aboutDescription} />
          <div className="about-grid">
            <Reveal className="about-copy">
              <figure className="about-byline">
                <Portrait lang={lang}/>
                <figcaption>
                  <strong>{identity.name}</strong>
                  <span>{lang === 'sk' ? 'Počítačové videnie · FEI STU' : 'Computer vision · FEI STU'}</span>
                </figcaption>
              </figure>
              <p className="about-copy__lead">{t.aboutP1}</p>
              <p>{t.aboutP2}</p>
              <p>{t.aboutP3}</p>
            </Reveal>
            <Reveal className="academic-panel cyber-panel" delay={0.12}>
              <div className="panel-index"><GraduationCap size={21} /><span>{t.education}</span></div>
              <div className="timeline-item"><i /><div><strong>{t.phd}</strong><span>{t.phdDate}</span></div></div>
              <div className="timeline-item"><i /><div><strong>{t.masters}</strong><span>{t.mastersDate}</span></div></div>
              <div className="identity-readout">
                <div><span>BASE</span><strong>{t.base}</strong></div>
                <div><span>NODE</span><strong>{t.institute}</strong></div>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="skills" className="content-section">
          <SectionHeading index="02" eyebrow={t.skillsEyebrow} title={t.skillsTitle} description={t.skillsDescription} />
          <div className="expertise-grid">
            {expertise[lang].map((area, index) => {
              const Icon = area.icon;
              return (
                <Reveal key={area.code} className={`expertise-card cyber-panel accent-${area.accent}`} delay={index * 0.08}>
                  <div className="expertise-card__head"><span>{area.code}</span><Icon size={25} /></div>
                  <h3>{area.title}</h3>
                  <ul>{area.skills.map((skill) => <li key={skill}><Check size={13} />{skill}</li>)}</ul>
                  <div className="expertise-card__scan" />
                </Reveal>
              );
            })}
          </div>
          <Reveal className="interactive-module" delay={0.1}>
            <div className="interactive-module__label"><Cpu size={16} /><span>{t.interactiveLabel}</span><i /></div>
            <NearViewport placeholder={<div className="data-console-skeleton" aria-hidden="true"/>}>
              <Suspense fallback={<div className="data-console-skeleton" aria-label="Loading interactive research data"><i /><i /><i /></div>}>
                <InteractiveCharts lang={lang} />
              </Suspense>
            </NearViewport>
          </Reveal>
        </section>

        <section id="research" className="content-section">
          <SectionHeading index="03" eyebrow={t.researchEyebrow} title={t.researchTitle} description={t.researchDescription} />
          <div className="projects-grid">
            {projects[lang].map((project, index) => {
              const Icon = project.icon;
              return (
                <Reveal key={project.index} delay={index * 0.07}>
                  <button data-cursor="explore" className={`project-card cyber-panel accent-${project.accent}`} onClick={() => setSelectedProject(project)}>
                    <div className="project-card__top"><span>{project.index} / 04</span><Icon size={25} /></div>
                    <div className="project-card__metric"><strong>{project.metric}</strong><span>{project.metricLabel}</span></div>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <div className="project-card__footer"><span>{t.inspect}</span><ArrowUpRight size={17} /></div>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </section>

        <section id="lab" className="content-section lab-section">
          <SectionHeading index="04" eyebrow={t.labEyebrow} title={t.labTitle} description={t.labDescription} />
          <Reveal>
            <Suspense fallback={<div className="lab-skeleton cyber-panel" aria-label="Loading interactive spatial-vision lab"><i /><i /><i /></div>}>
              <ResearchPlayground
                lang={lang}
                theme={theme}
                onContact={() => openContact({ subject: t.labContactSubject, message: t.labContactMessage })}
              />
            </Suspense>
          </Reveal>
        </section>

        <section id="publications" className="content-section">
          <SectionHeading index="05" eyebrow={t.publicationsEyebrow} title={t.publicationsTitle} description={t.publicationsDescription} />
          <PublicationList publications={publications} lang={lang} />
        </section>

        <section id="contact" className="contact-section">
          <Reveal className="contact-console cyber-panel">
            <div className="contact-console__meta"><span>06 / CONTACT</span><span className="status-dot">CHANNEL OPEN</span></div>
            <p>{t.contactEyebrow}</p>
            <h2>{t.contactTitle}</h2>
            <p className="contact-console__description">{t.contactDescription}</p>
            <div className="collaboration-grid">
              {t.collaborationModes.map((mode, index) => {
                const Icon = [Network, Code2, GraduationCap][index];
                return (
                  <button key={mode.code} type="button" onClick={() => openContact({ subject: mode.subject, message: mode.message })}>
                    <span><Icon size={18} />{mode.code}</span>
                    <strong>{mode.title}</strong>
                    <p>{mode.text}</p>
                    <ArrowUpRight size={16} />
                  </button>
                );
              })}
            </div>
            <button className="contact-launch" onClick={() => openContact()}><Mail size={21} />{t.sendMessage}<ArrowUpRight size={19} /></button>
            <div className="social-links">
              <a href="https://www.researchgate.net/profile/Jaroslav-Venjarski" target="_blank" rel="noreferrer"><span>RG</span>ResearchGate<ArrowUpRight size={14} /></a>
              <a href="https://orcid.org/0000-0001-7944-4891" target="_blank" rel="noreferrer"><span>iD</span>ORCID<ArrowUpRight size={14} /></a>
              <a href="https://www.fei.stuba.sk/dokumenty/docs/Obhaj._dp/2026/Venjarski.pdf" target="_blank" rel="noreferrer"><BookOpen size={16} />PhD thesis<ArrowUpRight size={14} /></a>
              <a href="mailto:jaroslav.venjarski@stuba.sk"><Mail size={16} />Email<ArrowUpRight size={14} /></a>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand-mark" href="#top"><span>JV</span><i /></a>
        <p>© {new Date().getFullYear()} Jaroslav Venjarski · {t.footer}</p>
        <a className="asset-credits" href="./models/credits.html">{lang === 'sk' ? 'Zdroje 3D scény' : 'Scene credits'} ↗</a>
        {isJaroHidden && <button type="button" className="restore-companion" onClick={() => setIsJaroHidden(false)}>{lang === 'sk' ? 'Zobudiť Jara' : 'Wake up Jaro'}</button>}
        <a href="#top">TOP <ArrowUpRight size={14} /></a>
      </footer>

      <AnimatePresence>
        {selectedProject && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={() => setSelectedProject(null)}>
            <motion.div role="dialog" aria-modal="true" aria-labelledby="project-modal-title" className={`project-modal cyber-panel accent-${selectedProject.accent}`} initial={{ opacity: 0, scale: 0.94, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 18 }} onMouseDown={(event) => event.stopPropagation()}>
              <button className="icon-button project-modal__close" onClick={() => setSelectedProject(null)} aria-label={t.close}><X size={20} /></button>
              <span className="project-modal__index">SYSTEM / {selectedProject.index}</span>
              <selectedProject.icon size={34} />
              <h3 id="project-modal-title">{selectedProject.title}</h3>
              <p>{selectedProject.detail}</p>
              <div className="project-modal__metric"><strong>{selectedProject.metric}</strong><span>{selectedProject.metricLabel}</span></div>
              <div className="tag-list">{selectedProject.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ContactModal isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} lang={lang} intent={contactIntent} />
      {!isJaroHidden && !isContactOpen && !selectedProject && !isMenuOpen && <Suspense fallback={null}><JaroCompanion lang={lang} onContact={() => openContact()} onHide={() => setIsJaroHidden(true)} /></Suspense>}
    </div>
  );
}
