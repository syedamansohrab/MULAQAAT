/**
 * Deterministic illustrated SVG avatars (no real photos needed in prototype/demo).
 * Pure function, safe to render inline or as data URI.
 */

const PALETTES = [
  { bg: "#F4EDE4", accent: "#B85C38", skin: "#D99B72", hair: "#2B2118" },
  { bg: "#E6ECE8", accent: "#3B6E5C", skin: "#C6865C", hair: "#1F1A17" },
  { bg: "#EDE8F0", accent: "#6B4E71", skin: "#E5B28A", hair: "#3A2618" },
  { bg: "#F0EAE1", accent: "#8C5E3C", skin: "#B87850", hair: "#1C1613" },
  { bg: "#E7EDF2", accent: "#3E5C76", skin: "#D4956A", hair: "#2D221B" },
  { bg: "#F3E9E7", accent: "#A3485A", skin: "#C88A65", hair: "#231914" },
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
  const glasses = h % 3 === 0;
  const hairVariant = h % 3;

  const hairPath =
    hairVariant === 0
      ? `<path d="M28 46 C28 22, 72 22, 72 46 C72 36, 62 30, 50 30 C38 30, 28 36, 28 46 Z" fill="${p.hair}"/>`
      : hairVariant === 1
        ? `<path d="M26 52 C24 20, 76 20, 74 52 C70 34, 60 28, 50 28 C40 28, 30 34, 26 52 Z" fill="${p.hair}"/>`
        : `<circle cx="50" cy="36" r="22" fill="${p.hair}"/>`;

  const glassesSvg = glasses
    ? `<rect x="37" y="45" width="10" height="7" rx="2" fill="none" stroke="${p.hair}" stroke-width="1.8"/>
       <rect x="53" y="45" width="10" height="7" rx="2" fill="none" stroke="${p.hair}" stroke-width="1.8"/>
       <line x1="47" y1="48" x2="53" y2="48" stroke="${p.hair}" stroke-width="1.8"/>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Illustrated avatar">
    <rect width="100" height="100" rx="24" fill="${p.bg}"/>
    <path d="M22 100 C22 76, 78 76, 78 100 Z" fill="${p.accent}"/>
    <rect x="44" y="62" width="12" height="14" rx="5" fill="${p.skin}"/>
    <circle cx="50" cy="48" r="18" fill="${p.skin}"/>
    ${hairPath}
    <circle cx="43" cy="48" r="2" fill="${p.hair}"/>
    <circle cx="57" cy="48" r="2" fill="${p.hair}"/>
    <path d="M45 56 Q50 60 55 56" fill="none" stroke="${p.hair}" stroke-width="1.8" stroke-linecap="round"/>
    ${glassesSvg}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
