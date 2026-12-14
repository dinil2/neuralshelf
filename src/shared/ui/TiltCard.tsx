import React, { useRef } from "react";
import { useReaderStore } from "@/shared/store/useReaderStore";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  maxTilt?: number;
}

/**
 * Ultra-lightweight 3D perspective card.
 * Updates CSS variables inside requestAnimationFrame (zero React state re-renders,
 * GPU-only transform, auto-disabled on touch devices & reduce-motion).
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = "",
  style,
  maxTilt = 4,
}) => {
  const reduceMotion = useReaderStore((s) => s.reduceMotion);
  const ref = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== "mouse" || !ref.current) return;
    const el = ref.current;
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const px = (clientX - rect.left) / Math.max(1, rect.width);
      const py = (clientY - rect.top) / Math.max(1, rect.height);
      const ry = ((px - 0.5) * maxTilt * 2).toFixed(2);
      const rx = ((0.5 - py) * maxTilt * 2).toFixed(2);
      el.style.setProperty("--rx", `${rx}deg`);
      el.style.setProperty("--ry", `${ry}deg`);
      el.style.setProperty("--mx", `${Math.round(px * 100)}%`);
      el.style.setProperty("--my", `${Math.round(py * 100)}%`);
      el.style.setProperty("--spot-opacity", "1");
    });
  };

  const handlePointerLeave = () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    if (!ref.current) return;
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
    ref.current.style.setProperty("--spot-opacity", "0");
  };

  return (
    <div
      ref={ref}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`ns-card ns-tilt ${className}`}
    >
      <div className="ns-tilt-spotlight" />
      {children}
    </div>
  );
};
