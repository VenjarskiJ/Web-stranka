import { savePreference } from "../lib/preferences";
export type Theme = "light" | "dark";
export const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";
export function bindTheme() {
  const button = document.querySelector<HTMLButtonElement>(".theme-switch");
  if (!button) return;
  const system = matchMedia("(prefers-color-scheme: dark)");
  let chosen: Theme | undefined;
  const read = () => {
    try {
      const val = localStorage.getItem("jv:theme");
      return val === "light" || val === "dark" ? val : undefined;
    } catch {
      return undefined;
    }
  };
  function apply(mode: Theme) {
    const dark = mode === "dark";
    document.documentElement.dataset.theme = mode;
    document.documentElement.classList.toggle("dark", dark);
    button!.setAttribute("aria-pressed", String(dark));
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", dark ? "#12171c" : "#f5f4ed");
    window.dispatchEvent(new Event("jv-theme"));
  }
  function sync() {
    chosen = read();
    apply(chosen ?? (system.matches ? "dark" : "light"));
  }
  sync();
  button.hidden = false;
  button.onclick = () => {
    chosen = currentTheme() === "dark" ? "light" : "dark";
    savePreference("theme", chosen);
    apply(chosen);
  };
  system.addEventListener("change", () => {
    if (!chosen) apply(system.matches ? "dark" : "light");
  });
  window.addEventListener("storage", (e) => {
    if (!e.key || e.key === "jv:theme") sync();
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) sync();
  });
}
