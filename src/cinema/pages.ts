import { identity as me } from "../content/site";
import { publications, works } from "../content/papers";

import { collaboration } from "./collaboration";
import { darkroom, frontispiece, editionSwitch } from "./field-guide";

const sections = ["work", "play", "about", "publications", "contact"];
const shows = [
  "rooftop-cinema",
  "missing-view",
  "signal-room",
  "camera-lab",
  "data-lab",
];
const showNames = [
  "Rooftop Cinema",
  "The Missing View",
  "Signal Room",
  "Camera Lab",
  "Signal Atlas",
];
export const paths = [
  "",
  ...sections,
  ...works.map((w) => "work/" + w.id),
  ...shows.map((s) => "play/" + s),
];
export const route = (path: string, sk = false) =>
  "./" + (sk ? "sk/" : "") + (path ? path + "/" : "");
const aliases: Record<string, string> = {
  "sk.html": "sk/",
  ...Object.fromEntries(
    works.map((w) => [w.id + ".html", "work/" + w.id + "/"]),
  ),
};
export const files = [
  ...paths
    .flatMap((p) => [
      p ? p + "/index.html" : "",
      "sk/" + (p ? p + "/" : "") + "index.html",
    ])
    .filter(Boolean),
  ...Object.keys(aliases),
  "404.html",
];
export function resolvePage(key: string) {
  const slug = (aliases[key] ?? key)
    .replace(/index\.html$/, "")
    .replace(/\/$/, "");
  return {
    path: key === "404.html" ? "404" : slug.replace(/^sk(\/|$)/, ""),
    sk: /^sk(\/|$)/.test(slug),
  };
}

export function render(path: string, sk: boolean) {
  const t = (en: string, sl: string) => (sk ? sl : en);
  const link = (p = "") => route(p, sk);
  const labels = sk
    ? ["Výskum", "Hry", "O mne", "Publikácie", "Kontakt"]
    : ["Work", "Play", "About", "Publications", "Contact"];
  const journal = [
    [
      t(
        "How do you recognise the same point twice?",
        "Ako spoznať ten istý bod dvakrát?",
      ),
      t(
        "A tiny change of viewpoint shifts every detail. KRAFT adapts the gradient threshold to local texture and compares candidate patches with Q-NCC to match points in closely spaced stereo images.",
        "Aj malá zmena pohľadu posunie každý detail. KRAFT prispôsobuje prah gradientu miestnej textúre a porovnáva výrezy pomocou Q-NCC pri párovaní bodov v blízkych stereo záberoch.",
      ),
      t(
        "With repeated patterns, several matches can look equally plausible. Our small-baseline tests don’t establish performance for widely separated cameras.",
        "Pri opakovanom vzore môže viacero párov vyzerať rovnako presvedčivo. Testy s malou základňou nedokazujú výkon pri veľkom odstupe kamier.",
      ),
    ],
    [
      t(
        "What would the camera in the middle see?",
        "Čo by videla kamera uprostred?",
      ),
      t(
        "On a video call, the lens is rarely where the other person’s eyes appear. We track facial landmarks in two views, triangulate the face in the image plane and warp each triangle towards a virtual camera.",
        "Pri videohovore je objektív málokedy na mieste, kde vidíme oči druhej osoby. V dvoch pohľadoch sledujeme body tváre, rozdelíme obraz na trojuholníky a deformujeme ich smerom k virtuálnej kamere.",
      ),
      t(
        "A triangle can move pixels, but it can’t recover a cheek hidden from both cameras. Occlusions and changes in expression are the difficult cases.",
        "Trojuholník vie premiestniť pixely, ale neobnoví líce skryté v oboch záberoch. Problémom sú zákryty aj zmeny výrazu.",
      ),
    ],
    [
      t(
        "Why does the railing break at the seam?",
        "Prečo sa zábradlie na šve láme?",
      ),
      t(
        "When a camera moves, a nearby railing appears to travel faster than the far bank. We compared classical stitching with layered depth images, which let us align near and distant surfaces separately.",
        "Pri pohybe kamery sa blízke zábradlie zdanlivo pohne rýchlejšie než druhý breh. Porovnávali sme klasické skladanie s vrstvami hĺbky, ktoré umožňujú samostatne zarovnať rôzne vzdialené povrchy.",
      ),
      t(
        "Depth edges matter most. A bad depth estimate can shift a thin object into the wrong layer and expose gaps.",
        "Na hranách záleží najviac. Chybný odhad hĺbky môže presunúť tenký objekt do nesprávnej vrstvy a odkryť medzery.",
      ),
    ],
  ];
  const descriptions = [
    t(
      "Fly a paper swallow. Catch three frames to make your own film.",
      "Leť s papierovou lastovičkou. Chyť tri políčka a vytvor vlastný film.",
    ),
    t(
      "Fly over the Danube. Line up the fragments to photograph a heron.",
      "Preleť nad Dunajom. Zarovnaj časti sochy a odfoť volavku.",
    ),
    t(
      "Pilot a helicopter and layer a beat with four synth pads.",
      "Pilotuj vrtuľník a vytvor rytmus na štyroch zvukových padoch.",
    ),
    t(
      "Move three cameras to reveal a hidden viewpoint.",
      "Rozmiestni tri kamery a odhaľ skrytý pohľad.",
    ),
    t(
      "Drag the nodes and explore the links between my research tools.",
      "Ťahaj uzly a preskúmaj prepojenia medzi nástrojmi môjho výskumu.",
    ),
  ];
  const i = works.findIndex((w) => path === "work/" + w.id);
  const j = shows.findIndex((s) => path === "play/" + s);
  const name =
    i >= 0
      ? works[i].title
      : j >= 0
        ? showNames[j]
        : (labels[sections.indexOf(path)] ?? (path ? "404" : me.name));
  const title = path
    ? name + " · " + me.name
    : sk
      ? "Jaroslav Venjarski · Počítačové videnie"
      : me.title;
  const description =
    i >= 0
      ? journal[i][1]
      : j >= 0
        ? descriptions[j]
        : t(
            me.description,
            "Jaroslav Venjarski – výskumník, pedagóg a vývojár v oblasti počítačového videnia, 3D technológií a spracovania signálov.",
          );
  const game = link("play/rooftop-cinema");
  const header = `<a class="skip" href="${path === "404" ? "./404.html" : link(path)}#content">${t("Skip to content", "Preskočiť na obsah")}</a>
 <nav class="marquee" aria-label="${t("Main", "Hlavná ponuka")}"><a class="sig" aria-label="Jaroslav Venjarski" href="${link()}"><b>JV<span>·</span></b><small>${me.name}</small></a>
 ${sections.map((s, k) => `<a ${path.split("/")[0] === s ? 'aria-current="page"' : ""} href="${link(s)}">${labels[k]}</a>`).join("")}
 <a class="language" lang="${sk ? "en" : "sk"}" href="${route(path === "404" ? "" : path, !sk)}">${sk ? "EN" : "SK"}</a>${editionSwitch(t)}</nav>`;
  const profiles = `<div class="refs"><a href="${me.profiles[0]}">ResearchGate ↗</a><a href="${me.profiles[1]}">ORCID ↗</a><a href="https://www.fei.stuba.sk/dokumenty/docs/Obhaj._dp/2026/Venjarski.pdf">${t("PhD thesis", "Dizertačná práca")} ↗</a></div>`;
  const ticket = `<a class="ticket" href="${game}"><span>${t("Play the short", "Zahraj si film")}</span></a>`;
  const screening = `<section class="cinemascope">
 <div class="set"><picture><source media="(max-aspect-ratio:4/5)" srcset="./rooftop-phone.webp"><img loading="lazy" src="./rooftop.webp" alt="${t("A swallow on a cinema screen above the rooftops of Bratislava.", "Lastovička na plátne nad strechami Bratislavy.")}"></picture>
 <div class="lamps"></div><div class="beam"></div><div class="memory"></div>
 <canvas id="ribbon" width="1000" height="320" aria-hidden="true"></canvas>
 <a class="projectionist" href="${game}" aria-label="${t("Play Rooftop Cinema with Jaro", "Zahraj si Strešné kino s Jarom")}"><i class="jaro"></i></a>
 <div class="shutter"></div></div>
 <div class="billing"><div><h2>Rooftop Cinema</h2><p>${t("After hours · An interactive short", "Po práci · Interaktívny krátky film")}</p></div>${ticket}</div>
 <button id="still" hidden type="button"></button></section>`;
  function plate(k: number) {
    // No old Orbit frames requested on the home page.
    return `<div class="proof proof-${k}" aria-hidden="true">
 ${
   k === 0
     ? `<div class="twins"><img loading="lazy" src="./portrait-preview.webp" alt=""><img loading="lazy" src="./portrait-preview.webp" alt=""></div><svg viewBox="0 0 360 200" preserveAspectRatio="none"><path d="M75 96L240 84M106 94L278 82M90 119L260 112M88 136L258 130" stroke="#ffe2a0" fill="none"/>${[
         [75, 96],
         [240, 84],
         [106, 94],
         [278, 82],
         [90, 119],
         [260, 112],
         [88, 136],
         [258, 130],
       ]
         .map(
           ([x, y]) =>
             `<circle cx="${x}" cy="${y}" r="3" fill="#ffb331" stroke="white"/>`,
         )
         .join("")}</svg>`
     : k === 1
       ? `<div class="view-rig">
         <img loading="lazy" src="./prism-swift.webp" alt="">
         <svg viewBox="0 0 360 200" fill="none" stroke-width="1.2">
          <path d="M37 168L178 58L323 168" stroke="#62eaff"/>
          <path d="M180 168V58" stroke="#ff9d98" stroke-dasharray="4 4"/>
          <path d="M37 168Q180 194 323 168" stroke="#93affb"/>
          ${[37, 180, 323].map((x, i) => `<g transform="translate(${x} 168) rotate(${(i - 1) * 43})" stroke="${i === 1 ? "#ff9d98" : "#62eaff"}" fill="#121442"><path d="M-8 -5L-18 -21H18L8 -5Z"/><rect x="-12" y="-6" width="24" height="14" rx="3"/><circle r="4" cy="1"/></g>`).join("")}
         </svg>
        </div>`
       : `<img loading="lazy" src="./danube.svg" alt=""><b></b><b></b><i></i>`
 }
 </div>`;
  }
  const heading = (k: number) => `<span>${works[k].title}</span>`;
  const intros = [
    t(
      "What makes a detail easy to recognise in two images? Pick an eye or a nose and follow it across two crops.",
      "Podľa čoho spoznáš ten istý detail na dvoch záberoch? Vyber oko alebo nos a sleduj jeho polohu v oboch výrezoch.",
    ),
    t(
      "How do you make eye contact when your webcam sits above the screen? Slide between viewpoints to find a natural gaze.",
      "Ako sa pri videohovore pozrieť do očí, keď je kamera nad displejom? Posúvaj sa medzi zábermi a nájdi prirodzený pohľad.",
    ),
    t(
      "A panorama can line up perfectly across the river and still break a railing at your feet. Move the seam and repair the foreground.",
      "V panoráme môže protiľahlý breh dokonale sedieť a zábradlie pred tebou sa zlomí. Posuň šev a zarovnaj popredie.",
    ),
  ];
  const gallery = `<div class="gallery">${works.map((w, k) => `<a class="study" id="${w.id}" href="${link("work/" + w.id)}">${plate(k)}<small>0${k + 1} &nbsp; / &nbsp; ${publications[w.paper].year}</small><h2>${heading(k)} ↗</h2><p>${intros[k]}</p><strong class="try-study">${t("Try the demo", "Vyskúšať ukážku")} <span>→</span></strong></a>`).join("")}</div>`;
  const observations = [
    t(
      "A point on the edge of a pupil is easier to distinguish than a patch of smooth skin. Try choosing a detail and notice what surrounds it in both crops.",
      "Okraj zrenice sa dá rozlíšiť ľahšie než kúsok hladkej pokožky. Vyber detail a všimni si, čo ho obklopuje v oboch výrezoch.",
    ),
    t(
      "Watch the nose against the outline of the cheek as you slide. Which features disappear as you move away from the centre?",
      "Pri posúvaní sleduj polohu nosa voči obrysu líca. Ktoré detaily sa pri pohľade zboku stratia?",
    ),
    t(
      "Move the seam across a vertical post. Then align the railing separately and check whether the river bank moved with it.",
      "Posuň šev cez zvislý stĺpik. Potom zarovnaj zábradlie samostatne a skontroluj, či sa spolu s ním posunul aj breh.",
    ),
  ];
  const paper = (
    p: (typeof publications)[number],
  ) => `<article class="citation"><small>${p.year} · ${p.venue}</small><h2><a href="${p.url}">${p.title} ↗</a></h2><p>${p.authors}</p><p>${sk ? ["Metóda párovania bodov adaptuje prah gradientu a využíva Q-NCC. Pri dátach zameraných na ľudí dosiahla presnosť párovania 98,9 %.", "Syntéza stredového pohľadu s využitím bodov tváre, Delaunayovej triangulácie a afinných transformácií.", "Oddelenie popredia s využitím bodov a kontúr v posunutých stereo záberoch.", "Porovnanie geometrických artefaktov pri klasickom a hĺbkovo vrstvenom skladaní.", "Možnosti automatického skladania a hranice klasických 2D postupov pri blízkych objektoch."][publications.indexOf(p)] : p.summary}</p>
 <div class="refs"><a href="${p.url}">DOI: ${p.url.slice(16)}</a>${p === publications[0] ? `<a href="https://www.researchgate.net/publication/399171851_KRAFT_Keypoint_Robust_and_Adaptive_Feature_Tracking">${t("Full text", "Plný text")} ↗</a>` : ""}<button type="button" class="cite">${t("Copy citation", "Kopírovať citáciu")}</button></div></article>`;
  const back = (s: string) =>
    `<a class="up" href="${link(s)}">← ${labels[sections.indexOf(s)]}</a>`;
  let content = "";
  if (!path)
    content =
      frontispiece(t, link) +
      `<div class="sheet research-shelf"><div class="section-rule"><span>01 / ${t("Research index", "Výber výskumu")}</span><a href="${link("work")}">${t("All studies", "Všetky práce")} ↗</a></div><h2 class="display">${t("Selected work", "Vybrané práce")}<i>.</i></h2>${gallery}</div>` +
      collaboration(t, link) +
      darkroom(t, link) +
      `<div class="sheet after-hours" id="screening"><div class="section-rule"><span>03 / ${t("Playground", "Herná zóna")}</span><a href="${link("play")}">${t("All experiments", "Všetky experimenty")} ↗</a></div>${screening}<div class="quick-play">${shows
        .slice(1)
        .map(
          (slug, k) =>
            `<a href="${link("play/" + slug)}"><strong>${showNames[k + 1]} ↗</strong><p>${descriptions[k + 1]}</p></a>`,
        )
        .join(
          "",
        )}</div></div><aside class="invitation"><small>FEI STU &nbsp;/&nbsp; Bratislava</small><h2>${t("Have a project in mind?", "Máš nápad na projekt?")}</h2><a class="action-solid" href="${link("contact")}">${t("Start a conversation", "Napíš mi")} ↗</a></aside>`;
  else if (path === "work")
    content = `<h1>${name}</h1><p class="lead">${t("Researching what machines can see. Building what people can experience.", "Skúmam, čo stroje vidia. Tvorím to, čo ľudia môžu zažiť.")}</p>${gallery}<a class="up" href="${link("publications")}">${labels[3]} →</a>`;
  else if (i >= 0)
    content = `${back("work")}<h1>${heading(i)}</h1><div class="case">${plate(i)}<div><h2>${journal[i][0]}</h2><p>${journal[i][1]}</p><small>${t("Limits", "Obmedzenia")}</small><p>${journal[i][2]}</p></div></div>
 <section class="study-instructions"><small>${t("What to look for", "Čo si všimnúť")}</small><p>${observations[i]}</p></section><div data-study="${i}"></div><small>${t("Source & paper", "Zdroj a článok")}</small>${paper(publications[works[i].paper])}<a class="up" href="${link("work/" + works[(i + 1) % 3].id)}">${t("Next", "Ďalej")} · ${works[(i + 1) % 3].title} →</a>`;
  else if (path === "play")
    content = `<small>${t("Experiments with images, motion & sound", "Experimenty s obrazom, pohybom a zvukom")}</small><h1>${name}</h1>
 <div class="programme">${shows.map((s, k) => `<a href="${link("play/" + s)}"><div class="poster art${k}">${k <= 2 ? `<img src="./${["rooftop.webp", "cover.svg", "models/poster.jpg"][k]}" alt="">` : k === 3 ? `<img src="./angle0.svg" alt="">` : '<i class="jaro"></i>'}</div><div><small>№ 0${k + 1}</small><h2>${showNames[k]} ↗</h2><p>${descriptions[k]}</p></div></a>`).join("")}</div>`;
  else if (j >= 0)
    content = `${back("play")}<h1>${name}</h1><p class="lead">${descriptions[j]}</p>
 ${
   j === 0
     ? `<section class="projector"><canvas width="1080" height="600" tabindex="0" aria-label="${t("Hold touch, mouse or space to climb. Release to glide.", "Podrž dotyk, myš alebo medzerník pre stúpanie. Pusti pre klesanie.")}"></canvas>
 <p role="status">${t("Hold to climb. Release to glide.", "Podrž pre stúpanie. Pusti pre klesanie.")}</p>
 <div class="controls"><button id="fly">${t("Fly", "Letieť")}</button><button id="edit">${t("Frame editor", "Editor políčok")}</button><button id="audio" aria-pressed="false">${t("Sound off", "Zvuk vypnutý")}</button></div><div id="mix" hidden></div></section>`
     : j === 1
       ? `<button id="launch">${t("Start flight", "Začať let")} →</button><div class="atlas"><dialog id="flight"></dialog></div>`
       : `<div id="lab-island" class="site-shell"></div>`
 }<noscript>${t("Enable JavaScript to play.", "Na hru zapni JavaScript.")}</noscript>`;
  else if (path === "about")
    content = `<div class="bio"><figure><img src="./${me.portrait.file}" width="550" height="567" alt="${me.portrait.alt[sk ? "sk" : "en"]}"><a aria-label="Rooftop Cinema" href="${game}" class="jaro"></a></figure><div><small>${name} / FEI STU</small><h1>Jaroslav Venjarski</h1>
 <p class="lead">${t("I build systems that turn camera views into 3D experiences. At STU Bratislava, I teach the signal processing behind them.", "Z kamerových záberov vytváram priestorové zážitky. Na STU v Bratislave učím, ako spracovať signály, ktoré za nimi stoja.")}</p>
 <p>${t("I studied telecommunications at the Slovak University of Technology in Bratislava (M.S. 2019–2021, Ph.D. 2021–2026). At the Institute of Multimedia Information and Communication Technologies, I work on feature matching, depth-aware stitching and novel view synthesis for real-time telepresence.", "Na Slovenskej technickej univerzite v Bratislave som vyštudoval telekomunikácie (Ing. 2019–2021, PhD. 2021–2026). Na Ústave multimediálnych informačných a komunikačných technológií pracujem na párovaní príznakov, skladaní obrazu s využitím hĺbky a syntéze pohľadov pre teleprezenciu v reálnom čase.")}</p>${profiles}</div></div>
 <div class="case"><div><h2>${t("Teaching", "Výučba")}</h2><p>${t("I teach digital signal processing (DSP 1 & 2) and supervise bachelor’s and team projects on depth-map interpolation, Instant-NGP scene reconstruction and real-time vision pipelines.", "Učím číslicové spracovanie signálov (DSP 1 a 2). Vediem bakalárske a tímové projekty o interpolácii hĺbkových máp, rekonštrukcii scén cez Instant-NGP a spracovaní obrazu v reálnom čase.")}</p></div><div><h2>${t("Tools & methods", "Nástroje a metódy")}</h2><p>NeRF, 3D Gaussian Splatting, PyTorch, MediaPipe, YOLO, DeepLabV3, Python, C++, OpenCV, NumPy, CUDA, React, Git.</p><a href="${link("play/data-lab")}">Signal Atlas ↗</a></div></div>`;
  else if (path === "publications")
    content = `<h1>${name}</h1><p class="lead">${t("From joining two panoramas to finding the same point in two cameras. Read the papers or try the ideas in the linked demos.", "Od spájania panorám po hľadanie rovnakých bodov na dvoch záberoch. Prečítaj si články alebo si vyskúšaj princípy na ukážkach.")}</p>${profiles}${publications
      .map((p) => {
        const w = works.find((a) => publications[a.paper] === p);
        return (
          paper(p) +
          (w
            ? `<a href="${link("work/" + w.id)}">${t("Case study", "Prípadová štúdia")} · ${w.title} →</a>`
            : "")
        );
      })
      .join("")}`;
  else if (path === "contact")
    content = `<h1>${name}</h1><a class="lead" href="mailto:${me.email}">${me.email}</a>
 <div class="case"><div><h2>${t("Let’s work together.", "Spolupracujme.")}</h2><p>${t("I’m open to research and project collaboration. Tell me about your data, the problem you want to solve or the audience for a workshop.", "Som otvorený výskumnej aj projektovej spolupráci. Napíš mi o dátach, probléme, ktorý chceš vyriešiť, alebo o publiku workshopu.")}</p>${profiles}</div>
 <form id="contact"><label>${t("Topic", "Téma")}<select name="topic">${(sk ? ["Spoločný výskum", "Vývoj prototypu", "Výučba, workshop alebo vedenie práce"] : ["Research collaboration", "Engineering & prototyping", "Teaching, workshop or supervision"]).map((a) => "<option>" + a + "</option>").join("")}</select></label>
 <label>${t("Name", "Meno")}<input name="person" autocomplete="name" required></label><label>Email<input type="email" name="email" autocomplete="email" required></label>
 <label>${t("Message", "Správa")}<textarea name="message" rows="4" required></textarea></label>
 <button>${t("Open email draft", "Otvoriť koncept e-mailu")} ↗</button><button type="button" id="copy">${t("Copy message", "Kopírovať správu")}</button><p role="status"></p></form></div>`;
  else
    content = `<h1>404</h1><p class="lead">${t("I can’t find that page. Back to my portfolio.", "Túto stránku sa nepodarilo nájsť. Späť na úvod.")}</p><a href="./">← Jaroslav Venjarski</a>`;
  const body = `<div class="cinema ${!path ? "home" : ""} ${j >= 0 || path === "play" ? "evening" : ""}" data-route="${path}">${header}<main class="${path ? "sheet" : ""}" id="content" tabindex="-1">${path && path !== "404" ? `<div class="chapter-mark"><span>JV / ${t("Computer vision", "Počítačové videnie")}</span><i></i><span>0${sections.indexOf(path.split("/")[0]) + 1} / ${labels[sections.indexOf(path.split("/")[0])]}</span></div>` : ""}${content}</main><footer class="end"><a href="${link()}">← Jaroslav Venjarski</a><a href="./models/credits.html">${t("Scene credits", "Zdroje scény")}</a><a href="${link("contact")}">${labels[4]} ↗</a></footer></div>`;
  return { body, title, description };
}
