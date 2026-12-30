import React from "react";
import opentype from "opentype.js";
import RectRenderer from "./RectRenderer";
import { textToPath } from "./textToPath";
import { B7Rows, getB7Layout } from "./B7";
import {
  BICYCLE_X,
  COLUMN,
  COLUMN_TOP,
  MAP,
  ROAD_SIGN_HEIGHT,
  SIGN,
  SMALL_FONT_SIZE,
  TITLE_X,
  getB8Footer,
  getB8HeaderLayout,
  getB8MapPlacement,
  getB8MapView,
} from "./b8Layout";
import { HeaderBadge, HeaderBicycle } from "../components/svg/B4B7Header";
import MultiColorSign from "../components/svg/MultiColorSign";
import MultiColorPathConfigs from "../config/MultiColorPathConfigs";
import getColors from "../config/colorConfig.jsx";
import boldData from "./export/RoadUA-Bold.ttf.base64?raw";
import mediumData from "./export/RoadUA-Medium.ttf.base64?raw";

const parseFont = (base64) =>
  opentype.parse(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)).buffer);
const roadUABold = parseFont(boldData);
const roadUAMedium = parseFont(mediumData);

// Назва 38 мм, під нею 22 мм і латиниця 20 мм: разом по центру велосипеда (y = 105)
const TITLE_BASELINE = 103;
const TITLE_EN_BASELINE = 145;

function B8({ params }) {
  const colors = getColors(params.tableType, params.numberType);
  const isTemporary = params.tableType === "temporary";
  const header = getB8HeaderLayout(params);
  const footer = getB8Footer(params);
  const columnCenter = COLUMN.x + COLUMN.width / 2;
  const { width, height } = SIGN;
  const map = params.mapImage;
  const placement = map && getB8MapPlacement(map, getB8MapView(params));

  return (
    <svg width={width} height={height} xmlns="http://www.w3.org/2000/svg">
      <RectRenderer
        config={{ outerWidth: width, outerHeight: height, outerRadius: 45, strokeWidth: 0 }}
        x={0}
        y={0}
        outerColor="#FFFFFF"
        innerColor="#FFFFFF"
      />

      {/* Чорна облямівка 10 мм з відступом 5 мм (п. 6.2.1.5) */}
      <RectRenderer
        config={{ outerWidth: width - 10, outerHeight: height - 10, outerRadius: 40, strokeWidth: 10 }}
        x={5}
        y={5}
        outerColor="#000000"
        innerColor="none"
      />

      {/* Шапка */}
      <path d={`M0,200 V45 A45,45 0 0 1 45,0 H${width - 45} A45,45 0 0 1 ${width},45 V200 Z`} fill={colors.frameColor} />
      <path d={`M10,200 V45 A35,35 0 0 1 45,10 H${width - 45} A35,35 0 0 1 ${width - 10},45 V200 Z`} fill={colors.backgroundColor} />
      <HeaderBicycle x={BICYCLE_X} color={colors.symbolColor} />
      <path d={textToPath(roadUABold, header.title, header.titleFontSize, TITLE_X, TITLE_BASELINE)} fill={colors.symbolColor} />
      <path d={textToPath(roadUAMedium, header.titleEn, SMALL_FONT_SIZE, TITLE_X, TITLE_EN_BASELINE)} fill={colors.symbolColor} />
      <HeaderBadge params={params} x={header.badgeX} />
      {isTemporary && <rect x={5} y={195} width={width - 10} height={10} fill="#000000" />}

      {/* Карта */}
      {map ? (
        <>
          <clipPath id="b8-map">
            <rect x={MAP.x} y={MAP.y} width={MAP.width} height={MAP.height} />
          </clipPath>
          <g clipPath="url(#b8-map)">
            <image
              xlinkHref={map.src}
              x={placement.x}
              y={placement.y}
              width={placement.width}
              height={placement.height}
              preserveAspectRatio="none"
            />
          </g>
        </>
      ) : (
        <rect x={MAP.x} y={MAP.y} width={MAP.width} height={MAP.height} fill="#E5E7EB" />
      )}

      {/* Маршрут: ті самі рядки, що на В.7 */}
      <g transform={`translate(${COLUMN.x}, ${MAP.y}) scale(${COLUMN.scale}) translate(0, ${-COLUMN_TOP})`}>
        <B7Rows params={params} layout={getB7Layout(params)} bandInset={0} />
      </g>

      {/* Дорожній знак і дати */}
      {footer.roadSign && MultiColorPathConfigs[footer.roadSign] && (
        <MultiColorSign
          config={MultiColorPathConfigs[footer.roadSign]}
          x={COLUMN.x}
          y={footer.roadSignY}
          width={COLUMN.width}
          height={ROAD_SIGN_HEIGHT}
        />
      )}
      {footer.dateLines.map(({ text, baseline }) => (
        <path
          key={baseline}
          d={textToPath(roadUAMedium, text, SMALL_FONT_SIZE, columnCenter, baseline, "center")}
          fill="#000000"
        />
      ))}
    </svg>
  );
}

export default B8;
