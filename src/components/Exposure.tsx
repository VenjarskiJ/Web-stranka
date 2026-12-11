import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  ScanFace,
  Orbit,
  Focus,
} from "lucide-react";
import { identity } from "../content/site";

export function Exposure({
  sk,
  contact,
}: {
  sk: boolean;
  contact: () => void;
}) {
  const [mode, setMode] = useState(0),
    [angle, setAngle] = useState(0);
  const photo = useRef<HTMLImageElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const t = (a: string, b: string) => (sk ? b : a);
  useEffect(() => {
    if (mode === 2) return;
    const img = photo.current!,
      surface = canvas.current!,
      c = surface.getContext("2d");
    if (!c) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const source = document.createElement("canvas");
    source.width = 550;
    source.height = 567;
    const sc = source.getContext("2d", { willReadFrequently: true })!;
    let raf = 0,
      stopped = false,
      visible = false,
      ready = false,
      x = 0.62,
      target = 0.62,
      my = 0.5,
      over = false;
    const samples: { x: number; y: number; l: number; u: number; v: number }[] =
      [];
    const palette = ["#8948ff", "#ac7bff", "#74dbff", "#ff9970", "#ffd8b2"];
    function draw(time: number) {
      if (stopped || !visible || !ready || document.hidden) return;
      const now = still ? 0 : time * 0.00066;
      const split =
        mode === 1 ? 0 : over ? target : 0.62 + 0.085 * Math.sin(now);
      x += (split - x) * (still ? 1 : 0.115);
      if (mode === 1) x = 0;
      c!.clearRect(0, 0, 1100, 1134);
      c!.save();
      c!.scale(2, 2);
      c!.save();
      c!.beginPath();
      c!.rect(0, 0, x * 550, 567);
      c!.clip();
      c!.drawImage(img, 0, 0, 550, 567);
      c!.restore();
      const bound = x * 550;
      for (const p of samples) {
        if (p.x < bound - 1) continue;
        const edge = Math.max(0, Math.abs(p.x - 265) - 103) / 165;
        const dx = p.x - target * 550,
          dy = p.y - my * 567;
        const push = over ? Math.max(0, 1 - Math.hypot(dx, dy) / 85) : 0;
        const drift = edge * edge * (16 + 14 * Math.sin(now + p.v));
        const a = p.x + p.u * drift + dx * push * 0.42,
          b = p.y + Math.cos(now + p.v) * drift + dy * push * 0.42;
        c!.fillStyle = palette[Math.min(4, Math.floor(p.l * 4.9))];
        c!.globalAlpha = 0.23 + p.l * 0.77;
        const size = 0.49 + p.l * 3.28;
        c!.fillRect(a, b, size, size * 0.84);
      }
      c!.globalAlpha = 1;
      if (mode === 0) {
        c!.fillStyle = "#fbc197";
        c!.fillRect(bound, 12, 1, 537);
        c!.fillRect(bound - 5, 280, 11, 11);
      }
      c!.restore();
      if (!still) raf = requestAnimationFrame(draw);
    }
    function resume() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      resume();
    });
    observer.observe(surface);
    const move = (e: PointerEvent) => {
      const r = surface.getBoundingClientRect();
      over = true;
      target = Math.max(0.02, Math.min(0.99, (e.clientX - r.left) / r.width));
      my = (e.clientY - r.top) / r.height;
      if (still) resume();
    };
    const leave = () => {
      over = false;
      if (still) resume();
    };
    surface.addEventListener("pointermove", move);
    surface.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", resume);
    img
      .decode()
      .then(() => {
        if (stopped) return;
        sc.drawImage(img, 0, 0);
        const data = sc.getImageData(0, 0, 550, 567).data;
        for (let j = 0; j < 567; j += 4)
          for (let i = 0; i < 550; i += 4) {
            const k = 4 * (j * 550 + i),
              l =
                (data[k] * 0.29 + data[k + 1] * 0.6 + data[k + 2] * 0.11) / 255;
            samples.push({ x: i, y: j, l, u: Math.sin(k * 17), v: k * 0.076 });
          }
        ready = true;
        resume();
        surface.classList.add("painted");
      })
      .catch(() => {});
    return () => {
      stopped = true;
      observer.disconnect();
      cancelAnimationFrame(raf);
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [mode]);
  const origin = useRef<{ x: number; angle: number } | null>(null);
  const frame = (angle + 32) % 32;
  return (
    <section className="exposure" aria-labelledby="hero-title">
      <div className="intro">
        <div className="open-line">
          <i />
          {t(
            "Open to research & project collaboration",
            "Otvorený výskumnej aj projektovej spolupráci",
          )}
        </div>
        <h1 id="hero-title">
          Jaroslav
          <br />
          <em>Venjarski.</em>
        </h1>
        <p className="intro-role">
          {t(
            "Computer vision researcher, engineer & educator.",
            "Výskumník, inžinier a pedagóg v počítačovom videní.",
          )}
        </p>
        <p className="intro-copy">
          {t(
            "I build systems that turn camera views into 3D experiences. At STU Bratislava, I teach the signal processing behind them.",
            "Z kamerových záberov vytváram priestorové zážitky. Na STU v Bratislave učím, ako spracovať signály, ktoré za nimi stoja.",
          )}
        </p>
        <div className="entry-actions">
          <a href="#research">
            {t("Explore my work", "Preskúmať výskum")}{" "}
            <ArrowDownRight size={19} />
          </a>
          <button onClick={contact}>
            {t("Work with me", "Spolupracujme")} <ArrowUpRight size={18} />
          </button>
        </div>
      </div>
      <figure className="optical-print">
        <div
          className={"print-window" + (mode === 2 ? " orbiting" : "")}
          onPointerDown={(e) => {
            if (mode === 2) {
              origin.current = { x: e.clientX, angle };
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          }}
          onPointerMove={(e) => {
            const from = origin.current;
            if (mode === 2 && from)
              setAngle(
                Math.max(
                  -6,
                  Math.min(
                    6,
                    Math.round(
                      from.angle +
                        ((e.clientX - from.x) * 15) /
                          e.currentTarget.clientWidth,
                    ),
                  ),
                ),
              );
          }}
          onLostPointerCapture={() => (origin.current = null)}
        >
          {mode === 2 ? (
            <img
              draggable={false}
              className="exposed-frame"
              src={"./avatar/view-" + String(frame).padStart(2, "0") + ".webp"}
              alt={identity.name}
            />
          ) : (
            <>
              <img
                ref={photo}
                src={"./" + identity.portrait.file}
                alt={identity.name}
              />
              <canvas
                key={mode}
                ref={canvas}
                width="1100"
                height="1134"
                aria-hidden="true"
              />
            </>
          )}
          <span className="plate-id">
            JV—0{mode + 1} / {["RGB", "LUMA", "MULTIVIEW"][mode]}
          </span>
        </div>
        <figcaption>
          {mode === 2 ? (
            <label>
              {t("Drag · recorded views", "Ťahaj · zábery z videa")}{" "}
              <input
                type="range"
                min="-6"
                max="6"
                value={angle}
                onChange={(e) => setAngle(+e.target.value)}
              />
            </label>
          ) : (
            t(
              mode
                ? "Move through the dots to scatter them."
                : "Move across the portrait to reveal its pixels.",
              mode
                ? "Pohybom rozptýľ body."
                : "Prejdi po portréte a odhaľ jeho pixely.",
            )
          )}
        </figcaption>
        <div className="print-tabs">
          {[Focus, ScanFace, Orbit].map((Icon, i) => (
            <button
              key={i}
              aria-pressed={mode === i}
              onClick={() => setMode(i)}
            >
              <Icon size={16} />
              {
                (sk
                  ? ["Snímka", "Body", "Uhly"]
                  : ["Capture", "Particles", "Orbit"])[i]
              }
            </button>
          ))}
        </div>
      </figure>
    </section>
  );
}
