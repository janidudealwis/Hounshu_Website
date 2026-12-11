import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText } from "../lib/gsapSetup";
import useMagnetic from "../hooks/useMagnetic";
import { supabase } from "../lib/supabase";
import styles from "./Hero.module.css";

const Hero = () => {
  const navigate = useNavigate();
  const [latestProducts, setLatestProducts] = useState([]);
  const rootRef = useRef(null);
  const primaryBtnRef = useMagnetic({ strength: 0.3, scale: 1.04 });
  const secondaryBtnRef = useMagnetic({ strength: 0.25, scale: 1.03 });

  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const { data } = await supabase
          .from("products")
          .select("id, name, image, category, series, status")
          .order("created_at", { ascending: false })
          .limit(2);
        if (data) setLatestProducts(data);
      } catch {
        // swallow — homepage hero will fall back to skeleton cards
      }
    };
    fetchLatest();
  }, []);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduced: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { motion, reduced } = ctx.conditions;

          if (reduced) {
            gsap.set(
              [
                `.${styles.grid}`,
                `.${styles.glow}`,
                `.${styles.noise}`,
                `.${styles.badge}`,
                `.${styles.heading}`,
                `.${styles.subtext}`,
                `.${styles.buttons}`,
                `.${styles.productsPanel}`,
                `.${styles.productCard}`,
              ],
              { clearProps: "all", opacity: 1 },
            );
            return;
          }

          if (!motion) return;

          // Split heading into words for the rise animation
          const headingEl = root.querySelector(`.${styles.heading}`);
          let splitHeading;
          if (headingEl) {
            splitHeading = new SplitText(headingEl, {
              type: "words,lines",
              wordsClass: styles.headingWord,
              linesClass: styles.headingLine,
            });
          }

          const tl = gsap.timeline({
            defaults: { ease: "expo.out", duration: 0.6 },
          });

          tl.fromTo(
            `.${styles.grid}`,
            { opacity: 0, scale: 1.15 },
            { opacity: 0.85, scale: 1, duration: 0.8 },
          )
            .fromTo(
              `.${styles.glow}`,
              { opacity: 0, scale: 0.8 },
              { opacity: 1, scale: 1, duration: 0.7, ease: "power3.out" },
              "<0.05",
            )
            .fromTo(
              `.${styles.noise}`,
              { opacity: 0 },
              { opacity: 0.03, duration: 0.6 },
              "<",
            )
            .fromTo(
              `.${styles.badge}`,
              { opacity: 0, y: -16, scale: 0.9 },
              { opacity: 1, y: 0, scale: 1, duration: 0.45 },
              "-=0.5",
            );

          if (splitHeading) {
            tl.fromTo(
              splitHeading.words,
              { yPercent: 110, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.6,
                stagger: 0.04,
                ease: "expo.out",
              },
              "-=0.35",
            );
          }

          tl.fromTo(
            `.${styles.subtext}`,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.45 },
            "-=0.4",
          )
            .fromTo(
              `.${styles.buttons}`,
              { opacity: 0, y: 20 },
              { opacity: 1, y: 0, duration: 0.45 },
              "-=0.35",
            )
            .fromTo(
              `.${styles.productsPanel}`,
              { opacity: 0, x: 60 },
              { opacity: 1, x: 0, duration: 0.55, ease: "expo.out" },
              "-=0.55",
            )
            .fromTo(
              `.${styles.productCard}`,
              { opacity: 0, y: 30 },
              {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.08,
                ease: "expo.out",
              },
              "-=0.35",
            );

          // Ambient badge dot pulse
          gsap.to(`.${styles.badgeDot}`, {
            opacity: 0.35,
            repeat: -1,
            yoyo: true,
            duration: 1,
            ease: "sine.inOut",
          });

          // Scroll-driven parallax scrub
          gsap.to(`.${styles.grid}`, {
            yPercent: 18,
            scale: 1.08,
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          });
          gsap.to(`.${styles.glow}`, {
            y: 180,
            opacity: 0.2,
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          });
          gsap.to(`.${styles.copy}`, {
            y: -40,
            opacity: 0.4,
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          });
          gsap.to(`.${styles.productsPanel}`, {
            y: -60,
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          });

          return () => {
            splitHeading?.revert();
          };
        },
      );
    },
    { scope: rootRef },
  );

  return (
    <section className={styles.hero} ref={rootRef}>
      <div className={styles.grid} />
      <div className={styles.noise} />
      <div className={styles.glow} />

      <div className={styles.container}>
        {/* ── Left column ── */}
        <div className={styles.copy}>
          <div className={styles.headerGroup}>
            <div className={styles.badge}>
              <span className={styles.badgeDot} />
              INDUSTRIAL MASTERY
            </div>

            <h1 className={styles.heading} aria-label="Japanese Industrial Excellence">
              Japanese<br />
              Industrial<br />
              <span className={styles.green}>Excellence</span>
            </h1>
          </div>

          <p className={styles.subtext}>
            Precision engineering and heavy-duty reliability for the global
            industrial landscape. Built for those who build the future.
          </p>

          <div className={styles.actionGroup}>
            <div className={styles.buttons}>
              <button
                ref={primaryBtnRef}
                className={styles.primaryBtn}
                onClick={() => navigate("/products")}
              >
                Explore Inventory&nbsp;→
              </button>
              <button
                ref={secondaryBtnRef}
                className={styles.secondaryBtn}
                onClick={() => navigate("/contact")}
              >
                Request Quote
              </button>
            </div>
          </div>
        </div>

        {/* ── Column divider ── */}
        <div className={styles.columnDivider} />

        {/* ── Right column ── */}
        <div className={styles.productsPanel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelLine} />
            <span className={styles.panelTitle}>Latest Arrivals</span>
            <span className={styles.panelLine} />
          </div>

          <div className={styles.productCards}>
            {latestProducts.length > 0
              ? latestProducts.map((product, i) => (
                  <div
                    key={product.id}
                    className={styles.productCard}
                    onClick={() => navigate(`/products/${product.id}`)}
                  >
                    <div className={styles.cardHeader}>
                      <span className={styles.cardNumber}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`${styles.statusChip} ${
                          product.status === "IN STOCK"
                            ? styles.inStock
                            : styles.outOfStock
                        }`}
                      >
                        {product.status}
                      </span>
                    </div>

                    <div className={styles.cardImgWrap}>
                      <img
                        src={product.image}
                        alt={product.name}
                        className={styles.cardImg}
                        loading="lazy"
                      />
                    </div>

                    <div className={styles.cardBody}>
                      <span className={styles.cardSeries}>
                        {product.series || product.category}
                      </span>
                      <p className={styles.cardName}>{product.name}</p>
                      <span className={styles.cardLink}>View Product →</span>
                    </div>
                  </div>
                ))
              : [0, 1].map((i) => (
                  <div key={i} className={`${styles.productCard} ${styles.skeleton}`}>
                    <div className={styles.cardHeader}>
                      <span className={styles.skeletonPill} />
                      <span className={styles.skeletonPill} />
                    </div>
                    <div className={styles.skeletonImg} />
                    <div className={styles.cardBody}>
                      <span className={styles.skeletonLine} style={{ width: "40%" }} />
                      <span className={styles.skeletonLine} style={{ width: "72%" }} />
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
