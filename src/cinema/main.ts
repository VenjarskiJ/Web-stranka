import "./cinema.css";
import "./edition.css";
import { bindTheme } from "./theme";
import { inspectEdges } from "./edge-study";
bindTheme();
import { identity } from "../content/site";
import { rooftop } from "./rooftop";
const path = document.querySelector<HTMLElement>(".cinema")?.dataset.route;
const sk = document.documentElement.lang === "sk";
const prefix = sk ? "./sk/" : "./";
const t = (a: string, b: string) => (sk ? b : a);
const legacy: Record<string, string> = {
  research: "work",
  about: "about",
  publications: "publications",
  contact: "contact",
  experiences: "play",
  skills: "play/data-lab",
  lab: "play/camera-lab",
  harbour: "play/missing-view",
  angles: "work/viewpoints",
  kraft: "work/kraft",
  viewpoints: "work/viewpoints",
  stitching: "work/stitching",
  "signal-room": "play/signal-room",
};
function redirect() {
  if (path !== "") return;
  const target = location.search.includes("studio")
    ? "play/signal-room"
    : legacy[location.hash.slice(1)];
  if (typeof target === "string")
    location.replace(new URL(prefix + target + "/", document.baseURI));
}
redirect();
window.addEventListener("hashchange", redirect);
if (path === "") {
  const specimen = document.querySelector<HTMLElement>(".specimen");
  if (specimen) void inspectEdges(specimen, sk);
  const cinema = document.querySelector<HTMLElement>(".cinemascope");
  if (cinema) {
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          near.disconnect();
          cinema.classList.add("ready");
          rooftop(sk);
        }
      },
      { rootMargin: "180px" },
    );
    near.observe(cinema);
  }
}
if (path === "play/rooftop-cinema") import("./game").then((m) => m.start(sk));
const demo = document.querySelector<HTMLElement>("[data-study]");
if (demo)
  Promise.all([
    import("react"),
    import("react-dom/client"),
    import("../components/Experiments"),
    import("../atlas/vision.css"),
  ]).then(([React, { createRoot }, { Experiment }]) =>
    createRoot(demo).render(
      React.createElement(Experiment, {
        index: Number(demo.dataset.study),
        sk,
      }),
    ),
  );
const lab = document.getElementById("lab-island");
if (lab) import("./lab").then((m) => m.show(lab, path!, sk));
const launch = document.querySelector<HTMLButtonElement>("#launch");
if (launch)
  launch.onclick = async () => {
    const [{ flight }] = await Promise.all([
      import("../atlas/flight"),
      import("../atlas/paper.css"),
    ]);
    const panel = document.querySelector<HTMLDialogElement>("#flight")!;
    if (!panel.open) await flight(panel, sk);
  };

document.querySelectorAll<HTMLButtonElement>(".cite").forEach((button) => {
  button.onclick = async () => {
    const item = button.closest("article")!;
    const text =
      ["p", "small", "h2 a"]
        .map((sel) => item.querySelector(sel)!.textContent!.replace(" ↗", ""))
        .join(". ") +
      ". " +
      item.querySelector("a")!.href;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = t("Copied", "Skopírované");
    } catch {
      button.textContent = text;
    }
  };
});
const form = document.querySelector<HTMLFormElement>("#contact");
if (form) {
  function draft() {
    const data = new FormData(form);
    return {
      subject: String(data.get("topic")),
      message: `${data.get("message")}\n\n${data.get("person")}\n${data.get("email")}`,
    };
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    const { subject, message } = draft();
    location.href =
      "mailto:" +
      identity.email +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(message);
  };
  form.querySelector<HTMLButtonElement>("#copy")!.onclick = async () => {
    const status = form.querySelector("p")!;
    const { subject, message } = draft();
    try {
      await navigator.clipboard.writeText(subject + "\n" + message);
      status.textContent = t("Copied", "Skopírované");
    } catch {
      status.textContent = subject + "\n" + message;
    }
  };
}
// Native history handles scroll restoration. Remember the keyboard target, too.
document.addEventListener("click", (e) => {
  const item = (e.target as Element).closest("a.study");
  if (item) history.replaceState({ ...history.state, study: item.id }, "");
});
window.addEventListener("pageshow", (e) => {
  if (
    e.persisted ||
    (
      performance.getEntriesByType(
        "navigation",
      )[0] as PerformanceNavigationTiming
    )?.type === "back_forward"
  ) {
    if (history.state?.study)
      document
        .getElementById(history.state.study)
        ?.focus({ preventScroll: true });
  } else if (path && !location.hash)
    document.getElementById("content")?.focus({ preventScroll: true });
});
