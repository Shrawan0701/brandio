import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../lib/api";
import AuthLayout from "../components/AuthLayout";
import Toast from "../components/Toast";

export default function ResetPassword() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(state?.email || "");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const resendOtp = async () => {
    if (secondsLeft > 0 || resending || !email.trim()) return;
    setResending(true);
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      setSecondsLeft(30);
      setToast({ type: "success", message: "A new verification code was sent to your email" });
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.message || "Could not resend OTP" });
    } finally {
      setResending(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      await api.post("/auth/reset-password", {
        email: email.trim(),
        otp: otp.trim(),
        password
      });

      setToast({ type: "success", message: "Password updated. Redirecting to sign in..." });
      setTimeout(() => navigate("/login"), 700);
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.message || "Invalid or expired OTP" });
      setLoading(false);
    }
  };

  return (
    <>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <AuthLayout
        eyebrow="Verify & Reset"
        title="Set a new password"
        subtitle="Enter the 6-digit verification code from your inbox and pick a new password."
      >
        <form className="ba-form" onSubmit={submit}>
          {!state?.email && (
            <div className="ba-field">
              <label htmlFor="rp-email">Email address</label>
              <input
                id="rp-email"
                name="email"
                type="email"
                className="ba-input"
                placeholder="you@gmail.com"
                value={email}
                autoComplete="username"
                spellCheck={false}
                required
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          )}

          <div className="ba-field">
            <label htmlFor="rp-otp">6-digit verification code</label>
            <input
              id="rp-otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              className="ba-input"
              placeholder="123456"
              value={otp}
              enterKeyHint="next"
              required
              onChange={(e) => setOtp(e.target.value)}
            />
          </div>

          <div className="ba-field">
            <label htmlFor="rp-password">New password (8+ characters)</label>
            <div className="ba-input-wrap">
              <input
                id="rp-password"
                name="password"
                type={showPassword ? "text" : "password"}
                className="ba-input with-toggle"
                placeholder="Create a new password"
                value={password}
                autoComplete="new-password"
                minLength={8}
                enterKeyHint="done"
                required
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="ba-pass-toggle"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button type="submit" className="ba-submit" disabled={loading}>
            {loading ? "Updating password..." : "Update password"}
          </button>
        </form>

        <div className="ba-links-row">
          <Link to="/login">Back to sign in</Link>
          {secondsLeft > 0 ? (
            <span style={{ fontFamily: "var(--yc-mono)", fontSize: "12px" }}>
              Resend OTP in {secondsLeft}s
            </span>
          ) : (
            <button
              type="button"
              onClick={resendOtp}
              disabled={resending}
              style={{
                border: 0,
                background: "transparent",
                color: "var(--yc-gold)",
                fontWeight: 700,
                fontSize: "13px",
                cursor: "pointer",
                padding: 0
              }}
            >
              {resending ? "Sending..." : "Resend OTP"}
            </button>
          )}
        </div>
      </AuthLayout>
    </>
  );
}
