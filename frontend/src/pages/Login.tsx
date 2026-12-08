
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Images,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { loginUser } from "../services/auth";
import "./Login.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      const response = await loginUser(email, password);

      const token = response.data?.token;

      if (!token) {
        throw new Error("Login token was not returned.");
      }

      localStorage.setItem("pixora_token", token);

      navigate("/");
    } catch {
      setError("Login failed. Please check your email and password.");
    } finally {
      setIsLoading(false);
    }
  };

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

        <form onSubmit={handleLogin}>
          <div className="auth-field">
            <label htmlFor="email">Email Address</label>
            <div className="auth-input-wrapper">
              <Mail size={18} />
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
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
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && <p role="alert">{error}</p>}

          <div className="auth-options">
            <label className="remember-option">
              <input type="checkbox" />
              Remember me
            </label>

            <a href="#forgot-password">Forgot password?</a>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={isLoading}
          >
            {isLoading ? "Signing In..." : "Sign In"}
            {!isLoading && <ArrowRight size={18} />}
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
