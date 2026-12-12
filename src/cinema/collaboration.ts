type T = (en: string, sk: string) => string;

export function collaboration(t: T, link: (p: string) => string) {
  const cases = [
    [
      "research",
      t("Joint research", "Spoločný výskum"),
      t("Two views, one problem", "Dva pohľady, jeden problém"),
      t(
        "Your cameras see the same scene, but the points drift when a person turns. We can design a comparison that separates changes in viewpoint from changes in lighting, and inspect where matching fails.",
        "Kamery vidia tú istú scénu, ale keď človek otočí hlavu, body sa rozídu. Môžeme navrhnúť experiment, ktorý oddelí vplyv zmeny uhla od vplyvu osvetlenia, a zistiť, kde párovanie zlyháva.",
      ),
      t(
        "Start with a research question and a description of your data.",
        "Na začiatok stačí výskumná otázka a opis dát.",
      ),
      "work/kraft",
      t("See the matching study", "Ako funguje párovanie"),
    ],
    [
      "prototype",
      t("Prototype", "Prototyp"),
      t(
        "Where would you put a virtual camera?",
        "Kam umiestniť virtuálnu kameru?",
      ),
      t(
        "In a video call, the face on screen and the webcam sit in different places. A prototype can test whether synthesising a view between two cameras improves eye contact, and what it costs in delay.",
        "Pri videohovore sa pozeráš na tvár na obrazovke, no objektív je nad ňou. Na prototype môžeme overiť, či pohľad vytvorený medzi dvoma kamerami pomôže očnému kontaktu a aké oneskorenie prinesie.",
      ),
      t(
        "Tell me about your camera setup, hardware and latency budget.",
        "Opíš mi zostavu kamier, hardvér a prípustné oneskorenie.",
      ),
      "work/viewpoints",
      t("Try changing the viewpoint", "Vyskúšaj zmenu pohľadu"),
    ],
    [
      "teaching",
      t("Teaching & workshops", "Výučba a workshopy"),
      t("Build a lesson around a camera", "Od signálu ku kamere"),
      t(
        "I teach digital signal processing at FEI STU. In a workshop, we can start with one image, find its edges, then move a camera and see why the foreground and background no longer line up.",
        "Na FEI STU učím číslicové spracovanie signálov. Na workshope môžeme začať jednou snímkou, nájsť na nej hrany a potom pohybom kamery ukázať, prečo popredie a pozadie prestanú lícovať.",
      ),
      t(
        "Who will attend, and what should they be able to build by the end?",
        "Kto sa zúčastní a čo má po workshope dokázať vytvoriť?",
      ),
      "play/camera-lab",
      t("Try Camera Lab", "Vyskúšaj Camera Lab"),
    ],
  ];
  return `<section class="sheet collab"><div class="section-rule"><span>02 / ${t("Collaboration", "Spolupráca")}</span><a href="${link("about")}">${t("About me", "O mne")} ↗</a></div>
    <h2 class="display">${t("What are you working on?", "Na čom pracuješ?")}<i></i></h2>
    <div class="brief-grid">${cases
      .map(
        (
          [topic, title, header, body, hint, path, example],
          i,
        ) => `<details name="brief" ${i === 0 ? "open" : ""}>
    <summary><span>0${i + 1}</span> ${title}</summary><article><h3>${header}</h3><p>${body}</p><p>${hint}</p><div class="opening-actions"><a class="action-solid" href="${link("contact")}?topic=${topic}">${t("Get in touch", "Napíš mi")} ↗</a><a href="${link(path)}">${example} →</a></div></article></details>`,
      )
      .join("")}</div></section>`;
}
