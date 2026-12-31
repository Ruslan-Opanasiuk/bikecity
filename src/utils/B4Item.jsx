import React, { useMemo } from "react";
import opentype from "opentype.js";
import PathConfigs from "../config/PathConfigs";
import { FIELD_RIGHT, getArrowLayout } from "./arrowLayout";
import { computeTextLayout } from "./TextLayout";
import RouteBadgeGroup from "../components/svg/RouteBadgeGroup";
import DistanceTimeSymbol from "../components/svg/DistanceTimeSymbol";
import { textToPath } from "../utils/textToPath";
import { getDistanceTime } from "./distanceTime";
import boldData from "../utils/export/RoadUA-Bold.ttf.base64?raw";
import mediumData from "../utils/export/RoadUA-Medium.ttf.base64?raw";

const boldBuf = Uint8Array.from(atob(boldData), (c) => c.charCodeAt(0)).buffer;
const mediumBuf = Uint8Array.from(atob(mediumData), (c) => c.charCodeAt(0)).buffer;
const roadUABold = opentype.parse(boldBuf);
const roadUAMedium = opentype.parse(mediumBuf);

const BASE_FONT_SIZE_PRIMARY = 38;
const BASE_FONT_SIZE_SECONDARY = 20;
const FONT_VISUAL_HEIGHT_COEFF = 96 / 76;
// Від виносних елементів латиниці до хвилі 7 мм — стільки ж, скільки від виносних елементів
// української назви до великої літери латиниці
const WAVE_Y = 112;

function B4Item({
  params,
  x = 0,
  y = 0,
  transform,
  isLast = false,
  index = 0,
  contentOffsetY = 0,
}) {
  const shouldShowTemporaryBg = params.isTemporaryRoute === true;
  const isEndRoute = params.direction === "end" && index === 0;

  let iconKey = params.icon;
  if (iconKey === "streetNetwork" && params.isUrbanCenter) {
    iconKey = "cityCentre";
  }
  const icon = iconKey && PathConfigs[iconKey];



  const {
    textX,
    availableTextWidthMain,
    availableTextWidthSecondary,
  } = params;


  
  const arrow = PathConfigs.smallArrow;
  const arrowLayout = getArrowLayout(params.direction);
  const iconX = arrowLayout.contentX;

  // === РОЗРАХУНОК ТЕКСТОВОГО ЛЕЯУТУ ===
  const {
    mainTextLines,
    secondaryLine,
    fontSize1,
    fontSize2,
    applyYShift,
    waveCount,
    waveWidth,
    routeBadgeX,
  } = computeTextLayout({
    ...params, // Передаємо всі параметри, включаючи вже розраховані
  });

  // === Генерація SVG Path для тексту (без змін) ===
  const mainTextPaths = useMemo(() => {
    return mainTextLines.map((line, i) => {
      const baselineY = mainTextLines.length === 1 ? 35 + BASE_FONT_SIZE_PRIMARY / 2 - applyYShift : i === 0 ? 35 : 75;
      return textToPath(roadUABold, line, fontSize1, textX, baselineY, "left", "visualX");
    });
  }, [mainTextLines.join("|"), fontSize1, textX, applyYShift]);

  const secondaryPath = useMemo(() => {
    const baselineY = mainTextLines.length === 1 ? 115 - BASE_FONT_SIZE_SECONDARY * 0.5 - BASE_FONT_SIZE_SECONDARY * (FONT_VISUAL_HEIGHT_COEFF - 1) - applyYShift : 115;
    return textToPath(roadUAMedium, secondaryLine, fontSize2, textX, baselineY, "left", "visualX");
  }, [secondaryLine, fontSize2, textX, mainTextLines.length, applyYShift]);

  const badgeParams = { ...params, isTerminus: isEndRoute, isTemporaryRoute: shouldShowTemporaryBg };
  // Верх позначок на рівні верху назви (Рисунок Ж.4); біля водойм назву піднято на 10 мм заради хвилі
  const badgeY = params.icon === "water" ? 25 : 35;
  const distanceTime = getDistanceTime(params);
  // Відстань на базовій лінії назви (її останнього рядка), час — на лінії латиниці
  const isSingleLine = mainTextLines.length === 1;
  const nameCenterY = isSingleLine ? 54 - applyYShift : 75;
  const latinCenterY = isSingleLine ? 99.7 - applyYShift : 115;
  const distanceY = nameCenterY + (fontSize1 * 0.7) / 2;
  const timeY = latinCenterY + (fontSize2 * 0.7) / 2;
  const stripe = params.b4Items?.length === 1 ? PathConfigs.stripeB4 : PathConfigs.stripeB5B6;

  // === РЕНДЕР SVG (без змін) ===
  return (
    <g transform={transform || `translate(${x}, ${y})`}>
      {shouldShowTemporaryBg && (isLast ? <path d={PathConfigs.temporaryRouteFooterBg.d} fill="#F5C30D" fillRule="evenodd" /> : <rect x={10} y={0} width={580} height={150} fill="#F5C30D" />)}
      <g transform={`translate(0, ${contentOffsetY})`}>
        {/* Смуга перекриває сіре тло номера, але йде за написами й символами (п. 6.2.4.12) */}
        {isEndRoute && (
          <>
            <RouteBadgeGroup params={badgeParams} x={routeBadgeX} y={badgeY} layer="background" />
            <path d={stripe.d} fill="#CC0000" />
          </>
        )}
        {mainTextPaths.map((d, i) => (<path key={i} d={d} fill="black" style={{ fontFeatureSettings: '"ss02"' }} />))}
        <path d={secondaryPath} fill="black" style={{ fontFeatureSettings: '"ss02"' }} />
        {arrowLayout.transform && !params.hideArrow && (
          <g transform={`translate(${arrowLayout.x}, ${arrowLayout.y}) ${arrowLayout.transform}`}>
            <path d={arrow.d} fill="black" />
          </g>
        )}
        {icon && (
          <g transform={`translate(${iconX}, ${75 - (icon.height * icon.scale) / 2}) scale(${icon.scale})`}>
            <path d={icon.d} fill="#000" fillRule="evenodd" />
          </g>
        )}
        {params.icon === "water" && (
          <g transform={`translate(${textX}, ${WAVE_Y})`}>
            {Array.from({ length: waveCount }).map((_, i) => (
              <path key={i} d={PathConfigs.waves.d} transform={`translate(${i * waveWidth}, 0) scale(${PathConfigs.waves.scale})`} fill="#005187" />
            ))}
          </g>
        )}
        <RouteBadgeGroup
          params={badgeParams}
          x={routeBadgeX}
          y={badgeY}
          layer={isEndRoute ? "foreground" : "all"}
        />
        {distanceTime?.distance && (
          <DistanceTimeSymbol
            {...distanceTime}
            showKm={params.showKm}
            right={FIELD_RIGHT - arrowLayout.reservedRight}
            distanceY={distanceY}
            timeY={timeY}
          />
        )}
      </g>
    </g>
  );
}

export default B4Item;