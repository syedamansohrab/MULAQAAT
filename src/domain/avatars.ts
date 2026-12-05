/**
 * Rich editorial illustrated SVG avatars (no real photos needed in prototype/demo).
 * Pure function, deterministic from seed.
 */

const PALETTES = [
  { bg1: "#F7EDE2", bg2: "#EAD4C0", shirt: "#B85C38", skin: "#D99B72", hair: "#2B2118", blush: "#E58B73" },
  { bg1: "#E4EFE9", bg2: "#C7DDD1", shirt: "#2E6F5E", skin: "#C6865C", hair: "#1F1A17", blush: "#D97A6C" },
  { bg1: "#EFEAF4", bg2: "#D8CCE4", shirt: "#6B4E71", skin: "#E5B28A", hair: "#3A2618", blush: "#E8998D" },
  { bg1: "#F5ECE0", bg2: "#E4D1B9", shirt: "#8C5E3C", skin: "#B87850", hair: "#1C1613", blush: "#D07563" },
  { bg1: "#E6EEF4", bg2: "#CADAE8", shirt: "#3E5C76", skin: "#D4956A", hair: "#2D221B", blush: "#E08773" },
  { bg1: "#F5E9EA", bg2: "#E5CCD0", shirt: "#A3485A", skin: "#C88A65", hair: "#231914", blush: "#DB8275" },
];

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export const AVATAR_PRESETS = [
  "warm-terracotta",
  "forest-sage",
  "plum-dusk",
  "ochre-clay",
  "slate-indigo",
  "rose-umber",
] as const;

export function generateAvatarDataUri(seed: string, paletteOverride?: number): string {
  const h = hashSeed(seed);
  const p = PALETTES[(paletteOverride ?? h) % PALETTES.length];
  const isAnanya = seed.includes("ananya") || seed.includes("eval-a");
  const isRohit = seed.includes("rohit") || seed.includes("eval-b");

  const glasses = isRohit ? true : isAnanya ? false : h % 3 === 0;
  const hairVariant = isAnanya ? 1 : isRohit ? 0 : h % 4;
  const hasBeard = isAnanya ? false : isRohit ? true : h % 5 === 1;
  const hasEarrings = isAnanya ? true : isRohit ? false : h % 4 === 2;
  const smileWide = h % 2 === 0;

  const backHair =
    hairVariant === 1
      ? `<path d="M25 56 C22 24, 78 24, 75 56 L78 76 C70 72, 65 68, 62 64 L38 64 C35 68, 30 72, 22 76 Z" fill="${p.hair}"/>`
      : hairVariant === 3
        ? `<circle cx="50" cy="36" r="24" fill="${p.hair}"/><circle cx="32" cy="32" r="10" fill="${p.hair}"/>`
        : "";

  const frontHair =
    hairVariant === 0
      ? `<path d="M29 46 C29 22, 71 22, 71 46 C66 34, 58 30, 50 31 C42 30, 34 34, 29 46 Z" fill="${p.hair}"/>`
      : hairVariant === 1
        ? `<path d="M28 45 C30 22, 70 22, 72 45 C65 32, 54 29, 44 33 C36 36, 31 40, 28 45 Z" fill="${p.hair}"/>`
        : hairVariant === 2
          ? `<path d="M28 44 C28 19, 72 19, 72 44 C64 36, 56 35, 50 35 C44 35, 36 36, 28 44 Z" fill="${p.hair}"/>`
          : `<path d="M30 45 C30 24, 70 24, 70 45 C62 34, 48 31, 30 45 Z" fill="${p.hair}"/>`;

  const beardSvg = hasBeard
    ? `<path d="M33 52 C33 66, 67 66, 67 52 C65 60, 58 63, 50 63 C42 63, 35 60, 33 52 Z" fill="${p.hair}" opacity="0.85"/>`
    : "";

  const earringsSvg = hasEarrings
    ? `<circle cx="30" cy="54" r="2.2" fill="#E9C46A"/><circle cx="70" cy="54" r="2.2" fill="#E9C46A"/>`
    : "";

  const glassesSvg = glasses
    ? `<rect x="36" y="45" width="11" height="8" rx="2.5" fill="none" stroke="${p.hair}" stroke-width="1.8"/>
       <rect x="53" y="45" width="11" height="8" rx="2.5" fill="none" stroke="${p.hair}" stroke-width="1.8"/>
       <line x1="47" y1="49" x2="53" y2="49" stroke="${p.hair}" stroke-width="1.8"/>`
    : "";

  const mouthSvg = smileWide
    ? `<path d="M44 56 Q50 61 56 56" fill="none" stroke="${p.hair}" stroke-width="1.8" stroke-linecap="round"/>`
    : `<path d="M46 56 Q50 59 54 56" fill="none" stroke="${p.hair}" stroke-width="1.8" stroke-linecap="round"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Illustrated portrait">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="26" fill="url(#bg)"/>
    <circle cx="82" cy="18" r="14" fill="#ffffff" opacity="0.25"/>
    ${backHair}
    <path d="M18 100 C20 75, 80 75, 82 100 Z" fill="${p.shirt}"/>
    <path d="M42 75 L50 83 L58 75" fill="none" stroke="#ffffff" stroke-width="1.8" opacity="0.5"/>
    <rect x="44" y="61" width="12" height="15" rx="5" fill="${p.skin}"/>
    <circle cx="31" cy="51" r="3.5" fill="${p.skin}"/>
    <circle cx="69" cy="51" r="3.5" fill="${p.skin}"/>
    ${earringsSvg}
    <circle cx="50" cy="48" r="19" fill="${p.skin}"/>
    <ellipse cx="39" cy="53" rx="3" ry="1.8" fill="${p.blush}" opacity="0.45"/>
    <ellipse cx="61" cy="53" rx="3" ry="1.8" fill="${p.blush}" opacity="0.45"/>
    ${beardSvg}
    ${frontHair}
    <circle cx="42" cy="49" r="2" fill="${p.hair}"/>
    <circle cx="58" cy="49" r="2" fill="${p.hair}"/>
    <path d="M39 44 Q42 42 45 44" fill="none" stroke="${p.hair}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M55 44 Q58 42 61 44" fill="none" stroke="${p.hair}" stroke-width="1.4" stroke-linecap="round"/>
    ${mouthSvg}
    ${glassesSvg}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
