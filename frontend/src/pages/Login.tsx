
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Images,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import "./Login.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="auth-brand-icon">
          <Images size={24} />
        </div>
        <span>Pixora<span className="brand-dot">.</span></span>
      </div>

      <div className="auth-card">
        <div className="auth-heading">
          <div className="auth-welcome-icon">
            <Images size={25} />
          </div>

          <h1>Welcome back!</h1>
          <p>Sign in to access your creative space.</p>
        </div>

        <form onSubmit={(event) => event.preventDefault()}>
          <div className="auth-field">
            <label htmlFor="email">Email Address</label>
            <div className="auth-input-wrapper">
              <Mail size={18} />
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>

            <div className="auth-input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div className="auth-options">
            <label className="remember-option">
              <input type="checkbox" />
              Remember me
            </label>

            <a href="#forgot-password">Forgot password?</a>
          </div>

          <button type="submit" className="auth-submit">
            Sign In
            <ArrowRight size={18} />
          </button>
        </form>

        <div className="auth-divider">
          <span>SECURE ACCESS</span>
        </div>

        <div className="auth-security">
          <ShieldCheck size={19} />
          <span>Your images are protected with secure authentication.</span>
        </div>

        <p className="auth-switch">
          Don't have an account?
          <Link to="/signup"> Create Account</Link>
        </p>
      </div>

      <p className="auth-footer">
        © 2026 Pixora. Your memories, beautifully organized.
      </p>
    </div>
  );
}

export default Login;
