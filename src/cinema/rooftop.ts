// Project a perforated contact print as narrow strips along a moving wave.
function negative(photo: HTMLImageElement) {
  const film = document.createElement("canvas");
  film.width = 900;
  film.height = 160;
  const g = film.getContext("2d")!;
  g.fillStyle = "#952e0b";
  g.fillRect(0, 0, 900, 160);
  const crops =
    photo.naturalHeight > photo.naturalWidth
      ? [
          [488, 683, 170, 135],
          [400, 676, 200, 148],
          [58, 480, 335, 340],
          [609, 480, 258, 229],
          [398, 707, 254, 182],
        ]
      : [
          [1035, 334, 220, 165],
          [726, 356, 284, 190],
          [126, 109, 568, 444],
          [1208, 190, 420, 310],
          [681, 361, 484, 300],
        ];
  for (let i = 0; i < 5; i++) {
    const [x, y, w, h] = crops[i];
    g.filter = "sepia(1) contrast(1.45) brightness(1.46)";
    g.drawImage(photo, x, y, w, h, 4 + i * 180, 20, 172, 120);
  }
  g.filter = "none";
  g.globalCompositeOperation = "multiply";
  g.fillStyle = "#ff9a42";
  g.fillRect(0, 0, 900, 160);
  g.globalCompositeOperation = "screen";
  g.fillStyle = "#5e1d09";
  g.fillRect(0, 0, 900, 160);
  const sheen = g.createLinearGradient(0, 0, 900, 0);
  [
    "#000",
    "#ff9d45",
    "#000",
    "#000",
    "#bf6a22",
    "#000",
    "#ffa238",
    "#000",
  ].forEach((a, i) => sheen.addColorStop(i / 7, a));
  g.fillStyle = sheen;
  g.fillRect(0, 0, 900, 160);
  for (let x = 3; x < 900; x += 20)
    for (const y of [4, 144]) g.clearRect(x, y, 11, 12);
  return film;
}

export function rooftop(sk: boolean) {
  const hero = document.querySelector<HTMLElement>(".cinemascope")!;
  const jaro = hero.querySelector<HTMLElement>(".jaro")!;
  const link = hero.querySelector<HTMLAnchorElement>(".projectionist")!;
  const button = hero.querySelector<HTMLButtonElement>("#still")!;
  const ribbon = hero.querySelector("canvas")!;
  const c = ribbon.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let parked = reduced.matches,
    visible = true,
    id = 0,
    clock = 0,
    last = 0,
    film: HTMLCanvasElement | undefined;
  const photo = hero.querySelector("picture img") as HTMLImageElement;
  // Don't start the catch until the projectionist can be painted.
  let actorReady = false;
  const sprite = new Image();
  sprite.src = "./companion/jaro.webp";
  sprite
    .decode()
    .then(() => (actorReady = true))
    .catch(() => (actorReady = true));
  function memory() {
    try {
      const poster = sessionStorage.getItem("jv:still");
      if (poster?.startsWith("data:image/jpeg;base64,"))
        hero.querySelector<HTMLElement>(".memory")!.style.backgroundImage =
          'url("' + poster + '")';
    } catch {
      /* storage can be disabled */
    }
  }
  memory();
  function draw(now: number) {
    cancelAnimationFrame(id);
    const running = visible && !document.hidden && !parked;
    if (last && running && film && actorReady)
      clock += Math.min(70, now - last);
    last = running ? now : 0;
    const cycle = clock % 12500,
      alt = Math.floor(clock / 12500) % 2;
    const clamp = (a: number) => Math.max(0, Math.min(1, a));
    const f = clamp((cycle - 1750) / 3360),
      ease = f * f * (3 - 2 * f),
      reset = clamp((cycle - 6700) / 3100);
    const scale = 1 - ease * 0.82;
    ribbon.style.zIndex = cycle > 3600 && cycle < 6200 ? "3" : "1";
    ribbon.style.opacity = String(
      1 - clamp((cycle - 5300) / 600) + clamp((cycle - 6700) / 1750),
    );
    ribbon.style.transform = `translate(${reset ? -156 * (1 - reset) ** 2 : (photo.naturalHeight > photo.naturalWidth ? 34 : 65) * ease}%,${reset ? 0 : (photo.naturalHeight > photo.naturalWidth ? 145 : 119) * ease}%) scale(${reset ? 1 : scale}) rotate(${ease && !reset ? (alt ? -18 : 22) * ease : -2}deg)`;
    if (film) {
      c.clearRect(0, 0, 1000, 320);
      for (let x = 0; x < 900; x += 2) {
        const u = x / 900;
        const turn = Math.cos(
          f * Math.PI * 2 + Math.sin(f * Math.PI) * (u - 0.5) * 3,
        );
        const curl = Math.sin(
          u * 8.6 + 1 + Math.sin(clock * 0.0016) * (alt ? 0.8 : 0.48),
        );
        const y = 154 + 44 * curl + u * 52 - 27;
        const h = (148 + curl * 12) * turn * Math.min(1, u * 5, (1 - u) * 7);
        if (h < 0) c.setTransform(1, 0, 0, -1, 0, y * 2);
        c.drawImage(
          film,
          x,
          0,
          2,
          160,
          50 + x,
          y - Math.abs(h) / 2,
          2.4,
          Math.abs(h),
        );
        if (h < 0) c.resetTransform();
      }
    }
    let row = 0,
      col = Math.floor(clock / 210) % 6;
    if (cycle > 1970 && cycle < 4410) {
      row = 2;
      col = Math.floor(cycle / 150) % 8;
    }
    if (cycle >= 4410 && cycle < 5300) {
      row = 4;
      col = Math.min(4, Math.floor((cycle - 4410) / 170));
    }
    if (cycle >= 5300 && cycle < 6200) {
      row = 3;
      col = Math.floor(cycle / 165) % 4;
    }
    jaro.style.backgroundPosition = `${(col / 7) * 100}% ${row * 10}%`;
    jaro.style.transform = `translate(${-Math.sin(f * Math.PI) * 21}%,${row === 4 ? -14 * Math.sin(((cycle - 4410) / 890) * Math.PI) : 0}%)`;
    hero.style.setProperty("--glint", String(Math.sin(f * Math.PI) ** 6));
    if (running) id = requestAnimationFrame(draw);
  }
  function update() {
    button.hidden = false;
    button.textContent = parked ? "▶" : "Ⅱ";
    button.setAttribute(
      "aria-label",
      parked
        ? sk
          ? "Spustiť pohyb"
          : "Start motion"
        : sk
          ? "Pozastaviť pohyb"
          : "Pause motion",
    );
    draw(performance.now());
  }
  photo.onload = () => {
    film = negative(photo);
    update();
  };
  if (photo.complete && photo.naturalWidth) film = negative(photo);
  button.onclick = () => {
    parked = !parked;
    update();
  };
  reduced.onchange = () => {
    parked = reduced.matches;
    update();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(hero);
  document.addEventListener("visibilitychange", update);
  window.addEventListener("pagehide", () => {
    cancelAnimationFrame(id);
    last = 0;
  });
  window.addEventListener("pageshow", () => {
    hero.classList.remove("opening");
    memory();
    update();
  });
  for (const a of [link, hero.querySelector<HTMLAnchorElement>(".ticket")!]) {
    a.onclick = (e) => {
      if (
        reduced.matches ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      )
        return;
      e.preventDefault();
      if (hero.classList.contains("opening")) return;
      hero.classList.add("opening");
      window.setTimeout(() => location.assign(a.href), 340);
    };
  }
  update();
}
