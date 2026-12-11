import {
  pieces,
  projection,
  start,
  solution,
  craft,
  wrap,
  type Pose,
} from "./scene";
export async function flight(dialog: HTMLDialogElement, sk: boolean) {
  const t = (a: string, b: string) => (sk ? b : a);
  dialog.innerHTML = `<header><button id="map">${t("Map", "Mapa")}</button><span>The Missing View</span><button id="exit">${t("Exit flight", "Ukončiť let")} ×</button></header>
 <canvas width="1200" height="800" tabindex="0" aria-label="${t("Fly with arrows or drag", "Leť šípkami alebo ťahaním")}"></canvas>
 <p role="status"></p><footer><button id="guide"></button><button id="pause"></button><button id="reset">↺ ${t("Reset", "Odznova")}</button><button id="frame"></button><button id="snap" hidden>${t("Take photograph", "Odfotiť")}</button></footer>
 <aside hidden><h2>${t("River map", "Mapa rieky")}</h2><svg viewBox="0 0 480 95" aria-hidden="true"><path d="M0 56Q130 -4 230 51T480 38" stroke="#77a99b" stroke-width="32" fill="none"/><g fill="#b63d26"><circle cx="76" cy="33" r="10"/><circle cx="230" cy="51" r="10"/><circle cx="411" cy="70" r="10"/></g></svg><button id="back">${t("Heron", "Volavka")}</button> <a href="./${sk?"sk/":""}work/kraft/">${"KRAFT"}</a> · <a href="./${sk?"sk/":""}play/signal-room/">${"Signal Room"}</a></aside>
 <article hidden><img alt="The Heron · Bratislava"><a download="The-Heron-Bratislava.png">${t("Save postcard", "Uložiť pohľadnicu")}</a> · <a href="./${sk?"sk/":""}work/viewpoints/">${t("How viewpoints work", "Ako fungujú pohľady")}</a> <button id="return">${t("Return", "Späť")}</button></article>`;
  const get = (id: string) =>
    dialog.querySelector<HTMLButtonElement>("#" + id)!;
  const canvas = dialog.querySelector("canvas")!,
    c = canvas.getContext("2d")!,
    map = dialog.querySelector("aside")!,
    card = dialog.querySelector("article")!,
    msg = dialog.querySelector("p")!;
  const image = (src: string) => {
    const a = new Image();
    a.src = src;
    return a;
  };
  const land = image("./danube.svg"),
    ship = image(
      "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(wrap(craft(600, 631))),
    );
  const paths = pieces.map(([d, path]) => ({ d, path: new Path2D(path) }));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let p: Pose = { ...start },
    guide = true,
    paused = reduced,
    hold = 0,
    locked = false,
    zoom = 1,
    used = false,
    last = 0,
    raf = 0,
    water = 0,
    drag: number[] | null = null;
  const keys = new Set<string>(),
    limit = (x: number, n: number) => Math.max(-n, Math.min(n, x));
  const stop = () => {
    cancelAnimationFrame(raf);
    keys.clear();
    drag = null;
  };
  const update = () => {
    get("guide").textContent = guide
      ? t("Steer manually", "Riadiť ručne")
      : t("Guide me", "Asistovaný let");
    get("pause").textContent = paused
      ? t("Resume", "Pokračovať")
      : t("Pause", "Pauza");
    get("frame").textContent =
      zoom === 1 ? t("Closer frame", "Priblížiť") : t("Wide frame", "Oddialiť");
    get("snap").hidden = !locked;
    msg.textContent = paused
      ? t(
          "Paused · Resume or choose a still view.",
          "Pauza · Pokračuj alebo vyber statický pohľad.",
        )
      : locked
        ? t("The Heron · Hold this view.", "Volavka · Tu sa krídlo spojilo.")
        : !used
          ? t(
              "Glide for 18 seconds or steer with arrows / drag.",
              "Plachti 18 sekúnd alebo riaď šípkami či ťahaním.",
            )
          : guide
            ? t("Following the river…", "Let po rieke…")
            : t(
                "Align the wing or choose Guide me.",
                "Zarovnaj krídlo alebo zapni asistovaný let.",
              );
  };
  function draw(ink = false) {
    c.save();
    c.fillStyle = "#efe2c7";
    c.fillRect(0, 0, 1200, 800);
    c.translate(600, 400);
    c.scale(zoom, zoom);
    c.translate(-600, -400);
    const sx = (p.x + 6) * -6 + (p.yaw + 0.31) * 75;
    c.drawImage(land, -60 + sx, -28 + p.y * 5, 1320, 853);
    c.fillStyle = "#ffe2a978";
    for (let i = 0; i < 38; i++)
      c.fillRect(
        ((i * 177 + water * ((i % 4) + 1)) % 1250) - 50,
        485 + i * 8,
        12 + i * 0.85,
        1.3,
      );
    for (const { d, path } of paths) {
      c.save();
      const [s, u, v] = projection(p, d);
      c.translate(u, v);
      c.scale(s, s);
      c.lineJoin = "round";
      c.lineCap = "round";
      c.strokeStyle = "#142d26";
      c.lineWidth = ink ? 8 : 11;
      c.stroke(path);
      if (!ink) {
        c.strokeStyle = "#ba582d";
        c.lineWidth = 6;
        c.stroke(path);
        c.translate(0, -2);
        c.strokeStyle = "#ffdc9c";
        c.lineWidth = 2;
        c.stroke(path);
      }
      c.restore();
    }
    c.restore();
    if (!ink && p.z < -0.4) {
      c.save();
      c.globalAlpha = Math.min(1, (-p.z - 0.4) / 1.6);
      c.translate(600, 630 + Math.sin(water * 0.07) * 5);
      c.rotate((p.yaw - p.x * 0.052) * 0.32);
      c.drawImage(ship, -600, -630);
      c.restore();
    }
  }
  function tick(now: number) {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    const axis = (a: string, b: string) =>
      Number(keys.has(a)) - Number(keys.has(b));
    if (!paused) {
      water += dt * 13;
      if (guide) {
        const step = (v: number, speed: number) =>
          Math.sign(v) * Math.max(0, Math.abs(v) - speed * dt);
        p.x = step(p.x, 0.34);
        p.y = step(p.y, 0.06);
        p.z = step(p.z, 0.45);
        p.yaw = step(p.yaw, 0.0175);
      } else {
        p.x = limit(p.x + axis("right", "left") * dt * 2, 8);
        p.y = limit(p.y + axis("up", "down") * dt * 1.3, 2);
        p.z = Math.min(0, p.z + dt * 0.56);
        p.yaw += (p.x * 0.052 - p.yaw) * Math.min(1, dt * 4);
        if (
          Math.abs(p.x) < 0.45 &&
          Math.abs(p.y) < 0.38 &&
          !keys.size &&
          !drag
        ) {
          p.x *= Math.exp(-dt * 3);
          p.y *= Math.exp(-dt * 3);
        }
      }
    }
    const aligned =
      Math.abs(p.x) < 0.16 &&
      Math.abs(p.y) < 0.13 &&
      Math.abs(p.yaw) < 0.023 &&
      Math.abs(p.z) < 0.22;
    hold = aligned ? hold + dt : 0;
    if (locked !== hold > 0.4) {
      locked = hold > 0.4;
      update();
    }
    draw();
    raf = requestAnimationFrame(tick);
  }
  let loaded = false;
  const run = () => {
    stop();
    last = 0;
    if (loaded && dialog.open && !document.hidden && map.hidden && card.hidden)
      raf = requestAnimationFrame(tick);
  };
  const manual = () => {
    guide = false;
    used = true;
    paused = false;
    update();
  };
  const key = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase(),
      dir =
        (
          { w: "up", a: "left", s: "down", d: "right" } as Record<
            string,
            string
          >
        )[k] || k.replace("arrow", "");
    if (
      !map.hidden ||
      !card.hidden ||
      !["up", "down", "right", "left"].includes(dir)
    )
      return;
    e.preventDefault();
    if (e.type === "keydown") {
      manual();
      keys.add(dir);
    } else keys.delete(dir);
  };
  dialog.onkeydown = dialog.onkeyup = key;
  canvas.onpointerdown = (e) => {
    manual();
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, p.x, p.y];
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    p.x = limit(drag[2] + ((e.clientX - drag[0]) / canvas.clientWidth) * 13, 8);
    p.y = limit(drag[3] - ((e.clientY - drag[1]) / canvas.clientHeight) * 5, 2);
  };
  canvas.onlostpointercapture = () => (drag = null);
  get("guide").onclick = () => {
    guide = !guide;
    used = true;
    paused = false;
    update();
  };
  get("pause").onclick = () => {
    paused = !paused;
    update();
  };
  get("reset").onclick = () => {
    p = { ...start };
    locked = false;
    paused = reduced;
    guide = true;
    hold = 0;
    update();
  };
  const stills = document.createElement("div");
  stills.className = "still-controls";
  for (const x of [-4, 0, 4]) {
    const b = document.createElement("button");
    b.textContent = x === 0 ? t("Camera · 0 m", "Kamera · 0 m") : x + " m";
    b.onclick = () => {
      p = { ...solution, x, yaw: x * 0.052 };
      paused = true;
      guide = false;
      used = true;
      hold = 0;
      locked = false;
      update();
    };
    stills.append(b);
  }
  dialog.querySelector("footer")!.after(stills);
  get("frame").onclick = () => {
    zoom = zoom === 1 ? 1.26 : 1;
    update();
  };
  get("exit").onclick = () => dialog.close();
  get("map").onclick = () => {
    map.hidden = !map.hidden;
    run();
    if (!map.hidden) get("back").focus();
  };
  get("back").onclick = () => {
    map.hidden = true;
    run();
    canvas.focus();
  };
  dialog
    .querySelectorAll("a:not([download])")
    .forEach((a) => a.addEventListener("click", () => dialog.close()));
  get("snap").onclick = () => {
    if (!locked) return;
    stop();
    draw(true);
    const out = document.createElement("canvas");
    out.width = 1280;
    out.height = 956;
    const ctx = out.getContext("2d")!;
    ctx.fillStyle = "#f3ede0";
    ctx.fillRect(0, 0, 1280, 956);
    ctx.drawImage(canvas, 40, 40);
    ctx.fillStyle = "#182520";
    ctx.font = "italic 52px Georgia";
    ctx.fillText("The Heron · Bratislava", 45, 918);
    ctx.font = "23px sans-serif";
    ctx.fillText("JAROSLAV VENJARSKI   /   48°08′ N", 815, 911);
    card.querySelector("img")!.src = card.querySelector("a")!.href =
      out.toDataURL("image/png");
    card.hidden = false;
    get("return").focus();
  };
  get("return").onclick = () => {
    card.hidden = true;
    run();
    get("snap").focus();
  };
  document.addEventListener("visibilitychange", run);
  window.addEventListener("blur", stop);
  window.addEventListener("focus", run);
  dialog.onclose = () => {
    stop();
    document.removeEventListener("visibilitychange", run);
    window.removeEventListener("blur", stop);
    window.removeEventListener("focus", run);
    dialog.replaceChildren();
  };
  update();
  dialog.showModal();
  canvas.focus();
  try {
    await Promise.all([ship.decode(), land.decode()]);
    loaded = true;
    run();
  } catch {
    dialog.close();
    location.hash = "angles";
  }
}
