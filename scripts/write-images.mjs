import { mkdirSync, writeFileSync } from "fs";

const pouches = [
  ["white-chocolate", "#F4E2B0", "#A8141E", "White Chocolate", "17 g"],
  ["caramel-butter", "#E7A15A", "#151210", "Caramel Butter", "17 g"],
  ["wasabi", "#7DAB6A", "#151210", "Wasabi", "11 g"],
  ["sour-cream-onion", "#D5E3C8", "#151210", "Sour Cream & Onion", "11 g"],
];

mkdirSync("public/images/pouches", { recursive: true });
mkdirSync("public/uploads", { recursive: true });

function pouch(name, color, ink, grams, back) {
  const detail = back
    ? `<text x="180" y="250" text-anchor="middle" font-family="Arial" font-size="18" fill="${ink}">Nutrition on the pack</text>`
    : `<text x="180" y="300" text-anchor="middle" font-family="Georgia" font-size="28" font-style="italic" fill="${ink}">${name}</text>
       <text x="180" y="336" text-anchor="middle" font-family="Arial" font-size="16" fill="${ink}">${grams}</text>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 520">
  <rect width="360" height="520" rx="48" fill="${color}"/>
  <rect x="46" y="36" width="70" height="448" rx="35" fill="#ffffff" opacity="0.28"/>
  <text x="180" y="150" text-anchor="middle" font-family="Arial" font-size="14" font-weight="700" letter-spacing="4" fill="${ink}">CORNISTA</text>
  ${detail}
  <text x="180" y="470" text-anchor="middle" font-family="Arial" font-size="12" fill="${ink}">Illustration · replace with pack photo</text>
</svg>`;
}

for (const [slug, color, ink, name, grams] of pouches) {
  writeFileSync(`public/images/pouches/${slug}.svg`, pouch(name, color, ink, grams, false));
  writeFileSync(`public/images/pouches/${slug}-back.svg`, pouch(name, color, ink, grams, true));
}

writeFileSync(
  "public/images/logo.svg",
  `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="18" fill="#A8141E"/>
  <ellipse cx="32" cy="34" rx="10" ry="16" fill="#F9C21E"/>
  <ellipse cx="28" cy="30" rx="3" ry="6" fill="#FFF9EE" opacity="0.7"/>
</svg>`,
);

writeFileSync("public/uploads/.gitkeep", "");
console.log("images written");
