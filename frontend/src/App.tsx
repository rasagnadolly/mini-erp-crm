import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Layout from "./components/Layout";
import Customers from "./pages/customers";
import CustomerDetail from "./pages/customerDetail";
import Products from "./pages/Products";
import Challans from "./pages/Challans";
import ChallanDetail from "./pages/ChallanDetail";
import { useEffect, useState } from "react";
import { getDashboardStats, DashboardStats } from "./api/dashboard";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return user ? <>{children}</> : <Navigate to="/login" />;
}
function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch((err: any) => {
        const message = err?.response?.data?.error || err.message || "Unable to load dashboard data. Check your API connection.";
        setError(message);
      })
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 4 }}>Welcome back, {user?.name}</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 6 }}>{today}</p>
        </div>
      </div>

      {loading && <p style={{ color: "var(--text-secondary)" }}>Loading dashboard...</p>}
      {error && <p style={{ color: "var(--danger)", marginTop: 16 }}>{error}</p>}

      {stats && (
        <>
          <div className="dashboard-grid">
            <StatCard label="Total Customers" value={stats.totalCustomers} accent="blue" />
            <StatCard label="Total Products" value={stats.totalProducts} accent="violet" />
            <StatCard label="Low Stock Alerts" value={stats.lowStockCount} accent="warning" />
            <StatCard label="Draft Challans" value={stats.draftChallans} accent="default" />
          </div>

          <div className="panel panel-3d recent-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 16, marginBottom: 16 }}>Recent Challans</h3>
            {stats.recentChallans.length === 0 && (
              <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>No challans yet.</p>
            )}
            {stats.recentChallans.map((c) => (
              <div
                key={c.id}
                style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "12px 0", borderBottom: "1px solid var(--border)", fontSize: 14,
                }}
              >
                <div>
                  <span className="mono">{c.challanNumber}</span>
                  <span style={{ color: "var(--text-secondary)", marginLeft: 12 }}>{c.customerName}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span className="mono" style={{ color: "var(--text-secondary)" }}>{c.totalQuantity} units</span>
                  <span className={`pill pill-${c.status.toLowerCase()}`}>{c.status}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: number; accent: "blue" | "violet" | "warning" | "default" }) {
  const accentColor = {
    blue: "var(--accent-blue)",
    violet: "var(--accent-violet)",
    warning: "var(--warning)",
    default: "var(--text-secondary)",
  }[accent];

  return (
    <div className="panel-elevated stat-card">
      <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: accentColor }}>
        {value}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/customers/:id" element={<CustomerDetail />} />
            <Route path="/products" element={<Products />} />
            <Route path="/challans" element={<Challans />} />
            <Route path="/challans/:id" element={<ChallanDetail />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}