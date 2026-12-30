import React, { useMemo } from "react";
import opentype from "opentype.js";
import { buildTextPath } from "./textToPath";
import { getG1Config } from "../config/g1Config";

// Завантажуємо та парсимо шрифт один раз для оптимізації
import boldData from "../utils/export/RoadUA-Bold.ttf.base64?raw";
const fontBuffer = Uint8Array.from(atob(boldData), c => c.charCodeAt(0)).buffer;
const roadUABold = opentype.parse(fontBuffer);

function G1({ params }) {
  // --- 1. Визначення кольорів залежно від типу маршруту ---
  const { numberType = 'national', routeNumber = '' } = params;
  let colors;

  switch (numberType) {
    case 'local':
      colors = {
        frame: '#0075ed',
        background: '#0075ed',
        text: '#FFFFFF',
      };
      break;
    case 'regional':
      colors = {
        frame: '#fa0000',
        background: '#fa0000',
        text: '#FFFFFF',
      };
      break;
    case 'national':
      colors = {
        frame: '#fec100',
        background: '#fec100',
        text: '#333333',
      };
      break;
    case 'temporary':
      colors = {
        frame: '#fec100',
        background: '#808080',
        text: '#fec100',
      };
      break;
    default:
      colors = { frame: '#0075ed', background: '#0075ed', text: '#FFFFFF' };
  }

  // --- 2. Форма та розміри знака ---
  const isNational = numberType === 'national';
  const {
    width, height, radiusX, radiusY, frameX, frameY, digitHeight, digitBaseHeight,
  } = getG1Config(numberType, routeNumber);

  // --- 3. Цифри: кожна рівно digitHeight заввишки, номер по центру знака ---
  const digits = useMemo(() => {
    const fontSize = digitBaseHeight / 0.7;
    const path = buildTextPath(roadUABold, String(routeNumber), fontSize, digitHeight);
    const { x1, y1, x2, y2 } = path.getBoundingBox();
    return {
      d: path.toPathData(2),
      transform: `translate(${width / 2 - (x1 + x2) / 2}, ${height / 2 - (y1 + y2) / 2})`,
    };
  }, [routeNumber, width, height, digitHeight, digitBaseHeight]);

  // --- 4. Рендер SVG ---
  return (
    <svg
      width={width}
      height={height}
      xmlns="http://www.w3.org/2000/svg"
    >
      {isNational ? (
        <ellipse cx={width / 2} cy={height / 2} rx={width / 2} ry={height / 2} fill={colors.background} />
      ) : (
        <>
          <rect width={width} height={height} rx={radiusX} ry={radiusY} fill={colors.frame} />
          <rect
            x={frameX}
            y={frameY}
            width={width - 2 * frameX}
            height={height - 2 * frameY}
            rx={radiusX - frameX}
            ry={radiusY - frameY}
            fill={colors.background}
          />
        </>
      )}
      <path d={digits.d} transform={digits.transform} fill={colors.text} />
    </svg>
  );
}

export default G1;
