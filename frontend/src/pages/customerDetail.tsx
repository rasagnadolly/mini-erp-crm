import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCustomer, addFollowUp, Customer, Note } from "../api/customers";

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

      <div className="panel" style={{ padding: 24, marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ fontSize: 22 }}>{customer.name}</h1>
            {customer.businessName && <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{customer.businessName}</p>}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
  <div>
    <h1 style={{ fontSize: 22 }}>{customer.name}</h1>
    {customer.businessName && <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{customer.businessName}</p>}
  </div>
  <span className={`pill pill-${customer.status.toLowerCase()}`}>{customer.status}</span>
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