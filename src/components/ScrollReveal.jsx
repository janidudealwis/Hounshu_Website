import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "../lib/gsapSetup";

const getFrom = (direction, distance) => {
  switch (direction) {
    case "up":    return { opacity: 0, y: distance };
    case "down":  return { opacity: 0, y: -distance };
    case "left":  return { opacity: 0, x: -distance };
    case "right": return { opacity: 0, x: distance };
    case "scale": return { opacity: 0, scale: 0.94 };
    case "fade":
    default:      return { opacity: 0 };
  }
};

const getTo = (direction) => {
  switch (direction) {
    case "up":
    case "down":  return { opacity: 1, y: 0 };
    case "left":
    case "right": return { opacity: 1, x: 0 };
    case "scale": return { opacity: 1, scale: 1 };
    case "fade":
    default:      return { opacity: 1 };
  }
};

const ScrollReveal = ({
  children,
  direction = "up",
  delay = 0,
  duration = 0.45,
  distance = 18,
  once = true,
  threshold = 0.1,
  className = "",
  ...props
}) => {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (!ref.current) return;

      const startY = 100 - threshold * 100;
      const from = getFrom(direction, distance);
      const to = getTo(direction);

      gsap.set(ref.current, from);

      gsap.to(ref.current, {
        ...to,
        duration,
        delay,
        ease: "expo.out",
        scrollTrigger: {
          trigger: ref.current,
          start: `top ${startY}%`,
          toggleActions: once ? "play none none none" : "play reverse play reverse",
        },
      });
    },
    { scope: ref, dependencies: [direction, delay, duration, distance, once, threshold] },
  );

  return (
    <div ref={ref} className={className} {...props}>
      {children}
    </div>
  );
};

export default ScrollReveal;
