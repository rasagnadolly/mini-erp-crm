import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Layout from "./components/Layout";
import Customers from "./pages/customers";
import CustomerDetail from "./pages/customerDetail";
import Products from "./pages/products";
import Challans from "./pages/Challans";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return user ? <>{children}</> : <Navigate to="/login" />;
}

function Dashboard() {
  const { user } = useAuth();
  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 4 }}>Welcome back, {user?.name}</h1>
      <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Here's what's happening today.</p>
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
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" />} />
          <Route path="/challans" element={<Challans />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}