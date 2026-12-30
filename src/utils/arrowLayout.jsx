import PathConfigs from "../config/PathConfigs";

// Інформаційне поле В.4–В.6: 30 мм від рамки (Рисунки Д.4–Д.6)
export const FIELD_LEFT = 40;
export const FIELD_RIGHT = 560;
const ROW_CENTER_Y = 75;
const GAP_AFTER_ARROW = 20; // від стрілки ліворуч до піктограми чи тексту
const GAP_BEFORE_ARROW = 20; // від тексту чи значка до стрілки праворуч

const DIRECTIONS = {
  straight: { rotation: 0, side: "left" },
  "straight-left": { rotation: -45, side: "left" },
  left: { rotation: -90, side: "left" },
  "straight-right": { rotation: 45, side: "right" },
  right: { rotation: 90, side: "right" },
};

// Опорні точки контуру стрілки в міліметрах. Усі відрізки контуру прямі,
// тому межі фігури визначають кінцеві точки сегментів M та C.
const getOutlinePoints = ({ d }, scale) =>
  [...d.matchAll(/([MC])([^MCZ]*)/g)].map(([, , args]) => {
    const n = args.match(/-?\d*\.?\d+/g).map(Number);
    return [n[n.length - 2] * scale, n[n.length - 1] * scale];
  });

// Видимі межі стрілки після повороту навколо центру її прямокутника
const getRotatedBounds = (arrow, scale, rotation) => {
  const cx = (arrow.width * scale) / 2;
  const cy = (arrow.height * scale) / 2;
  const angle = (rotation * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  const points = getOutlinePoints(arrow, scale).map(([x, y]) => [
    (x - cx) * cos - (y - cy) * sin + cx,
    (x - cx) * sin + (y - cy) * cos + cy,
  ]);
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);

  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
    transform: `rotate(${rotation} ${cx} ${cy}) scale(${scale})`,
  };
};

const buildLayout = ({ rotation, side }) => {
  const { d, width: w, height: h, scale } = PathConfigs.smallArrow;
  // width і height малої стрілки в конфігу вже в міліметрах
  const arrow = { d, width: w / scale, height: h / scale };
  const { minX, maxX, minY, maxY, transform } = getRotatedBounds(arrow, scale, rotation);
  const width = maxX - minX;

  return {
    // Видимі межі повернутої стрілки стають на край поля й по центру рядка
    x: side === "left" ? FIELD_LEFT - minX : FIELD_RIGHT - maxX,
    y: ROW_CENTER_Y - (minY + maxY) / 2,
    transform,
    // Де починається піктограма або текст
    contentX: side === "left" ? FIELD_LEFT + width + GAP_AFTER_ARROW : FIELD_LEFT,
    // Скільки місця забрати в тексту праворуч
    reservedRight: side === "right" ? width + GAP_BEFORE_ARROW : 0,
  };
};

const LAYOUTS = Object.fromEntries(
  Object.entries(DIRECTIONS).map(([key, config]) => [key, buildLayout(config)])
);

const NO_ARROW = { contentX: FIELD_LEFT, reservedRight: 0 };

/** Положення стрілки в рядку В.4–В.6; без стрілки (наприклад, «Кінець») — лише поля. */
export const getArrowLayout = (direction) => LAYOUTS[direction] ?? NO_ARROW;

// Стрілка В.1 і В.3: зона 105×105 мм по осі знака (Рисунки Д.1, Д.3)
const BIG_ARROW_ZONE = 105;

/** transform великої стрілки: її видимі межі стають по центру зони, що починається на висоті zoneTop. */
export const getBigArrowTransform = (direction, signWidth, zoneTop) => {
  const arrow = PathConfigs.bigArrow;
  const scale = BIG_ARROW_ZONE / arrow.height;
  const { rotation } = DIRECTIONS[direction] ?? DIRECTIONS.straight;
  const { minX, maxX, minY, maxY, transform } = getRotatedBounds(arrow, scale, rotation);
  const x = signWidth / 2 - (minX + maxX) / 2;
  const y = zoneTop + BIG_ARROW_ZONE / 2 - (minY + maxY) / 2;
  return `translate(${x}, ${y}) ${transform}`;
};
