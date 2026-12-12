type Translate = (en: string, sk: string) => string;

export function frontispiece(t: Translate, link: (p: string) => string) {
  return `<section class="frontispiece">
    <div class="intro-rail"><span><i></i>${t("Open to research & project collaboration", "Otvorený výskumnej aj projektovej spolupráci")}</span><span>48°09′ N &nbsp; 17°07′ E</span></div>
    <div class="opening-spread">
      <div class="byline">
        <p class="eyebrow"><span class="index-square">JV</span> ${t("Research portfolio", "Výskumné portfólio")} &nbsp;/&nbsp; Bratislava</p>
        <h1>Jaroslav<br><em>Venjarski</em><b>.</b></h1>
        <p class="statement">${t("I turn images and signals into working prototypes, from matching details across cameras to creating new viewpoints.", "Z obrazov a signálov staviam prototypy: párujem detaily medzi zábermi a vytváram pohľady z miest, kde kamera nestála.")}</p>
        <p class="affil">${t("Computer vision researcher & educator", "Výskumník a pedagóg v oblasti počítačového videnia")}<br>FEI STU · Bratislava</p>
        <div class="opening-actions"><a class="action-solid" href="${link("work")}">${t("Explore my work", "Preskúmať výskum")} <span>↗</span></a><a href="${link("contact")}">${t("Work with me", "Spolupracujme")} <span>→</span></a></div>
      </div>
      <figure class="specimen" aria-labelledby="sample-title">
        <div class="sample-head"><span>FIG. 01 <i></i> ${t("Vision study", "Obrazová štúdia")}</span><span>HiRISE / PIA22512</span></div>
        <div class="sample-stage">
          <img width="1250" height="781" src="./lyot-dune.webp" alt="${t("A turquoise dune among the smaller ridges of Lyot Crater on Mars, in enhanced colour.", "Tyrkysová duna medzi menšími hrebeňmi v kráteri Lyot na Marse, v zvýraznených farbách.")}" fetchpriority="high">
          <canvas hidden aria-hidden="true"></canvas>
          <div class="sample-marks" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <div class="sample-split" hidden aria-hidden="true"><b>‹ ›</b></div>
          <input hidden class="sample-input" type="range" min="0" max="100" value="65" aria-label="${t("Wipe between the photograph and detected edges", "Porovnať fotografiu a detegované hrany")}">
          <span class="sample-scale" aria-hidden="true">01—A / MARS</span>
        </div>
        <figcaption><div><span class="eyebrow">${t("Interactive plate", "Interaktívna snímka")} / 01</span><strong id="sample-title">${t("Reading the surface.", "Čítanie povrchu.")}</strong></div><div class="sample-help" hidden><span>↔</span> ${t("Drag to trace edges", "Potiahni a odhaľ hrany")}</div></figcaption>
        <div class="plate-tools" hidden role="group" aria-label="${t("Choose an image filter", "Vybrať obrazový filter")}"><button type="button" data-filter="edges" aria-pressed="true">${t("01 / Edges", "01 / Hrany")}</button><button type="button" data-filter="tone" aria-pressed="false">${t("02 / Tone map", "02 / Jasová mapa")}</button></div>
        <a class="credit" href="https://science.nasa.gov/photojournal/once-in-a-blue-dune/">${t("Image", "Snímka")}: NASA/JPL-Caltech/University of Arizona ↗</a>
      </figure>
    </div>
    <div class="subjects"><span>01 &nbsp; ${t("Computer vision", "Počítačové videnie")}</span><span>02 &nbsp; ${t("Signal processing", "Spracovanie signálov")}</span><span>03 &nbsp; ${t("Research engineering", "Výskumný vývoj")}</span></div>
  </section>`;
}
export function editionSwitch(t: Translate) {
  return `<button hidden type="button" class="theme-switch" aria-label="${t("Dark mode", "Tmavý režim")}" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg><span data-light>${t("Light", "Svetlý")}</span><span data-dark>${t("Dark", "Tmavý")}</span></button>`;
}
