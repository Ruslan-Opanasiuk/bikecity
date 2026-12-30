import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MAP, getB8MapPlacement } from "../utils/b8Layout";

const KEY_STEP = 5; // мм за одне натискання стрілки
const KEY_MOVES = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};

/**
 * Прозорий шар над картою В.8. Поки карту тримають, видно все зображення:
 * частина в рамці звичайна, решта приглушена. На сам знак і в експорт не потрапляє.
 */
function B8MapDragger({ map, view, scale, onChange }) {
  const [drag, setDrag] = useState(null); // { startX, startY, frame, from, view }

  const placement = getB8MapPlacement(map, view);

  const moveFrom = (start, dx, dy) => ({
    ...view,
    centerX: start.centerX - dx / start.width,
    centerY: start.centerY - dy / start.height,
  });

  const handlePointerDown = (e) => {
    if (e.button !== 0 || !placement.canMove) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { left, top } = e.currentTarget.getBoundingClientRect();
    setDrag({ startX: e.clientX, startY: e.clientY, frame: { left, top }, from: placement, view });
  };

  const handlePointerMove = (e) => {
    if (!drag) return;
    const dx = (e.clientX - drag.startX) / scale;
    const dy = (e.clientY - drag.startY) / scale;
    setDrag({ ...drag, view: moveFrom(drag.from, dx, dy) });
  };

  const finish = () => {
    if (!drag) return;
    const { centerX, centerY } = getB8MapPlacement(map, drag.view);
    onChange({ mapCenterX: centerX, mapCenterY: centerY });
    setDrag(null);
  };

  const handleKeyDown = (e) => {
    const move = KEY_MOVES[e.key];
    if (!move || !placement.canMove) return;
    e.preventDefault();
    const { centerX, centerY } = getB8MapPlacement(map, moveFrom(placement, ...move));
    onChange({ mapCenterX: centerX, mapCenterY: centerY });
  };

  // Поки карту тримають, сторінка не прокручується: інакше рамка від'їде від зображення
  const isDragging = drag !== null;
  useEffect(() => {
    if (!isDragging) return;
    const prevent = (e) => e.preventDefault();
    window.addEventListener("wheel", prevent, { passive: false });
    return () => window.removeEventListener("wheel", prevent);
  }, [isDragging]);

  const shown = drag && getB8MapPlacement(map, drag.view);
  const imageStyle = shown && {
    position: "absolute",
    left: (shown.x - MAP.x) * scale,
    top: (shown.y - MAP.y) * scale,
    width: shown.width * scale,
    height: shown.height * scale,
    maxWidth: "none",
  };

  return (
    <>
      <div
        tabIndex={placement.canMove ? 0 : -1}
        role="group"
        aria-label="Карта: перетягніть або рухайте стрілками"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finish}
        onPointerCancel={() => setDrag(null)}
        onKeyDown={handleKeyDown}
        className="absolute select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        style={{
          left: MAP.x * scale,
          top: MAP.y * scale,
          width: MAP.width * scale,
          height: MAP.height * scale,
          cursor: drag ? "grabbing" : placement.canMove ? "grab" : "default",
          touchAction: placement.canMove ? "none" : "auto",
        }}
      />
      {drag &&
        createPortal(
          <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
            <div
              className="absolute"
              style={{
                ...drag.frame,
                width: MAP.width * scale,
                height: MAP.height * scale,
              }}
            >
              <div className="bg-white" style={imageStyle}>
                <img src={map.src} alt="" className="h-full w-full max-w-none opacity-40" />
              </div>
              <div className="absolute inset-0 overflow-hidden bg-white">
                <img src={map.src} alt="" style={imageStyle} />
              </div>
              <div className="absolute inset-0 outline outline-2 outline-blue-600" />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export default B8MapDragger;
