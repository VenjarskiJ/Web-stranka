// All art uses the same 1080 × 600 projection space. One drawing path for game,
// screening and exports keeps the chosen ending identical in all three.
type Pen = CanvasRenderingContext2D;
const paper = "#ffedc5",
  red = "#dd4827",
  ink = "#101d36",
  gold = "#ffb53b",
  teal = "#50baba";
function box(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function disc(c: Pen, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function shape(c: Pen, d: string, color: string) {
  c.fillStyle = color;
  c.fill(new Path2D(d));
}
function line(c: Pen, d: string, color: string, width = 3) {
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke(new Path2D(d));
}
export function title(c: Pen, text: string, y: number, size: number) {
  c.save();
  c.textAlign = "center";
  c.fillStyle = paper;
  c.font = `italic ${size}px Georgia`;
  c.fillText(text, 540, y, 960);
  c.restore();
}
export function city(
  c: Pen,
  photo: HTMLImageElement,
  scroll: number,
  river = false,
) {
  const sky = c.createLinearGradient(0, 0, 0, 600);
  sky.addColorStop(0, "#0c1838");
  sky.addColorStop(0.52, "#465381");
  sky.addColorStop(1, "#ed8854");
  c.fillStyle = sky;
  c.fillRect(0, 0, 1080, 600);
  disc(c, 862, 103, 54, paper);
  for (let i = 0; i < 78; i++)
    disc(
      c,
      (i * 223 + 2160 - ((scroll * 5) % 1100)) % 1100,
      (i * 197) % 278,
      1.3 + Math.sin(i),
      paper,
    );
  c.save();
  c.globalAlpha = 0.72;
  // Feather the skyline without allocating an extra canvas every frame.
  if (photo.naturalWidth) {
    c.drawImage(
      photo,
      727,
      365,
      520,
      182,
      -64 + 25 * Math.sin(scroll * 0.23),
      254,
      1210,
      396,
    );
    const fade = c.createLinearGradient(0, 254, 0, 344);
    c.globalAlpha = 1;
    fade.addColorStop(0, "#3b4873");
    fade.addColorStop(1, "#3a477300");
    c.fillStyle = fade;
    c.fillRect(0, 254, 1080, 90);
  }
  c.restore();
  if (river) {
    box(c, 0, 455, 1080, 145, "#1d4265");
    for (let i = 0; i < 150; i++)
      box(
        c,
        (i * 137 + 1130 - ((scroll * 13) % 1130)) % 1130,
        458 + ((i * 73) % 144),
        4 + (i % 26),
        2,
        i % 5 ? "#527495" : "#ffb255",
      );
    return;
  }
  for (let layer = 0; layer < 2; layer++) {
    const speed = layer ? 102 : 43;
    for (let n = 0; n < 10; n++) {
      const k = n + Math.floor((scroll * speed) / 160),
        x = n * 160 - ((scroll * speed) % 160) - 160,
        y = 445 + layer * 108 + Math.sin(k * 57 + layer) * 36;
      const color = layer ? "#101931" : "#263050";
      box(c, x, y, 163, 290, color);
      box(c, x + 25, y - 36, 18, 38, color);
      shape(c, `M${x - 5} ${y}l85 -45 86 45Z`, layer ? "#7b3735" : "#3d3351");
      for (let i = 0; i < 5; i++)
        for (let r = 0; r < 3; r++)
          box(
            c,
            x + 12 + 30 * i,
            y + 14 + r * 34,
            12,
            17,
            (i + k + r * 2) % 3 ? "#ffc46d" : ink,
          );
    }
  }
}
export function bird(c: Pen, y: number, time: number, up: boolean) {
  c.save();
  c.translate(230, y);
  c.rotate(up ? -0.23 : 0.14);
  shape(c, "M-38 0L-82 -20L-58 5L-80 32L-27 12L33 -1L63 -15L28 -20Z", paper);
  shape(c, "M-37 0L9 5L-39 49L-28 18Z", "#ec7541");
  c.save();
  c.scale(1, 0.74 + 0.38 * Math.sin(time * 10));
  shape(c, "M-22 8L-69 -52L-29 -48L20 -6Z", paper);
  shape(c, "M-16 0L-55 -46L-40 -44L6 -3Z", red);
  line(c, "M-36 -45L15 -5", red, 2);
  c.restore();
  shape(c, "M33 -13L68 -15L40 -6Z", gold);
  disc(c, 29, -12, 3, ink);
  c.restore();
}
function skates(c: Pen, board: boolean) {
  if (board) {
    shape(c, "M-60 -11Q-54 4 -39 4H43Q59 3 62 -11L50 -8H-47Z", red);
    box(c, -52, -7, 106, 5, paper);
    for (const x of [-34, 34]) {
      disc(c, x, 11, 10, ink);
      disc(c, x, 11, 5, gold);
    }
  } else
    for (const x of [-30, 18]) {
      box(c, x - 13, -19, 25, 20, teal);
      box(c, x - 13, -10, 40, 13, paper);
      for (const dx of [-5, 18]) disc(c, x + dx, 9, 7, red);
    }
}
function vehicle(c: Pen, boat: boolean) {
  if (boat) {
    shape(c, "M-175 57H182L140 118H-129Z", teal);
    box(c, -118, 3, 234, 64, paper);
    box(c, -175, 65, 344, 9, ink);
    for (let x = -90; x < 103; x += 37) disc(c, x, 37, 11, ink);
    for (let x = -80; x < 103; x += 80) {
      disc(c, x, 92, 16, red);
      disc(c, x, 92, 9, paper);
    }
  } else {
    box(c, -171, 0, 342, 112, red);
    box(c, -171, 14, 342, 63, paper);
    for (let x = -160; x < 145; x += 54) box(c, x, 20, 47, 51, ink);
    box(c, 118, 22, 32, 80, "#f8bf5d");
    for (const x of [-112, 112]) {
      disc(c, x, 117, 16, ink);
      disc(c, x, 117, 7, paper);
    }
  }
  box(c, -130, -6, 264, 9, ink);
}
function disco(c: Pen, time: number) {
  disc(c, 0, 0, 49, paper);
  for (let row = -4; row <= 4; row++)
    for (let col = -5; col <= 5; col++) {
      const x = (col + (time % 1)) * 10;
      if (Math.hypot(x, row * 10) > 45) continue;
      box(
        c,
        x - 4,
        row * 10 - 4,
        9,
        9,
        [gold, teal, "#fc78ab", paper, "#737de2"][
          Math.abs(row * 3 + col + Math.floor(time)) % 5
        ],
      );
    }
}
function burst(c: Pen, time: number) {
  for (let i = 0; i < 20; i++) {
    c.rotate(Math.PI / 10);
    box(
      c,
      -2,
      10 + time * 28,
      4,
      12 + time * 11,
      [red, gold, paper, teal][i % 4],
    );
    disc(c, 0, 27 + time * 44, 3, paper);
  }
}
export function frame(
  c: Pen,
  k: number,
  n: number,
  x: number,
  y: number,
  scale: number,
) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  box(c, -76, -61, 152, 122, gold);
  box(c, -72, -47, 144, 94, ink);
  for (let i = -68; i < 70; i += 17)
    for (const y of [-57, 50]) box(c, i, y, 10, 7, ink);
  if (k === 0) skates(c, !!n);
  if (k === 1) {
    c.scale(0.37, 0.37);
    c.translate(0, -62);
    vehicle(c, !!n);
  }
  if (k === 2) {
    c.scale(0.83, 0.83);
    if (n) burst(c, 0.6);
    else disco(c, 0);
  }
  c.restore();
}
export function short(
  c: Pen,
  photo: HTMLImageElement,
  actor: HTMLImageElement,
  choices: number[],
  time: number,
) {
  const [board, boat, fireworks] = choices;
  city(c, photo, time, !!boat);
  const final = Math.min(1, Math.max(0, (time - 3.6) * 1.6));
  const x = 540 + Math.sin(time * 1.5) * 103;
  const y = 390 + (boat ? Math.sin(time * 3) * 12 : 0);
  if (!boat) {
    box(c, 0, 516, 1080, 17, ink);
    box(c, 0, 515, 1080, 4, paper);
    for (let i = 0; i < 8; i++)
      box(c, i * 200 - ((time * 165) % 200), 521, 22, 92, ink);
  }
  c.save();
  c.translate(540 + Math.cos(time * 2) * 22, y);
  c.scale(1.63, 1);
  vehicle(c, !!boat);
  c.restore();
  if (final > 0) {
    if (fireworks)
      for (let k = 0; k < 6; k++) {
        const f = (time * 1.17 + k * 0.34) % 1;
        c.save();
        c.translate(90 + k * 180, 114 + Math.sin(k * 57) * 38);
        c.globalAlpha = final * (1 - f ** 3);
        c.scale(2, 2);
        burst(c, f);
        c.restore();
      }
    else {
      c.save();
      c.translate(540, final * 195 - 96);
      line(c, "M0 -120V0", paper, 3);
      for (let i = 0; i < 10; i++) {
        c.save();
        c.rotate(time * 0.54 + i * 0.63);
        c.globalAlpha = 0.22;
        shape(c, "M0 0L850 -55L850 55Z", [teal, gold, "#ff69be"][i % 3]);
        c.restore();
      }
      disco(c, time * 3);
      c.restore();
    }
  }
  c.save();
  c.translate(
    x,
    y - 24 - Math.abs(Math.sin(time * (final ? 6 : 3))) * (final ? 48 : 13),
  );
  const row = final ? 4 : 1,
    col = Math.floor(time * 8) % (final ? 5 : 8);
  c.rotate(Math.sin(time * 5) * (final ? 0.19 : 0.06));
  if (actor.naturalWidth)
    c.drawImage(actor, col * 192, row * 208, 192, 208, -95, -199, 190, 206);
  c.scale(1.52, 1);
  skates(c, !!board);
  c.restore();
  for (const y of [0, 564]) box(c, 0, y, 1080, 36, ink);
  if (time > 6.7) title(c, "Fin", 562, 45);
}
export function print(
  c: Pen,
  photo: HTMLImageElement,
  actor: HTMLImageElement,
  choices: number[],
  caption: string,
) {
  box(c, 0, 0, 1080, 875, ink);
  title(c, "Rooftop Cinema", 108, 87);
  c.save();
  c.translate(0, 116);
  c.beginPath();
  c.rect(0, 0, 1080, 600);
  c.clip();
  short(c, photo, actor, choices, 5.75);
  c.restore();
  title(c, caption, 770, 42);
  title(c, "Jaroslav Venjarski    ·    Bratislava", 832, 30);
}
