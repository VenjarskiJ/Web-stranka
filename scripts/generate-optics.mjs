// Rebuild the three no-WebGL plates: node scripts/generate-optics.mjs
import { TorusKnotGeometry, Vector3, Euler } from 'three';
import { mkdirSync, writeFileSync } from 'node:fs';
const out = new URL('../public/optics/', import.meta.url);
mkdirSync(out, { recursive: true });
const rows = 90,
  cols = 12;
const geo = new TorusKnotGeometry(1, 0.245, rows, cols, 2, 3);
const pos = geo.getAttribute('position'),
  norm = geo.getAttribute('normal');
const mix = (a, b, t) =>
  a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
const hex = (rgb) =>
  '#' + rgb.map((c) => c.toString(16).padStart(2, '0')).join('');
for (const [mode, file] of ['sensor', 'depth', 'mesh'].entries()) {
  const rot = new Euler(0.16 + mode * 0.1, -0.2 + mode * 0.24, -0.28);
  const vertices = Array.from({ length: pos.count }, (_, i) => {
    const p = new Vector3().fromBufferAttribute(pos, i).applyEuler(rot);
    const n = new Vector3().fromBufferAttribute(norm, i).applyEuler(rot);
    return {
      x: (200 + p.x * 105).toFixed(1),
      y: (200 - p.y * 105).toFixed(1),
      z: p.z,
      n,
    };
  });
  const faces = [];
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const a = i * (cols + 1) + j,
        b = a + cols + 1;
      const f = [vertices[a], vertices[b], vertices[b + 1], vertices[a + 1]];
      const n = f[0].n,
        z = f.reduce((s, v) => s + v.z, 0) / 4;
      const edge = (1 - Math.abs(n.z)) ** 2;
      const strip = Math.exp(-((n.x * 0.67 + n.y * 0.74 - 0.36) ** 2) / 0.025);
      let c = mix([44, 38, 103], [118, 104, 219], (n.y + 0.6) * 0.8);
      c = mix(c, [39, 221, 243], edge * 0.84);
      c = mix(c, [224, 237, 255], strip * 0.95);
      const path = 'M' + f.map((v) => v.x + ' ' + v.y).join('L') + 'Z';
      const tint = hex(mix([117, 89, 247], [29, 220, 231], (z + 0.8) / 1.6));
      const svg =
        mode === 0
          ? '<path d="' +
            path +
            '" fill="' +
            hex(c) +
            '" stroke="' +
            hex(c) +
            '" stroke-width=".55"/>'
          : mode === 1
            ? '<circle cx="' +
              f[0].x +
              '" cy="' +
              f[0].y +
              '" r="' +
              (z > 0 ? 1.8 : 1.05) +
              '" fill="' +
              tint +
              '"/>'
            : '<path d="' +
              path +
              'M' +
              f[0].x +
              ' ' +
              f[0].y +
              'L' +
              f[2].x +
              ' ' +
              f[2].y +
              '" fill="none" stroke="' +
              tint +
              '" stroke-width="' +
              (z > 0 ? '.85' : '.45') +
              '"/>';
      faces.push({ z, svg });
    }
  writeFileSync(
    new URL(file + '.svg', out),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">' +
      faces
        .sort((a, b) => a.z - b.z)
        .map((f) => f.svg)
        .join('') +
      '</svg>\n',
  );
}
geo.dispose();
