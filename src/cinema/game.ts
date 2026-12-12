import { city, bird, frame, short, print as poster, title } from "./film";
import "./game.css";
export function start(sk: boolean) {
  const t = (a: string, b: string) => (sk ? b : a);
  const names = sk
    ? [
        ["Korčule", "Skateboard"],
        ["Električka", "Loď"],
        ["Diskoguľa", "Ohňostroj"],
      ]
    : [
        ["Skates", "Skateboard"],
        ["Tram", "Boat"],
        ["Disco ball", "Fireworks"],
      ];
  const root = document.querySelector<HTMLElement>(".projector")!;
  const canvas = root.querySelector("canvas")!,
    c = canvas.getContext("2d")!;
  const status = root.querySelector("p")!,
    controls = root.querySelector<HTMLElement>(".controls")!,
    mix = root.querySelector<HTMLElement>("#mix")!;
  const fly = root.querySelector<HTMLButtonElement>("#fly")!,
    edit = root.querySelector<HTMLButtonElement>("#edit")!,
    audio = root.querySelector<HTMLButtonElement>("#audio")!;
  const photo = new Image(),
    actor = new Image();
  photo.src = "./rooftop.webp";
  actor.src = "./companion/jaro.webp";
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let mode: "ready" | "fly" | "mix" | "film" | "end" = "ready";
  let selected: number[] = [],
    y = 275,
    held = false,
    paused = false,
    elapsed = 0,
    scene = 0,
    catchAt = -1,
    from = 0,
    last = 0,
    id = 0;
  let sound: AudioContext | undefined,
    beat = -1;
  const hint = t(
    "Hold touch, mouse or Space to climb. Release to glide.",
    "Podrž dotyk, myš alebo medzerník pre stúpanie. Pusti pre klesanie.",
  );
  function tone(hz: number, duration = 0.24, gain = 0.032) {
    if (!sound || sound.state !== "running") return;
    const now = sound.currentTime,
      o = sound.createOscillator(),
      v = sound.createGain();
    o.type = "triangle";
    o.frequency.value = hz;
    v.gain.setValueAtTime(0, now);
    v.gain.linearRampToValueAtTime(gain, now + 0.017);
    v.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    o.connect(v).connect(sound.destination);
    o.start();
    o.stop(now + duration + 0.01);
  }
  function silence() {
    sound?.close();
    sound = undefined;
    audio.textContent = t("Sound off", "Zvuk vypnutý");
    audio.setAttribute("aria-pressed", "false");
  }
  audio.onclick = async () => {
    if (sound) {
      silence();
      return;
    }
    try {
      const ac = (sound = new AudioContext());
      await ac.resume();
      if (sound !== ac) return;
      audio.setAttribute("aria-pressed", "true");
      audio.textContent = t("Sound on", "Zvuk zapnutý");
      tone(523);
    } catch {
      silence();
      audio.textContent = t("Audio unavailable", "Zvuk nedostupný");
    }
  };
  function lane(k: number, n: number) {
    // The middle roof is higher. Hovering at the very bottom misses both frames.
    return 176 + n * 208 - (k === 1 && n === 1 ? 52 : 0);
  }
  function render() {
    if (mode === "mix" || mode === "end" || mode === "film") {
      short(c, photo, actor, selected, mode === "film" ? elapsed : 5.75);
      return;
    }
    city(c, photo, elapsed);
    const count = selected.length;
    for (let k = 0; k < 3; k++) {
      const x = 430 + k * 110;
      c.fillStyle = "#ffcb752b";
      c.fillRect(x - 46, 23, 92, 68);
      if (k < count) {
        const u =
          k === count - 1 ? Math.max(0, 1 - (elapsed - catchAt) / 0.76) : 0;
        frame(
          c,
          k,
          selected[k],
          x + (230 - x) * u,
          57 + (from - 57) * u,
          0.56 + u * 0.44,
        );
      }
    }
    if (mode === "ready") {
      title(c, t("Three lost frames", "Tri stratené políčka"), 194, 62);
      frame(c, 0, 0, 785, 330, 1);
      frame(c, 0, 1, 934, 424, 0.76);
    } else if (count < 3) {
      const x = 1180 - scene * 116;
      for (let n = 0; n < 2; n++) {
        const target = lane(count, n);
        frame(c, count, n, x, target, 1);
        c.fillStyle = "#fff0c8";
        c.font = "bold 25px Georgia";
        c.textAlign = "center";
        c.fillText(names[count][n], x, target + 87);
      }
    }
    bird(c, y, elapsed, held);
    if (paused) title(c, t("Paused", "Pauza"), 293, 64);
  }
  function run() {
    cancelAnimationFrame(id);
    last = 0;
    render();
    if (!document.hidden && !paused && (mode === "film" || mode === "fly"))
      id = requestAnimationFrame(loop);
  }
  function loop(now: number) {
    const dt = last ? Math.min(0.075, (now - last) / 1000) : 0;
    last = now;
    elapsed += dt;
    const step = Math.floor(elapsed * 3.1);
    if (step !== beat) {
      beat = step;
      const chord = [261.63, 329.63, 392, 493.88, 440, 392, 329.63, 293.66];
      tone(
        chord[(step + selected.length) % 8] * (step % 4 ? 1 : 0.5),
        0.44,
        0.023,
      );
      if (mode === "film" && step % 2 === 0)
        tone(chord[(step + 2) % 8] * 2, 0.22, 0.022);
    }
    if (mode === "fly") {
      scene += dt;
      y = Math.min(436, Math.max(120, y + dt * (held ? -242 : 166)));
      const k = selected.length;
      if (k === 3 && elapsed - catchAt > 1) {
        screen();
        return;
      }
      const x = 1180 - scene * 116;
      if (k < 3 && Math.abs(x - 230) < 72) {
        const n = y < (lane(k, 0) + lane(k, 1)) / 2 ? 0 : 1;
        if (Math.abs(y - lane(k, n)) <= 73) {
          selected.push(n);
          from = lane(k, n);
          catchAt = elapsed;
          scene = -0.5;
          tone(660 + k * 110, 0.6, 0.07);
          status.textContent =
            selected.map((v, i) => names[i][v]).join(" · ") +
            "   " +
            selected.length +
            "/3";
        }
      }
      if (x < -100) {
        scene = 0;
        status.textContent = t(
          "Another chance! Hold to rise, then release.",
          "Ďalší pokus! Podrž pre stúpanie a potom pusti.",
        );
      }
    } else if (elapsed >= 7.7) {
      finish();
      return;
    }
    render();
    id = requestAnimationFrame(loop);
  }
  function change(next: typeof mode) {
    mode = next;
    elapsed = 0;
    last = 0;
    paused = false;
    held = false;
    beat = -1;
    mix.replaceChildren();
    mix.hidden = true;
    controls.querySelectorAll(".reward").forEach((button) => button.remove());
    fly.hidden = false;
    if (sound?.state === "suspended") void sound.resume();
    fly.textContent = t("Fly", "Letieť");
  }
  function flight() {
    change("fly");
    selected = [];
    y = 272;
    scene = 0;
    fly.textContent = t("Pause", "Pauza");
    status.textContent = hint;
    canvas.focus({ preventScroll: true });
    run();
  }
  function toggle() {
    paused = !paused;
    held = false;
    if (paused) void sound?.suspend();
    else void sound?.resume();
    fly.textContent = paused ? t("Resume", "Pokračovať") : t("Pause", "Pauza");
    run();
  }
  fly.onclick = () => (mode === "fly" || mode === "film" ? toggle() : flight());
  function caption() {
    return selected.map((v, k) => names[k][v]).join("   ·   ");
  }
  function screen() {
    change("film");
    status.textContent = caption();
    fly.textContent = t("Pause", "Pauza");
    canvas.focus({ preventScroll: true });
    run();
  }
  function finish() {
    change("end");
    status.textContent = caption();
    const print = document.createElement("canvas");
    print.width = 1080;
    print.height = 875;
    poster(print.getContext("2d")!, photo, actor, selected, caption());
    const snapshot = document.createElement("canvas");
    snapshot.width = 540;
    snapshot.height = 300;
    // Use a scaled source so the whole scene is visible on the rooftop.
    const ctx = snapshot.getContext("2d")!;
    ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    short(ctx, photo, actor, selected, 5.75);
    try {
      sessionStorage.setItem(
        "jv:still",
        snapshot.toDataURL("image/jpeg", 0.84),
      );
    } catch {
      /* optional */
    }
    const replay = document.createElement("button"),
      download = document.createElement("a"),
      home = document.createElement("a");
    replay.textContent = t("Replay", "Prehrať znova");
    replay.onclick = screen;
    download.textContent = t("Save poster · PNG", "Uložiť plagát · PNG");
    download.download = "Rooftop-Cinema-" + selected.join("") + ".png";
    download.href = print.toDataURL("image/png");
    home.textContent = t("See it on the roof →", "Na strechu →");
    home.href = sk ? "./sk/#screening" : "./#screening";
    for (const el of [replay, download, home]) el.className = "reward";
    controls.prepend(replay, download, home);
    replay.focus({ preventScroll: true });
    run();
  }
  function editor() {
    change("mix");
    mix.hidden = false;
    selected = [0, 1, 2].map((k) => selected[k] ?? 0);
    status.textContent = t(
      "Choose one frame in each row.",
      "Vyber jedno políčko v každom riadku.",
    );
    names.forEach((pair, k) => {
      const row = document.createElement("div");
      pair.forEach((label, n) => {
        const button = document.createElement("button");
        button.textContent = label;
        button.setAttribute("aria-pressed", String(selected[k] === n));
        button.onclick = () => {
          selected[k] = n;
          Array.from(row.children).forEach((el, i) =>
            el.setAttribute("aria-pressed", String(n === i)),
          );
          tone(370 + k * 170);
          render();
        };
        row.append(button);
      });
      mix.append(row);
    });
    const play = document.createElement("button"),
      print = document.createElement("button");
    play.textContent = t("Project film", "Premietnuť film");
    play.onclick = screen;
    print.textContent = t("Still & poster", "Záber a plagát");
    print.onclick = finish;
    mix.append(play, print);
    run();
  }
  edit.onclick = () => {
    editor();
    mix.querySelector("button")!.focus();
  };
  function press() {
    if (fly.disabled) return;
    if (mode === "ready") flight();
    if (mode === "fly" && !paused) held = true;
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    press();
  };
  canvas.onlostpointercapture =
    canvas.onpointerup =
    canvas.onpointercancel =
      () => {
        held = false;
      };
  window.onkeydown = (e) => {
    if (
      e.code !== "Space" ||
      (e.target !== canvas &&
        e.target !== document.body &&
        e.target !== document.querySelector("main"))
    )
      return;
    e.preventDefault();
    if (!e.repeat) press();
  };
  window.onkeyup = (e) => {
    if (e.code === "Space") held = false;
  };
  window.addEventListener("blur", () => {
    held = false;
  });
  window.addEventListener("pagehide", () => {
    cancelAnimationFrame(id);
    held = false;
    silence();
  });
  window.addEventListener("pageshow", run);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      held = false;
      cancelAnimationFrame(id);
      void sound?.suspend();
    } else {
      if (!paused) void sound?.resume();
      run();
    }
  });
  fly.disabled = edit.disabled = true;
  Promise.all([photo.decode(), actor.decode()])
    .then(() => {
      fly.disabled = edit.disabled = false;
      status.textContent = hint;
      if (still.matches) editor();
      else run();
    })
    .catch(() => {
      status.textContent = t(
        "Could not load the film. Reload to retry.",
        "Film sa nenačítal. Obnov stránku.",
      );
    });
}
