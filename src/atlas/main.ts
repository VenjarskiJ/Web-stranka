import "./paper.css";
import "./vision.css";
const file = location.pathname.split("/").pop();
const index = ["kraft.html", "viewpoints.html", "stitching.html"].indexOf(
  file || "",
);
if (index < 0) {
  document.documentElement.classList.toggle(
    "dark",
    localStorage.getItem("jv:theme") !== "light",
  );
  import("../main");
} else {
  const host = document.querySelector<HTMLElement>("[data-study]");
  if (host)
    Promise.all([
      import("react"),
      import("react-dom/client"),
      import("../components/Experiments"),
    ]).then(([React, { createRoot }, { Experiment }]) => {
      createRoot(host).render(
        React.createElement(Experiment, { index, sk: false }),
      );
    });
}
