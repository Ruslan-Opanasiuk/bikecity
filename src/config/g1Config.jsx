// Горизонтальне ВМО Г.1–Г.4, розміри в мм (Рисунки Б.1–Б.4).
// Знаки витягнуті вздовж дороги, тому заокруглення й рамка по вертикалі в 1,5 раза більші.
// Цифри: 550 мм заввишки, а завширшки як у шрифту заввишки 350 мм
const DIGITS = { digitHeight: 550, digitBaseHeight: 350 };
// У національних цифри пропорційно менші (326/350), інакше широкі номери (42, 74) підходять впритул до краю овалу
const NATIONAL_DIGITS = { digitHeight: (550 * 326) / 350, digitBaseHeight: 326 };

const CORNER = { radiusX: 90, radiusY: 135, frameX: 50, frameY: 75 };

const ELLIPSE = { width: 700, height: 1000, ...NATIONAL_DIGITS };
const SINGLE_DIGIT = { width: 450, height: 900, ...CORNER, ...DIGITS };
const DOUBLE_DIGIT = { width: 700, height: 900, ...CORNER, ...DIGITS };

export const getG1Config = (numberType, routeNumber) => {
  if (numberType === "national") return ELLIPSE;
  return String(routeNumber ?? "").length > 1 ? DOUBLE_DIGIT : SINGLE_DIGIT;
};
