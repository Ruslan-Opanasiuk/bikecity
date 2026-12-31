import { drawnTextWidth } from "./drawnTextWidth";
import PathConfigs from "../config/PathConfigs";
import CircleConfigs from "../config/CircleConfigs";
import RectConfigs from "../config/RectConfigs";

// Знак В.8 за рисунком Д.8, 1 px = 1 мм
export const SIGN = { width: 1200, height: 900 };
export const MAP = { x: 45, y: 238, width: 832, height: 609 };
// Права колонка: рядки В.7, зменшені до 40 %
export const COLUMN = { x: 915, width: 240, scale: 0.4 };
// Верх підпису «km» у координатах В.7: ця точка стає врівень з верхом карти
export const COLUMN_TOP = 229.5;

export const BICYCLE_X = 62;
export const BICYCLE_HEIGHT = 86;
const HEADER_GAP = 30;
const HEADER_RIGHT = SIGN.width - BICYCLE_X;
export const TITLE_X =
  BICYCLE_X +
  (PathConfigs.bicycle.width * BICYCLE_HEIGHT) / PathConfigs.bicycle.height +
  HEADER_GAP;

// Висота великої літери становить 0,7 кегля
const fontSizeFor = (capHeight) => capHeight / 0.7;
export const TITLE_FONT_SIZE = fontSizeFor(38);
export const SMALL_FONT_SIZE = fontSizeFor(20);
const MIN_TITLE_SCALE = 0.8; // п. 6.2.1.12

// Знак і дати внизу колонки: висоти й проміжки
export const DATE_HEIGHT = 20;
export const ROAD_SIGN_HEIGHT = 78;
export const FOOTER_GAP = 20;

const DEFAULT_TITLES = {
  permanent: ["Веломаршрут", "Cycle route"],
  seasonal: ["Сезонний веломаршрут", "Seasonal cycle route"],
  temporary: ["Тимчасовий веломаршрут", "Temporary cycle route"],
};

/** Назва в шапці: введена або типова для цього знака. */
export function getB8Titles(params) {
  const [ua, en] = DEFAULT_TITLES[params.tableType] || DEFAULT_TITLES.permanent;
  const number = params.numberType !== "none" && params.routeNumber ? ` ${params.routeNumber}` : "";
  return {
    title: params.title?.trim() || ua,
    titleEn: params.titleEn?.trim() || en + number,
  };
}

function getBadgeWidth({ numberType, routeNumber }) {
  if (numberType === "none") return 0;
  if (numberType === "national") return CircleConfigs.E5B4.outerRadius * 2;
  return RectConfigs[+routeNumber >= 10 ? "E4B4" : "E3B4"].outerWidth;
}

/** Розміри назв у шапці; titleOverflow — скільки бракує назві, зменшеній на 20 %. */
export function getB8HeaderLayout(params) {
  const { title, titleEn } = getB8Titles(params);
  const badgeWidth = getBadgeWidth(params);
  const available = HEADER_RIGHT - TITLE_X - (badgeWidth ? HEADER_GAP + badgeWidth : 0);
  const fullWidth = drawnTextWidth(title, "bold", TITLE_FONT_SIZE);
  const scale = Math.min(1, available / fullWidth);
  return {
    title,
    titleEn,
    titleFontSize: TITLE_FONT_SIZE * scale,
    badgeX: TITLE_X + fullWidth * scale + HEADER_GAP,
    titleOverflow: Math.max(0, fullWidth * MIN_TITLE_SCALE - available),
    titleEnOverflow: Math.max(0, drawnTextWidth(titleEn, "medium", SMALL_FONT_SIZE) - available),
  };
}

const ROMAN_MONTHS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

/** «2025-06-01» → «01.VI.2025» (пп. 10.4.5, 10.5.3) */
export function formatB8Date(iso) {
  const match = /^([1-9]\d{3})-(\d{2})-(\d{2})$/.exec(iso || "");
  return match ? `${match[3]}.${ROMAN_MONTHS[match[2] - 1]}.${match[1]}` : "";
}

/** Дорожній знак і дати: від низу карти вгору. */
export function getB8Footer(params) {
  const hasDates = params.tableType !== "permanent";
  const dates = hasDates ? [params.startDate, params.endDate].map(formatB8Date).filter(Boolean) : [];
  const roadSign = params.tableType === "temporary" ? params.roadSign || null : null;

  let bottom = MAP.y + MAP.height;
  const dateLines = [...dates].reverse().map((text) => {
    const line = { text, baseline: bottom };
    bottom -= DATE_HEIGHT + FOOTER_GAP;
    return line;
  });
  const roadSignY = bottom - ROAD_SIGN_HEIGHT;
  if (roadSign) bottom = roadSignY - FOOTER_GAP;

  return { dateLines, roadSign, roadSignY, rowsBottom: bottom };
}

/** Скільки міліметрів лишилося під рядками; від'ємне — рядки не вміщуються. */
function getFreeHeight(params, rowsHeight) {
  const rowsTop = 240; // верх першого рядка на В.7
  const rowsBottom = MAP.y + (rowsTop - COLUMN_TOP + rowsHeight) * COLUMN.scale;
  return getB8Footer(params).rowsBottom - rowsBottom;
}

/** Скільки ще рядків такої висоти (у координатах В.7) можна додати. */
export const getB8FreeRows = (params, rowsHeight, rowHeight) =>
  Math.max(0, Math.floor((getFreeHeight(params, rowsHeight) + 0.01) / (rowHeight * COLUMN.scale)));

/** На скільки міліметрів вміст виходить за своє місце; 0 — вміщується. */
export function getB8Overflow(params, rowsHeight) {
  const header = getB8HeaderLayout(params);
  return {
    route: Math.max(0, -getFreeHeight(params, rowsHeight)),
    title: header.titleOverflow,
    titleEn: header.titleEnOverflow,
  };
}

export const MAX_MAP_ZOOM = 4;

/** Масштаб і точка зображення (частки ширини й висоти), що стоїть у центрі рамки. */
export const getB8MapView = (params) => ({
  zoom: params.mapZoom ?? 1,
  centerX: params.mapCenterX ?? 0.5,
  centerY: params.mapCenterY ?? 0.5,
});

/** За zoom = 1 карта рівно заповнює рамку; білих полів не буває за жодного положення. */
export function getB8MapPlacement(image, { zoom, centerX, centerY }) {
  const scale = Math.max(MAP.width / image.width, MAP.height / image.height) * zoom;
  const width = image.width * scale;
  const height = image.height * scale;
  const clamp = (center, half) => Math.min(1 - half, Math.max(half, center));
  const x = clamp(centerX, MAP.width / 2 / width);
  const y = clamp(centerY, MAP.height / 2 / height);
  return {
    x: MAP.x + MAP.width / 2 - x * width,
    y: MAP.y + MAP.height / 2 - y * height,
    width,
    height,
    centerX: x,
    centerY: y,
    // менше 1 мм зайвого рухати немає сенсу
    canMove: width - MAP.width > 1 || height - MAP.height > 1,
  };
}
