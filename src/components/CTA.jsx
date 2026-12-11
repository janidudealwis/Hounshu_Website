import React, { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText } from "../lib/gsapSetup";
import useMagnetic from "../hooks/useMagnetic";
import SuccessModal from "./SuccessModal";
import styles from "./CTA.module.css";

const EDGE_FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-email`;

const CTA = () => {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const rootRef = useRef(null);
  const btnRef = useMagnetic({ strength: 0.35, scale: 1.05 });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    // press feedback
    if (btnRef.current) {
      gsap.fromTo(
        btnRef.current,
        { scale: 1.05 },
        { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1, ease: "power2.inOut" },
      );
    }

    if (website) {
      setEmail("");
      setShowSuccessModal(true);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(EDGE_FN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "cta", email: email.trim() }),
      });
      if (!res.ok) throw new Error("Failed to send");
      setEmail("");
      setShowSuccessModal(true);
    } catch {
      alert("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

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
            start: "top 78%",
            toggleActions: "play none none none",
          },
          defaults: { ease: "expo.out" },
        });

        tl.from(`.${styles.card}`, {
          opacity: 0,
          y: 80,
          scale: 0.92,
          duration: 0.7,
        })
          .from(
            `.${styles.glow}`,
            { opacity: 0, scale: 0.6, duration: 0.9, ease: "power3.out" },
            "<",
          )
          .from(
            splitTitle.words,
            { yPercent: 110, opacity: 0, duration: 0.5, stagger: 0.04 },
            "-=0.4",
          )
          .from(`.${styles.desc}`, { opacity: 0, y: 18, duration: 0.4 }, "-=0.2")
          .from(`.${styles.form}`, { opacity: 0, y: 18, duration: 0.4 }, "-=0.25");

        // Ambient glow pulse
        gsap.to(`.${styles.glow}`, {
          opacity: 0.75,
          scale: 1.05,
          repeat: -1,
          yoyo: true,
          duration: 3.5,
          ease: "sine.inOut",
        });

        return () => splitTitle.revert();
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(`.${styles.card}`, { clearProps: "all" });
      });
    },
    { scope: rootRef },
  );

  return (
    <>
      <section className={styles.section} ref={rootRef}>
        <div className={styles.container}>
          <div className={styles.card}>
            <div className={styles.glow} />
            <div className={styles.content}>
              <h2 className={styles.title} aria-label="Ready to Upgrade Your Operations?">
                Ready to Upgrade Your Operations?
              </h2>

              <p className={styles.desc}>
                Join thousands of global companies that trust Honshu for their
                most demanding projects.
              </p>

              <form className={styles.form} onSubmit={handleSubmit}>
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: "-9999px",
                    width: "1px",
                    height: "1px",
                    overflow: "hidden",
                  }}
                >
                  <label htmlFor="cta-hp-website">Leave this field empty</label>
                  <input
                    type="text"
                    id="cta-hp-website"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>
                <input
                  type="email"
                  placeholder="Enter your business email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.input}
                  required
                  disabled={isSubmitting}
                />
                <button
                  ref={btnRef}
                  className={styles.btn}
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "Get Started"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <SuccessModal
        isOpen={showSuccessModal}
        message="Thanks! We'll be in touch with you soon."
        onClose={() => setShowSuccessModal(false)}
      />
    </>
  );
};

export default CTA;
