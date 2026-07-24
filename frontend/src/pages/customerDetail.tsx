import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCustomer, addFollowUp, updateCustomer, Customer, Note } from "../api/customers";

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<(Customer & { notes: Note[] }) | null>(null);
  const [noteText, setNoteText] = useState("");
  const [saving, setSaving] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  async function load() {
    if (!id) return;
    const data = await getCustomer(id);
    setCustomer(data);
  }

  useEffect(() => { load(); }, [id]);

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!id || !noteText.trim()) return;
    setSaving(true);
    await addFollowUp(id, noteText);
    setNoteText("");
    await load();
    setSaving(false);
  }

  if (!customer) return <p style={{ color: "var(--text-secondary)" }}>Loading...</p>;

  return (
    <div>
      <button className="btn-ghost" onClick={() => navigate("/customers")} style={{ marginBottom: 20 }}>
        ← Back to Customers
      </button>

      <div className="panel panel-3d" style={{ padding: 24, marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 22 }}>{customer.name}</h1>
            {customer.businessName && <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{customer.businessName}</p>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span className={`pill pill-${customer.status.toLowerCase()}`}>{customer.status}</span>
            <button className="btn-ghost" onClick={() => setShowEdit(true)}>Edit</button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 20 }}>
          <DetailField label="Mobile" value={customer.mobile} mono />
          <DetailField label="Email" value={customer.email || "—"} />
          <DetailField label="Type" value={customer.customerType} />
          <DetailField label="GST Number" value={customer.gstNumber || "—"} mono />
          <DetailField label="Address" value={customer.address || "—"} />
          <DetailField label="Added" value={new Date(customer.createdAt).toLocaleDateString()} />
        </div>
      </div>

      <div className="panel" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 16, marginBottom: 16 }}>Follow-up Notes</h3>

        <form onSubmit={handleAddNote} style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          <input
            className="input-field"
            placeholder="Add a follow-up note..."
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
          />
          <button className="btn-primary" disabled={saving}>{saving ? "Adding..." : "Add"}</button>
        </form>

        {customer.notes.length === 0 && (
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>No follow-up notes yet.</p>
        )}
        {customer.notes.map((n) => (
          <div key={n.id} className="panel-elevated" style={{ padding: 14, marginBottom: 10 }}>
            <p style={{ fontSize: 14 }}>{n.content}</p>
            <p style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 6 }}>
              {new Date(n.createdAt).toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {showEdit && (
        <EditCustomerModal
          customer={customer}
          onClose={() => setShowEdit(false)}
          onSaved={(updated) => {
            setCustomer((c) => (c ? { ...c, ...updated } : c));
            setShowEdit(false);
          }}
        />
      )}
    </div>
  );
}

function DetailField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 4 }}>{label}</div>
      <div className={mono ? "mono" : ""} style={{ fontSize: 14 }}>{value}</div>
    </div>
  );
}

function EditCustomerModal({
  customer,
  onClose,
  onSaved,
}: {
  customer: Customer;
  onClose: () => void;
  onSaved: (updated: Customer) => void;
}) {
  const [form, setForm] = useState({
    name: customer.name || "",
    mobile: customer.mobile || "",
    email: customer.email || "",
    businessName: customer.businessName || "",
    gstNumber: customer.gstNumber || "",
    customerType: customer.customerType,
    address: customer.address || "",
    status: customer.status,
    followUpDate: customer.followUpDate ? customer.followUpDate.slice(0, 10) : "",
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
      const updated = await updateCustomer(customer.id, {
        name: form.name,
        mobile: form.mobile,
        email: form.email || undefined,
        businessName: form.businessName || undefined,
        gstNumber: form.gstNumber || undefined,
        customerType: form.customerType as Customer["customerType"],
        address: form.address || undefined,
        status: form.status as Customer["status"],
        followUpDate: form.followUpDate || undefined,
      });
      onSaved(updated);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to update customer");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}
      onClick={onClose}
    >
      <form className="panel" style={{ padding: 28, width: 480, maxHeight: "85vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h3 style={{ fontSize: 18, marginBottom: 20 }}>Edit Customer Details</h3>

        <FieldLabel>Full Name *</FieldLabel>
        <input className="input-field" value={form.name} onChange={(e) => set("name", e.target.value)} style={{ marginBottom: 14 }} />

        <FieldLabel>Business Name</FieldLabel>
        <input className="input-field" value={form.businessName} onChange={(e) => set("businessName", e.target.value)} style={{ marginBottom: 14 }} />

        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <FieldLabel>Mobile *</FieldLabel>
            <input className="input-field" value={form.mobile} onChange={(e) => set("mobile", e.target.value)} style={{ marginBottom: 14 }} />
          </div>
          <div style={{ flex: 1 }}>
            <FieldLabel>Email</FieldLabel>
            <input className="input-field" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} style={{ marginBottom: 14 }} />
          </div>
        </div>

        <FieldLabel>Address</FieldLabel>
        <input className="input-field" value={form.address} onChange={(e) => set("address", e.target.value)} style={{ marginBottom: 14 }} />

        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <FieldLabel>GST Number</FieldLabel>
            <input className="input-field" value={form.gstNumber} onChange={(e) => set("gstNumber", e.target.value)} style={{ marginBottom: 14 }} />
          </div>
          <div style={{ flex: 1 }}>
            <FieldLabel>Next Follow-up Date</FieldLabel>
            <input className="input-field" type="date" value={form.followUpDate} onChange={(e) => set("followUpDate", e.target.value)} style={{ marginBottom: 14 }} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <FieldLabel>Customer Type *</FieldLabel>
            <select className="input-field" value={form.customerType} onChange={(e) => set("customerType", e.target.value)} style={{ marginBottom: 14 }}>
              <option value="RETAIL">Retail</option>
              <option value="WHOLESALE">Wholesale</option>
              <option value="DISTRIBUTOR">Distributor</option>
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <FieldLabel>Status *</FieldLabel>
            <select className="input-field" value={form.status} onChange={(e) => set("status", e.target.value)} style={{ marginBottom: 14 }}>
              <option value="LEAD">Lead</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        {error && <p style={{ color: "var(--danger)", fontSize: 13, marginBottom: 14 }}>{error}</p>}

        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>{children}</label>;
}