import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function startScroll(root: HTMLElement) {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({
    lerp: 0.14,
    smoothWheel: true,
    syncTouch: false,
    anchors: false,
    autoRaf: false,
    prevent: (node) =>
      Boolean(
        node.closest(
          '[role="dialog"],.mobile-menu,textarea,[data-lenis-prevent]',
        ),
      ),
  });
  const tick = (s: number) => lenis.raf(s * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  // Use native anchor navigation: hash, back/forward and skip-link focus stay intact.
  const anchor = (e: MouseEvent) => {
    if ((e.target as Element)?.closest?.('a[href^="#"]'))
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
  };
  const ctx = gsap.context(() => {
    root.querySelectorAll('.section-heading h2').forEach((el) => {
      gsap.fromTo(
        el,
        { x: -13 },
        {
          x: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 96%',
            end: 'top 63%',
            scrub: true,
          },
        },
      );
    });
    const tail = root.querySelector('.hero-copy h1 > :last-child');
    if (tail)
      gsap.to(tail, {
        x: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.vision-sequence',
          start: 'top top',
          end: 'bottom 72%',
          scrub: true,
        },
      });
  }, root);
  let blocked = false;
  const refresh = () => {
    gsap.ticker.remove(tick);
    if (document.hidden || blocked) lenis.stop();
    else {
      lenis.start();
      gsap.ticker.add(tick);
    }
  };
  document.addEventListener('visibilitychange', refresh);
  root.addEventListener('click', anchor, true);
  refresh();
  return {
    block(value: boolean) {
      blocked = value;
      refresh();
    },
    dispose() {
      document.removeEventListener('visibilitychange', refresh);
      root.removeEventListener('click', anchor, true);
      gsap.ticker.remove(tick);
      ctx.revert();
      lenis.destroy();
    },
  };
}
