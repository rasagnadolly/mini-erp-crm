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
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "radial-gradient(circle at 30% 20%, rgba(59,130,246,0.12), transparent 40%), radial-gradient(circle at 80% 80%, rgba(139,92,246,0.12), transparent 40%), var(--bg-base)",
    }}>
      <form onSubmit={handleSubmit} className="panel" style={{ padding: 40, width: 380 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 10,
          background: "var(--accent-gradient)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 18,
          marginBottom: 20,
        }}>M</div>

        <h2 style={{ fontSize: 22, marginBottom: 4 }}>Mini ERP + CRM</h2>
        <p style={{ color: "var(--text-secondary)", fontSize: 13, marginBottom: 28 }}>
          Sign in to your operations portal
        </p>

        <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>EMAIL</label>
        <input
          type="email"
          className="input-field"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ marginBottom: 16 }}
        />

        <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>PASSWORD</label>
        <input
          type="password"
          className="input-field"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ marginBottom: 20 }}
        />

        {error && (
          <p style={{ color: "var(--danger)", fontSize: 13, marginBottom: 16 }}>{error}</p>
        )}

        <button type="submit" className="btn-primary" style={{ width: "100%" }} disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}