// Dependency-free color utilities: OKLCH, WCAG contrast and alpha.

export const hex2rgb = (h) => {
  h = h.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
};

export const rgb2hex = (c) =>
  '#' +
  c
    .map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0'))
    .join('');

const toLin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

export function hex2oklch(h) {
  const [r, g, b] = hex2rgb(h).map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return [L, Math.hypot(A, B), H];
}

export function luminance(h) {
  const [r, g, b] = hex2rgb(h).map(toLin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Adds alpha (0–1) to a #rrggbb color → #rrggbbaa */
export const alpha = (hex, a) =>
  hex.slice(0, 7) + Math.round(a * 255).toString(16).padStart(2, '0');

/** Composites #rrggbbaa over a solid background → #rrggbb */
export function over(fg, bg) {
  const a = fg.length === 9 ? parseInt(fg.slice(7, 9), 16) / 255 : 1;
  const f = hex2rgb(fg.slice(0, 7));
  const g = hex2rgb(bg);
  return rgb2hex(f.map((v, i) => v * a + g[i] * (1 - a)));
}

/** Perceptual distance in OKLab */
export function deltaE(a, b) {
  const [L1, C1, H1] = hex2oklch(a);
  const [L2, C2, H2] = hex2oklch(b);
  const r = Math.PI / 180;
  return Math.hypot(
    L1 - L2,
    C1 * Math.cos(H1 * r) - C2 * Math.cos(H2 * r),
    C1 * Math.sin(H1 * r) - C2 * Math.sin(H2 * r),
  );
}

/** APCA-W3 0.0.98G-4g perceived lightness contrast (positive = dark on light, negative = light on dark) */
export function apcaLc(txt, bg) {
  const y = (h) => {
    const [r, g, b] = hex2rgb(h);
    const v = r ** 2.4 * 0.2126729 + g ** 2.4 * 0.7151522 + b ** 2.4 * 0.072175;
    return v > 0.022 ? v : v + (0.022 - v) ** 1.414;
  };
  const Yt = y(txt);
  const Yb = y(bg);
  if (Math.abs(Yb - Yt) < 0.0005) return 0;
  if (Yb > Yt) {
    const s = (Yb ** 0.56 - Yt ** 0.57) * 1.14;
    return (s < 0.1 ? 0 : s - 0.027) * 100;
  }
  const s = (Yb ** 0.65 - Yt ** 0.62) * 1.14;
  return (s > -0.1 ? 0 : s + 0.027) * 100;
}
