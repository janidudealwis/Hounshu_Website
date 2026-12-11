import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";
import { RateLimiter } from "../utils/security";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ScrollProgress from "../components/ScrollProgress";
import { LenisProvider } from "../context/LenisContext";
import styles from "./AdminLogin.module.css";
import useScrollToTop from "../hooks/useScrollToTop";
import SEO from "../components/SEO";

// Local rate limiter — defence in depth on top of Supabase's own limits.
const loginRateLimiter = new RateLimiter(5, 15 * 60 * 1000);

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAdmin();

  useScrollToTop();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!email || !password) {
        setError("Please fill in all fields");
        setIsLoading(false);
        return;
      }

      const identifier = `login_${email.toLowerCase()}`;
      if (!loginRateLimiter.isAllowed(identifier)) {
        const remainingTime = Math.ceil(
          loginRateLimiter.getRemainingTime(identifier) / 60000,
        );
        setError(
          `Too many attempts. Please try again in ${remainingTime} minutes.`,
        );
        setIsLoading(false);
        return;
      }

      const result = await login(email, password);

      if (result.ok) {
        loginRateLimiter.reset(identifier);
        navigate("/admin/dashboard");
      } else {
        // Generic message — don't leak whether the email exists.
        setError("Invalid credentials.");
      }
    } catch (err) {
      console.error("Admin login error:", err);
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LenisProvider>
      <SEO title="Admin Login" noindex={true} />
      <ScrollProgress />
      <Navbar />
      <div className={styles.wrapper}>
        <div className={styles.container}>
          <div className={styles.loginBox}>
            <h1 className={styles.title}>Admin Login</h1>
            <p className={styles.subtitle}>Honshu Enterprises Admin Panel</p>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="email" className={styles.label}>
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@honshuenterprisescoltd.com"
                  className={styles.input}
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="password" className={styles.label}>
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className={styles.input}
                  disabled={isLoading}
                  autoComplete="current-password"
                />
              </div>

              {error && <div className={styles.error}>{error}</div>}

              <button
                type="submit"
                className={styles.submitBtn}
                disabled={isLoading}
              >
                {isLoading ? "Logging in..." : "Login"}
              </button>
            </form>

            <p className={styles.footer}>
              Secure admin area — unauthorized access is prohibited.
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </LenisProvider>
  );
}
