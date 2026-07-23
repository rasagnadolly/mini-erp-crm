import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch {
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-shell">
      <div className="login-scene">
        <div className="login-panel">
          <div className="logo-box">
            <div className="brand-mark">A</div>
            <div>
              <div className="brand-name">ApexERP</div>
              <div className="brand-tag">Distribution Portal</div>
            </div>
          </div>

          <h2>Welcome Back</h2>
          <p className="login-description">
            Enter your credentials to access the 3D enabled operations and inventory dashboard.
          </p>

          <form onSubmit={handleSubmit} className="login-form">
            <label>EMAIL</label>
            <input
              type="email"
              className="input-field"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label>PASSWORD</label>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="btn-primary login-submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="login-visual">
            <div className="cube-grid">
              <div className="cube cube-1" />
              <div className="cube cube-2" />
              <div className="cube cube-3" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}