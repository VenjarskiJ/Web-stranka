import { currentTheme } from "./theme";
import { createRoot } from "react-dom/client";
import "../index.css";
import "../components/spatial/optics.css";
import "../components/studio/studio.css";
export async function show(host: HTMLElement, path: string, sk: boolean) {
  const lang = sk ? "sk" : "en";
  const root = createRoot(host);
  const themed = (render: () => void) => {
    render();
    window.addEventListener("jv-theme", render);
  };
  if (path === "play/signal-room") {
    const { default: Room } = await import("../components/studio/SignalRoom");
    themed(() =>
      root.render(<Room lang={lang} theme={currentTheme()} blocked={false} />),
    );
  } else if (path === "play/camera-lab") {
    const { default: Rig } = await import("../components/ResearchPlayground");
    themed(() =>
      root.render(
        <Rig
          lang={lang}
          theme={currentTheme()}
          onContact={() =>
            location.assign(
              new URL((sk ? "./sk/" : "./") + "contact/", document.baseURI),
            )
          }
        />,
      ),
    );
  } else {
    const { default: Charts } = await import("../components/InteractiveCharts");
    root.render(<Charts lang={lang} />);
  }
}
