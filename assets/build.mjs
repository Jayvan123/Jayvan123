// Generates the README artwork. Run: node assets/build.mjs
// Pixel-black-and-white world. All type marked "pixel" is drawn from a 5x7
// bitmap font as real rects, so it is exact everywhere (no web font needed).
// Every SVG is 1200px wide; spacing sits on an 8px grid.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "./icons.mjs";
import { readFileSync } from "node:fs";

// Brand colors per logo (dark brands are lightened or off-white to stay legible on dark chips).
const BRAND = JSON.parse(readFileSync(new URL("./brand-colors.json", import.meta.url), "utf8"));

const OUT = dirname(fileURLToPath(import.meta.url));
mkdirSync(OUT, { recursive: true });

const W = 1200;
const C = {
  bg: "#080808",
  panel: "#0e0e0e",
  inset: "#111111",
  line: "#2c2c2c",
  text: "#f0f0ea", // off-white, as the reference's button
  muted: "#8d8d88",
  dim: "#55554f",
  ink: "#0a0a0a",
};
const SANS = `-apple-system, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif`;
const MONO = `ui-monospace, 'SFMono-Regular', Menlo, Consolas, 'Liberation Mono', monospace`;

const svg = (w, h, body, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" font-family="${SANS}">
${extra}
${body}
</svg>
`;
const save = (name, content) => writeFileSync(join(OUT, name), content);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* ───────────── 5x7 pixel font ───────────── */
const G = {
  A: "01110 10001 10001 11111 10001 10001 10001",
  B: "11110 10001 10001 11110 10001 10001 11110",
  C: "01110 10001 10000 10000 10000 10001 01110",
  D: "11110 10001 10001 10001 10001 10001 11110",
  E: "11111 10000 10000 11110 10000 10000 11111",
  F: "11111 10000 10000 11110 10000 10000 10000",
  G: "01110 10001 10000 10111 10001 10001 01111",
  H: "10001 10001 10001 11111 10001 10001 10001",
  I: "01110 00100 00100 00100 00100 00100 01110",
  J: "00111 00010 00010 00010 00010 10010 01100",
  K: "10001 10010 10100 11000 10100 10010 10001",
  L: "10000 10000 10000 10000 10000 10000 11111",
  M: "10001 11011 10101 10101 10001 10001 10001",
  N: "10001 11001 10101 10011 10001 10001 10001",
  O: "01110 10001 10001 10001 10001 10001 01110",
  P: "11110 10001 10001 11110 10000 10000 10000",
  Q: "01110 10001 10001 10001 10101 10010 01101",
  R: "11110 10001 10001 11110 10100 10010 10001",
  S: "01111 10000 10000 01110 00001 00001 11110",
  T: "11111 00100 00100 00100 00100 00100 00100",
  U: "10001 10001 10001 10001 10001 10001 01110",
  V: "10001 10001 10001 10001 10001 01010 00100",
  W: "10001 10001 10001 10101 10101 11011 10001",
  X: "10001 10001 01010 00100 01010 10001 10001",
  Y: "10001 10001 01010 00100 00100 00100 00100",
  Z: "11111 00001 00010 00100 01000 10000 11111",
  0: "01110 10001 10011 10101 11001 10001 01110",
  1: "00100 01100 00100 00100 00100 00100 01110",
  2: "01110 10001 00001 00010 00100 01000 11111",
  3: "11110 00001 00001 01110 00001 00001 11110",
  4: "00010 00110 01010 10010 11111 00010 00010",
  5: "11111 10000 11110 00001 00001 10001 01110",
  6: "00110 01000 10000 11110 10001 10001 01110",
  7: "11111 00001 00010 00100 01000 01000 01000",
  8: "01110 10001 10001 01110 10001 10001 01110",
  9: "01110 10001 10001 01111 00001 00010 01100",
  " ": "00000 00000 00000 00000 00000 00000 00000",
  ",": "00000 00000 00000 00000 00110 00100 01000",
  "'": "00100 00100 01000 00000 00000 00000 00000",
  ".": "00000 00000 00000 00000 00000 01100 01100",
  "-": "00000 00000 00000 11111 00000 00000 00000",
  "&": "01100 10010 10100 01000 10101 10010 01101",
  "/": "00001 00001 00010 00100 01000 10000 10000",
  ":": "00000 00110 00110 00000 00110 00110 00000",
  "!": "00100 00100 00100 00100 00100 00000 00100",
};
const pixW = (t, s) => t.length * 6 * s - s;

/** Draw a bitmap (array of row strings) as one path of merged runs. */
function bitmapPath(rows, x, y, s) {
  let d = "";
  rows.forEach((row, r) => {
    for (let c = 0; c < row.length; ) {
      if (row[c] !== "1") { c++; continue; }
      let e = c;
      while (e < row.length && row[e] === "1") e++;
      d += `M${x + c * s} ${y + r * s}h${(e - c) * s}v${s}h${-(e - c) * s}z`;
      c = e;
    }
  });
  return d;
}
/** Pixel text. `anchor: "end"` right-aligns at x. */
function pix(text, x, y, s, fill, { cls = "", anchor = "start" } = {}) {
  const t = text.toUpperCase();
  if (anchor === "end") x -= pixW(t, s);
  let d = "";
  [...t].forEach((ch, i) => {
    const g = G[ch];
    if (!g) throw new Error(`no pixel glyph for "${ch}"`);
    d += bitmapPath(g.split(" "), x + i * 6 * s, y, s);
  });
  return `<path d="${d}" ${cls ? `class="${cls}"` : `fill="${fill}"`} shape-rendering="crispEdges"/>`;
}
const bmp = (rows, x, y, s, fill) =>
  `<path d="${bitmapPath(rows, x, y, s)}" fill="${fill}" shape-rendering="crispEdges"/>`;

/* ───────────── pixel equalizer (from the reference) ───────────── */
// pal = [top, second, body, dimTop, dimBody, off]
const PAL_DARK = ["#f0f0ea", "#b9b9b3", "#6f6f6b", "#6a6a66", "#454542", "#141414"];
const PAL_LIGHT = ["#0a0a0a", "#3f3f3c", "#6b6b66", "#8a8a85", "#a8a8a2", "#e6e6e0"];
function equalizer(x, y, cols, rows, cell, step, pal = PAL_DARK) {
  // repeating motif so it reads as a rhythm, not noise
  const motif = [rows, rows - 1, rows - 3, rows, 1, rows, rows - 2, rows - 4, rows - 1, 2, rows, rows - 2];
  let out = "";
  for (let c = 0; c < cols; c++) {
    const h = Math.max(1, motif[c % motif.length]);
    const dimCol = c % 5 === 4; // some columns recede
    for (let r = 0; r < rows; r++) {
      const fromBottom = rows - 1 - r;
      let fill = pal[5];
      if (fromBottom < h) {
        const depth = h - 1 - fromBottom; // 0 at the top of the bar
        fill = dimCol ? pal[4] : depth === 0 ? pal[0] : pal[1];
      }
      out += `<rect x="${x + c * step}" y="${y + r * step}" width="${cell}" height="${cell}" fill="${fill}"/>`;
    }
  }
  return `<g shape-rendering="crispEdges">${out}</g>`;
}

/* ───────────── pixel logo: checkered diamond + dotted rule ───────────── */
const emblemRows = (() => {
  const n = 4, rows = [];
  for (let r = -n; r <= n; r++) {
    let row = "";
    for (let c = -n; c <= n; c++) row += Math.abs(r) + Math.abs(c) <= n && (r + c) % 2 === 0 ? "1" : "0";
    rows.push(row);
  }
  return rows;
})();
/** Emblem with dotted lines either side. Returns [markup, rightEdgeX]. */
function logo(x, y, s) {
  const size = 9 * s, lead = 24, trail = 24;
  let dots = "";
  for (let dx = 0; dx < lead; dx += 2 * s) dots += `<rect x="${x + dx}" y="${y + size / 2 - s / 2}" width="${s}" height="${s}" fill="${C.dim}"/>`;
  const ex = x + lead + 8;
  for (let dx = 0; dx < trail; dx += 2 * s) dots += `<rect x="${ex + size + 8 + dx}" y="${y + size / 2 - s / 2}" width="${s}" height="${s}" fill="${C.dim}"/>`;
  return [`<g shape-rendering="crispEdges">${dots}</g>${bmp(emblemRows, ex, y, s, C.text)}`, ex + size + 8 + trail + 8];
}

/* ───────────── theme-adaptive styles (for elements that sit on the page) ───────────── */
const adaptive = `<style>
.t{fill:#1f2328}.m{fill:#59636e}.r{stroke:#d0d7de}
@media (prefers-color-scheme:dark){.t{fill:${C.text}}.m{fill:${C.muted}}.r{stroke:${C.line}}}
</style>`;

/* ═════════════ 1. Hero ═════════════ */
{
  const H = 480;
  // card (right) — mirrors the reference's sign-in card
  const cx = 688, cw = 448, ch = 352, cy = (H - ch) / 2;
  const bx = cx + 32, by = cy + 136, bw = cw - 64, bh = 176;
  const k = C.text, s2 = "#a9a9a4", p = "#6d6d68";
  const lines = [
    [["const ", k], ["jayvan", k], [" = {", p]],
    [["  role", s2], [": ", p], ['"Software Developer"', k], [",", p]],
    [["  builds", s2], [": ", p], ['["web", "mobile"]', k], [",", p]],
    [["  cares", s2], [": ", p], ['"clean UI & UX"', k], [",", p]],
    [["  learning", s2], [": ", p], ["true", k], [",", p]],
    [["};", p]],
  ];
  const code = lines
    .map(
      (parts, i) =>
        `<text x="${bx + 20}" y="${by + 36 + i * 24}" font-size="14" font-family="${MONO}" xml:space="preserve">${parts
          .map(([t, c]) => `<tspan fill="${c}">${esc(t)}</tspan>`)
          .join("")}</text>`
    )
    .join("\n");
  const marks = ["#444440", "#777772", "#b4b4ae", C.text]
    .map((c, i) => `<rect x="${cx + 32 + i * 6}" y="${cy + 32}" width="4" height="4" fill="${c}"/>`)
    .join("");

  // anime image (right) — GIF embedded as a data URI so it travels inside the SVG
  // anime image (right): full-height, bleeds off the card edge and fades into the dark background on the left
  const ax = 300, aw = W - ax, ah = H, ay = 0;
  const gif = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "hero-anime.gif")).toString("base64");
  const anime = `
<defs>
<clipPath id="animeClip"><path d="M${ax} 0H${W - 24}a24 24 0 0 1 24 24V${H - 24}a24 24 0 0 1 -24 24H${ax}Z"/></clipPath>
<linearGradient id="animeFadeX" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".15" stop-color="#fff" stop-opacity=".05"/><stop offset=".3" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity=".55"/><stop offset=".6" stop-color="#fff" stop-opacity=".9"/><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#fff"/></linearGradient>
<mask id="animeMask" maskUnits="userSpaceOnUse" x="${ax}" y="0" width="${aw}" height="${ah}"><rect x="${ax}" y="0" width="${aw}" height="${ah}" fill="url(#animeFadeX)"/></mask>
<linearGradient id="animeShade" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#080808" stop-opacity="0"/><stop offset="1" stop-color="#080808" stop-opacity=".5"/></linearGradient>
</defs>
<g clip-path="url(#animeClip)"><g mask="url(#animeMask)">
<image x="${ax}" y="0" width="${aw}" height="${ah}" preserveAspectRatio="xMaxYMid slice" href="data:image/gif;base64,${gif}"/>
<rect x="${ax}" y="0" width="${aw}" height="${ah}" fill="url(#animeShade)"/>
</g></g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="24" stroke="${C.line}"/>`;

  const body = `
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="24" fill="${C.bg}" stroke="${C.line}"/>
<text x="64" y="165" fill="${C.text}" font-size="92" font-weight="700" letter-spacing="1" font-family="'Trajan Pro', Cinzel, Georgia, 'Times New Roman', serif">HI, I'M</text>
<text x="64" y="265" fill="${C.text}" font-size="92" font-weight="700" letter-spacing="1" font-family="'Trajan Pro', Cinzel, Georgia, 'Times New Roman', serif">JAYVAN</text>

<text x="64" y="317" fill="${C.muted}" font-size="19">I build full-stack web and mobile products, from</text>
<text x="64" y="345" fill="${C.muted}" font-size="19">clean interfaces to the APIs and databases behind them.</text>

<!-- text link: the whole hero image is wrapped in a link to the portfolio in README.md -->
<text x="64" y="405" fill="${C.text}" font-size="16" font-weight="600" textLength="112" lengthAdjust="spacingAndGlyphs">View portfolio</text>
<path d="M64 412.5h112" stroke="${C.text}" stroke-opacity=".35"/>
<path d="M188 400h14m-5 -5l5 5l-5 5" stroke="${C.text}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>

${anime}`;

  /* Profile card (code block): kept but switched off in favour of the anime image above.
     To bring it back, put ${profileCard} in the body template in place of ${anime}. */
  const profileCard = `
<!-- profile card -->
<rect x="${cx + .5}" y="${cy + .5}" width="${cw - 1}" height="${ch - 1}" rx="24" fill="${C.panel}" stroke="${C.line}"/>
<g shape-rendering="crispEdges">${marks}</g>
<text x="${cx + 32}" y="${cy + 84}" fill="${C.text}" font-size="28" font-weight="700" letter-spacing="-.5">Jayvan</text>
<text x="${cx + 32}" y="${cy + 112}" fill="${C.muted}" font-size="15">Software Developer</text>
<rect x="${bx + .5}" y="${by + .5}" width="${bw - 1}" height="${bh - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/>
${code}`;
  save("hero.svg", svg(W, H, body));
}

/* ═════════════ 2. Section headings (sit on the page; follow its theme) ═════════════ */
const heading = (file, title, sub) => {
  const H = 38;
  const body = `
<text class="t" x="0" y="27" font-size="32" font-weight="800" letter-spacing=".5">${title.toUpperCase()}</text>
<text class="m" x="${W}" y="27" text-anchor="end" font-size="15">${sub}</text>`;
  save(file, svg(W, H, body, adaptive));
};
heading("h-focus.svg", "What I do", "Interfaces, systems, and apps");
heading("h-stack.svg", "Tech stack", "Tools I reach for");
heading("h-activity.svg", "GitHub activity", "Updated daily");

/* ═════════════ 3. Focus: one panel, three ruled columns ═════════════ */
{
  const H = 232;
  const compose = (...glyphs) =>
    Array.from({ length: glyphs[0].length }, (_, r) => glyphs.map((g) => g[r]).join("0"));
  const lt = ["001", "010", "100", "010", "001"], sl = ["001", "001", "010", "100", "100"], gt = ["100", "010", "001", "010", "100"];
  const icons = {
    ui: ["111111111", "100000001", "100000001", "100000001", "100000001", "111111111", "000010000", "001111100"],
    sys: compose(lt, sl, gt),
    mob: ["1111111", "1000001", "1000001", "1000001", "1000001", "1000001", "1000001", "1011101", "1111111"],
  };
  const cols = [
    { k: "ui", t: "Interfaces", d: ["Modern, responsive UIs and", "reusable components with", "thoughtful, polished UX."] },
    { k: "sys", t: "Systems", d: ["Frontend and backend working", "together to turn ideas into", "functional products."] },
    { k: "mob", t: "Mobile", d: ["Cross-platform apps built", "with React Native, Expo", "and Flutter."] },
  ];
  const cw = W / 3, s = 3;
  const body =
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="24" fill="${C.panel}" stroke="${C.line}"/>` +
    `<path d="M${cw} 32V${H - 32}M${cw * 2} 32V${H - 32}" stroke="${C.line}"/>` +
    cols
      .map((c, i) => {
        const x = i * cw + 40;
        const ic = icons[c.k], iw = ic[0].length * s, ih = ic.length * s;
        return `
<rect x="${x + .5}" y="40.5" width="55" height="55" rx="14" fill="${C.inset}" stroke="${C.line}"/>
${bmp(ic, x + 28 - iw / 2, 68 - ih / 2, s, C.text)}
<text x="${x}" y="136" fill="${C.text}" font-size="20" font-weight="700">${c.t}</text>
${c.d.map((l, j) => `<text x="${x}" y="${164 + j * 22}" fill="${C.muted}" font-size="15">${l}</text>`).join("")}`;
      })
      .join("");
  save("focus.svg", svg(W, H, body));
}

/* ═════════════ 4. Tech stack ═════════════ */
{
  const groups = [
    { t: "Languages", items: ["TypeScript", "JavaScript", "C++", "Java", "PHP", "Python"] },
    { t: "Frontend", items: ["React", "Next.js", "Vite", "Tailwind CSS", "Electron", "Bootstrap", "HTML5", "CSS3"] },
    { t: "Backend", items: ["Node.js", "Express.js", "Laravel", "Inertia.js"] },
    { t: "Mobile", items: ["React Native", "Expo", "Flutter"] },
    { t: "Databases", items: ["MySQL", "PostgreSQL"] },
    { t: "Tools & Platforms", items: ["Postman", "Git", "VS Code", "Antigravity", "Orca", "Laragon"] },
    { t: "Multimedia Skills", wide: true, items: ["Adobe Photoshop", "Canva", "Figma", "OBS Studio", "Meta Business Suite"] },
  ];
  // Authored monogram badges for brands Simple Icons does not carry.
  const BADGES = {
    "VS Code": `<rect x="1" y="1" width="22" height="22" rx="5" fill="#0B1E33" stroke="#3BA0F0" stroke-width="1.5"/><path d="M9 8l-4 4 4 4M15 8l4 4-4 4" stroke="#3BA0F0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    "Antigravity": `<circle cx="12" cy="12" r="11" fill="#14181f" stroke="#8AB4F8" stroke-width="1.5"/><path d="M12 5.5l6 12h-3.2L12 11.8 9.2 17.5H6z" fill="#8AB4F8"/>`,
    "Orca": `<circle cx="12" cy="12" r="11" fill="#f0f0ea"/><path d="M4.5 13.5c2.5-4 6.5-6.5 11-5.5l2-2.5.5 3.2c1 .8 1.8 1.9 2.3 3.1-3.2.2-4.6 2.2-7.6 2.7-3.2.5-6.4-.2-8.2-1z" fill="#0a0a0a"/>`,
    "Adobe Photoshop": `<rect x="1" y="1" width="22" height="22" rx="5" fill="#001E36" stroke="#31A8FF" stroke-width="1.5"/><text x="12" y="16.5" text-anchor="middle" font-size="12" font-weight="800" fill="#31A8FF" font-family="${SANS}">Ps</text>`,
    "Canva": `<circle cx="12" cy="12" r="11" fill="#00C4CC"/><text x="12" y="16.5" text-anchor="middle" font-size="13" font-weight="700" font-style="italic" fill="#ffffff" font-family="${SANS}">C</text>`,
  };
  const gap = 24, cw3 = (W - gap * 2) / 3, pad = 32;
  const cwOf = (g) => (g.wide ? W : cw3);
  const chipH = 48, chipGap = 8, titleBlock = 72;
  const tw = (s) => Math.ceil(s.length * 8.2) + 72;

  const laid = groups.map((g) => {
    let x = 0, y = 0;
    const chips = g.items.map((it) => {
      const w = tw(it);
      if (x + w > cwOf(g) - pad * 2) { x = 0; y += chipH + chipGap; }
      const r = { it, x, y, w };
      x += w + chipGap;
      return r;
    });
    return { ...g, chips, h: titleBlock + y + chipH + pad };
  });
  const rowH = [Math.max(...laid.slice(0, 3).map((g) => g.h)), Math.max(...laid.slice(3, 6).map((g) => g.h)), laid[6].h];
  const rowY = [0, rowH[0] + gap, rowH[0] + rowH[1] + gap * 2];
  const H = rowY[2] + rowH[2];

  const body = laid
    .map((g, i) => {
      const cw = cwOf(g), row = Math.floor(i / 3);
      const x = (i % 3) * (cw3 + gap), y = rowY[row], h = rowH[row];
      const chips = g.chips
        .map(
          (c) => `
<g transform="translate(${pad + c.x} ${titleBlock + c.y})">
<rect x=".5" y=".5" width="${c.w - 1}" height="${chipH - 1}" rx="12" fill="${C.inset}" stroke="${C.line}"/>
<g transform="translate(14 12)">${BADGES[c.it] ?? `<path d="${ICONS[c.it]}" fill="${BRAND[c.it] ?? C.text}"/>`}</g>
<text x="48" y="30" fill="${C.text}" font-size="16" font-weight="500">${esc(c.it)}</text>
</g>`
        )
        .join("");
      return `
<g transform="translate(${x} ${y})">
<rect x=".5" y=".5" width="${cw - 1}" height="${h - 1}" rx="24" fill="${C.panel}" stroke="${C.line}"/>
<text x="${pad}" y="44" fill="${C.muted}" font-size="13" font-weight="700" letter-spacing="1.6">${esc(g.t.toUpperCase())}</text>
<text x="${cw - pad}" y="44" text-anchor="end" fill="${C.dim}" font-size="13" font-weight="600" font-family="${MONO}">${String(g.items.length).padStart(2, "0")}</text>
${chips}
</g>`;
    })
    .join("");
  save("stack.svg", svg(W, H, body));
}

/* ═════════════ 5. Footer: dark panel ═════════════ */
{
  const TOP = 16, H = 104 + TOP; // TOP = transparent margin above the panel
  const body = `
<rect x=".5" y="${TOP + .5}" width="${W - 1}" height="${H - TOP - 1}" rx="24" fill="${C.panel}" stroke="${C.line}"/>
<text x="40" y="${TOP + 52}" fill="${C.text}" font-size="28" font-weight="800" letter-spacing=".5">ALWAYS BUILDING. ALWAYS LEARNING.</text>
<text x="40" y="${TOP + 82}" fill="${C.muted}" font-size="16">Thanks for stopping by. See my work at jayvan-portfolio.vercel.app</text>
${equalizer(W - 40 - 14 * 10 + 2, TOP + 24, 14, 6, 8, 10, PAL_DARK)}`;
  save("footer.svg", svg(W, H, body));
}

console.log("assets written to", OUT);
