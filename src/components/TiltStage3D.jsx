import { useRef } from "react";

/**
 * SSR-safe pointer-driven 3D tilt container.
 * Updates CSS custom properties (--rx, --ry, --gx, --gy) directly on the DOM node
 * for zero-rerender 60fps 3D perspective without touching window during SSR.
 */
export default function TiltStage3D({
  children,
  className = "",
  maxTilt = 8,
  style,
  ...rest
}) {
  const stageRef = useRef(null);

  const handlePointerMove = (event) => {
    const el = stageRef.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rx = ((0.5 - py) * maxTilt * 2).toFixed(2);
    const ry = ((px - 0.5) * maxTilt * 2).toFixed(2);

    el.style.setProperty("--rx", `${rx}deg`);
    el.style.setProperty("--ry", `${ry}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--gx", "50%");
    el.style.setProperty("--gy", "30%");
  };

  return (
    <div
      ref={stageRef}
      className={`bm-tilt-stage ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={style}
      {...rest}
    >
      <div className="bm-tilt-inner">{children}</div>
    </div>
  );
}
