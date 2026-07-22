import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: "◆" },
  { to: "/customers", label: "Customers", icon: "◇" },
  { to: "/products", label: "Products", icon: "▣" },
  { to: "/challans", label: "Challans", icon: "▤" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-base)" }}>
      <aside style={{
        width: 240, background: "var(--bg-panel)", borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column", padding: "20px 16px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32, padding: "0 8px" }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8, background: "var(--accent-gradient)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14,
          }}>M</div>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 15 }}>Mini ERP</span>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 12px", borderRadius: 8,
                color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                background: isActive ? "var(--bg-elevated)" : "transparent",
                textDecoration: "none", fontSize: 14, fontWeight: 500,
              })}
            >
              <span style={{ fontSize: 13, opacity: 0.7 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16, marginTop: 16 }}>
          <div style={{ padding: "0 8px", marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{user?.name}</div>
            <div className="pill pill-active" style={{ marginTop: 6 }}>{user?.role}</div>
          </div>
          <button onClick={handleLogout} className="btn-ghost" style={{ width: "100%" }}>
            Log Out
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: 32, overflowY: "auto" }}>
        <Outlet />
      </main>
    </div>
  );
}