type Translate = (en: string, sk: string) => string;

import { works } from "../content/papers";

export function frontispiece(t: Translate, link: (p: string) => string) {
  const tiles = [
    [t("Match", "Body"), "./prism-swift.webp"],
    [t("View", "Pohľad"), "./portrait-preview.webp"],
    [t("Depth", "Hĺbka"), "./danube.svg"],
  ];
  return `<section class="flight-deck">
  <canvas class="stream" aria-hidden="true"></canvas>
  <div class="deck-shell">
    <div class="pilot">
      <div class="live-status"><i></i>${t("Open to research & project collaboration", "Otvorený výskumnej aj projektovej spolupráci")}</div>
      <h1>Jaroslav<br><span>Venjarski</span></h1>
      <p class="role">${t("Computer vision researcher & educator", "Počítačové videnie · výskum a výučba")}</p>
      <p class="story">${t("At STU Bratislava, I turn camera images into 3D views. One question drives my work: can a video call feel like sitting across the table?", "Na FEI STU v Bratislave skúmam, ako z bežných záberov vytvoriť priestorový obraz. Chcem, aby sme sa aj pri videohovore mohli pozrieť jeden druhému do očí.")}</p>
      <div class="opening-actions"><a class="action-solid" href="${link("work")}">${t("Explore my work", "Môj výskum")} <span>↗</span></a><a href="${link("contact")}">${t("Work with me", "Spolupracujme")} <span>→</span></a></div>
    </div>
    <div class="ear-game" hidden>
      <span class="game-label">${t("Sound memory · signal processing", "Zvuková pamäť · spracovanie signálov")}</span>
      <h2 tabindex="-1">${t("Echo flight", "Ozvena")}</h2>
      <p>${t("Repeat the sequence using the pads or keys A S D F. Turn on sound to hear each colour’s pitch, or just follow the lights.", "Zopakuj postupnosť tlačidlami alebo klávesmi A S D F. Zapni zvuk a vypočuj si tón každej farby alebo sleduj iba svetlá.")}</p>
      <div class="pads">${["A", "S", "D", "F"].map((letter, i) => `<button type="button" aria-keyshortcuts="${letter}" data-pad="${i}">${letter}<small>${[392, 494, 587, 784][i]} Hz</small></button>`).join("")}</div>
      <p class="game-status" role="status"></p>
      <div class="round-actions"><button type="button" class="listen">${t("Play pattern", "Prehrať vzor")} ▶</button><button type="button" class="exit-echo">← ${t("Portfolio", "Portfólio")}</button></div>
    </div>
    <div class="airspace" role="group" aria-label="${t("Flying research frames", "Lietajúce výskumné zábery")}">
      <div class="swift">
        <img src="./prism-swift.webp" alt="${t("Glass-winged hummingbird with a camera lens", "Kolibrík so sklenenými krídlami a objektívom")}" width="1160" height="1160" fetchpriority="high" draggable="false">
        <canvas aria-hidden="true" hidden></canvas>
      </div>
      <button type="button" class="take-shot" hidden aria-label="${t("Catch the next frame", "Chytiť ďalší záber")}"></button>
      ${tiles.map(([name, image], i) => `<a class="film-cell cell-${i}" href="${link("work/" + works[i].id)}" aria-label="${t("Catch frame", "Chytiť záber")} ${i + 1}: ${works[i].title}"><span class="cell-picture"><img src="${image}" alt="" draggable="false"><i></i></span><b>0${i + 1} · ${name}<span aria-hidden="true">+</span></b></a>`).join("")}
    </div>
    <div class="flight-strip" hidden>
      <div class="flight-status" aria-live="polite" aria-atomic="true">
        <span class="exposures">0 / 3</span>
        <span class="flight-prompt">${t("Catch a flying frame to reveal a project.", "Klikni na lietajúci záber a objav projekt.")}</span>
        <a class="shot-link" hidden></a>
      </div>
      <div class="deck-options">
        <button type="button" class="echo-mode" aria-pressed="false"><span>✦ ${t("Play Echo", "Hra Ozvena")}</span></button>
        <button type="button" class="sound-mode" hidden aria-pressed="false"><i aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></i><span>${t("Sound", "Zvuk")}</span></button>
        <button type="button" class="motion-mode"><i aria-hidden="true"></i><span>${t("Pause", "Pozastaviť")}</span></button>
      </div>
    </div>
  </div>
  </section>`;
}
export function darkroom(t: Translate, link: (p: string) => string) {
  return `<section class="sheet darkroom"><div class="room-copy">
     <small>${t("Try it · Image processing", "Vyskúšaj si · Spracovanie obrazu")}</small>
     <h2>${t("What does an edge look like?", "Čo vidí algoritmus na hrane?")}</h2>
     <p>${t("Look at the blue dune on Mars. Pull the divider across a ridge. The bright lines mark sharp changes in brightness, whether they come from a ridge, a shadow or simply a change in colour.", "Posuň deliacu čiaru cez modrú dunu na Marse. Svetlé čiary ukazujú prudké zmeny jasu. Môže ich spôsobiť hrebeň duny, ale aj obyčajný tieň.")}</p>
     <p>${t("Switch to the tone map. Now colour represents brightness, not height. That distinction matters when you’re trying to match the same patch across two cameras.", "Prepni na jasovú mapu. Farba teraz označuje jas, nie výšku. Práve preto sa pri hľadaní toho istého miesta na dvoch záberoch nedá spoľahnúť len na farbu.")}</p>
     <a class="lab-jump" href="${link("work/kraft")}">${t("How KRAFT matches points", "Ako KRAFT páruje body")} ↗</a>
  </div>
      <figure class="specimen" aria-labelledby="sample-title">
        <div class="sample-head"><span>HiRISE <i></i> ${t("Vision study", "Obrazová štúdia")}</span><span>PIA22512</span></div>
        <div class="sample-stage">
          <img width="1250" height="781" src="./lyot-dune.webp" alt="${t("A turquoise dune among the smaller ridges of Lyot Crater on Mars, in enhanced colour.", "Tyrkysová duna medzi menšími hrebeňmi v kráteri Lyot na Marse, v zvýraznených farbách.")}" loading="lazy">
          <canvas hidden aria-hidden="true"></canvas>
          <div class="sample-marks" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <div class="sample-split" hidden aria-hidden="true"><b>‹ ›</b></div>
          <input hidden class="sample-input" type="range" min="0" max="100" value="65" aria-label="${t("Wipe between the photograph and detected edges", "Porovnať fotografiu a detegované hrany")}">
          <span class="sample-scale" aria-hidden="true">01—A / MARS</span>
        </div>
        <figcaption><div><span class="eyebrow">${t("Sobel filter", "Sobelov filter")} / 01</span><strong id="sample-title">${t("Lyot Crater, Mars", "Kráter Lyot, Mars")}</strong></div><div class="sample-help" hidden><span>↔</span> ${t("Drag to trace edges", "Potiahni a odhaľ hrany")}</div></figcaption>
        <div class="plate-tools" hidden role="group" aria-label="${t("Choose an image filter", "Vybrať obrazový filter")}"><button type="button" data-filter="edges" aria-pressed="true">${t("01 / Edges", "01 / Hrany")}</button><button type="button" data-filter="tone" aria-pressed="false">${t("02 / Tone map", "02 / Jasová mapa")}</button></div>
        <a class="credit" href="https://science.nasa.gov/photojournal/once-in-a-blue-dune/">${t("Image", "Snímka")}: NASA/JPL-Caltech/University of Arizona ↗</a>
      </figure>
  </section>`;
}
export function editionSwitch(t: Translate) {
  return `<button hidden type="button" class="theme-switch" aria-label="${t("Dark mode", "Tmavý režim")}" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg><span data-light>${t("Light", "Svetlý")}</span><span data-dark>${t("Dark", "Tmavý")}</span></button>`;
}
