import PathConfigs from "../config/PathConfigs";
import { getRouteBadgeGroupWidth } from "../components/svg/RouteBadgeGroup";
import { FIELD_RIGHT, getArrowLayout } from "./arrowLayout";
import { computeTextLayout } from "./TextLayout";
import { getReservedWidths } from "./distanceTime";
import { drawnTextWidth } from "./drawnTextWidth";

const GAP_AFTER_ICON = 20;

// Об'єкти В.7, символ яких стоїть на шкалі, а не перед написом
const B7_ICONS_ON_SCALE = new Set([
  "cityCentre", "bridge", "interchange", "bicycleRoute", "district", "other", "water", "streetNetwork",
]);

const getIconKey = ({ icon, isUrbanCenter }) =>
  icon === "streetNetwork" && isUrbanCenter ? "cityCentre" : icon;

/** Місце для написів у рядку В.4–В.6. */
export function getB4TextArea(params) {
  const { contentX, reservedRight } = getArrowLayout(params.direction);
  const icon = PathConfigs[getIconKey(params)];
  const textX = contentX + (icon ? icon.width * icon.scale + GAP_AFTER_ICON : 0);
  const available = FIELD_RIGHT - textX - reservedRight;
  const reserved = getReservedWidths(params);

  return {
    textX,
    availableTextWidthMain: available - (reserved?.main ?? 0) - getRouteBadgeGroupWidth(params),
    availableTextWidthSecondary: available - (reserved?.secondary ?? 0),
  };
}

/** Місце для написів у рядку В.7. */
export function getB7TextArea(params) {
  const iconKey = getIconKey(params);
  const icon = PathConfigs[iconKey];
  const iconWidth = B7_ICONS_ON_SCALE.has(iconKey)
    ? 0
    : (icon?.width || 0) * (icon?.scale2 || 1) + GAP_AFTER_ICON;
  const textX = 136 + iconWidth + (params.isTemporaryRoute ? 63 : 0);
  const availableTextWidthSecondary = 600 - 28 - textX;

  return {
    textX,
    availableTextWidthMain: availableTextWidthSecondary - getRouteBadgeGroupWidth(params),
    availableTextWidthSecondary,
  };
}

/** Чи назва не вміщується у свій рядок навіть найменшим дозволеним шрифтом. */
export function isTextTooLong(params, isB7) {
  const area = isB7 ? getB7TextArea(params) : getB4TextArea(params);
  const layout = computeTextLayout({ ...params, ...area });
  if (layout.isOverflowing) return true;

  // Поруч із часом латиниця теж має вміститися, інакше вона на нього заходить
  return !isB7 && getReservedWidths(params) !== null &&
    drawnTextWidth(layout.secondaryLine, "medium", layout.fontSize2) >
      area.availableTextWidthSecondary + 0.01;
}

/** Назва вміщується, а разом із відстанню й часом — ні: тоді позначку не малюють. */
export function hasNoRoomForDistance(params) {
  return getReservedWidths(params) !== null &&
    isTextTooLong(params, false) &&
    !isTextTooLong({ ...params, distance: "" }, false);
}
