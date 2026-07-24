import { useEffect, useState } from "react";
import { listProducts, createProduct, updateProduct, stockMovement, Product } from "../api/products";

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [stockModalProduct, setStockModalProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);

  async function load() {
    setLoading(true);
    const res = await listProducts(search, lowStockOnly);
    setProducts(res.data);
    setLoading(false);
  }

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [search, lowStockOnly]);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 4 }}>Products</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Track inventory and stock levels</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAddForm(true)}>+ Add Product</button>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center" }}>
        <input
          className="input-field"
          placeholder="Search by name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 320 }}
        />
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "var(--text-secondary)", cursor: "pointer" }}>
          <input type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
          Low stock only
        </label>
      </div>

      <div className="panel" style={{ overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)", textAlign: "left" }}>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}>Product</th>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}>SKU</th>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}>Price</th>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}>Stock</th>
              <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontWeight: 500 }}></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5} style={{ padding: 20, color: "var(--text-secondary)" }}>Loading...</td></tr>
            )}
            {!loading && products.length === 0 && (
              <tr><td colSpan={5} style={{ padding: 20, color: "var(--text-secondary)" }}>No products found.</td></tr>
            )}
            {products.map((p) => {
              const isLow = p.currentStock <= p.minStock;
              return (
                <tr key={p.id} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "14px 16px", fontWeight: 500 }}>
                    {p.name}
                    {p.category && <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{p.category}</div>}
                  </td>
                  <td style={{ padding: "14px 16px" }} className="mono">{p.sku}</td>
                  <td style={{ padding: "14px 16px" }} className="mono">₹{Number(p.unitPrice).toFixed(2)}</td>
                  <td style={{ padding: "14px 16px" }}>
                    <span className={`pill ${isLow ? "pill-lead" : "pill-active"}`}>
                      {p.currentStock} {isLow && "· LOW"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 16px", textAlign: "right" }}>
                    <button className="btn-ghost" style={{ marginRight: 8 }} onClick={() => setEditProduct(p)}>Edit</button>
                    <button className="btn-ghost" onClick={() => setStockModalProduct(p)}>Adjust Stock</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showAddForm && (
        <AddProductModal onClose={() => setShowAddForm(false)} onCreated={() => { setShowAddForm(false); load(); }} />
      )}

      {stockModalProduct && (
        <StockMovementModal
          product={stockModalProduct}
          onClose={() => setStockModalProduct(null)}
          onDone={() => { setStockModalProduct(null); load(); }}
        />
      )}

      {editProduct && (
        <EditProductModal
          product={editProduct}
          onClose={() => setEditProduct(null)}
          onSaved={() => { setEditProduct(null); load(); }}
        />
      )}
    </div>
  );
}

function AddProductModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ name: "", sku: "", category: "", unitPrice: "", currentStock: "0", minStock: "0", location: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.name || !form.sku || !form.unitPrice) {
      setError("Name, SKU, and price are required");
      return;
    }
    setSaving(true);
    try {
      await createProduct({
        name: form.name,
        sku: form.sku,
        category: form.category,
        unitPrice: parseFloat(form.unitPrice),
        currentStock: parseInt(form.currentStock) || 0,
        minStock: parseInt(form.minStock) || 0,
        location: form.location,
      });
      onCreated();
    } catch {
      setError("Failed to create product — SKU may already exist");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }} onClick={onClose}>
      <form className="panel" style={{ padding: 28, width: 440 }} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h3 style={{ fontSize: 18, marginBottom: 20 }}>Add Product</h3>

        <FieldLabel>Name *</FieldLabel>
        <input className="input-field" value={form.name} onChange={(e) => set("name", e.target.value)} style={{ marginBottom: 14 }} />

        <FieldLabel>SKU *</FieldLabel>
        <input className="input-field" value={form.sku} onChange={(e) => set("sku", e.target.value)} style={{ marginBottom: 14 }} />

        <FieldLabel>Category</FieldLabel>
        <input className="input-field" value={form.category} onChange={(e) => set("category", e.target.value)} style={{ marginBottom: 14 }} />

        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <FieldLabel>Unit Price *</FieldLabel>
            <input className="input-field" type="number" value={form.unitPrice} onChange={(e) => set("unitPrice", e.target.value)} style={{ marginBottom: 14 }} />
          </div>
          <div style={{ flex: 1 }}>
            <FieldLabel>Opening Stock</FieldLabel>
            <input className="input-field" type="number" value={form.currentStock} onChange={(e) => set("currentStock", e.target.value)} style={{ marginBottom: 14 }} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <FieldLabel>Min Stock Alert</FieldLabel>
            <input className="input-field" type="number" value={form.minStock} onChange={(e) => set("minStock", e.target.value)} style={{ marginBottom: 14 }} />
          </div>
          <div style={{ flex: 1 }}>
            <FieldLabel>Location</FieldLabel>
            <input className="input-field" value={form.location} onChange={(e) => set("location", e.target.value)} style={{ marginBottom: 14 }} />
          </div>
        </div>

        {error && <p style={{ color: "var(--danger)", fontSize: 13, marginBottom: 14 }}>{error}</p>}

        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={saving}>
            {saving ? "Saving..." : "Save Product"}
          </button>
        </div>
      </form>
    </div>
  );
}

function StockMovementModal({ product, onClose, onDone }: { product: Product; onClose: () => void; onDone: () => void }) {
  const [quantity, setQuantity] = useState("");
  const [movementType, setMovementType] = useState<"IN" | "OUT">("IN");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const qty = parseInt(quantity);
    if (!qty || qty <= 0) {
      setError("Enter a valid quantity");
      return;
    }
    setSaving(true);
    try {
      await stockMovement(product.id, qty, movementType, reason);
      onDone();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Stock movement failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }} onClick={onClose}>
      <form className="panel" style={{ padding: 28, width: 380 }} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h3 style={{ fontSize: 18, marginBottom: 4 }}>Adjust Stock</h3>
        <p style={{ color: "var(--text-secondary)", fontSize: 13, marginBottom: 20 }}>
          {product.name} · Current: <span className="mono">{product.currentStock}</span>
        </p>

        <FieldLabel>Movement Type</FieldLabel>
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          <button
            type="button"
            className={movementType === "IN" ? "btn-primary" : "btn-ghost"}
            style={{ flex: 1 }}
            onClick={() => setMovementType("IN")}
          >
            Stock IN
          </button>
          <button
            type="button"
            className={movementType === "OUT" ? "btn-primary" : "btn-ghost"}
            style={{ flex: 1 }}
            onClick={() => setMovementType("OUT")}
          >
            Stock OUT
          </button>
        </div>

        <FieldLabel>Quantity</FieldLabel>
        <input className="input-field" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} style={{ marginBottom: 14 }} />

        <FieldLabel>Reason</FieldLabel>
        <input className="input-field" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. New purchase order" style={{ marginBottom: 18 }} />

        {error && <p style={{ color: "var(--danger)", fontSize: 13, marginBottom: 14 }}>{error}</p>}

        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={saving}>
            {saving ? "Saving..." : "Confirm"}
          </button>
        </div>
      </form>
    </div>
  );
}

function EditProductModal({ product, onClose, onSaved }: { product: Product; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: product.name || "",
    sku: product.sku || "",
    category: product.category || "",
    unitPrice: String(product.unitPrice || ""),
    currentStock: String(product.currentStock || 0),
    minStock: String(product.minStock || 0),
    location: product.location || "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.name || !form.sku || !form.unitPrice) {
      setError("Name, SKU, and price are required");
      return;
    }
    setSaving(true);
    try {
      await updateProduct(product.id, {
        name: form.name,
        sku: form.sku,
        category: form.category,
        unitPrice: parseFloat(form.unitPrice),
        currentStock: parseInt(form.currentStock) || 0,
        minStock: parseInt(form.minStock) || 0,
        location: form.location,
      });
      onSaved();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to update product — SKU may already be in use");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }} onClick={onClose}>
      <form className="panel" style={{ padding: 28, width: 440 }} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h3 style={{ fontSize: 18, marginBottom: 20 }}>Edit Product</h3>

        <FieldLabel>Name</FieldLabel>
        <input className="input-field" value={form.name} onChange={(e) => set("name", e.target.value)} style={{ marginBottom: 14 }} />

        <FieldLabel>SKU</FieldLabel>
        <input className="input-field" value={form.sku} onChange={(e) => set("sku", e.target.value)} style={{ marginBottom: 14 }} />

        <FieldLabel>Category</FieldLabel>
        <input className="input-field" value={form.category} onChange={(e) => set("category", e.target.value)} style={{ marginBottom: 14 }} />

        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <FieldLabel>Unit Price</FieldLabel>
            <input className="input-field" type="number" value={form.unitPrice} onChange={(e) => set("unitPrice", e.target.value)} style={{ marginBottom: 14 }} />
          </div>
          <div style={{ flex: 1 }}>
            <FieldLabel>Current Stock</FieldLabel>
            <input className="input-field" type="number" value={form.currentStock} onChange={(e) => set("currentStock", e.target.value)} style={{ marginBottom: 14 }} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <FieldLabel>Min Stock</FieldLabel>
            <input className="input-field" type="number" value={form.minStock} onChange={(e) => set("minStock", e.target.value)} style={{ marginBottom: 14 }} />
          </div>
          <div style={{ flex: 1 }}>
            <FieldLabel>Location</FieldLabel>
            <input className="input-field" value={form.location} onChange={(e) => set("location", e.target.value)} style={{ marginBottom: 14 }} />
          </div>
        </div>

        {error && <p style={{ color: "var(--danger)", fontSize: 13, marginBottom: 14 }}>{error}</p>}

        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button>
        </div>
      </form>
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>{children}</label>;
}