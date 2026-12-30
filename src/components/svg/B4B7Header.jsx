// src/components/headers/B4B7Header.jsx
import React, { useMemo } from "react";
import opentype from "opentype.js";
import { textToPath } from "../../utils/textToPath";
import RectRenderer from "../../utils/RectRenderer";
import CircleRenderer from "../../utils/CircleRenderer";
import PathConfigs from "../../config/PathConfigs";
import CircleConfigs from "../../config/CircleConfigs";
import RectConfigs from "../../config/RectConfigs";
import getColors from "../../config/colorConfig.jsx";
import boldData from "../../utils/export/RoadUA-Bold.ttf.base64?raw";

const fontBuffer = Uint8Array.from(atob(boldData), c => c.charCodeAt(0)).buffer;
const roadUABold = opentype.parse(fontBuffer);

const BICYCLE_SCALE = 86 / PathConfigs.bicycle.height;
const BICYCLE_WIDTH = PathConfigs.bicycle.width * BICYCLE_SCALE;
const GAP = 30;
const CENTER_Y = 105; // спільна вісь велосипеда й номера

const getRectBadge = (routeNumber) => RectConfigs[+routeNumber >= 10 ? "E4B4" : "E3B4"];

/** Велосипед у шапці В.4–В.8, x — лівий край. */
export function HeaderBicycle({ x, color }) {
  return (
    <path
      d={PathConfigs.bicycle.d}
      fill={color}
      fillRule="evenodd"
      transform={`translate(${x}, ${CENTER_Y - (PathConfigs.bicycle.height * BICYCLE_SCALE) / 2}) scale(${BICYCLE_SCALE})`}
    />
  );
}

/** Номер маршруту в шапці В.4–В.8, x — лівий край. */
export function HeaderBadge({ params, x }) {
  const { routeBox } = getColors(params.tableType, params.numberType);
  const isNational = params.numberType === "national";
  const circleBadge = CircleConfigs["E5B4"];
  const rectBadge = getRectBadge(params.routeNumber);

  const fontSize = (isNational ? 38 : 41) / 0.7;
  const textX = x + (isNational ? circleBadge.outerRadius : rectBadge.outerWidth / 2);

  const glyphPath = useMemo(
    () => textToPath(roadUABold, params.routeNumber.toString(), fontSize, textX, CENTER_Y, "center", "middle"),
    [params.routeNumber, fontSize, textX]
  );

  if (params.numberType === "none") return null;

  return (
    <>
      {isNational ? (
        <CircleRenderer
          config={circleBadge}
          outerColor={routeBox.frame}
          innerColor={routeBox.background}
          cx={x + circleBadge.outerRadius}
          cy={CENTER_Y}
        />
      ) : (
        <RectRenderer
          config={rectBadge}
          outerColor={routeBox.frame}
          innerColor={routeBox.background}
          x={x}
          y={CENTER_Y - rectBadge.outerHeight / 2}
        />
      )}
      <path d={glyphPath} fill={routeBox.text} style={{ fontFeatureSettings: '"ss02"' }} />
    </>
  );
}

function B4B7Header({ params }) {
  const colors = getColors(params.tableType, params.numberType);

  const badgeWidth =
    params.numberType === "national"
      ? CircleConfigs["E5B4"].outerRadius * 2
      : getRectBadge(params.routeNumber).outerWidth;
  const groupWidth = BICYCLE_WIDTH + (params.numberType !== "none" ? GAP + badgeWidth : 0);
  const groupX = 300 - groupWidth / 2;

  return (
    <>
      <path d={PathConfigs.topRoundedOuterRect.d} fill={colors.frameColor} />
      <path d={PathConfigs.topRoundedInnerRect.d} fill={colors.backgroundColor} />
      <HeaderBicycle x={groupX} color={colors.symbolColor} />
      <HeaderBadge params={params} x={groupX + BICYCLE_WIDTH + GAP} />
    </>
  );
}

export default B4B7Header;
