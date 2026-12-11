import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

export const EASES = {
  expoOut: "expo.out",
  power3Out: "power3.out",
  power4Out: "power4.out",
  back: "back.out(1.6)",
  sineInOut: "sine.inOut",
};

export const DURATIONS = {
  fast: 0.4,
  base: 0.55,
  slow: 0.8,
};

export const STAGGERS = {
  tight: 0.06,
  base: 0.08,
  loose: 0.12,
};

export { gsap, ScrollTrigger, SplitText };
