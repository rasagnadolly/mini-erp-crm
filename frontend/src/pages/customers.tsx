import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listCustomers, createCustomer, Customer } from "../api/customers";

const statusPillClass: Record<string, string> = {
  LEAD: "pill pill-lead",
  ACTIVE: "pill pill-active",
  INACTIVE: "pill pill-inactive",
};

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  async function load() {
    setLoading(true);
    const res = await listCustomers(search, statusFilter === "ALL" ? "" : statusFilter);
    setCustomers(res.data);
    setLoading(false);
  }

  useEffect(() => {
    const t = setTimeout(load, 300); // debounce search
    return () => clearTimeout(t);
  }, [search, statusFilter]);

  const filteredCustomers = customers.filter((c) =>
    (typeFilter === "ALL" || c.customerType === typeFilter)
  );

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 24 }}>
        <div>
          <div className="page-subtitle">Customer CRM</div>
          <h1 className="page-title">Customer CRM Directory</h1>
          <p className="page-meta">Manage wholesale leads, active accounts, and customer follow-up notes</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>+ Add Customer</button>
      </div>

      <div className="page-actions" style={{ marginBottom: 22 }}>
        <input
          className="input-field"
          placeholder="Search by name, business, mobile, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 420, minWidth: 280 }}
        />
        <select className="input-field" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ maxWidth: 180 }}>
          <option value="ALL">All Customer Types</option>
          <option value="RETAIL">Retail</option>
          <option value="WHOLESALE">Wholesale</option>
          <option value="DISTRIBUTOR">Distributor</option>
        </select>
        <select className="input-field" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ maxWidth: 180 }}>
          <option value="ALL">All Statuses</option>
          <option value="LEAD">Lead</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <div className="panel panel-3d" style={{ overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)", textAlign: "left" }}>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}>Name</th>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}>Mobile</th>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}>Type</th>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={4} style={{ padding: 20, color: "var(--text-secondary)" }}>Loading...</td></tr>
            )}
            {!loading && customers.length === 0 && (
              <tr><td colSpan={4} style={{ padding: 20, color: "var(--text-secondary)" }}>No customers found.</td></tr>
            )}
            {filteredCustomers.map((c) => (
              <tr
                key={c.id}
                style={{ borderBottom: "1px solid var(--border)", cursor: "pointer" }}
                onClick={() => (window.location.href = `/customers/${c.id}`)}
              >
                <td style={{ padding: "14px 16px" }}>
                  <Link to={`/customers/${c.id}`} style={{ color: "var(--text-primary)", textDecoration: "none", fontWeight: 600 }}>
                    {c.name}
                  </Link>
                  {c.businessName && <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{c.businessName}</div>}
                </td>
                <td style={{ padding: "14px 16px" }} className="mono">{c.mobile}</td>
                <td style={{ padding: "14px 16px" }}>
                  <span className="pill pill-type">{c.customerType}</span>
                </td>
                <td style={{ padding: "14px 16px" }}>
                  <span className={statusPillClass[c.status]}>{c.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <AddCustomerModal
          onClose={() => setShowForm(false)}
          onCreated={() => { setShowForm(false); load(); }}
        />
      )}
    </div>
  );
}

function AddCustomerModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState<Partial<Customer>>({
    name: "", mobile: "", email: "", businessName: "",
    customerType: "RETAIL" as Customer["customerType"], address: "", status: "LEAD" as Customer["status"],
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.name || !form.mobile) {
      setError("Name and mobile are required");
      return;
    }
    setSaving(true);
    try {
      await createCustomer(form);
      onCreated();
    } catch {
      setError("Failed to create customer");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50,
    }} onClick={onClose}>
      <form
        className="panel"
        style={{ padding: 28, width: 440, maxHeight: "85vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h3 style={{ fontSize: 18, marginBottom: 20 }}>Add Customer</h3>

        <FieldLabel>Name *</FieldLabel>
        <input className="input-field" value={form.name} onChange={(e) => set("name", e.target.value)} style={{ marginBottom: 14 }} />

        <FieldLabel>Mobile *</FieldLabel>
        <input className="input-field" value={form.mobile} onChange={(e) => set("mobile", e.target.value)} style={{ marginBottom: 14 }} />

        <FieldLabel>Email</FieldLabel>
        <input className="input-field" value={form.email} onChange={(e) => set("email", e.target.value)} style={{ marginBottom: 14 }} />

        <FieldLabel>Business Name</FieldLabel>
        <input className="input-field" value={form.businessName} onChange={(e) => set("businessName", e.target.value)} style={{ marginBottom: 14 }} />

        <FieldLabel>Customer Type</FieldLabel>
        <select className="input-field" value={form.customerType} onChange={(e) => set("customerType", e.target.value)} style={{ marginBottom: 14 }}>
          <option value="RETAIL">Retail</option>
          <option value="WHOLESALE">Wholesale</option>
          <option value="DISTRIBUTOR">Distributor</option>
        </select>

        <FieldLabel>Status</FieldLabel>
        <select className="input-field" value={form.status} onChange={(e) => set("status", e.target.value)} style={{ marginBottom: 14 }}>
          <option value="LEAD">Lead</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        <FieldLabel>Address</FieldLabel>
        <input className="input-field" value={form.address} onChange={(e) => set("address", e.target.value)} style={{ marginBottom: 18 }} />

        {error && <p style={{ color: "var(--danger)", fontSize: 13, marginBottom: 14 }}>{error}</p>}

        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={saving}>
            {saving ? "Saving..." : "Save Customer"}
          </button>
        </div>
      </form>
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>{children}</label>;
}