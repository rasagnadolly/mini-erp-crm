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
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-icon">R</div>
          <div>
            <div className="sidebar-title">Rsales</div>
            <div className="sidebar-tag">Distribution Portal</div>
          </div>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 16px",
                borderRadius: 16,
                color: isActive ? "#fff" : "rgba(255,255,255,0.82)",
                background: isActive ? "rgba(255,255,255,0.12)" : "transparent",
                textDecoration: "none",
                fontSize: 15,
                fontWeight: 600,
              })}
            >
              <span style={{ fontSize: 16, opacity: 0.9 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div>
            <div className="sidebar-user">{user?.name}</div>
            <div className="sidebar-user-role">{user?.role}</div>
          </div>
          <button onClick={handleLogout} className="btn-ghost" style={{ width: "100%", marginTop: 16 }}>
            Logout
          </button>
        </div>
      </aside>

      <div className="app-main-wrapper">
        <header className="app-header">
          <div className="app-header-left">
            <button className="menu-button" aria-label="Toggle menu">☰</button>
            <div>
              <div className="app-header-title">Wholesale Operations & Inventory Hub</div>
              <div className="app-header-subtitle">Streamline customer, product, and challan management</div>
            </div>
          </div>
          <div className="app-header-right">
            <div className="user-chip">
              <span className="user-avatar">{user?.name?.charAt(0)}</span>
              <div>
                <div style={{ fontWeight: 700 }}>{user?.name}</div>
                <div className="user-role-label">ADMIN Access</div>
              </div>
            </div>
            <button className="btn-outline" onClick={handleLogout}>Logout</button>
          </div>
        </header>

        <main className="app-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}