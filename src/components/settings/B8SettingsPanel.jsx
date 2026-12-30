import React, { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import FormRow from "../ui/FormRow";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "../ui/select";
import MultiColorSign from "../svg/MultiColorSign";
import MultiColorPathConfigs from "../../config/MultiColorPathConfigs";
import { warningSignOptions } from "../../config/warningSigns";
import { MAP, MAX_MAP_ZOOM, getB8MapPlacement, getB8MapView, getB8Titles } from "../../utils/b8Layout";

const inputStyles =
  "w-full lg:w-[250px] text-[13px] md:text-[13px] text-gray-900 font-normal placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 data-[state=open]:ring-2 data-[state=open]:ring-blue-500";

const ErrorText = ({ children }) => <p className="mt-1 text-xs text-red-500">{children}</p>;

const readFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

/** Поля, яких немає на В.7: назва, карта, дати й дорожній знак. */
function B8SettingsPanel({ params, updateParams, errors }) {
  const fileInputRef = useRef(null);
  const [mapError, setMapError] = useState(null);

  const defaults = getB8Titles({ ...params, title: "", titleEn: "" });
  const map = params.mapImage;
  const { zoom } = getB8MapView(params);
  const canMove = map && getB8MapPlacement(map, getB8MapView(params)).canMove;
  const isTemporary = params.tableType === "temporary";
  const hasWrongDates =
    params.startDate && params.endDate && params.endDate < params.startDate;

  const handleMapChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // щоб той самий файл можна було вибрати ще раз
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setMapError("Підходять лише файли PNG або JPG");
      return;
    }
    try {
      const src = await readFile(file);
      const { naturalWidth: width, naturalHeight: height } = await loadImage(src);
      setMapError(null);
      updateParams({ mapImage: { src, width, height, name: file.name }, mapZoom: 1, mapCenterX: 0.5, mapCenterY: 0.5 });
    } catch {
      setMapError("Не вдалося відкрити файл");
    }
  };

  return (
    <div className="mt-2 space-y-2">
      <FormRow label="Назва:">
        <Input
          value={params.title || ""}
          onChange={(e) => updateParams({ title: e.target.value })}
          placeholder={defaults.title}
          className={inputStyles}
        />
        {errors.title && <ErrorText>{errors.title}</ErrorText>}
      </FormRow>

      <FormRow label="Назва англійською:">
        <Input
          value={params.titleEn || ""}
          onChange={(e) => updateParams({ titleEn: e.target.value })}
          placeholder={defaults.titleEn}
          className={inputStyles}
        />
        {errors.titleEn && <ErrorText>{errors.titleEn}</ErrorText>}
      </FormRow>

      <FormRow label="Карта:" align="start">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg"
          className="hidden"
          onChange={handleMapChange}
        />
        <div className="flex w-full items-center gap-2 lg:w-[250px]">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-9 min-w-0 flex-1 truncate rounded-md border border-input bg-white px-3 text-left text-[13px] text-gray-900 hover:bg-gray-100"
          >
            {map ? map.name : "Вибрати файл"}
          </button>
          {map && (
            <button
              type="button"
              onClick={() => updateParams({ mapImage: null })}
              className="text-[13px] text-blue-600 hover:text-blue-800"
            >
              Прибрати
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-gray-500">
          PNG або JPG, {MAP.width} × {MAP.height} мм. Інші пропорції обріжуться по краях.
        </p>
        {mapError && <ErrorText>{mapError}</ErrorText>}
      </FormRow>

      {map && (
        <FormRow label={`Масштаб карти: ${Math.round(zoom * 100)} %`}>
          <input
            type="range"
            min={1}
            max={MAX_MAP_ZOOM}
            step={0.01}
            value={zoom}
            onChange={(e) => updateParams({ mapZoom: Number(e.target.value) })}
            aria-label="Масштаб карти"
            className="w-full cursor-pointer lg:w-[250px]"
          />
          <p className="mt-1 text-xs text-gray-500">
            {canMove
              ? "Щоб змінити положення, затисніть карту на знаку й рухайте."
              : "Збільште масштаб, щоб рухати карту на знаку."}
          </p>
        </FormRow>
      )}

      {isTemporary && (
        <FormRow label="Дорожній знак:">
          <Select
            value={params.roadSign || "none"}
            onValueChange={(value) => updateParams({ roadSign: value === "none" ? null : value })}
          >
            <SelectTrigger className={inputStyles}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none" className="text-[13px]">Немає</SelectItem>
              {warningSignOptions.map(({ value, label }) => (
                <SelectItem key={value} value={value} className="text-[13px]">
                  <div className="flex items-center gap-2">
                    <MultiColorSign config={MultiColorPathConfigs[value]} width={24} height={24} />
                    <span>{label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.roadSign && <ErrorText>{errors.roadSign}</ErrorText>}
        </FormRow>
      )}

      {params.tableType !== "permanent" && (
        <>
          <FormRow label="Дата початку:">
            <Input
              type="date"
              value={params.startDate || ""}
              onChange={(e) => updateParams({ startDate: e.target.value })}
              className={inputStyles}
            />
            {errors.startDate && <ErrorText>{errors.startDate}</ErrorText>}
          </FormRow>
          <FormRow label="Дата закінчення:">
            <Input
              type="date"
              value={params.endDate || ""}
              onChange={(e) => updateParams({ endDate: e.target.value })}
              className={inputStyles}
            />
            {errors.endDate && <ErrorText>{errors.endDate}</ErrorText>}
            {hasWrongDates && <ErrorText>Дата закінчення раніше за дату початку</ErrorText>}
          </FormRow>
        </>
      )}
    </div>
  );
}

export default B8SettingsPanel;
