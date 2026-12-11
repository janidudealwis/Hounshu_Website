import { useEffect, useRef } from "react";
import { gsap } from "../lib/gsapSetup";

export default function useMagnetic({ strength = 0.35, scale = 1.04 } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "expo.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "expo.out" });
    const scaleTo = gsap.quickTo(el, "scale", { duration: 0.3, ease: "expo.out" });

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;
      xTo(relX * strength);
      yTo(relY * strength);
    };

    const onEnter = () => scaleTo(scale);
    const onLeave = () => {
      xTo(0);
      yTo(0);
      scaleTo(1);
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    return () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [strength, scale]);

  return ref;
}
