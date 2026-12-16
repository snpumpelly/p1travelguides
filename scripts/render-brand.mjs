import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const svg = readFileSync(new URL("../public/favicon.svg", import.meta.url));
const out = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url));

await sharp(svg).resize(32, 32).png().toFile(out("favicon-32.png"));
await sharp(svg).resize(180, 180).png().toFile(out("apple-touch-icon.png"));
await sharp(svg).resize(512, 512).png().toFile(out("logo.png"));

const card = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#1F3D2B"/>
  <rect x="88" y="150" width="132" height="10" fill="#A8843A"/>
  <text x="88" y="310" fill="#F7F3E8" font-family="Georgia, 'Times New Roman', serif" font-size="92">P1 Travel Guides</text>
  <text x="88" y="390" fill="#E2CF9C" font-family="Georgia, 'Times New Roman', serif" font-size="36" font-style="italic">First-hand guides from people who've actually been.</text>
  <text x="88" y="500" fill="#CDBB8C" font-family="Georgia, 'Times New Roman', serif" font-size="24" letter-spacing="4">P1 MANAGEMENT LLC</text>
</svg>`;

await sharp(Buffer.from(card)).jpeg({ quality: 82 }).toFile(out("og-default.jpg"));
console.log("Wrote favicon PNGs, logo.png, and og-default.jpg");
