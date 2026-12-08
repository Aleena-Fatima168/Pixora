
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Images,
  User,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import "./Login.css";

function Signup() {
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
            <User size={25} />
          </div>

          <h1>Create Account</h1>
          <p>Join Pixora and organize your memories beautifully.</p>
        </div>

        <form onSubmit={(event) => event.preventDefault()}>
          <div className="auth-field">
            <label htmlFor="name">Full Name</label>
            <div className="auth-input-wrapper">
              <User size={18} />
              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="signup-email">Email Address</label>
            <div className="auth-input-wrapper">
              <Mail size={18} />
              <input
                id="signup-email"
                type="email"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="signup-password">Password</label>
            <div className="auth-input-wrapper">
              <LockKeyhole size={18} />
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                minLength={8}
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

          <button type="submit" className="auth-submit">
            Create Account
            <ArrowRight size={18} />
          </button>
        </form>

        <div className="auth-divider">
          <span>YOUR SPACE. YOUR MEMORIES.</span>
        </div>

        <div className="auth-security">
          <ShieldCheck size={19} />
          <span>Your account and images are protected.</span>
        </div>

        <p className="auth-switch">
          Already have an account?
          <Link to="/login"> Sign In</Link>
        </p>
      </div>

      <p className="auth-footer">
        © 2026 Pixora. Your memories, beautifully organized.
      </p>
    </div>
  );
}

export default Signup;
