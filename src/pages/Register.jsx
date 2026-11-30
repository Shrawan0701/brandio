import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import Toast from "../components/Toast";
import CountrySelect from "../components/CountrySelect";

export default function Register() {
  const navigate = useNavigate();
  const { finishAuth } = useAuth();

  const [toast, setToast] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    country: "IN"
  });

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      const res = await api.post("/auth/register", {
        ...form,
        username: form.username.trim(),
        email: form.email.trim()
      });

      setToast({
        type: "success",
        message: "Account created successfully"
      });

      const restoredUser = await finishAuth(res.data?.token);
      if (!restoredUser) throw new Error("Unable to restore session");

      setTimeout(() => {
        navigate("/dashboard");
      }, 700);
    } catch (err) {
      const msg =
        err.response?.status === 409
          ? "Email already registered"
          : err.response?.data?.message || "Something went wrong. Try again";

      setToast({
        type: "error",
        message: msg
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
        eyebrow="Start Free"
        title="Create your studio"
        subtitle="Start free on your first brand deal with full access to every Brandio tool."
      >
        <form className="ba-form" onSubmit={submit}>
          <div className="ba-field">
            <label htmlFor="reg-username">Creator handle or name</label>
            <input
              id="reg-username"
              name="username"
              type="text"
              className="ba-input"
              placeholder="yourname"
              value={form.username}
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              enterKeyHint="next"
              required
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          </div>

          <div className="ba-field">
            <label htmlFor="reg-email">Email address</label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className="ba-input"
              placeholder="you@gmail.com"
              value={form.email}
              autoComplete="email"
              spellCheck={false}
              enterKeyHint="next"
              required
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="ba-field">
            <label htmlFor="reg-password">Password (8+ characters)</label>
            <div className="ba-input-wrap">
              <input
                id="reg-password"
                name="password"
                type={showPassword ? "text" : "password"}
                className="ba-input with-toggle"
                placeholder="Create a strong password"
                value={form.password}
                autoComplete="new-password"
                minLength={8}
                enterKeyHint="done"
                required
                onChange={(e) => setForm({ ...form, password: e.target.value })}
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

          <div className="ba-field">
            <label htmlFor="reg-country">Country </label>
            <CountrySelect
              id="reg-country"
              value={form.country}
              onChange={(code) => setForm({ ...form, country: code })}
            />
          </div>

          <button type="submit" className="ba-submit" disabled={submitting} aria-busy={submitting}>
            {submitting ? "Creating studio..." : "Create free account"}
          </button>
        </form>

        <div className="ba-links-row">
          <span>Already have an account?</span>
          <Link to="/login">Sign in</Link>
        </div>
      </AuthLayout>
    </>
  );
}
