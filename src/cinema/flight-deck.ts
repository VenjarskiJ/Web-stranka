import { currentTheme } from "./theme";
import { plumage } from "./plumage";
import { spectrum } from "./spectrum";
import { echo } from "./echo";
import { works } from "../content/papers";
import { readPreference, savePreference } from "../lib/preferences";

export function fly(deck: HTMLElement, sk: boolean) {
  const el = <T extends HTMLElement = HTMLElement>(s: string) =>
    deck.querySelector<T>(s)!;
  const t = (a: string, b: string) => (sk ? b : a);
  const space = el(".airspace"),
    body = el(".swift"),
    next = el<HTMLButtonElement>(".take-shot");
  const pause = el<HTMLButtonElement>(".motion-mode"),
    sound = el<HTMLButtonElement>(".sound-mode");
  const cells = [...deck.querySelectorAll<HTMLAnchorElement>(".film-cell")];
  const field = spectrum(el<HTMLCanvasElement>(".stream"));
  const target = el<HTMLAnchorElement>(".shot-link");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const captions = [
    t(
      "Can two cameras recognise the same point?",
      "Ako nájdu dve kamery ten istý bod?",
    ),
    t("What would the missing camera see?", "Čo by videla chýbajúca kamera?"),
    t(
      "Why does a panorama break at the seam?",
      "Prečo sa panoráma na šve láme?",
    ),
  ];
  const caught = new Set<number>();
  let audio: AudioContext | undefined;
  function note(i: number, delay = 0) {
    if (!audio || sound.getAttribute("aria-pressed") !== "true") return;
    const now = audio.currentTime + delay;
    const oscillator = audio.createOscillator(),
      gain = audio.createGain();
    oscillator.frequency.value = [392, 493.88, 587.33, 783.99, 987.77][i];
    oscillator.connect(gain);
    gain.connect(audio.destination);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.017);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
    oscillator.start(now);
    oscillator.stop(now + 0.65);
  }
  sound.hidden = !window.AudioContext;
  sound.onclick = async () => {
    try {
      if (sound.getAttribute("aria-pressed") === "true") {
        sound.setAttribute("aria-pressed", "false");
        if (audio) await audio.suspend();
        return;
      }
      audio ??= new AudioContext();
      await audio.resume();
      sound.setAttribute("aria-pressed", "true");
      note(0);
      note(2, 0.12);
    } catch {
      sound.hidden = true;
    }
  };
  const off = () =>
    motion.matches ||
    readPreference("flight", ["moving", "paused"], "moving") === "paused";
  let paused = off(),
    visible = false,
    frame = 0,
    last = 0,
    clock = 0,
    active = -1;
  let x = 0,
    y = 0,
    aimX = 0,
    aimY = 0,
    dx = 0,
    dy = 0,
    release = -10,
    fx = 0,
    fy = 0;
  let width = 0,
    height = 0,
    left = 0,
    top = 0,
    scroll = 0;
  let dark = currentTheme() === "dark";
  const start = () => {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  };
  const rig = plumage(body, start);
  function measure() {
    const bounds = deck.getBoundingClientRect(),
      zone = space.getBoundingClientRect();
    width = zone.width;
    height = zone.height;
    left = zone.left - bounds.left;
    top = zone.top - bounds.top;
    field.resize(bounds.width, bounds.height);
    start();
  }
  function pointer(e: PointerEvent) {
    if (paused) return;
    const b = space.getBoundingClientRect();
    aimX = Math.max(-1, Math.min(1, (2 * (e.clientX - b.left)) / width - 1));
    aimY = Math.max(-1, Math.min(1, (2 * (e.clientY - b.top)) / height - 1));
  }
  deck.addEventListener("pointermove", pointer);
  deck.addEventListener("pointerdown", pointer);
  deck.addEventListener("pointerleave", () => {
    aimX = aimY = 0;
  });
  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    const low = width < 490;
    if (!paused && last && now - last < (low ? 30 : 14)) {
      start();
      return;
    }
    const dt = paused ? 0 : Math.min(0.055, (now - (last || now)) / 1000);
    last = now;
    clock += dt;
    const blend = 1 - Math.exp(-dt * 6.2),
      age = clock - release;
    x += (aimX - x) * blend;
    y += (aimY - y) * blend;
    const dip = age < 1.38 ? Math.sin((age / 1.38) * Math.PI) ** 2 : 0;
    const headX = width * (x * 0.089 + Math.sin(clock * 1.07) * 0.041);
    const headY =
      height *
      (y * 0.073 +
        Math.cos(clock * 1.88) * 0.035 +
        Math.sin(clock * 3.1) * 0.012 -
        scroll * 0.08);
    dx = headX * (1 - dip) + fx * dip;
    dy = headY * (1 - dip) + fy * dip;
    const bank =
      x * 0.58 + Math.sin(clock * 1.32) * 0.68 + dip * (fx > 0 ? 1 : -1);
    const transform =
      "translate3d(" +
      dx +
      "px," +
      dy +
      "px,0) rotate(" +
      bank * 4.4 +
      "deg) scale(" +
      (1 - 0.46 * dip) +
      ")";
    body.style.transform = transform;
    next.style.transform = transform;
    rig.draw(clock, bank, dip);
    field.draw(
      clock,
      dt,
      left + width * 0.5 + dx,
      top + height * 0.5 + dy,
      x,
      y,
      dark,
      caught.size === 3,
    );
    if (!paused) start();
  }
  function resume() {
    last = 0;
    deck.classList.toggle("flight-paused", paused);
    pause.querySelector("span")!.textContent = paused
      ? t("Animate", "Pohyb")
      : t("Pause", "Pozastaviť");
    if (!paused && visible) void rig.start();
    start();
  }
  pause.onclick = () => {
    paused = !paused;
    savePreference("flight", paused ? "paused" : "moving");
    resume();
  };
  motion.addEventListener("change", () => {
    paused = off();
    resume();
  });
  window.addEventListener("jv-theme", () => {
    dark = currentTheme() === "dark";
    start();
  });
  const interrupt = echo(deck, sk, (i) => {
    note(i);
    if (paused) return;
    const sx = [0.24, 0.39, 0.61, 0.76][i],
      sy = [0.69, 0.27, 0.68, 0.33][i];
    field.burst(left + width * sx, top + height * sy, true);
    release = clock;
    fx = (sx - 0.5) * width;
    fy = (sy - 0.5) * height;
  });
  const observe = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      measure();
      resume();
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      interrupt();
    }
  });
  observe.observe(deck);
  const resize = new ResizeObserver(measure);
  resize.observe(deck);
  resize.observe(space);
  document.addEventListener("visibilitychange", () => {
    last = 0;
    start();
  });
  window.addEventListener(
    "scroll",
    () => {
      if (visible && !paused)
        scroll = Math.min(1, window.scrollY / Math.max(1, height));
    },
    { passive: true },
  );
  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) {
      observe.disconnect();
      resize.disconnect();
      void audio?.close();
      cancelAnimationFrame(frame);
    }
  });
  window.addEventListener("pageshow", () => {
    last = 0;
    start();
  });
  function catchFrame(index: number) {
    const cell = cells[index],
      r = cell.getBoundingClientRect(),
      b = space.getBoundingClientRect();
    const completing = caught.size === 2 && !caught.has(index);
    active = index;
    caught.add(index);
    const mx = r.left + r.width * 0.5 - b.left,
      my = r.top + r.height * 0.5 - b.top;
    release = clock;
    fx = (mx - width * 0.5) * 0.8;
    fy = (my - height * 0.5) * 0.8;
    if (!paused) field.burst(left + mx, top + my, completing);
    cells.forEach((card, i) => {
      card.classList.toggle("chosen", i === active);
      if (caught.has(i)) card.querySelector("b span")!.textContent = "✓";
    });
    deck.classList.toggle("prismatic", caught.size === 3);
    el(".exposures").textContent = caught.size + " / 3";
    el(".flight-prompt").textContent = captions[index];
    target.textContent = works[index].title + " ↗";
    target.href = cell.href;
    target.hidden = false;
    if (target.getBoundingClientRect().bottom > innerHeight)
      el(".flight-strip").scrollIntoView({ block: "nearest" });
    note(index);
    if (completing) {
      note(2, 0.09);
      note(3, 0.19);
      note(4, 0.3);
    }
  }
  cells.forEach((cell, i) => {
    cell.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0)
        return;
      e.preventDefault();
      catchFrame(i);
    };
  });
  next.onclick = () => catchFrame((active + 1) % 3);
  next.hidden = false;
  el(".flight-strip").hidden = false;
  resume();
}
