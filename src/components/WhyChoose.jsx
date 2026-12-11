import React, { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText } from "../lib/gsapSetup";
import styles from "./WhyChoose.module.css";

const stats = [
  { label: "CLIENT RETENTION", numeric: 98, suffix: "%" },
  { label: "GLOBAL AWARDS",    numeric: 15, suffix: "+" },
  { label: "PROJECT HOURS",    numeric: 500, suffix: "k" },
  { label: "OPERATIONS",       numeric: 24, suffix: "/7" },
];

const checks = [
  "Industry-leading security protocols",
  "24/7 dedicated support team",
  "Sustainable and ethical business practices",
];

const StatCard = ({ stat }) => {
  const cardRef = useRef(null);
  const [display, setDisplay] = useState(0);

  useGSAP(
    () => {
      const proxy = { value: 0 };
      gsap.to(proxy, {
        value: stat.numeric,
        ease: "none",
        scrollTrigger: {
          trigger: cardRef.current,
          start: "top 85%",
          end: "top 45%",
          scrub: 0.4,
          onUpdate: () => setDisplay(Math.floor(proxy.value)),
        },
      });
    },
    { scope: cardRef, dependencies: [stat.numeric] },
  );

  return (
    <div ref={cardRef} className={styles.statCard}>
      <h3 className={styles.statValue}>
        {display}
        {stat.suffix}
      </h3>
      <p className={styles.statLabel}>{stat.label}</p>
    </div>
  );
};

const WhyChoose = () => {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const titleEl = root.querySelector(`.${styles.title}`);
        const splitTitle = new SplitText(titleEl, {
          type: "words,lines",
          linesClass: styles.titleLine,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top 75%",
            toggleActions: "play none none none",
          },
          defaults: { ease: "expo.out" },
        });

        tl.from(`.${styles.eyebrow}`, { opacity: 0, y: 16, duration: 0.4 })
          .from(
            splitTitle.words,
            { yPercent: 110, opacity: 0, duration: 0.55, stagger: 0.05 },
            "-=0.2",
          )
          .from(`.${styles.desc}`, { opacity: 0, y: 18, duration: 0.4 }, "-=0.2")
          .from(
            `.${styles.checkItem}`,
            {
              opacity: 0,
              x: -24,
              duration: 0.4,
              stagger: 0.07,
            },
            "-=0.2",
          );

        // Stat cards entrance
        gsap.from(`.${styles.statCard}`, {
          opacity: 0,
          y: 40,
          duration: 0.5,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: {
            trigger: `.${styles.grid}`,
            start: "top 80%",
            toggleActions: "play none none none",
          },
        });

        // Animate the checkmark stroke draw on each check icon
        const checkPaths = root.querySelectorAll(`.${styles.checkIcon} svg polyline`);
        checkPaths.forEach((path) => {
          const length = path.getTotalLength?.() || 30;
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        });
        gsap.to(checkPaths, {
          strokeDashoffset: 0,
          duration: 0.45,
          stagger: 0.07,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: `.${styles.checklist}`,
            start: "top 80%",
            toggleActions: "play none none none",
          },
        });

        return () => splitTitle.revert();
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        // Keep checkmarks fully drawn
        const checkPaths = root.querySelectorAll(`.${styles.checkIcon} svg polyline`);
        checkPaths.forEach((path) => {
          gsap.set(path, { strokeDasharray: "none", strokeDashoffset: 0 });
        });
      });
    },
    { scope: rootRef },
  );

  return (
    <section className={styles.section} ref={rootRef}>
      <div className={styles.container}>
        {/* Left */}
        <div className={styles.left}>
          <p className={styles.eyebrow}>Our Advantage</p>

          <h2 className={styles.title} aria-label="Why Choose Honshu?">
            Why Choose
            <br />
            <span className={styles.green}>Honshu?</span>
          </h2>

          <p className={styles.desc}>
            We combine decades of institutional knowledge with an agile startup
            mindset. Our clients don&apos;t just get a service provider; they get a
            strategic partner committed to their growth.
          </p>

          <ul className={styles.checklist}>
            {checks.map((item) => (
              <li key={item} className={styles.checkItem}>
                <span className={styles.checkIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ stroke: "var(--c-green-bright, #22c55e)" }} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Right */}
        <div className={styles.grid}>
          {stats.map((stat) => (
            <StatCard key={stat.label} stat={stat} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChoose;
