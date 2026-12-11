import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import { gsap } from "../lib/gsapSetup";
import styles from "./EquipmentCategories.module.css";

const categories = [
  {
    id: 1,
    title: "Industrial Generators",
    desc: "Reliable power in any environment.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
    img: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: 2,
    title: "Heavy Forklifts",
    desc: "Precision lifting for massive loads.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 17V6a2 2 0 0 1 2-2h12l2 4v7" />
        <path d="M8 17H4" />
        <circle cx="7" cy="19" r="2" />
        <circle cx="17" cy="19" r="2" />
        <path d="M14 6v5h6" />
      </svg>
    ),
    img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: 3,
    title: "Excavation",
    desc: "Earth-moving power with smart controls.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 20h20" />
        <path d="M6 20V10l4-6h4l2 6-4 1v9" />
        <path d="M10 4v4" />
        <path d="M16 10l3 3-5 2" />
      </svg>
    ),
    img: "https://images.unsplash.com/photo-1567789884554-0b844b597180?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: 4,
    title: "Power Systems",
    desc: "Integrated energy solutions for industry.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        <circle cx="12" cy="12" r="4" />
      </svg>
    ),
    img: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=600&q=80&auto=format&fit=crop",
  },
];

const TiltCard = ({ cat }) => {
  const cardRef = useRef(null);

  useGSAP(
    () => {
      const card = cardRef.current;
      if (!card) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const img = card.querySelector(`.${styles.cardImg}`);
      const rotateXTo = gsap.quickTo(card, "rotateX", { duration: 0.4, ease: "expo.out" });
      const rotateYTo = gsap.quickTo(card, "rotateY", { duration: 0.4, ease: "expo.out" });
      const yTo = gsap.quickTo(card, "y", { duration: 0.4, ease: "expo.out" });
      const imgScale = gsap.quickTo(img, "scale", { duration: 0.5, ease: "expo.out" });

      const MAX = 6;

      const onMove = (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        rotateYTo(px * MAX);
        rotateXTo(-py * MAX);
      };

      const onEnter = () => {
        yTo(-8);
        imgScale(1.08);
        card.classList.add(styles.cardHover);
      };

      const onLeave = () => {
        rotateXTo(0);
        rotateYTo(0);
        yTo(0);
        imgScale(1);
        card.classList.remove(styles.cardHover);
      };

      card.addEventListener("pointerenter", onEnter);
      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerleave", onLeave);

      return () => {
        card.removeEventListener("pointerenter", onEnter);
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: cardRef },
  );

  return (
    <Link to="/products" className={styles.card} ref={cardRef}>
      <div className={styles.cardImgMask}>
        <img src={cat.img} alt={cat.title} className={styles.cardImg} loading="lazy" />
      </div>
      <div className={styles.cardOverlay} />
      <div className={styles.cardContent}>
        <span className={styles.cardIcon}>{cat.icon}</span>
        <h3 className={styles.cardTitle}>{cat.title}</h3>
        <p className={styles.cardDesc}>{cat.desc}</p>
      </div>
    </Link>
  );
};

const EquipmentCategories = () => {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(
          [
            `.${styles.eyebrow}`,
            `.${styles.title}`,
            `.${styles.subtitle}`,
            `.${styles.viewAll}`,
          ],
          {
            opacity: 0,
            y: 20,
            duration: 0.4,
            stagger: 0.06,
            ease: "expo.out",
            scrollTrigger: {
              trigger: `.${styles.header}`,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          },
        );

        gsap.from(`.${styles.card}`, {
          opacity: 0,
          y: 60,
          scale: 0.94,
          duration: 0.55,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: {
            trigger: `.${styles.grid}`,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        });

        gsap.to(`.${styles.cardImgMask}`, {
          clipPath: "inset(0 0% 0 0)",
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: `.${styles.grid}`,
            start: "top 80%",
            toggleActions: "play none none none",
          },
        });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(`.${styles.cardImgMask}`, { clipPath: "inset(0 0% 0 0)" });
      });
    },
    { scope: rootRef },
  );

  return (
    <section className={styles.section} ref={rootRef}>
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>What We Offer</p>
            <h2 className={styles.title}>Equipment Categories</h2>
            <p className={styles.subtitle}>
              High-performance machinery for diverse industrial needs
            </p>
          </div>
          <Link to="/products" className={styles.viewAll}>
            View All Products &nbsp;→
          </Link>
        </div>

        <div className={styles.grid}>
          {categories.map((cat) => (
            <TiltCard key={cat.id} cat={cat} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default EquipmentCategories;
