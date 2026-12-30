import React from 'react';
import PathConfigs from '../config/PathConfigs';
import { getG1Config } from '../config/g1Config';
import G1 from '../utils/G1';
import DimensionRuler from './svg/DimensionRuler';

function RoadMarkingPreview({ markingType, g1Sign, g1Params }) {
  
  // ==========================================================
  // 1. СПІЛЬНІ КОНСТАНТИ ТА РОЗРАХУНКИ
  // ==========================================================
  
  const g1Scale = 0.05;
  const gBicycle1 = PathConfigs.gBicycle1;
  const gA = PathConfigs.gA;
  const gBicycle2 = PathConfigs.gBicycle2;
  const people = PathConfigs.people;
  const chevron = PathConfigs.chevron;

  const { 
    numberType = '', routeNumber = '', arrowType = 'none',
    isTwoDirections, secondNumberType, secondRouteNumber, secondArrowType,
    showDimensions = false
  } = g1Params || {};

  const showSecondArrow = isTwoDirections && secondArrowType && secondArrowType !== 'none';
  const secondArrowToRender = showSecondArrow ? PathConfigs[secondArrowType] : null;

  const g1Size = getG1Config(numberType, routeNumber);
  const pathColor = g1Params?.numberType === 'temporary' ? '#fec100' : '#FFFFFF';

  const secondG1Size = getG1Config(secondNumberType, secondRouteNumber);
  // Два знаки поруч вирівняні по правому краю, тож відступи рахуються від довшого
  const finalRotatedG1Width =
    (isTwoDirections ? Math.max(g1Size.height, secondG1Size.height) : g1Size.height) * g1Scale;
  const finalRotatedG1Height = g1Size.width * g1Scale;
  
  const canvasWidth = 400;
  const canvasHeight = 100;

  // Розмітка по центру полотна; xCoords закінчується правим краєм останнього елемента
  const centerX = (xCoords) => (canvasWidth - xCoords[xCoords.length - 1]) / 2;

  
  // Логіка для визначення, яку стрілку малювати
  const showArrow = arrowType && arrowType !== 'none';
  const arrowToRender = showArrow ? PathConfigs[arrowType] : null;

  const arrowYOffsets = {
    arrowStraight: 40,
    arrowSide: 28,
    arrowStraightSide: 27.5,
    arrowSideR: 47,
    arrowStraightSideR: 40,
  };
  // Два номери поруч: 0,10 м між ними (Рисунок В.8), 1 одиниця = 0,02 м
  const firstSignBottom = canvasHeight / 2 - 2.5;
  const secondSignTop = canvasHeight / 2 + 2.5;

  const lst1 = {
    arrowStraight: firstSignBottom-finalRotatedG1Height/2-10,
    arrowSide: firstSignBottom-finalRotatedG1Height/2-22,
    arrowStraightSide: firstSignBottom-0.5-finalRotatedG1Height/2-22,
  };


  // Висота другого знака після повороту
  const finalRotatedSecondG1Height = secondG1Size.width * g1Scale;

  const lst2 = {
    arrowStraight: secondSignTop+finalRotatedSecondG1Height/2-10,
    arrowSideR: secondSignTop+finalRotatedSecondG1Height/2-3,
    arrowStraightSideR: secondSignTop+finalRotatedSecondG1Height/2-9.5,
  };



  switch (markingType) {
    
    case 'Спільна смуга вело та маршрутного транспорту': {

      const xCoords = [0, 100, 122.5, 122.5+finalRotatedG1Width, 145+finalRotatedG1Width, 295+finalRotatedG1Width]; 
      const calculationResult = finalRotatedG1Width * 2 / 100;
      const dimensionLabels = ['2.00', '0.45', calculationResult.toFixed(2), '0.45', '3.00'];

      return (
        <svg
          width={canvasWidth}
          height={125} // Враховуємо місце для лінійки
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* --- Основне полотно розмітки --- */}
          <g>
            <rect x="0" y="0" width={canvasWidth} height={canvasHeight} fill="#808080" />
            <g transform={`translate(${centerX(xCoords)}, 0)`}>
              
              {/* Велосипед */}
              <g transform={`translate(0, ${(canvasHeight - gBicycle1.height) / 2})`}>
                <path d={gBicycle1.d} fill={pathColor} fillRule="evenodd"/>
              </g>

              {/* Знак G1 */}
              <g transform={`translate(${22.5 + finalRotatedG1Width + gBicycle1.width}, ${(canvasHeight - finalRotatedG1Height) / 2})`}>
                <g transform={`scale(${g1Scale}) rotate(90)`}>
                  {g1Sign}
                </g>
              </g>

              {/* Стрілка */}
              <g transform={`translate(${45 + finalRotatedG1Width + gBicycle1.width}, ${(canvasHeight - gA.height) / 2})`}>
                <path d={gA.d} fill={pathColor} fillRule="evenodd"/>
              </g>

              {/* --- Лінійка з розмірами --- */}
              {showDimensions && (
                <g transform={`translate(0, ${canvasHeight+2})`}>
                  <DimensionRuler 
                    lines={xCoords} 
                    dimensions={dimensionLabels}
                  />
                </g>
              )}
            </g>
          </g>

        </svg>
      );
    }
      
    case 'Велопішохідна доріжка / зона': {
      // Номер між піктограмами, по 0,30 м з обох боків (Рисунок В.2)
      const gap = 15;
      const signX = gBicycle2.width + gap;
      const peopleX = signX + finalRotatedG1Width + gap;
      const xCoords = [0, gBicycle2.width, signX, signX + finalRotatedG1Width, peopleX, peopleX + people.width];
      const calculationResult = finalRotatedG1Width * 2 / 100;
      const dimensionLabels = ['1.00', '0.30', calculationResult.toFixed(2), '0.30', '1.10'];
      return (
        <svg width={canvasWidth} height={125} xmlns="http://www.w3.org/2000/svg">
          <rect x="0" y="0" width={canvasWidth} height={canvasHeight} fill="#808080" />
          <g transform={`translate(${centerX(xCoords)}, 0)`}>
            <g transform={`translate(0, ${(canvasHeight - gBicycle2.height) / 2})`}>
              <path d={gBicycle2.d} fill={pathColor} fillRule="evenodd"/>
            </g>
            <g transform={`translate(${signX + finalRotatedG1Width}, ${(canvasHeight - finalRotatedG1Height) / 2})`}>
              <g transform={`scale(${g1Scale}) rotate(90)`}>{g1Sign}</g>
            </g>
            <g transform={`translate(${peopleX}, ${(canvasHeight - people.height) / 2})`}>
              <path d={people.d} fill={pathColor} fillRule="evenodd"/>
            </g>
            {showDimensions && (
              <g transform={`translate(0, ${canvasHeight+2})`}>
                <DimensionRuler 
                  lines={xCoords} 
                  dimensions={dimensionLabels}
                />
              </g>
            )}
          </g>
        </svg>
      );
    }

    case 'Велосипедний коридор': {
      const xCoords = [0, 172.5, 195, 195+finalRotatedG1Width]; 
      const calculationResult = finalRotatedG1Width * 2 / 100;
      const dimensionLabels = ['3.45', '0.45', calculationResult.toFixed(2)];

      const xCoords2 = [0, 172.5, 195, 195+finalRotatedG1Width, 208+finalRotatedG1Width, 257+finalRotatedG1Width]; 
      const dimensionLabels2 = ['3.45', '0.45', calculationResult.toFixed(2), '0.20', '1.10'];
      
      const secondG1Sign = isTwoDirections 
        ? <G1 params={{ numberType: secondNumberType, routeNumber: secondRouteNumber }} /> 
        : null;

      if (isTwoDirections) { 
      return (
        // Варіант зі стрілкою (старий B.4)
        <svg width={canvasWidth} height={125} xmlns="http://www.w3.org/2000/svg">
          <rect x="0" y="0" width={canvasWidth} height={canvasHeight} fill="#808080" />
          <g transform={`translate(${centerX(xCoords2)}, 0)`}>
            <g transform={`translate(0, ${(canvasHeight - chevron.height) / 2})`}><path d={chevron.d} fill={pathColor} fillRule="evenodd"/></g>
            <g transform={`translate(${9 + chevron.width}, ${(canvasHeight - gBicycle1.height) / 2})`}><path d={gBicycle1.d} fill={pathColor} fillRule="evenodd"/></g>
            
              <g transform={`translate(${31.5 + chevron.width + gBicycle1.width + finalRotatedG1Width}, ${firstSignBottom-finalRotatedG1Height})`}><g transform={`scale(${g1Scale}) rotate(90)`}>{g1Sign}</g></g>
              {showArrow && arrowToRender && <g transform={`translate(${41.5 + chevron.width + gBicycle1.width + finalRotatedG1Width}, ${lst1[arrowType]})`}><path d={arrowToRender.d} fill={pathColor} /></g>}

              <g transform={`translate(${31.5 + chevron.width + gBicycle1.width + finalRotatedG1Width}, ${secondSignTop})`}><g transform={`scale(${g1Scale}) rotate(90)`}>{secondG1Sign}</g></g>
              {showSecondArrow && secondArrowToRender && <g transform={`translate(${41.5 + chevron.width + gBicycle1.width + finalRotatedG1Width}, ${lst2[secondArrowType]})`}><path d={secondArrowToRender.d} fill={pathColor} /></g>}
            
            
            
            {showDimensions && (
              <g transform={`translate(0, ${canvasHeight+2})`}>
                <DimensionRuler 
                  lines={xCoords2} 
                  dimensions={dimensionLabels2}
                />
              </g>
            )}
          </g>
        </svg>
      );
      } else if (showArrow) {
      return (
        // Варіант зі стрілкою (старий B.4)
        <svg width={canvasWidth} height={125} xmlns="http://www.w3.org/2000/svg">
          <rect x="0" y="0" width={canvasWidth} height={canvasHeight} fill="#808080" />
          <g transform={`translate(${centerX(xCoords2)}, 0)`}>
            <g transform={`translate(0, ${(canvasHeight - chevron.height) / 2})`}><path d={chevron.d} fill={pathColor} fillRule="evenodd"/></g>
            <g transform={`translate(${9 + chevron.width}, ${(canvasHeight - gBicycle1.height) / 2})`}><path d={gBicycle1.d} fill={pathColor} fillRule="evenodd"/></g>
            <g transform={`translate(${31.5 + chevron.width + gBicycle1.width + finalRotatedG1Width}, ${(canvasHeight - finalRotatedG1Height) / 2})`}><g transform={`scale(${g1Scale}) rotate(90)`}>{g1Sign}</g></g>
            {arrowToRender && (
              <g transform={`translate(${41.5 + chevron.width + gBicycle1.width + finalRotatedG1Width}, ${arrowYOffsets[arrowType] || 40})`}>
                <path d={arrowToRender.d} fill={pathColor} fillRule="evenodd"/>
              </g>
            )}
            {showDimensions && (
              <g transform={`translate(0, ${canvasHeight+2})`}>
                <DimensionRuler 
                  lines={xCoords2} 
                  dimensions={dimensionLabels2}
                />
              </g>
            )}
          </g>
        </svg>
      );
      } else {
      return (
        // Варіант без стрілки (старий B.3)
        <svg width={canvasWidth} height={125} xmlns="http://www.w3.org/2000/svg">
          <rect x="0" y="0" width={canvasWidth} height={canvasHeight} fill="#808080" />
          <g transform={`translate(${centerX(xCoords)}, 0)`}>
            <g transform={`translate(0, ${(canvasHeight - chevron.height) / 2})`}><path d={chevron.d} fill={pathColor} fillRule="evenodd"/></g>
            <g transform={`translate(${9 + chevron.width}, ${(canvasHeight - gBicycle1.height) / 2})`}><path d={gBicycle1.d} fill={pathColor} fillRule="evenodd"/></g>
            <g transform={`translate(${31.5 + chevron.width + gBicycle1.width + finalRotatedG1Width}, ${(canvasHeight - finalRotatedG1Height) / 2})`}><g transform={`scale(${g1Scale}) rotate(90)`}>{g1Sign}</g></g>
            {showDimensions && (
              <g transform={`translate(0, ${canvasHeight+2})`}>
                <DimensionRuler 
                  lines={xCoords} 
                  dimensions={dimensionLabels}
                />
              </g>
            )}
          </g>
        </svg>
      );
    }
  }

    case 'Велосипедна смуга': {
      const xCoords = [0, 100, 122.5, 122.5+finalRotatedG1Width]; 
      const calculationResult = finalRotatedG1Width * 2 / 100;
      const dimensionLabels = ['2.00', '0.45', calculationResult.toFixed(2)];

      const xCoords2 = [0, 100, 122.5, 122.5+finalRotatedG1Width, 135.5+finalRotatedG1Width, 184.5+finalRotatedG1Width]; 
      const dimensionLabels2 = ['2.00', '0.45', calculationResult.toFixed(2), '0.20', '1.30'];
      
      const secondG1Sign = isTwoDirections 
        ? <G1 params={{ numberType: secondNumberType, routeNumber: secondRouteNumber }} /> 
        : null;


      if (isTwoDirections) { 
        return (
 
          <svg width={canvasWidth} height={125} xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width={canvasWidth} height={canvasHeight} fill="#808080" />
            <g transform={`translate(${centerX(xCoords2)}, 0)`}>
              <g transform={`translate(0, ${(canvasHeight - gBicycle1.height) / 2})`}><path d={gBicycle1.d} fill={pathColor} fillRule="evenodd"/></g>
              
              <g transform={`translate(${22.5 + gBicycle1.width + finalRotatedG1Width}, ${firstSignBottom-finalRotatedG1Height})`}><g transform={`scale(${g1Scale}) rotate(90)`}>{g1Sign}</g></g>
              {showArrow && arrowToRender && <g transform={`translate(${31.5 + gBicycle1.width + finalRotatedG1Width}, ${lst1[arrowType]})`}><path d={arrowToRender.d} fill={pathColor} /></g>}

              <g transform={`translate(${22.5 + gBicycle1.width + finalRotatedG1Width}, ${secondSignTop})`}><g transform={`scale(${g1Scale}) rotate(90)`}>{secondG1Sign}</g></g>
              {showSecondArrow && secondArrowToRender && <g transform={`translate(${31.5 + gBicycle1.width + finalRotatedG1Width}, ${lst2[secondArrowType]})`}><path d={secondArrowToRender.d} fill={pathColor} /></g>}
              
              {showDimensions && (
                <g transform={`translate(0, ${canvasHeight+2})`}>
                  <DimensionRuler 
                    lines={xCoords2} 
                    dimensions={dimensionLabels2}
                  />
                </g>
              )}
            </g>
          </svg>
        );
      } else if (showArrow) {
        return (
          // Варіант зі стрілкою (старий B.6)
          <svg width={canvasWidth} height={125} xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width={canvasWidth} height={canvasHeight} fill="#808080" />
            <g transform={`translate(${centerX(xCoords2)}, 0)`}>
              <g transform={`translate(0, ${(canvasHeight - gBicycle1.height) / 2})`}><path d={gBicycle1.d} fill={pathColor} fillRule="evenodd"/></g>
              <g transform={`translate(${22.5 + gBicycle1.width + finalRotatedG1Width}, ${(canvasHeight - finalRotatedG1Height) / 2})`}><g transform={`scale(${g1Scale}) rotate(90)`}>{g1Sign}</g></g>
              {arrowToRender && (
                <g transform={`translate(${31.5 + gBicycle1.width + finalRotatedG1Width}, ${arrowYOffsets[arrowType]})`}>
                  <path d={arrowToRender.d} fill={pathColor} fillRule="evenodd"/>
                </g>
              )}
              {showDimensions && (
                <g transform={`translate(0, ${canvasHeight+2})`}>
                  <DimensionRuler 
                    lines={xCoords2} 
                    dimensions={dimensionLabels2}
                  />
                </g>
              )}
            </g>
          </svg>
        );
      } else {
        return(
          // Варіант без стрілки (старий B.5)
          <svg width={canvasWidth} height={125} xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width={canvasWidth} height={canvasHeight} fill="#808080" />
            <g transform={`translate(${centerX(xCoords)}, 0)`}>
              <g transform={`translate(0, ${(canvasHeight - gBicycle1.height) / 2})`}><path d={gBicycle1.d} fill={pathColor} fillRule="evenodd"/></g>
              <g transform={`translate(${22.5 + gBicycle1.width + finalRotatedG1Width}, ${(canvasHeight - finalRotatedG1Height) / 2})`}><g transform={`scale(${g1Scale}) rotate(90)`}>{g1Sign}</g></g>
              {showDimensions && (
                <g transform={`translate(0, ${canvasHeight+2})`}>
                  <DimensionRuler 
                    lines={xCoords} 
                    dimensions={dimensionLabels}
                  />
                </g>
              )}
            </g>
          </svg>
        );    
      }
    }

case 'Велосипедна доріжка': {
      // Створюємо другий знак G1, якщо потрібно
      const xCoords = [0, 50, 72.5, 72.5+finalRotatedG1Width]; 
      const calculationResult = finalRotatedG1Width * 2 / 100;
      const dimensionLabels = ['1.00', '0.45', calculationResult.toFixed(2)];

      const xCoords2 = [0, 50, 72.5, 72.5+finalRotatedG1Width, 85.5+finalRotatedG1Width, 134.5+finalRotatedG1Width]; 
      const dimensionLabels2 = ['1.00', '0.45', calculationResult.toFixed(2), '0.20', '1.10'];

      const secondG1Sign = isTwoDirections 
        ? <G1 params={{ numberType: secondNumberType, routeNumber: secondRouteNumber }} /> 
        : null;

      // --- ОСНОВНА ЛОГІКА РЕНДЕРУ ДЛЯ B.7 ---
      if (isTwoDirections) {
        // --- ВИПАДОК 3: ДВА НАПРЯМКИ ---
        return (
          <svg width={canvasWidth} height={125} xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width={canvasWidth} height={canvasHeight} fill="#808080" />
            <g transform={`translate(${centerX(xCoords2)}, 0)`}>
              <g transform={`translate(0, ${(canvasHeight - gBicycle2.height) / 2})`}><path d={gBicycle2.d} fill={pathColor} fillRule="evenodd"/></g>
              {/* Перший напрямок */}
              <g transform={`translate(${22.5 + gBicycle2.width + finalRotatedG1Width}, ${firstSignBottom-finalRotatedG1Height})`}><g transform={`scale(${g1Scale}) rotate(90)`}>{g1Sign}</g></g>
              {showArrow && arrowToRender && <g transform={`translate(${31.5 + gBicycle2.width + finalRotatedG1Width}, ${lst1[arrowType]})`}><path d={arrowToRender.d} fill={pathColor} /></g>}

              {/* Другий напрямок */}
              <g transform={`translate(${22.5 + gBicycle2.width + finalRotatedG1Width}, ${secondSignTop})`}><g transform={`scale(${g1Scale}) rotate(90)`}>{secondG1Sign}</g></g>
              {showSecondArrow && secondArrowToRender && <g transform={`translate(${31.5 + gBicycle2.width + finalRotatedG1Width}, ${lst2[secondArrowType]})`}><path d={secondArrowToRender.d} fill={pathColor} /></g>}
              
              {showDimensions && (
                <g transform={`translate(0, ${canvasHeight+2})`}>
                  <DimensionRuler 
                    lines={xCoords2} 
                    dimensions={dimensionLabels2}
                  />
                </g>
              )}
            </g>
            {/* <rect x="0" y={55+finalRotatedSecondG1Height/2} width={400} height={1} fill="red" /> */}
          </svg>
        );
      } else if (showArrow) {
        // --- ВИПАДОК 2: ОДИН НАПРЯМОК ЗІ СТРІЛКОЮ ---
        return (
          <svg width={canvasWidth} height={125} xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width={canvasWidth} height={canvasHeight} fill="#808080" />
            <g transform={`translate(${centerX(xCoords2)}, 0)`}>
              <g transform={`translate(0, ${(canvasHeight - gBicycle2.height) / 2})`}><path d={gBicycle2.d} fill={pathColor} fillRule="evenodd"/></g>
              <g transform={`translate(${22.5 + gBicycle2.width + finalRotatedG1Width}, ${(canvasHeight - finalRotatedG1Height) / 2})`}><g transform={`scale(${g1Scale}) rotate(90)`}>{g1Sign}</g></g>
              {arrowToRender && <g transform={`translate(${31.5 + gBicycle2.width + finalRotatedG1Width}, ${arrowYOffsets[arrowType]})`}><path d={arrowToRender.d} fill={pathColor} fillRule="evenodd"/></g>}
              {showDimensions && (
                <g transform={`translate(0, ${canvasHeight+2})`}>
                  <DimensionRuler 
                    lines={xCoords2} 
                    dimensions={dimensionLabels2}
                  />
                </g>
              )}
            </g>
          </svg>
        );
      } else {
        // --- ВИПАДОК 1: ОДИН НАПРЯМОК БЕЗ СТРІЛКИ ---
        return (
          <svg width={canvasWidth} height={125} xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width={canvasWidth} height={canvasHeight} fill="#808080" />
            <g transform={`translate(${centerX(xCoords)}, 0)`}>
              <g transform={`translate(0, ${(canvasHeight - gBicycle2.height) / 2})`}><path d={gBicycle2.d} fill={pathColor} fillRule="evenodd"/></g>
              <g transform={`translate(${22.5 + gBicycle2.width + finalRotatedG1Width}, ${(canvasHeight - finalRotatedG1Height) / 2})`}><g transform={`scale(${g1Scale}) rotate(90)`}>{g1Sign}</g></g>
              {showDimensions && (
                <g transform={`translate(0, ${canvasHeight+2})`}>
                  <DimensionRuler 
                    lines={xCoords} 
                    dimensions={dimensionLabels}
                  />
                </g>
              )}
            </g>
          </svg>
        );
      }
    }


    default:
      return (
        <div style={{ border: '2px dashed #ccc', padding: '20px', textAlign: 'center' }}>
          <p>Оберіть тип розмітки для візуалізації.</p>
        </div>
      );
  }
}

export default RoadMarkingPreview;