import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import Toast from "../components/Toast";

export default function Login() {
  const navigate = useNavigate();
  const { finishAuth } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      const res = await api.post("/auth/login", { email: email.trim(), password });
      const restoredUser = await finishAuth(res.data?.token);
      if (!restoredUser) throw new Error("Unable to restore session");

      navigate("/dashboard", { replace: true });
    } catch {
      setToast({
        type: "error",
        message: "Invalid email or password"
      });
      setSubmitting(false);
    }
  };

  return (
    <>
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      <AuthLayout
        eyebrow="Sign In"
        title="Welcome back"
        subtitle="Open your creator deals, deliverables, and cashflow workspace."
      >
        <form className="ba-form" onSubmit={submit}>
          <div className="ba-field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              name="email"
              type="email"
              className="ba-input"
              placeholder="you@gmail.com"
              value={email}
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              required
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="ba-field">
            <label htmlFor="login-password">Password</label>
            <div className="ba-input-wrap">
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                className="ba-input with-toggle"
                placeholder="Enter your password"
                value={password}
                autoComplete="current-password"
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

          <button type="submit" className="ba-submit" disabled={submitting} aria-busy={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="ba-links-row">
          <Link to="/forgot-password">Forgot password?</Link>
          <span>
            New here? <Link to="/register">Create account</Link>
          </span>
        </div>
      </AuthLayout>
    </>
  );
}
