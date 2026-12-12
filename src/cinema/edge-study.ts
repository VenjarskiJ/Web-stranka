// Sobel on the luminance of the actual HiRISE plate. Compute once at display
// resolution: moving the handle only changes a CSS clip, never pixel data.
export async function inspectEdges(figure: HTMLElement, sk: boolean) {
  const img = figure.querySelector("img")!,
    canvas = figure.querySelector("canvas")!;
  const input = figure.querySelector<HTMLInputElement>(".sample-input")!;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  try {
    await img.decode();
  } catch {
    return;
  }
  const w = (canvas.width = Math.min(900, img.naturalWidth)),
    h = (canvas.height = Math.round(
      (w * img.naturalHeight) / img.naturalWidth,
    ));
  ctx.drawImage(img, 0, 0, w, h);
  const frame = ctx.getImageData(0, 0, w, h),
    data = frame.data,
    l = new Uint8Array(w * h);
  for (let i = 0; i < l.length; i++)
    l[i] =
      (data[i * 4] * 54 + data[i * 4 + 1] * 183 + data[i * 4 + 2] * 19) >> 8;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let strength = 0;
      if (x > 0 && y > 0 && x < w - 1 && y < h - 1) {
        const gx =
          l[i - w + 1] +
          2 * l[i + 1] +
          l[i + w + 1] -
          l[i - w - 1] -
          2 * l[i - 1] -
          l[i + w - 1];
        const gy =
          l[i + w - 1] +
          2 * l[i + w] +
          l[i + w + 1] -
          l[i - w - 1] -
          2 * l[i - w] -
          l[i - w + 1];
        strength = Math.min(1, Math.hypot(gx, gy) / 165);
      }
      const m = Math.sqrt(strength),
        offset = 4 * i;
      data[offset] = 15 + 202 * m;
      data[offset + 1] = 30 + 225 * m;
      data[offset + 2] = 36 + 94 * m;
    }
  ctx.putImageData(frame, 0, 0);
  // The second plate maps brightness to a fixed five-stop colour scale.
  const tones = ctx.createImageData(w, h),
    stops = [
      [19, 19, 45],
      [57, 53, 123],
      [177, 65, 112],
      [247, 144, 82],
      [255, 237, 157],
    ];
  for (let i = 0; i < l.length; i++) {
    const k = (l[i] * 4) / 255,
      step = Math.min(3, Math.floor(k)),
      frac = k - step;
    for (let j = 0; j < 3; j++)
      tones.data[4 * i + j] =
        stops[step][j] * (1 - frac) + stops[step + 1][j] * frac;
    tones.data[4 * i + 3] = 255;
  }
  const buttons = figure.querySelectorAll<HTMLButtonElement>("[data-filter]");
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        const edges = b.dataset.filter === "edges";
        ctx.putImageData(edges ? frame : tones, 0, 0);
        buttons.forEach((other) =>
          other.setAttribute("aria-pressed", String(other === b)),
        );
        figure.querySelector(".sample-help")!.textContent = edges
          ? sk
            ? "↔ Potiahni a odhaľ hrany"
            : "↔ Drag to trace edges"
          : sk
            ? "↔ Potiahni a porovnaj jas"
            : "↔ Drag to map brightness";
        input.setAttribute(
          "aria-label",
          edges
            ? sk
              ? "Porovnať fotografiu a hrany"
              : "Compare photograph and edges"
            : sk
              ? "Porovnať fotografiu a jasovú mapu"
              : "Compare photograph and tone map",
        );
      }),
  );
  const reveal = () => {
    figure.style.setProperty("--seam", input.value + "%");
    input.setAttribute(
      "aria-valuetext",
      input.value + (sk ? " % fotografie" : "% photograph"),
    );
  };
  input.oninput = reveal;
  // Native range retains keyboard and touch accessibility; tapping anywhere on
  // the transparent control also places the divider there immediately.
  reveal();
  figure
    .querySelectorAll<HTMLElement>("[hidden]")
    .forEach((el) => (el.hidden = false));
}
