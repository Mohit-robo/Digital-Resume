/**
 * Deterministic Bounding Box & Class Chip Color Generator
 */

interface ClassColor {
  border: string;
  fill: string;
  text: string;
}

const BASE_PALETTE: ClassColor[] = [
  { border: "#10B981", fill: "rgba(16, 185, 129, 0.20)", text: "#6EE7B7" }, // Emerald
  { border: "#3B82F6", fill: "rgba(59, 130, 246, 0.20)", text: "#93C5FD" }, // Blue
  { border: "#F59E0B", fill: "rgba(245, 158, 11, 0.20)", text: "#FCD34D" }, // Amber
  { border: "#EC4899", fill: "rgba(236, 72, 153, 0.20)", text: "#F472B6" }, // Pink
  { border: "#8B5CF6", fill: "rgba(139, 92, 246, 0.20)", text: "#C4B5FD" }, // Violet
  { border: "#06B6D4", fill: "rgba(6, 182, 212, 0.20)", text: "#67E8F9" }, // Cyan
  { border: "#F97316", fill: "rgba(249, 115, 22, 0.20)", text: "#FDBA74" }, // Orange
  { border: "#14B8A6", fill: "rgba(20, 184, 166, 0.20)", text: "#5EEAD4" }, // Teal
  { border: "#E11D48", fill: "rgba(225, 29, 72, 0.20)", text: "#FDA4AF" },  // Rose
  { border: "#84CC16", fill: "rgba(132, 204, 22, 0.20)", text: "#BEF264" }, // Lime
];

const PALETTE_SIZE = 100;

function hslToHex(h: number, sat: number, light: number): string {
  const s = sat / 100;
  const l = light / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x: number) => Math.round(255 * x).toString(16).padStart(2, "0");

  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`.toUpperCase();
}

function hexToRgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);

  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** 100 distinct colors: the 10 hand-picked ones first, then golden-angle hues with alternating lightness. */
function buildPalette(): ClassColor[] {
  const palette = [...BASE_PALETTE];
  for (let i = palette.length; i < PALETTE_SIZE; i++) {
    const hue = (i * 137.508) % 360;
    const light = i % 2 === 0 ? 45 : 55;
    const border = hslToHex(hue, 72, light);
    palette.push({ border, fill: hexToRgba(border, 0.2), text: hslToHex(hue, 85, 78) });
  }

  return palette;
}

const CLASS_PALETTE: ClassColor[] = buildPalette();

/** FNV-1a: spreads similar names (license_plate, license_plate_2) over the palette instead of summing characters. */
function hashName(name: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) {
    h ^= name.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }

  return h >>> 0;
}

/** Stable color per class: by class id when numeric, by name hash when a name is given. */
export function getClassColor(classIdOrName: number | string): ClassColor {
  const idx =
    typeof classIdOrName === "number"
      ? Math.abs(classIdOrName) % CLASS_PALETTE.length
      : hashName(classIdOrName.trim().toLowerCase()) % CLASS_PALETTE.length;

  return CLASS_PALETTE[idx];
}
