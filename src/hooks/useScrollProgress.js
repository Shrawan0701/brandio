import { useEffect, useRef } from "react";

/*
  Writes the scroll progress (0..1) of a tall section into the CSS custom
  property --p on that element, so CSS can drive pinned scrollytelling.
  Progress is 0 when the section top hits the viewport top and 1 when its
  bottom reaches the viewport bottom.
*/
export default function useScrollProgress(ref, onProgress) {
  const callbackRef = useRef(onProgress);
  callbackRef.current = onProgress;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return undefined;

    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      let p;
      if (total > 0) p = Math.min(1, Math.max(0, -rect.top / total));
      else p = rect.top <= 0 ? 1 : 0;
      el.style.setProperty("--p", p.toFixed(4));
      if (callbackRef.current) callbackRef.current(p, el);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
}
