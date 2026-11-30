import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../lib/api";
import AuthLayout from "../components/AuthLayout";
import Toast from "../components/Toast";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (loading || !email.trim()) return;
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      navigate("/reset-password", { state: { email: email.trim() } });
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "No account found with this email"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <AuthLayout
        eyebrow="Recovery"
        title="Forgot password?"
        subtitle="Enter your registered email and we will send a 6-digit verification code."
      >
        <form className="ba-form" onSubmit={submit}>
          <div className="ba-field">
            <label htmlFor="fp-email">Email address</label>
            <input
              id="fp-email"
              name="email"
              type="email"
              className="ba-input"
              placeholder="you@gmail.com"
              value={email}
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="done"
              required
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button type="submit" className="ba-submit" disabled={loading}>
            {loading ? "Sending code..." : "Send reset OTP"}
          </button>
        </form>

        <div className="ba-links-row">
          <Link to="/login">Back to sign in</Link>
        </div>
      </AuthLayout>
    </>
  );
}
