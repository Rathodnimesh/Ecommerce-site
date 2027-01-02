import { useEffect, useRef, useState } from "react";
import { Maximize2, RotateCw } from "lucide-react";
import { getFallbackImage } from "../utils/format";

export default function Photo360Viewer({
  src,
  alt,
  category,
  onExpand,
  onClickImage,
  spinOnImageClick = false,
  autoSpinDefault = false,
}) {
  const [angle, setAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(autoSpinDefault);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const dragStartAngle = useRef(0);
  const movedDistance = useRef(0);
  const spinProgressRef = useRef(0);

  useEffect(() => {
    if (!isSpinning || isDragging) return;
    let frameId;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const delta = dt * 165;
      spinProgressRef.current += delta;

      if (spinProgressRef.current >= 360) {
        spinProgressRef.current = 0;
        setAngle(0);
        setIsSpinning(false);
        return;
      }

      setAngle((prev) => (prev + delta) % 360);
      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [isSpinning, isDragging]);

  const toggleSingleSpin = () => {
    spinProgressRef.current = 0;
    setIsSpinning((prev) => !prev);
  };

  const handlePointerDown = (e) => {
    if (e.target.closest("button")) return;
    setIsDragging(true);
    setIsSpinning(false);
    spinProgressRef.current = 0;
    dragStartX.current = e.clientX;
    dragStartAngle.current = angle;
    movedDistance.current = 0;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStartX.current;
    movedDistance.current = Math.max(movedDistance.current, Math.abs(deltaX));
    const nextAngle = (dragStartAngle.current + deltaX * 1.1) % 360;
    setAngle(nextAngle < 0 ? nextAngle + 360 : nextAngle);
  };

  const handlePointerUp = () => {
    if (isDragging && movedDistance.current < 6) {
      if (spinOnImageClick) {
        toggleSingleSpin();
      } else if (onClickImage) {
        onClickImage();
      }
    }
    setIsDragging(false);
  };

  const displayDegree = Math.round(((angle % 360) + 360) % 360);

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => setIsDragging(false)}
      className={`relative aspect-[4/3] w-full select-none overflow-hidden bg-gradient-to-b from-slate-100 to-slate-200/70 dark:from-slate-800 dark:to-slate-900 ${
        isDragging ? "cursor-grabbing" : "cursor-pointer"
      }`}
      title={
        spinOnImageClick
          ? "Click or drag to rotate 360°"
          : "Click image for details, or click 360° button to rotate"
      }
    >
      <div
        className="flex h-full w-full items-center justify-center p-1.5"
        style={{ perspective: "950px" }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = getFallbackImage(category, alt);
          }}
          style={{
            transform: `rotateY(${angle}deg)`,
            transformStyle: "preserve-3d",
            backfaceVisibility: "visible",
          }}
          className="h-full w-full rounded-xl object-cover shadow-sm"
        />
      </div>

      {/* 360° Controls (Only rotates when user clicks) */}
      <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleSingleSpin();
          }}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm backdrop-blur transition ${
            isSpinning
              ? "bg-indigo-600 text-white"
              : "bg-slate-900/75 text-white hover:bg-slate-900"
          }`}
          title={isSpinning ? "Stop 360° spin" : "Click to rotate 360°"}
        >
          <RotateCw
            className={`h-3 w-3 ${isSpinning ? "animate-spin" : ""}`}
          />
          {isSpinning || isDragging ? `${displayDegree}°` : "360°"}
        </button>

        {onExpand && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onExpand();
            }}
            className="rounded-full bg-white/90 p-1.5 text-slate-700 shadow-sm backdrop-blur transition hover:bg-white hover:text-indigo-600"
            aria-label="Open product information"
            title="Open product information"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
