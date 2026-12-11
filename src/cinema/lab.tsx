import { createRoot } from "react-dom/client";
import "../index.css";
import "../components/spatial/optics.css";
import "../components/studio/studio.css";
export async function show(host: HTMLElement, path: string, sk: boolean) {
  const lang = sk ? "sk" : "en";
  const root = createRoot(host);
  document.documentElement.classList.add("dark");
  if (path === "play/signal-room") {
    const { default: Room } = await import("../components/studio/SignalRoom");
    root.render(<Room lang={lang} theme="dark" blocked={false} />);
  } else if (path === "play/camera-lab") {
    const { default: Rig } = await import("../components/ResearchPlayground");
    root.render(
      <Rig
        lang={lang}
        theme="dark"
        onContact={() =>
          location.assign(
            new URL((sk ? "./sk/" : "./") + "contact/", document.baseURI),
          )
        }
      />,
    );
  } else {
    const { default: Charts } = await import("../components/InteractiveCharts");
    root.render(<Charts lang={lang} />);
  }
}
