import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AUTH_ROUTES = new Set(["/login", "/register", "/forgot-password", "/reset-password"]);

export default function Navbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();

  if (AUTH_ROUTES.has(pathname)) {
    return null;
  }

  return (
    <header className="bn-wrap">
      <nav className="bn-nav" aria-label="Primary navigation">
        <Link className="bn-brand" to={user ? "/dashboard" : "/"}>
          <img src="/brandio-logo.png" alt="Brandio" className="bn-logo" />
          <strong>Brandio</strong>
        </Link>

        <div className="bn-links">
          <NavLink to="/features">Features</NavLink>
          <NavLink to="/faq">FAQ</NavLink>
          <NavLink to="/about">About</NavLink>
        </div>

        <div className="bn-actions">
          {user ? (
            <Link className="bn-start" to="/dashboard">
              Open workspace
            </Link>
          ) : (
            <>
              <Link className="bn-login" to="/login">
                Log in
              </Link>
              <Link className="bn-start" to="/register">
                Start free
              </Link>
            </>
          )}
        </div>

        <Link
          className="bn-mobile-login"
          to={user ? "/dashboard" : "/login"}
        >
          {user ? "Workspace" : "Log in"}
        </Link>
      </nav>
    </header>
  );
}
