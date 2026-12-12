// Napkin-zine SVGs for the gyroo-nyo profile README (same look as gyroo-nyo.github.io).
// usage: node gen-gyroo.js <node_modules dir with roughjs> <fonts dir> <outDir>
const fs = require("fs"), path = require("path");
const [mods, fonts, out] = process.argv.slice(2);
const rough = require(path.join(mods, "roughjs/bundled/rough.cjs.js"));
const b64 = (f) => fs.readFileSync(path.join(fonts, f)).toString("base64");
const GOCHI = b64("gochi-hand-400-latin.woff2"), SHANTELL = b64("shantell-sans-latin.woff2");
const INK = "#141414", PAPER = "#fdfcf8", g = rough.generator();
let seed = 3;
const o = (x = {}) => ({ seed: seed++, stroke: INK, strokeWidth: 2, roughness: 1.1, ...x });
const draw = (d) => g.toPaths(d).map((p) => `<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || "none"}" stroke-linecap="round"/>`).join("");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const T = (x, y, s, size, font, extra = "") => `<text x="${x}" y="${y}" font-size="${size}" font-family="${font}" ${extra}>${esc(s)}</text>`;
// highlighter stroke drawn left to right; cls lets it animate on load
const mark = (x, y, w, h, c, delay = 0) =>
  `<rect class="hl" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 3}" fill="${c}"/>`;
const svg = (W, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}">
<style>@font-face{font-family:G;src:url(data:font/woff2;base64,${GOCHI}) format("woff2")}
@font-face{font-family:S;src:url(data:font/woff2;base64,${SHANTELL}) format("woff2")}
text{fill:${INK}} .hl{mix-blend-mode:multiply;transform-box:fill-box;transform-origin:left;animation:d .9s cubic-bezier(.16,1,.3,1) both}
@keyframes d{from{transform:skewX(-8deg) scaleX(0)}to{transform:skewX(-8deg) scaleX(1)}}
@media (prefers-reduced-motion:reduce){.hl{animation:none}}</style>
<defs><pattern id="dot" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="${INK}" fill-opacity="0.13"/></pattern>
<clipPath id="pg"><rect width="${W}" height="${h}" rx="12"/></clipPath></defs>
<g clip-path="url(#pg)"><rect width="${W}" height="${h}" fill="${PAPER}"/><rect width="${W}" height="${h}" fill="url(#dot)"/></g>
${body}</svg>`;
const box = (W, h) => draw(g.rectangle(12, 10, W - 24, h - 20, o({ strokeWidth: h > 150 ? 2.4 : 2 })));
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), s); };
const Y = "#ffe84d", SUB = 'font-weight="500"', DIM = 'fill-opacity="0.72"';

// banner: the portfolio's hero line. Text widths measured in Chrome (measure.html).
write("banner.svg", svg(760, 210, box(760, 210) +
  mark(146, 62, 552, 40, Y, 0.2) + T(40, 94, "I put a robot in your MacBook's notch.", 42, "G") +
  T(40, 140, "Deepanshu (gyroo). 2nd-year CSE student, open to internships.", 21, "S", SUB) +
  T(40, 170, "I build on-device AI tools and native Apple apps. It all runs on your Mac.", 17, "S", DIM)));
// phone version: same words, stacked, so nothing shrinks below ~15px
write("m/banner.svg", svg(420, 262, box(420, 262) +
  mark(130, 52, 138, 34, Y, 0.2) + mark(36, 96, 336, 34, Y, 0.5) +
  T(40, 80, "I put a robot in", 36, "G") + T(40, 124, "your MacBook's notch.", 36, "G") +
  T(40, 170, "Deepanshu (gyroo), 2nd-year CSE", 18, "S", SUB) + T(40, 194, "student, open to internships.", 18, "S", SUB) +
  T(40, 226, "On-device AI and native Apple apps.", 15, "S", DIM)));

// one row per project in its own highlighter colour from the zine; title widths measured at 32px
const rows = [
  ["nova", "Nova", 69, "#f5b43c", ["a voice assistant robot in the notch.", "Swift 6, on-device, CI on every push"], "github.com/gyroo-nyo/Nova"],
  ["lens", "Playtest Lens", 175, "#6a82ff", ["a dashcam for mobile game testers.", "Python, with a Windows installer"], "github.com/gyroo-nyo/playtest-lens"],
  ["rook", "Rook", 64, "#b3202a", ["a 3D crow that plans your day from", "your Obsidian notes. SwiftUI + SceneKit"], "github.com/gyroo-nyo/questline"],
  ["zine", "The whole zine", 196, "#2dd4bf", ["every project with its films,", "in one page"], "gyroo-nyo.github.io"],
];
rows.forEach(([f, name, tw, c, [l1, l2], url], i) => {
  const hl = mark(34, 26, tw + 12, 30, c, 0.3 + i * 0.12).replace(`fill="${c}"`, `fill="${c}" fill-opacity="0.55"`);
  write(`row-${f}.svg`, svg(760, 100, box(760, 100) + hl + T(40, 52, name, 32, "G") +
    T(40, 77, `${l1} ${l2}`, 15.5, "S", 'fill-opacity="0.78"') +
    T(724, 52, url + "  →", 14, "S", 'text-anchor="end" fill-opacity="0.55"')));
  write(`m/row-${f}.svg`, svg(420, 128, box(420, 128) + hl + T(40, 52, name, 32, "G") +
    T(40, 80, l1, 17, "S", 'fill-opacity="0.8"') + T(40, 102, l2, 17, "S", 'fill-opacity="0.8"')));
});
console.log("wrote", fs.readdirSync(out, { recursive: true }).join(", "));
