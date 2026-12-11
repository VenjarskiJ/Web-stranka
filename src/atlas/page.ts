import { identity } from "../content/site";
import { publications, works } from "../content/papers";
import { bird, craft, landscape, solution, start, wrap } from "./scene";
const water = landscape();
export const plates: Record<string, string> = {
  "danube.svg": wrap(water),
  "cover.svg": wrap(
    '<g transform="translate(-60 -33) scale(1.1 1.06625)">' +
      water +
      "</g>" +
      bird(start) +
      craft(600, 631),
  ),
};
for (const x of [-4, 0, 4])
  plates["angle" + x + ".svg"] = wrap(
    water + bird({ ...solution, x, yaw: x * 0.052 }),
  );
export function page(sk = false) {
  const t = (a: string, b: string) => (sk ? b : a);
  const labels = [
    t(
      "Find the same detail in two photographs.",
      "Nájdi rovnaký detail na dvoch snímkach.",
    ),
    t(
      "What would a camera between two cameras see?",
      "Čo by videla kamera medzi dvoma kamerami?",
    ),
    t(
      "Where should two views meet when objects are at different depths?",
      "Kde spojiť zábery, keď sú predmety v rôznych hĺbkach?",
    ),
  ];
  const details = [
    t(
      "KRAFT adjusts detection thresholds and compares small image patches using Q-NCC. It targets short distances between cameras; a match in a close stereo pair does not establish accuracy across wide baselines.",
      "KRAFT upravuje prahy detekcie a porovnáva malé výrezy pomocou Q-NCC. Zameriava sa na blízke kamery; výsledky nemožno priamo preniesť na veľké rozstupy.",
    ),
    t(
      "Novel view synthesis estimates an unseen image from captured views. In our study, corresponding facial landmarks guide triangular image warps. Occluded details remain a challenge.",
      "Plastika zámerne zarovnáva existujúce hrany. Syntéza pohľadov naopak odhaduje nevidený obraz zo snímok. V štúdii riadia deformáciu trojuholníkov zodpovedajúce body tváre. Zakryté detaily zostávajú výzvou.",
    ),
    t(
      "A nearby railing shifts more than the opposite bank. We compared classical stitching with layered depth images to investigate this parallax. Depth discontinuities make a single seam difficult.",
      "Blízke zábradlie sa posunie viac než vzdialený breh. Porovnávali sme klasické skladanie s vrstvovými hĺbkovými obrazmi. Na hraniciach hĺbok je ťažké nájsť jeden vhodný šev.",
    ),
  ];
  const nav = t("Publications", "Publikácie"),
    contact = t("Contact", "Kontakt"),
    work = t("Selected work", "Vybrané práce"),
    fly = t("Take flight", "Vzlietnuť");
  return `<div class="atlas"><header class="mast"><a class="monogram" href="#top">JV<span>.</span></a><a href="#research">${work}</a><a href="#publications">${nav}</a><a href="#contact">${contact}</a><a id="language" href="${sk ? "./" : "sk.html"}">${sk ? "EN" : "SK"}</a></header>
 <main id="top"><section class="cover"><div><small>01 / Bratislava &nbsp; · &nbsp; 48°08′ N</small><h1>Jaroslav<br>Venjarski</h1><p>${t("I study how cameras see the world between viewpoints.", "Skúmam, ako kamery vidia svet medzi dvoma pohľadmi.")}</p><div class="choices"><a href="#research">${work} ↓</a></div></div>
 <figure><img src="./${identity.portrait.file}" alt="Jaroslav Venjarski" width="550" height="567"/></figure></section>
 <section id="angles"><small>02 / ${t("An optical illusion · illustration", "Optická ilúzia · ilustrácia")}</small><h2>${t("One heron, three views.", "Jedna volavka, tri pohľady.")}</h2><p>${t("Only one viewpoint joins the scattered metal rails into a wing. Choose a view or fly there.", "Len z jedného miesta sa kovové dielce spoja do krídla. Vyber pohľad alebo tam doleť.")}</p>
 <div class="triptych">${[-4, 0, 4].map((x, i) => `<a href="./angle${x}.svg"><img loading="lazy" src="./angle${x}.svg" width="1200" height="800" alt="${["−4 m", "0 m", "+4 m"][i]}">0${i + 1} / ${["−4 m", "0 m", "+4 m"][i]}</a>`).join("")}</div> <a href="viewpoints.html">${t("How viewpoints work", "Ako fungujú pohľady")} →</a></section>
 <section id="research"><small>03 / ${t("Research", "Výskum")}</small><h2>${work}</h2>
 ${works
   .map(
     (
       { id, paper, title },
       i,
     ) => `<article id="${id}" class="study"><div><small>${publications[paper].year} / 0${i + 1}</small><h3><a href="${id}.html">${title} ↗</a></h3><p>${labels[i]}</p><p>${details[i]}</p><a href="${publications[paper].url}">${publications[paper].venue} ↗</a></div>
 <div data-study><img loading="lazy" src="${['./jaroslav-venjarski-portrait.png','./avatar/view-02.webp','./danube.svg'][i]}" alt="${title}"/></div></article>`,
   )
   .join("")}</section>
 <section id="publications"><small>04 / 2022—2026</small><h2>${nav}</h2>${publications.map((p, i) => `<article class="paper"><small>${p.year}</small><div><h3><a href="${p.url}">${p.title} ↗</a></h3><p>${p.authors}</p><span>${p.venue} · pp. ${["54–71", "105–108", "113–116", "1–5", "175–178"][i]}</span></div><div><a href="${p.url}">DOI ↗</a> ${i === 0 ? '<a href="https://www.researchgate.net/publication/399171851_KRAFT_Keypoint_Robust_and_Adaptive_Feature_Tracking">' + t("Full text", "Plný text") + " ↗</a>" : ""} <button class="copy">${t("Copy citation", "Kopírovať citáciu")}</button></div></article>`).join("")}</section>
 <section id="about"><img loading="lazy" width="550" height="567" src="./${identity.portrait.file}" alt="${identity.name}"><div id="skills"><small>06 / FEI STU · Bratislava</small><h2>${t("About & teaching", "O mne a výučbe")}</h2><p>${t("I’m a computer vision researcher and educator at the Slovak University of Technology in Bratislava. I work on 3D reconstruction, novel views and signal processing.", "Na Slovenskej technickej univerzite v Bratislave sa venujem počítačovému videniu, 3D rekonštrukcii, syntéze pohľadov a spracovaniu signálov.")}</p><p>${t("In Digital Signal Processing 1 and 2, I teach how a recording becomes a spectrum and what a filter does to its sound.", "Na predmetoch Číslicové spracovanie signálov 1 a 2 učím, ako z nahrávky získať spektrum a ako filter zmení zvuk.")}</p><a href="${identity.profiles[0]}">ResearchGate ↗</a> · <a href="${identity.profiles[1]}">ORCID ↗</a> · <a href="https://www.fei.stuba.sk/dokumenty/docs/Obhaj._dp/2026/Venjarski.pdf">PhD ↗</a></div></section>
 <section id="contact"><small>07 / ${contact}</small><h2>${t("Have a research question or a project in mind?", "Máš výskumnú otázku alebo nápad na projekt?")}</h2><a href="mailto:${identity.email}">${identity.email} ↗</a></section></main>
 <dialog id="flight"></dialog></div>`;
}
