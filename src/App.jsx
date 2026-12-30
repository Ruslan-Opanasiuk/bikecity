import { useCallback, useState } from "react";

import SignTypeSidebar from "./components/SignTypeSidebar";
import SignPreview from "./components/SignPreview";
import B1B7SettingsPanel from "./components/settings/B1B7SettingsPanel";
import B8SettingsPanel from "./components/settings/B8SettingsPanel";
import B4B7ItemsPanel from "./components/settings/B4B7ItemSettings";
import G1SettingsPanel from "./components/settings/G1SettingsPanel";
import ExportBlock from "./components/ExportBlock";
import ExportMarkingBlock from "./components/ExportMarkingBlock";
import { exportSVG, exportPNG, exportPDF} from "./utils/exportHelpers";
import PathConfigs from "./config/PathConfigs";

import {
  defaultB1B3Params,
  defaultB4Params,
  defaultB7Params,
} from "./config/defaultParams";

import { hasNoRoomForDistance, isTextTooLong } from "./utils/textArea";
import { getB7Layout } from "./utils/B7";
import { getB8Overflow } from "./utils/b8Layout";

// Знаки зі схемою маршруту: рядки й налаштування об'єктів у них однакові
const isRouteSign = (type) => type === "B7" || type === "B8";

// Тимчасовий відрізок буває на постійних знаках (наклейка), а на В.8 ще й на тимчасових:
// такий стенд стоїть на місці об'їзду й показує, куди він веде
const canSignHaveDetour = (signType, { tableType }) =>
  tableType === "permanent" || (signType === "B8" && tableType === "temporary");

const withoutForbiddenDetours = (signType, params) =>
  params.b4Items && !canSignHaveDetour(signType, params)
    ? { ...params, b4Items: params.b4Items.map((item) => ({ ...item, isTemporaryRoute: false })) }
    : params;

const getOverflow = (params) => {
  const effective = withoutForbiddenDetours("B8", params);
  return getB8Overflow(effective, getB7Layout(effective).rowsHeight);
};

const OVERFLOW_MESSAGES = {
  route: "Не вміщується на знаку, зменште кількість обʼєктів",
  title: "Назва не вміщується",
  titleEn: "Англійська назва не вміщується",
};

/** Чого стане забагато на В.8 після зміни. */
const findNewOverflow = (current, next) => {
  const before = getOverflow(current);
  const after = getOverflow(next);
  return Object.keys(after).find((key) => after[key] > before[key] + 0.01);
};

// Під яким полем показати, що зміна не вміщується
const getItemField = (before, after) => {
  const changed = Object.keys(after).filter((key) => after[key] !== before[key]);
  if (changed.includes("isTemporaryRoute")) return "isTemporaryRoute";
  if (changed.includes("icon")) return "icon";
  return changed.some((key) => /^(show|extra)/.test(key)) ? "badges" : "text";
};
const PANEL_FIELDS = {
  tableType: "tableType",
  numberType: "number",
  routeNumber: "number",
  forceUniformTextSize: "forceUniformTextSize",
};

const defaultG1Params = {
  numberType: 'national',
  routeNumber: '',
  markingType: 'Спільна смуга вело та маршрутного транспорту',
};

const BicycleIconInFrame = () => {
  const icon = PathConfigs.bicycle;
  const desiredWidth = 36;
  const boxSize = 48;
  const scale = desiredWidth / icon.width;
  const finalHeight = icon.height * scale;
  const translateX = (boxSize - desiredWidth) / 2;
  const translateY = (boxSize - finalHeight) / 2;

  return (
    <svg width={boxSize} height={boxSize} viewBox={`0 0 ${boxSize} ${boxSize}`} xmlns="http://www.w3.org/2000/svg">
      <rect width={boxSize} height={boxSize} rx="7" fill="#005187" />
      <g transform={`translate(${translateX}, ${translateY}) scale(${scale})`}>
        <path d={icon.d} fill="white" fillRule="evenodd"/>
      </g>
    </svg>
  );
};

function App() {
  const [signType, setSignType] = useState("B1");
  const [params, setParams] = useState(defaultB1B3Params);
  const [signSize, setSignSize] = useState(null);
  // Ті самі розміри не зберігаємо вдруге, інакше прев'ю перемальовується без кінця
  const updateSignSize = useCallback((next) => {
    setSignSize((prev) =>
      prev?.width === next.width && prev?.height === next.height ? prev : next
    );
  }, []);
  const [limit, setLimit] = useState(null); // { field, message } — остання відхилена зміна на В.8

  const isB1toB3 = ["B1", "B2", "B3"].includes(signType);
  const isB8 = signType === "B8";
  const isB4orB7 = signType === "B4" || isRouteSign(signType);
  const usesB1B6Panel = ["B1", "B2", "B3", "B4", "B7", "B8"].includes(signType);
  const enableDirection = isB1toB3 && signType !== "B2";

  const handleSignTypeChange = (newType) => {
    setSignType(newType);
    setLimit(null);
    if (["B1", "B2", "B3"].includes(newType)) setParams({ ...defaultB1B3Params });
    else if (newType === "B4") setParams({ ...defaultB4Params });
    else if (isRouteSign(newType)) setParams({ ...defaultB7Params });
    // ВИПРАВЛЕНО ТУТ: "Г1" на "G1"
    else if (newType === "G1") setParams({ ...defaultG1Params });
    else setParams({});
  };

  /** На В.8 відхиляє зміну, після якої вміст не вміститься. */
  const isRejected = (next, field) => {
    const overflow = isB8 && findNewOverflow(params, next);
    if (!overflow) {
      setLimit(null);
      return false;
    }
    setLimit((prev) =>
      prev?.field === field && prev.message === OVERFLOW_MESSAGES[overflow]
        ? prev
        : { field, message: OVERFLOW_MESSAGES[overflow] }
    );
    return true;
  };

  const setParamsAndStore = (newParams) => {
    if (isRouteSign(signType)) {
      const count = Math.max(1, Math.min(20, newParams.objectCount || 1));
      const existing = newParams.b4Items || [];
      const padded = Array.from({ length: count }, (_, i) => (
        existing[i] || { mainText: "", subText: "", direction: "straight", routeNumber: "", icon: "", isTemporaryRoute: false, isUrbanCenter: false, forcedFontSize1: null, alignedTextX: null, distance: "" }
      ));
      newParams.b4Items = padded;

      // Кількість об'єктів зупиняється на найбільшій, що вміщується
      if (isB8 && count > params.objectCount) {
        const atCount = (n) => ({ ...newParams, objectCount: n, b4Items: padded.slice(0, n) });
        let fitting = count;
        while (fitting > params.objectCount && findNewOverflow(params, atCount(fitting))) fitting--;
        setLimit(
          fitting < count ? { field: "objectCount", message: `Більше ${fitting} обʼєктів не вміщується` } : null
        );
        setParams(atCount(fitting));
        return;
      }
    }
    const changedField = Object.keys(PANEL_FIELDS).find((key) => newParams[key] !== params[key]);
    if (isRejected(newParams, PANEL_FIELDS[changedField] || "objectCount")) return;
    setParams(newParams);
  };

  const updateB8Params = (patch) => {
    const [field] = Object.keys(patch);
    if (isRejected({ ...params, ...patch }, field)) {
      // Недописану дату прибираємо, щоб у полі не лишився рік на кшталт 0202
      if (field === "startDate" || field === "endDate") setParams((p) => ({ ...p, [field]: "" }));
      return;
    }
    setParams((p) => ({ ...p, ...patch }));
  };

  const canHaveDetour = canSignHaveDetour(signType, params);
  const safeParams = withoutForbiddenDetours(signType, {
    ...params,
    numberType: isB1toB3 && params.numberType === "none" ? "regional" : params.numberType,
  });

  const errors = limit ? { [limit.field]: limit.message } : {};

  const updateB4Item = (index, updatedItem) => {
    const updatedItems = [...(params.b4Items || [])];
    updatedItems[index] = updatedItem;
    const next = { ...params, b4Items: updatedItems };
    if (isRejected(next, getItemField(safeParams.b4Items[index], updatedItem))) return;
    setParams(next);
  };

  // Від цього залежить, чи є в рядку відстань і час і скільки місця вони займають
  const signContext = {
    tableType: safeParams.tableType,
    numberType: safeParams.numberType,
    showKm: safeParams.showKm,
  };

  const isTooLongArr = isB4orB7
    ? (safeParams.b4Items || []).map((itemParams) => {
        const rowParams = { ...itemParams, ...signContext };
        // Коли заважає лише відстань, про це каже підказка під її полем
        if (signType === "B4" && hasNoRoomForDistance(rowParams)) return false;
        return isTextTooLong(rowParams, isRouteSign(signType));
      })
    : [];

  return (
    <div className="min-h-screen bg-gray-50 px-4">
      <main
        className={`grid grid-cols-1 gap-4 max-w-screen-2xl mx-auto justify-center items-start ${
          isB8
            ? "lg:grid-cols-[170px_minmax(434px,836px)_500px]" // широкому знаку віддаємо більше місця
            : "lg:grid-cols-[170px_434px_500px_250px]"
        }`}
      >
        <header className="col-span-full p-4 order-first">
          <h1 className="text-[24px] font-bold text-left flex items-center gap-4">
            <div className="flex-shrink-0">
              <BicycleIconInFrame />
            </div>
            <span>
              Конструктор велосипедного маршрутного орієнтування
            </span>
          </h1>
        </header>

        <div className="p-4 order-1 lg:order-none">
          <SignTypeSidebar
            signType={signType}
            setSignType={handleSignTypeChange}
          />
        </div>

        <div
          className={`w-full p-4 order-3 lg:order-none flex justify-start lg:justify-center items-start ${
            isB8 ? "lg:sticky lg:top-0 lg:row-span-2" : "lg:w-[434px]"
          }`}
        >
          <SignPreview
            signType={signType}
            params={safeParams}
            setSignSize={updateSignSize}
            onMapMove={updateB8Params}
          />
        </div>

        <div className="p-4 flex flex-col gap-4 order-2 lg:order-none">
          {/* ВИПРАВЛЕНО ТУТ: "Г1" на "G1" */}
          {signType === "G1" ? (
            <G1SettingsPanel
              params={safeParams}
              setParams={setParamsAndStore}
              signSize={signSize}
            />
          ) : (
            <>
              {usesB1B6Panel && (
                <B1B7SettingsPanel
                  label={`Налаштування ${signType}:`}
                  params={safeParams}
                  setParams={setParamsAndStore}
                  enableDirection={enableDirection}
                  signSize={signSize}
                  errors={errors}
                >
                  {isB8 && (
                    <B8SettingsPanel
                      params={safeParams}
                      updateParams={updateB8Params}
                      errors={errors}
                    />
                  )}
                </B1B7SettingsPanel>
              )}
              {isB4orB7 && safeParams.b4Items && (
                <B4B7ItemsPanel
                  key={signType}
                  items={safeParams.b4Items}
                  setItemParams={(i, newItem) => updateB4Item(i, newItem)}
                  tableType={safeParams.tableType}
                  signContext={signContext}
                  onShowKmChange={(showKm) => setParams({ ...params, showKm })}
                  isB7={isRouteSign(signType)}
                  canHaveDetour={canHaveDetour}
                  isTooLongArr={isTooLongArr}
                  errors={errors}
                  onSelect={() => setLimit(null)}
                />
              )}
            </>
          )}
        </div>

        <div className={`p-4 order-4 lg:order-none ${isB8 ? "lg:col-start-3" : ""}`}>
<ExportBlock
  signType={signType}
  params={safeParams}
  exportSVG={exportSVG}
  exportPNG={exportPNG}
  exportPDF={exportPDF}
/>

{signType === "G1" && (
  <ExportMarkingBlock
    signType={signType}
    params={safeParams}
    exportSVG={(s, p) => exportSVG(s, p, "marking")}
    exportPNG={(s, p) => exportPNG(s, p, "marking")}
    exportPDF={(s, p) => exportPDF(s, p, "marking")}
  />
)}


        </div>
        
      </main>
    </div>
  );
}

export default App;