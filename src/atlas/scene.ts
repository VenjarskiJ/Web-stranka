// A 1200 × 800 plate, focal length 800. Each plane is back-projected at V=(0,0,0).
export const pieces = [
  [16, "M326 345 L476 304 Q543 294 575 268"],
  [8, "M575 268 C600 245 540 174 619 147 Q657 134 685 160"],
  [12, "M685 160 L824 187 L679 181 Q655 172 636 190"],
  [18, "M636 190 C612 221 715 295 648 352"],
  [10, "M648 352 Q614 386 529 370 L405 361 L326 345"],
  [15, "M405 361 L232 395 M427 364 L284 412"],
  [9, "M563 325 Q522 331 468 414 L359 518 Q414 511 462 478"],
  [17, "M462 478 L413 533 Q475 508 515 467 L481 521"],
  [11, "M481 521 Q565 469 588 379 Q599 343 563 325"],
  [13, "M475 306 Q390 250 302 197 Q392 210 451 238 L405 191"],
  [18, "M405 191 Q471 213 507 242 L477 194 Q537 225 555 280"],
  [8, "M641 162 l4 0"],
] as const;
export type Pose = { x: number; y: number; z: number; yaw: number };
export const start = { x: -6, y: -1, z: -8, yaw: -0.31 };
export const solution = { x: 0, y: 0, z: 0, yaw: 0 };
export function projection({ x, y, z, yaw }: Pose, d: number) {
  const k = d / (d - z);
  return [
    k,
    600 - 600 * k - (800 * x) / (d - z) + yaw * 800,
    400 - 400 * k + (800 * y) / (d - z),
  ];
}
export function bird(p: Pose) {
  return pieces
    .map(([d, path]) => {
      const [k, u, v] = projection(p, d);
      return (
        '<g transform="translate(' +
        u +
        " " +
        v +
        ") scale(" +
        k +
        ')" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="' +
        path +
        '" stroke="#253e3b" stroke-width="10"/><path d="' +
        path +
        '" stroke="#cf7044" stroke-width="5"/><path d="' +
        path +
        '" transform="translate(0 -2)" stroke="#ffdda3" stroke-width="1.8"/></g>'
      );
    })
    .join("");
}
const repeat = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join("");
const rand = (i: number) => Math.abs(Math.sin(i * 37.17 + 2.17) * 487.9) % 1;
export const ship = `<g stroke="#343a33" stroke-width="2" stroke-linejoin="round">
<path fill="#d1b695" d="M-19 6L-179 -21L-198 -34L-174 -33L-14 -14L147 -47L184 -50L169 -38L18 14Z"/>
<path fill="url(#ivory)" d="M-24 -10L-189 -39L-203 -34L-176 -24L-16 7L166 -36L185 -50L161 -53Z"/>
<path fill="#b3472c" d="M-160 -34L-146 -31L-134 -17L-150 -20ZM145 -50L158 -53L147 -31L135 -28Z"/>
<path fill="#ab341e" d="M-6 -19L4 -78L18 -83L29 -16Z"/><path fill="#ed6033" d="M4 -78L18 -83L11 -19L-6 -19Z"/>
<path fill="url(#ivory)" d="M-47 -4Q-39 -25 6 -29Q45 -33 54 -4L44 25Q23 47 -22 38Q-48 32 -47 -4Z"/>
<path fill="#514e40" d="M-44 9Q-19 -3 39 2Q58 21 32 34Q0 45 -33 32Z"/>
${[-20, 21].map((x) => `<g transform="translate(${x} 18)"><circle r="19" fill="#b6a287"/><circle r="16" fill="#1c312e"/><circle r="11" fill="#0c1a20" stroke="#69837c"/><circle r="4" cx="-4" cy="-4" fill="#afdcda" stroke="none"/></g>`).join("")}
<path d="M-28 -13L-7 -16M27 -16L36 -12" stroke="#ac4628" stroke-width="4"/><path d="M-178 -32L-53 -9M47 -15L128 -39" stroke="#fff9db"/></g>`;
export function landscape() {
  const hills = repeat(
    3,
    (j) =>
      `<path fill="${["#c4c6a9", "#99b1a1", "#668d80"][j]}" d="M0 460 ${repeat(61, (i) => "L" + i * 20 + " " + Math.round(309 + j * 44 + 22 * Math.sin(i * 0.25 + j) + rand(i) * 6 + 24 * Math.sin(i * 0.13)))} V465H0Z"/>`,
  );
  const city = repeat(
    69,
    (i) =>
      `<rect x="${i * 18}" y="${400 + Math.floor(rand(i) * 42)}" width="${12 + Math.floor(rand(i + 14) * 23)}" height="60" fill="${["#657f70", "#ecd7b5", "#8c9680", "#c3bc97"][i % 4]}"/>`,
  );
  const shore = `${hills}${city}<path fill="#475f52" d="M0 470V445${repeat(241, (i) => "L" + i * 5 + " " + Math.round(436 + rand(i) * 12 + Math.sin(i * 0.14) * 9))}V470Z"/>
 <g fill="#304e48"><path d="M0 417L1200 356V371L0 430Z"/><path d="M928 465L1011 157L1033 157L966 465Z"/><path d="M967 462L1028 159L1037 159L990 462Z"/>
 <path d="M973 154Q1023 131 1073 151L1065 164L986 168Z"/><path fill="#d4ab80" d="M985 148L1060 145L1069 152L975 155Z"/><path d="M1009 141L1017 125H1037L1045 143Z"/>
 <path d="M236 418V463H258L263 413M643 386V460H664L670 382"/>
 <path stroke="#496359" stroke-width="2" fill="none" d="M140 409L1014 173L1200 345M365 400L1012 191L1200 362M600 388L1009 211M1027 128V84"/></g>`;
  return `<rect width="1200" height="800" fill="url(#sky)"/><circle cx="310" cy="248" r="92" fill="#fff3c9"/>
 ${repeat(17, (i) => `<path d="M${Math.round(rand(i) * 1180)} ${Math.round(65 + rand(i + 9) * 240)}l-120 6 300 -3Z" fill="#fff5d5" opacity=".36"/>`)}
 ${shore}<rect y="460" width="1200" height="340" fill="url(#river)"/><g transform="translate(0 920) scale(1 -1)" opacity=".23">${shore}</g>
 ${repeat(470, (i) => {
   const y = 464 + Math.floor(rand(i) * 336),
     x = Math.floor(rand(i + 110) * 1200);
   return `<path d="M${x} ${y}l${Math.floor((y - 395) * (0.03 + rand(i + 24) * 0.27))} -1" stroke="${Math.abs(x - 300) < rand(i + 5) * 130 ? "#ffe9b0" : i % 3 ? "#d4dfc7" : "#21493e"}" opacity="${i % 4 === 0 ? ".65" : ".32"}" stroke-width="${y > 640 ? 2 : 1}"/>`;
 })}`;
}
export const defs = `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#90b5ad"/><stop offset=".34" stop-color="#f8d7a8"/><stop offset=".6" stop-color="#ffe4ba"/></linearGradient><linearGradient id="river" x2=".15" y2="1"><stop stop-color="#95b5a2"/><stop offset="1" stop-color="#235751"/></linearGradient><linearGradient id="ivory" x2=".1" y2="1"><stop stop-color="#fffadf"/><stop offset=".62" stop-color="#ead8b4"/><stop offset="1" stop-color="#937959"/></linearGradient></defs>`;
export const wrap = (inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">${defs}${inner}</svg>`;
export const craft = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})">${ship}</g><g opacity=".22" transform="translate(${x} ${y + 106}) scale(.94 -.48)">${ship}</g>`;
