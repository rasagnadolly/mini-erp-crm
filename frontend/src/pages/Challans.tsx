import { useEffect, useState } from "react";
import { listChallans, createChallan, confirmChallan, cancelChallan, Challan } from "../api/challans";
import { listCustomers, Customer } from "../api/customers";
import { listProducts, Product } from "../api/products";
import { Link } from "react-router-dom";

const statusPill: Record<string, string> = {
  DRAFT: "pill pill-draft",
  CONFIRMED: "pill pill-confirmed",
  CANCELLED: "pill pill-cancelled",
};

export default function Challans() {
  const [challans, setChallans] = useState<Challan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [actionError, setActionError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setLoadError("");
    try {
      const res = await listChallans();
      setChallans(res.data);
    } catch (err: any) {
      setLoadError(err?.response?.data?.error || "Unable to load challans. Please refresh.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleConfirm(id: string) {
    setActionError("");
    setBusyId(id);
    try {
      await confirmChallan(id);
      await load();
    } catch (err: any) {
      setActionError(err?.response?.data?.error || "Failed to confirm challan");
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancel(id: string) {
    setActionError("");
    setBusyId(id);
    try {
      await cancelChallan(id);
      await load();
    } catch (err: any) {
      setActionError(err?.response?.data?.error || "Failed to cancel challan");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 4 }}>Sales Challans</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Create and manage sales challans</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>+ New Challan</button>
      </div>

      {(actionError || loadError) && (
        <div className="panel" style={{ padding: 14, marginBottom: 16, borderColor: "var(--danger)" }}>
          <p style={{ color: "var(--danger)", fontSize: 14 }}>{actionError || loadError}</p>
        </div>
      )}

      <div className="panel panel-3d" style={{ overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)", textAlign: "left" }}>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}>Challan #</th>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}>Customer</th>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}>Qty</th>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}>Status</th>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5} style={{ padding: 20, color: "var(--text-secondary)" }}>Loading...</td></tr>
            )}
            {!loading && challans.length === 0 && (
              <tr><td colSpan={5} style={{ padding: 20, color: "var(--text-secondary)" }}>No challans yet.</td></tr>
            )}
            {challans.map((c) => (
              <tr key={c.id} style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "14px 16px" }}>
  <Link to={`/challans/${c.id}`} className="mono" style={{ color: "var(--text-primary)", textDecoration: "none" }}>
    {c.challanNumber}
  </Link>
</td>
                <td style={{ padding: "14px 16px" }}>{c.customer?.name || "—"}</td>
                <td style={{ padding: "14px 16px" }} className="mono">{c.totalQuantity}</td>
                <td style={{ padding: "14px 16px" }}>
                  <span className={statusPill[c.status]}>{c.status}</span>
                </td>
                <td style={{ padding: "14px 16px", textAlign: "right" }}>
                  {c.status === "DRAFT" && (
                    <>
                      <button className="btn-primary" style={{ marginRight: 8 }} disabled={busyId === c.id} onClick={() => handleConfirm(c.id)}>
                        {busyId === c.id ? "..." : "Confirm"}
                      </button>
                      <button className="btn-ghost" disabled={busyId === c.id} onClick={() => handleCancel(c.id)}>
                        Cancel
                      </button>
                    </>
                  )}
                  {c.status === "CONFIRMED" && (
                    <button className="btn-ghost" disabled={busyId === c.id} onClick={() => handleCancel(c.id)}>
                      {busyId === c.id ? "..." : "Cancel"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <NewChallanModal onClose={() => setShowForm(false)} onCreated={() => { setShowForm(false); load(); }} />
      )}
    </div>
  );
}

interface LineItem { productId: string; quantity: string }

function NewChallanModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [lines, setLines] = useState<LineItem[]>([{ productId: "", quantity: "" }]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listCustomers("", "", 1).then((r) => setCustomers(r.data));
    listProducts().then((r) => setProducts(r.data));
  }, []);

  function updateLine(i: number, key: keyof LineItem, value: string) {
    setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, [key]: value } : l)));
  }

  function addLine() {
    setLines((ls) => [...ls, { productId: "", quantity: "" }]);
  }

  function removeLine(i: number) {
    setLines((ls) => ls.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!customerId) return setError("Select a customer");
    const items = lines
      .filter((l) => l.productId && l.quantity)
      .map((l) => ({ productId: l.productId, quantity: parseInt(l.quantity) }));
    if (items.length === 0) return setError("Add at least one product line");

    setSaving(true);
    try {
      await createChallan(customerId, items);
      onCreated();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to create challan");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }} onClick={onClose}>
      <form className="panel" style={{ padding: 28, width: 520, maxHeight: "85vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h3 style={{ fontSize: 18, marginBottom: 20 }}>New Sales Challan</h3>

        <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Customer *</label>
        <select className="input-field" value={customerId} onChange={(e) => setCustomerId(e.target.value)} style={{ marginBottom: 18 }}>
          <option value="">Select customer...</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>{c.name} — {c.mobile}</option>
          ))}
        </select>

        <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 8 }}>Products *</label>
        {lines.map((line, i) => (
          <div key={i} style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <select
              className="input-field"
              value={line.productId}
              onChange={(e) => updateLine(i, "productId", e.target.value)}
              style={{ flex: 2 }}
            >
              <option value="">Select product...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name} (stock: {p.currentStock})</option>
              ))}
            </select>
            <input
              className="input-field"
              type="number"
              placeholder="Qty"
              value={line.quantity}
              onChange={(e) => updateLine(i, "quantity", e.target.value)}
              style={{ flex: 1 }}
            />
            {lines.length > 1 && (
              <button type="button" className="btn-ghost" onClick={() => removeLine(i)}>✕</button>
            )}
          </div>
        ))}
        <button type="button" className="btn-ghost" onClick={addLine} style={{ marginBottom: 18 }}>+ Add product line</button>

        {error && <p style={{ color: "var(--danger)", fontSize: 13, marginBottom: 14 }}>{error}</p>}

        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={saving}>
            {saving ? "Creating..." : "Create Draft Challan"}
          </button>
        </div>
      </form>
    </div>
  );
}