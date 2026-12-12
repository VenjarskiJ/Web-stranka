// The long exposures are drawn in CSS pixels. Cap the backing store on
// high-density screens and use one gradient per ribbon, not per particle.
export function spectrum(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  let w = 0,
    h = 0;
  const tau = Math.PI * 2;
  const stars = Array.from({ length: 380 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
    Math.random(),
  ]);
  const palette = ["#11bdff", "#a170ff", "#ff723c", "#23e5c4", "#ff58ac"];
  const sparks: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    age: number;
    color: string;
  }[] = [];
  const tail: { x: number; y: number }[] = [];
  function resize(width: number, height: number) {
    w = width;
    h = height;
    const dpr = Math.min(devicePixelRatio, 1.35, Math.sqrt(2300000 / (w * h)));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    tail.length = 0;
  }
  function burst(x: number, y: number, final = false) {
    const count = final ? 110 : 42;
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count,
        r = (final ? 240 : 150) * (0.25 + Math.random());
      sparks.push({
        x,
        y,
        vx: r * Math.cos(a),
        vy: r * Math.sin(a),
        age: 0,
        color: palette[i % 5],
      });
    }
    if (sparks.length > 240) sparks.splice(0, sparks.length - 240);
  }
  function draw(
    t: number,
    dt: number,
    x: number,
    y: number,
    px: number,
    py: number,
    dark: boolean,
    party: boolean,
  ) {
    if (!ctx || !w || !h) return;
    const s = Math.min(h, w);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
    const mobile = w < 800;
    const a = mobile ? 0.5 : 0.43;
    for (let layer = 0; layer < 3; layer++) {
      const ink = ctx.createLinearGradient(w * (mobile ? 0 : 0.26), 0, w, 0);
      ink.addColorStop(0, mobile ? "#608bfe66" : "#5090ff00");
      ink.addColorStop(0.42, palette[party ? (layer + 2) % 5 : layer]);
      ink.addColorStop(0.83, palette[(layer + 1) % 5]);
      ink.addColorStop(1, palette[(layer + 3) % 5]);
      ctx.strokeStyle = ink;
      const n = mobile ? 12 : 19;
      for (let i = 0; i < n; i++) {
        const f = i / n - 0.5;
        const spin = Math.sin(t * 0.72 + layer * 2.35 + f * 0.8);
        const left =
          y + (layer === 1 ? -1 : 1) * s * (0.22 + f * 0.05 + 0.14 * spin);
        const end =
          y + s * (0.49 * spin + 0.45 * f + 0.09 * Math.sin(t * 1.1 + f * 6));
        const dy = f * s * 0.068 + Math.cos(t + layer) * 0.055 * s;
        ctx.lineWidth = i === 3 ? 1.65 : 0.69;
        ctx.globalAlpha =
          (i === 3 ? 0.67 : 0.14 + 0.08 * (1 + spin)) * (dark ? 0.95 : 0.82);
        ctx.beginPath();
        ctx.moveTo(-20, left);
        ctx.bezierCurveTo(
          w * 0.28,
          left,
          w * a + px * s * 0.09,
          y + s * (spin * 0.73 + f * 0.46) + py * s * 0.12,
          x,
          y + dy,
        );
        ctx.bezierCurveTo(
          x + s * 0.18,
          y + dy - s * 0.27 * spin,
          w * 0.93,
          end + s * f * 0.36,
          w + 20,
          end,
        );
        ctx.stroke();
      }
    }
    const limit = mobile ? 140 : stars.length;
    for (let i = 0; i < limit; i++) {
      const [u, v, z, phase] = stars[i],
        size = 0.45 + 1.6 * z;
      const sx = ((u + t * 0.014 * (z + 0.3)) % 1) * w + px * z * 19;
      const sy = v * h + Math.sin(phase * 9 + t * z) * 24 + py * z * 16;
      const strength = mobile
        ? sy < h * 0.4
          ? 0.23
          : 1
        : sx < w * 0.4
          ? 0.23
          : 1;
      ctx.globalAlpha =
        (0.27 + 0.55 * Math.abs(Math.sin(t + phase * 6))) * strength;
      ctx.fillStyle = palette[i % 5];
      ctx.fillRect(sx, sy, size, size);
      if (z > 0.94) {
        ctx.fillRect(sx - 4, sy + 0.6, 10, 1);
        ctx.fillRect(sx + 0.6, sy - 4, 1, 10);
      }
    }
    if (dt > 0) {
      tail.unshift({ x, y });
      if (tail.length > 22) tail.pop();
    }
    for (let i = 1; i < tail.length; i++) {
      const p = tail[i],
        q = tail[i - 1];
      ctx.globalAlpha = 0.46 * (1 - i / tail.length);
      ctx.lineWidth = 7 * (1 - i / tail.length);
      ctx.strokeStyle = "#5edfff";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age > 1) {
        sparks.splice(i, 1);
        continue;
      }
      p.x += dt * p.vx;
      p.y += dt * p.vy;
      p.vy += dt * 95;
      ctx.globalAlpha = (1 - p.age) ** 1.4;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.vx * 0.085, p.y + p.vy * 0.085);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  return { resize, burst, draw };
}
