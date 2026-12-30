import opentype from "opentype.js";
import { buildTextPath } from "./textToPath";
import boldData from "./export/RoadUA-Bold.ttf.base64?raw";
import mediumData from "./export/RoadUA-Medium.ttf.base64?raw";

const parseFont = (base64) =>
  opentype.parse(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)).buffer);

const FONTS = { bold: parseFont(boldData), medium: parseFont(mediumData) };
const REFERENCE_SIZE = 100;
const cache = new Map();

/**
 * Ширина напису так, як його намалює textToPath: від лівого до правого краю
 * контурів. canvas.measureText тут не годиться: він додає порожні поля крайніх
 * літер і кернінг, яких у намальованому тексті немає.
 */
export function drawnTextWidth(text, weight, fontSize) {
  if (!text) return 0;
  const key = `${weight}|${text}`;
  if (!cache.has(key)) {
    const { x1, x2 } = buildTextPath(FONTS[weight], text, REFERENCE_SIZE).getBoundingBox();
    cache.set(key, (x2 - x1) / REFERENCE_SIZE);
  }
  return cache.get(key) * fontSize;
}
