// Generates the README artwork. Run: node assets/build.mjs
// Everything sits on an 8px grid; every SVG is 1200px wide so panels line up.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)));
mkdirSync(OUT, { recursive: true });

const W = 1200;
const C = {
  bg: "#0d1117",
  panel: "#131a24",
  panel2: "#171f2b",
  line: "#2a3441",
  text: "#e6edf3",
  muted: "#8b98a9",
  a: "#8b7bff", // violet
  b: "#22d3ee", // cyan
};
const FONT = `-apple-system, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif`;
const MONO = `ui-monospace, 'SFMono-Regular', Menlo, Consolas, 'Liberation Mono', monospace`;

const svg = (w, h, body, defs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" font-family="${FONT}">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.a}"/><stop offset="1" stop-color="${C.b}"/></linearGradient>
${defs}
</defs>
${body}
</svg>
`;
const save = (name, content) => writeFileSync(join(OUT, name), content);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* ───────────── 1. Hero ───────────── */
{
  const H = 360;
  const dots = [];
  for (let x = 24; x < W; x += 24)
    for (let y = 24; y < H; y += 24) dots.push(`<circle cx="${x}" cy="${y}" r="1" />`);

  // code window (right)
  const wx = 696, wy = 56, ww = 440, wh = 248;
  const ln = (i, parts) => {
    const y = wy + 88 + i * 24;
    const num = `<text x="${wx + 24}" y="${y}" fill="#4b5668" font-size="13" font-family="${MONO}">${i + 1}</text>`;
    let x = wx + 56;
    const spans = parts
      .map(([t, col]) => `<tspan fill="${col}">${esc(t)}</tspan>`)
      .join("");
    return `${num}<text x="${x}" y="${y}" font-size="14" font-family="${MONO}" xml:space="preserve">${spans}</text>`;
  };
  const k = "#c4b5fd", s = "#7ee2b8", p = "#9fb0c3", n = "#67e8f9";
  const code = [
    [["const ", k], ["jayvan", n], [" = {", p]],
    [["  role", n], [": ", p], ['"Software Developer"', s], [",", p]],
    [["  builds", n], [": ", p], ['["web", "mobile"]', s], [",", p]],
    [["  cares", n], [": ", p], ['"clean UI & UX"', s], [",", p]],
    [["  learning", n], [": ", p], ["true", k], [",", p]],
    [["};", p]],
  ].map((l, i) => ln(i, l)).join("\n");

  const body = `
<rect width="${W}" height="${H}" rx="16" fill="${C.bg}"/>
<g fill="#ffffff" opacity=".07">${dots.join("")}</g>
<circle cx="180" cy="40" r="220" fill="url(#glowA)"/>
<circle cx="1040" cy="320" r="260" fill="url(#glowB)"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="15.5" stroke="${C.line}"/>

<!-- copy -->
<rect x="64" y="64" width="232" height="32" rx="16" fill="${C.panel}" stroke="${C.line}"/>
<circle cx="86" cy="80" r="4" fill="url(#g)"/>
<text x="100" y="85" fill="${C.muted}" font-size="13" font-weight="600" letter-spacing="1.2">SOFTWARE DEVELOPER</text>

<text x="64" y="176" fill="${C.text}" font-size="64" font-weight="800" letter-spacing="-2">Hi, I'm <tspan fill="url(#g)">Jayvan</tspan></text>

<text x="64" y="224" fill="${C.muted}" font-size="18">I build clean, responsive, and user-friendly</text>
<text x="64" y="252" fill="${C.muted}" font-size="18">digital experiences with modern web and mobile</text>
<text x="64" y="280" fill="${C.muted}" font-size="18">technologies.</text>

<!-- code window -->
<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="12" fill="${C.panel}" stroke="${C.line}"/>
<path d="M${wx} ${wy + 48}H${wx + ww}" stroke="${C.line}"/>
<circle cx="${wx + 24}" cy="${wy + 24}" r="5" fill="#ff5f57"/>
<circle cx="${wx + 44}" cy="${wy + 24}" r="5" fill="#febc2e"/>
<circle cx="${wx + 64}" cy="${wy + 24}" r="5" fill="#28c840"/>
<text x="${wx + ww / 2}" y="${wy + 29}" text-anchor="middle" fill="#5d6a7c" font-size="12" font-family="${MONO}">jayvan.ts</text>
${code}`;
  const defs = `
<radialGradient id="glowA"><stop offset="0" stop-color="${C.a}" stop-opacity=".28"/><stop offset="1" stop-color="${C.a}" stop-opacity="0"/></radialGradient>
<radialGradient id="glowB"><stop offset="0" stop-color="${C.b}" stop-opacity=".20"/><stop offset="1" stop-color="${C.b}" stop-opacity="0"/></radialGradient>`;
  save("hero.svg", svg(W, H, body, defs));
}

/* ───────────── 2. Section headings ───────────── */
const heading = (file, no, title, sub) => {
  const H = 72;
  // Headings sit on the page itself, so they follow the viewer's theme.
  const body = `
<style>.t{fill:#1f2328}.m{fill:#59636e}@media (prefers-color-scheme:dark){.t{fill:${C.text}}.m{fill:${C.muted}}}</style>
<text x="0" y="28" fill="url(#g)" font-size="13" font-weight="700" letter-spacing="2">${no}</text>
<text class="t" x="0" y="60" font-size="28" font-weight="700" letter-spacing="-.5">${title}</text>
<text class="m" x="${W}" y="60" text-anchor="end" font-size="15">${sub}</text>`;
  save(file, svg(W, H, body));
};
heading("h-focus.svg", "01 — FOCUS", "What I do", "Interfaces, systems, and apps");
heading("h-stack.svg", "02 — STACK", "Tech stack", "Tools I reach for");
heading("h-activity.svg", "03 — ACTIVITY", "GitHub activity", "Updated daily");

/* ───────────── 3. Focus cards ───────────── */
{
  const cards = [
    { t: "Interfaces", d: ["Modern, responsive UIs and", "reusable components with", "thoughtful, polished UX."], i: "ui" },
    { t: "Systems", d: ["Frontend and backend working", "together to turn ideas into", "functional products."], i: "sys" },
    { t: "Mobile", d: ["Cross-platform apps built", "with React Native, Expo", "and Flutter."], i: "mob" },
  ];
  const gap = 24, cw = (W - gap * 2) / 3, H = 200;
  const icon = {
    ui: `<rect x="0" y="2" width="24" height="20" rx="3" stroke="url(#g)" stroke-width="2"/><path d="M0 8H24" stroke="url(#g)" stroke-width="2"/><circle cx="5" cy="5" r="1" fill="url(#g)"/>`,
    sys: `<path d="M8 6 2 12l6 6M16 6l6 6-6 6" stroke="url(#g)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    mob: `<rect x="5" y="0" width="14" height="24" rx="3" stroke="url(#g)" stroke-width="2"/><path d="M10 19h4" stroke="url(#g)" stroke-width="2" stroke-linecap="round"/>`,
  };
  const body = cards
    .map((c, idx) => {
      const x = idx * (cw + gap);
      return `
<g transform="translate(${x} 0)">
<rect x=".5" y=".5" width="${cw - 1}" height="${H - 1}" rx="12" fill="${C.panel}" stroke="${C.line}"/>
<rect x="24" y="24" width="48" height="48" rx="12" fill="${C.panel2}" stroke="${C.line}"/>
<g transform="translate(36 36)">${icon[c.i]}</g>
<text x="24" y="108" fill="${C.text}" font-size="20" font-weight="700">${c.t}</text>
${c.d.map((l, i) => `<text x="24" y="${136 + i * 22}" fill="${C.muted}" font-size="15">${l}</text>`).join("")}
</g>`;
    })
    .join("");
  save("focus.svg", svg(W, H, body));
}

/* ───────────── 4. Tech stack ───────────── */
{
  const groups = [
    { t: "Languages", c: "#f7df1e", items: ["TypeScript", "JavaScript", "C++", "Java", "PHP", "Python"] },
    { t: "Frontend", c: "#61dafb", items: ["React", "Next.js", "Vite", "Tailwind CSS", "Electron", "Bootstrap", "HTML5", "CSS3"] },
    { t: "Backend", c: "#68d391", items: ["Node.js", "Express.js", "Laravel"] },
    { t: "Mobile", c: "#a78bfa", items: ["React Native", "Expo", "Flutter"] },
    { t: "Databases", c: "#60a5fa", items: ["MySQL", "PostgreSQL"] },
    { t: "Tools & Platforms", c: "#f472b6", items: ["Postman", "Figma", "Git"] },
  ];
  const gap = 24, cw = (W - gap * 2) / 3, pad = 24;
  const chipH = 32, chipGap = 8, titleBlock = 64;
  const tw = (s) => Math.ceil(s.length * 7.4) + 36; // 14px text + dot + padding

  // layout chips per card
  const laid = groups.map((g) => {
    let x = 0, y = 0;
    const chips = g.items.map((it) => {
      const w = tw(it);
      if (x + w > cw - pad * 2) { x = 0; y += chipH + chipGap; }
      const r = { it, x, y, w };
      x += w + chipGap;
      return r;
    });
    return { ...g, chips, h: titleBlock + y + chipH + pad };
  });
  const rowH = [Math.max(laid[0].h, laid[1].h, laid[2].h), Math.max(laid[3].h, laid[4].h, laid[5].h)];
  const rowGap = 24;
  const H = rowH[0] + rowGap + rowH[1];

  const body = laid
    .map((g, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const x = col * (cw + gap), y = row === 0 ? 0 : rowH[0] + rowGap, h = rowH[row];
      const chips = g.chips
        .map(
          (c) => `
<g transform="translate(${pad + c.x} ${titleBlock + c.y})">
<rect x=".5" y=".5" width="${c.w - 1}" height="${chipH - 1}" rx="8" fill="${C.panel2}" stroke="${C.line}"/>
<circle cx="14" cy="16" r="4" fill="${g.c}"/>
<text x="26" y="21" fill="${C.text}" font-size="14" font-weight="500">${esc(c.it)}</text>
</g>`
        )
        .join("");
      return `
<g transform="translate(${x} ${y})">
<rect x=".5" y=".5" width="${cw - 1}" height="${h - 1}" rx="12" fill="${C.panel}" stroke="${C.line}"/>
<text x="${pad}" y="40" fill="${C.muted}" font-size="12" font-weight="700" letter-spacing="1.6">${esc(g.t.toUpperCase())}</text>
<text x="${cw - pad}" y="40" text-anchor="end" fill="#4b5668" font-size="12" font-family="${MONO}">${String(g.items.length).padStart(2, "0")}</text>
${chips}
</g>`;
    })
    .join("");
  save("stack.svg", svg(W, H, body));
}

/* ───────────── 5. Contribution frame (wraps generated 3D graph) ───────────── */
// The graph itself (profile-3d-contrib/*.svg) is generated by the workflow,
// so the README frames it with a CSS-free HTML <img> instead of editing it.

/* ───────────── 6. Footer ───────────── */
{
  const H = 96;
  const body = `
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${C.panel}" stroke="${C.line}"/>
<rect x="24" y="24" width="48" height="48" rx="12" fill="${C.panel2}" stroke="${C.line}"/>
<path d="M48 38l3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3 1.2-6.9-5-4.9 6.9-1z" fill="url(#g)"/>
<text x="92" y="46" fill="${C.text}" font-size="18" font-weight="700">Always building, always learning.</text>
<text x="92" y="70" fill="${C.muted}" font-size="15">Thanks for stopping by — feel free to explore my repositories.</text>`;
  save("footer.svg", svg(W, H, body));
}

console.log("assets written to", OUT);
