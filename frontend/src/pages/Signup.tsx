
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

import { signupUser } from "../services/auth";
import "./Login.css";

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSignup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      await signupUser(name, email, password);

      setSuccess("Account created successfully! You can now sign in.");
      setName("");
      setEmail("");
      setPassword("");
    } catch {
      setError("Signup failed. Please check your details and try again.");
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
            <User size={25} />
          </div>
          <h1>Create Account</h1>
          <p>Join Pixora and organize your memories beautifully.</p>
        </div>

        <form onSubmit={handleSignup}>
          <div className="auth-field">
            <label htmlFor="name">Full Name</label>
            <div className="auth-input-wrapper">
              <User size={18} />
              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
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
                value={email}
                onChange={(event) => setEmail(event.target.value)}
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
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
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
          {success && <p role="status">{success}</p>}

          <button
            type="submit"
            className="auth-submit"
            disabled={isLoading}
          >
            {isLoading ? "Creating Account..." : "Create Account"}
            {!isLoading && <ArrowRight size={18} />}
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
