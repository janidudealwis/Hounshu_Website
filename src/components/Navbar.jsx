import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import { gsap } from "../lib/gsapSetup";
import styles from "./Navbar.module.css";
import { useCart } from "../context/CartContext";
import { useLenis } from "../context/LenisContext";
import { useTheme } from "../hooks/useTheme";

const SunIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);

const MoonIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Products" },
  { to: "/about", label: "About" },
];

const Navbar = () => {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { getTotalItems } = useCart();
  const lenis = useLenis();
  const { theme, toggleTheme } = useTheme();
  const totalItems = getTotalItems();
  const themeLabel = theme === "light" ? "Switch to dark mode" : "Switch to light mode";

  const navRef = useRef(null);
  const overlayRef = useRef(null);
  const mobileLinksRef = useRef([]);
  const mobileCtaRef = useRef(null);

  // ── Scroll-shrink (synced with Lenis) ──────────────────────────────
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY ?? 0;
      setScrolled(y > 30);
    };
    onScroll();
    if (lenis) {
      lenis.on("scroll", onScroll);
      return () => lenis.off("scroll", onScroll);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lenis]);

  // ── Lock body scroll when mobile menu open ─────────────────────────
  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add("nav-overlay-open");
    } else {
      document.body.classList.remove("nav-overlay-open");
    }
    return () => document.body.classList.remove("nav-overlay-open");
  }, [menuOpen]);

  // ── Close menu on route change ─────────────────────────────────────
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // ── Mobile overlay enter / exit animation ──────────────────────────
  useGSAP(
    () => {
      const overlay = overlayRef.current;
      if (!overlay) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(overlay, { opacity: menuOpen ? 1 : 0 });
        return;
      }

      if (menuOpen) {
        const tl = gsap.timeline();
        tl.fromTo(
          overlay,
          { opacity: 0 },
          { opacity: 1, duration: 0.35, ease: "power2.out" },
        )
          .fromTo(
            mobileLinksRef.current.filter(Boolean),
            { y: 40, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              stagger: 0.06,
              ease: "expo.out",
            },
            "-=0.15",
          );

        if (mobileCtaRef.current) {
          tl.fromTo(
            mobileCtaRef.current,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.45, ease: "expo.out" },
            "-=0.3",
          );
        }
      } else {
        gsap.to(overlay, {
          opacity: 0,
          duration: 0.25,
          ease: "power2.in",
        });
      }
    },
    { dependencies: [menuOpen] },
  );

  return (
    <>
      <nav
        ref={navRef}
        className={`${styles.nav} ${scrolled ? styles.scrolled : ""}`}
      >
        <div className={styles.container}>
          {/* Logo */}
          <div className={styles.logo}>
            <Link to="/">
              <img
                src="/logo.webp"
                alt="Honshu Enterprises"
                className={styles.logoImg}
                width="160"
                height="40"
                decoding="async"
                fetchPriority="high"
              />
              <span className={styles.logoText}>
                <span className={styles.logoHonshu}>Honshu</span>
                <span className={styles.logoEnterprises}>Enterprises</span>
              </span>
            </Link>
          </div>

          {/* Desktop nav links */}
          <ul className={styles.navLinks}>
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.to;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className={isActive ? styles.navLinkActive : ""}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right actions */}
          <div className={styles.rightActions}>
            <Link to="/contact" className={styles.ctaBtn}>
              Contact Us
            </Link>

            <button
              type="button"
              className={styles.themeToggle}
              onClick={toggleTheme}
              aria-label={themeLabel}
              title={themeLabel}
            >
              {theme === "light" ? <MoonIcon /> : <SunIcon />}
            </button>

            <Link
              to="/cart"
              className={styles.cartIcon}
              aria-label={`Cart, ${totalItems} items`}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              {totalItems > 0 && (
                <span className={styles.cartBadge}>{totalItems}</span>
              )}
            </Link>

            <button
              className={`${styles.hamburger} ${menuOpen ? styles.hamburgerOpen : ""}`}
              onClick={() => setMenuOpen((s) => !s)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile full-screen overlay */}
      <div
        ref={overlayRef}
        className={`${styles.mobileOverlay} ${menuOpen ? styles.open : ""}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!menuOpen}
      >
        <ul className={styles.mobileLinks}>
          {NAV_ITEMS.map((item, i) => {
            const isActive = pathname === item.to;
            return (
              <li
                key={item.to}
                ref={(el) => (mobileLinksRef.current[i] = el)}
              >
                <Link
                  to={item.to}
                  className={isActive ? styles.navLinkActive : ""}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div ref={mobileCtaRef} className={styles.mobileCta}>
          <Link
            to="/contact"
            className={styles.mobileCtaBtn}
            onClick={() => setMenuOpen(false)}
          >
            Contact Us
          </Link>
        </div>
      </div>
    </>
  );
};

export default Navbar;
