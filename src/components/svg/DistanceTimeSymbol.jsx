import opentype from "opentype.js";
import boldData from "../../utils/export/RoadUA-Bold.ttf.base64?raw";
import { buildTextPath, textToPath } from "../../utils/textToPath";
import { DISTANCE_TIME_GRAY } from "../../config/colorConfig";
import {
  DIGITS_RIGHT_OFFSET,
  KM_LENGTH,
  MIN_LENGTH,
  TIME_HEIGHT,
  heightToFontSize,
  layoutDistance,
} from "../../utils/distanceTime";

const roadUABold = opentype.parse(
  Uint8Array.from(atob(boldData), (c) => c.charCodeAt(0)).buffer
);

// Підпис, повернутий на 90° проти годинникової стрілки: низ літер на лінії x, початок на лінії y
function VerticalUnit({ text, x, y, length }) {
  const path = buildTextPath(roadUABold, text, 10);
  const { x1, x2 } = path.getBoundingBox();
  const scale = length / (x2 - x1);
  return (
    <path
      d={path.toPathData(3)}
      transform={`translate(${x}, ${y}) rotate(-90) scale(${scale}) translate(${-x1}, 0)`}
    />
  );
}

/** Відстань і час: правий край на лінії right, цифри на базових лініях назви й латиниці. */
function DistanceTimeSymbol({ distance, minutes, showKm = true, right, distanceY, timeY }) {
  const digitsRight = right - DIGITS_RIGHT_OFFSET;
  const { parts, ratio, width } = layoutDistance(distance, showKm);
  const distanceX = (showKm ? digitsRight : right) - width;

  return (
    <g fill={DISTANCE_TIME_GRAY}>
      <g transform={`translate(${distanceX}, ${distanceY}) scale(${ratio}, 1)`}>
        {parts.map(({ text, size, x }, i) => (
          <path key={i} d={textToPath(roadUABold, text, size, x, 0, "left", "baseline")} />
        ))}
      </g>
      {showKm && <VerticalUnit text="km" x={right} y={distanceY} length={KM_LENGTH} />}
      <path
        d={textToPath(roadUABold, minutes, heightToFontSize(TIME_HEIGHT), digitsRight, timeY, "right", "baseline")}
      />
      <VerticalUnit text="min" x={right} y={timeY} length={MIN_LENGTH} />
    </g>
  );
}

export default DistanceTimeSymbol;
