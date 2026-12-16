// Turns the generated 3D contribution graph into a monochrome, framed copy
// so it matches the README's black-and-white theme.
// Run after the generator: node assets/mono.mjs
import { readFileSync, writeFileSync } from "node:fs";

const src = "profile-3d-contrib/profile-night-view.svg";
const dst = "profile-3d-contrib/profile-mono.svg";

const raw = readFileSync(src, "utf8");
const open = raw.match(/<svg[^>]*>/)[0];
const inner = raw.slice(open.length, raw.lastIndexOf("</svg>"));

const out = `${open}<defs>
<filter id="mono" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.15" intercept=".02"/><feFuncG type="linear" slope="1.15" intercept=".02"/><feFuncB type="linear" slope="1.15" intercept=".02"/></feComponentTransfer></filter>
<clipPath id="frame"><rect width="1280" height="850" rx="26"/></clipPath>
</defs>
<g clip-path="url(#frame)"><g filter="url(#mono)">${inner}</g></g>
<rect x=".5" y=".5" width="1279" height="849" rx="26" fill="none" stroke="#2c2c2c"/></svg>
`;
writeFileSync(dst, out);
console.log("wrote", dst);
