import { drawnTextWidth } from "./drawnTextWidth";

// Позначка відстані й часу праворуч у рядку В.4–В.6 (пп. 6.2.4.10, 6.2.5.12, 6.2.5.13)

export const DISTANCE_HEIGHT = 27; // як малі літери назви
export const TIME_HEIGHT = 20; // як напис латиницею
export const COMMA_HEIGHT = DISTANCE_HEIGHT * (2 / 3);
export const COMMA_GAP = 2;
export const KM_LENGTH = 17.4;
export const MIN_LENGTH = 20;

const GAP_BEFORE_SYMBOL = 20;
const UNIT_WIDTH = 14; // вертикальний підпис km чи min разом із проміжком до цифр
const MIN_DIGIT_RATIO = 0.8; // п. 6.2.1.13: звужувати не більше ніж на 20 %
const MAX_DISTANCE_WIDTH = 58; // найширше число, «44,4», звужене на 20 %
const MAX_TIME_WIDTH = 49; // найширше число до 360 хв

const MAX_MINUTES = 360;
const DEFAULT_SPEED = 15;
const SPEEDS = { national: 25, regional: 20, local: 15 }; // км/год

/** Розмір шрифту, за якого цифри мають задану висоту в міліметрах. */
export const heightToFontSize = (height) => height / 0.7;

export const getRouteSpeed = (numberType) => SPEEDS[numberType] ?? DEFAULT_SPEED;

/**
 * Що показати в рядку: { distance, minutes } або { hiddenReason }, якщо відстань
 * введено, але позначку не ставлять. null — відстані немає.
 */
export function getDistanceTime({ distance, direction, tableType, isTemporaryRoute, numberType }) {
  const text = (distance ?? "").replace(/,$/, "");
  const km = parseFloat(text.replace(",", "."));
  if (!(km > 0)) return null;

  if (direction === "end") return { hiddenReason: "end" };
  if (tableType === "temporary" || isTemporaryRoute) return { hiddenReason: "temporary" };

  const minutes = Math.max(1, Math.round((km / getRouteSpeed(numberType)) * 60));
  if (minutes > MAX_MINUTES) return { hiddenReason: "tooLong" };

  return { distance: text, minutes: String(minutes) };
}

/** Найбільша ширина позначки: ширше число звужується. */
const getSymbolWidth = (showKm = true) =>
  showKm ? MAX_DISTANCE_WIDTH + UNIT_WIDTH : MAX_TIME_WIDTH + UNIT_WIDTH;

/**
 * Скільки місця позначка забирає в написів разом із проміжком. Рахуємо від видимих цифр:
 * назва стоїть навпроти відстані, латиниця — навпроти часу. null — позначки немає.
 */
export function getReservedWidths(params) {
  const { distance, minutes } = getDistanceTime(params) ?? {};
  if (!distance) return null;

  const { showKm = true } = params;
  const minutesWidth = drawnTextWidth(minutes, "bold", heightToFontSize(TIME_HEIGHT));
  return {
    main: layoutDistance(distance, showKm).width + (showKm ? UNIT_WIDTH : 0) + GAP_BEFORE_SYMBOL,
    secondary: minutesWidth + UNIT_WIDTH + GAP_BEFORE_SYMBOL,
  };
}

/** Частини числа зліва направо, звужені до доступної ширини; x — від лівого краю числа. */
export function layoutDistance(text, showKm = true) {
  const size = heightToFontSize(DISTANCE_HEIGHT);
  const [whole, tenths] = text.split(",");
  const parts = [{ text: whole, size, x: 0 }];
  let width = drawnTextWidth(whole, "bold", size);

  if (tenths) {
    const commaSize = heightToFontSize(COMMA_HEIGHT);
    parts.push({ text: ",", size: commaSize, x: width + COMMA_GAP });
    width += drawnTextWidth(",", "bold", commaSize) + 2 * COMMA_GAP;
    parts.push({ text: tenths, size, x: width });
    width += drawnTextWidth(tenths, "bold", size);
  }

  const available = getSymbolWidth(showKm) - (showKm ? UNIT_WIDTH : 0);
  const ratio = Math.max(MIN_DIGIT_RATIO, Math.min(1, available / width));
  return { parts, ratio, width: width * ratio };
}

/** Відстань від правого краю позначки до правого краю цифр. */
export const DIGITS_RIGHT_OFFSET = UNIT_WIDTH;
