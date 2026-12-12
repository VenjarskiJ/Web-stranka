// A short audiovisual memory game. No microphone, recordings or network.
export function echo(
  deck: HTMLElement,
  sk: boolean,
  sing: (i: number) => void,
) {
  const get = <T extends HTMLElement = HTMLElement>(s: string) =>
    deck.querySelector<T>(s)!;
  const t = (en: string, sl: string) => (sk ? sl : en);
  const pilot = get(".pilot"),
    game = get(".ear-game"),
    toggle = get(".echo-mode"),
    play = get<HTMLButtonElement>(".listen"),
    result = get(".game-status"),
    status = get(".flight-status");
  const pads = [...game.querySelectorAll<HTMLButtonElement>("[data-pad]")];
  const timers = new Set<number>();
  let pattern: number[] = [],
    cursor = 0,
    mode: "ready" | "listen" | "reply" | "won" = "ready";
  const wait = (delay: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, delay);
    timers.add(id);
  };
  function clear() {
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
    pads.forEach((b) => b.classList.remove("lit"));
    play.disabled = false;
  }
  const next = () => {
    const last = pattern.at(-1) ?? 0;
    pattern.push((last + 1 + Math.floor(Math.random() * 3)) % 4);
  };
  function light(i: number) {
    const b = pads[i];
    b.classList.add("lit");
    sing(i);
    wait(360, () => b.classList.remove("lit"));
  }
  function listen() {
    clear();
    if (mode === "won") pattern = [];
    while (pattern.length < 3) next();
    // A disabled play button loses keyboard focus. Keep the ASDF controls
    // scoped to the game without stealing keys from the rest of the page.
    if (document.activeElement === play)
      get("h2").focus({ preventScroll: true });
    cursor = 0;
    mode = "listen";
    play.disabled = true;
    result.textContent =
      t("Watch the lights", "Sleduj svetlá") +
      " · " +
      (pattern.length - 2) +
      " / 3";
    pattern.forEach((v, i) => wait(310 + 620 * i, () => light(v)));
    wait(250 + 620 * pattern.length, () => {
      mode = "reply";
      play.disabled = false;
      play.textContent = t("Replay", "Zopakovať") + " ↻";
      result.textContent =
        t("Your turn", "Teraz ty") + " · 0 / " + pattern.length;
    });
  }
  function tap(i: number) {
    if (mode === "listen") return;
    light(i);
    if (mode !== "reply") return;
    if (pattern[cursor] !== i) {
      cursor = 0;
      result.textContent = t(
        "Try from the beginning, or replay the pattern.",
        "Skús to od začiatku alebo si vzor prehraj znova.",
      );
      return;
    }
    cursor++;
    result.textContent =
      t("Your turn", "Teraz ty") + " · " + cursor + " / " + pattern.length;
    if (cursor !== pattern.length) return;
    if (pattern.length === 5) {
      mode = "won";
      play.textContent = t("New melody", "Nová melódia") + " ↻";
      result.textContent = t(
        "Perfect echo! Pad F plays twice the frequency of pad A: an octave.",
        "Výborne! Kláves F hrá na dvojnásobnej frekvencii oproti klávesu A. To je oktáva.",
      );
      [0, 1, 2, 3].forEach((v, j) => wait(440 + j * 130, () => light(v)));
      return;
    }
    result.textContent = t("Right! One more note…", "Správne! Pridám tón…");
    mode = "listen";
    play.disabled = true;
    next();
    wait(980, listen);
  }
  function change(show: boolean) {
    clear();
    pattern = [];
    cursor = 0;
    mode = "ready";
    deck.classList.toggle("echoing", show);
    toggle.setAttribute("aria-pressed", String(show));
    game.hidden = !show;
    pilot.hidden = show;
    status.hidden = show;
    play.textContent = t("Play pattern", "Prehrať vzor") + " ▶";
    result.textContent = t(
      "Play freely or start a three-round challenge.",
      "Hraj voľne alebo začni výzvu na tri kolá.",
    );
    const dest = show ? get("h2") : toggle;
    dest.focus({ preventScroll: true });
    const small = matchMedia("(max-width: 800px)").matches;
    if (small) deck.scrollIntoView({ block: "start", behavior: "instant" });
  }
  toggle.onclick = () => change(game.hidden);
  get(".exit-echo").onclick = () => change(false);
  play.onclick = listen;
  pads.forEach((b, i) => (b.onclick = () => tap(i)));
  deck.addEventListener("keydown", (e) => {
    if (game.hidden || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") {
      change(false);
      return;
    }
    const index = ["KeyA", "KeyS", "KeyD", "KeyF"].indexOf(e.code);
    if (index >= 0) {
      e.preventDefault();
      tap(index);
    }
  });
  function interrupt() {
    if (game.hidden) return;
    clear();
    mode = "ready";
    result.textContent = t(
      "Paused. Replay when ready.",
      "Pauza. Prehraj si vzor, keď budeš pripravený.",
    );
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) interrupt();
  });
  window.addEventListener("pagehide", interrupt);
  return interrupt;
}
