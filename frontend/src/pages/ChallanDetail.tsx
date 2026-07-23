import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getChallan, confirmChallan, cancelChallan, Challan } from "../api/challans";

const statusPill: Record<string, string> = {
  DRAFT: "pill pill-draft",
  CONFIRMED: "pill pill-confirmed",
  CANCELLED: "pill pill-cancelled",
};

export default function ChallanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [challan, setChallan] = useState<Challan | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    if (!id) return;
    const data = await getChallan(id);
    setChallan(data);
  }

  useEffect(() => { load(); }, [id]);

  async function handleConfirm() {
    if (!id) return;
    setError("");
    setBusy(true);
    try {
      await confirmChallan(id);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to confirm challan");
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel() {
    if (!id) return;
    setError("");
    setBusy(true);
    try {
      await cancelChallan(id);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to cancel challan");
    } finally {
      setBusy(false);
    }
  }

  if (!challan) return <p style={{ color: "var(--text-secondary)" }}>Loading...</p>;

  const totalAmount = challan.items.reduce(
    (sum, item) => sum + Number(item.unitPriceSnapshot) * item.quantity,
    0
  );

  return (
    <div>
      <button className="btn-ghost" onClick={() => navigate("/challans")} style={{ marginBottom: 20 }}>
        ← Back to Challans
      </button>

      <div className="panel" style={{ padding: 32, maxWidth: 720 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 4 }}>CHALLAN NUMBER</div>
            <div className="mono" style={{ fontSize: 22, fontWeight: 700 }}>{challan.challanNumber}</div>
          </div>
          <span className={statusPill[challan.status]} style={{ fontSize: 13, padding: "6px 14px" }}>
            {challan.status}
          </span>
        </div>

        <div style={{ color: "var(--text-secondary)", fontSize: 13, marginBottom: 24 }}>
          Created {new Date(challan.createdAt).toLocaleString()}
        </div>

        <div style={{ height: 1, background: "var(--border)", margin: "0 0 24px" }} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 28 }}>
          <div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 4 }}>CUSTOMER</div>
            <div style={{ fontSize: 15, fontWeight: 500 }}>{challan.customer?.name || "—"}</div>
            <div className="mono" style={{ fontSize: 13, color: "var(--text-secondary)" }}>
              {challan.customer?.mobile}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 4 }}>TOTAL QUANTITY</div>
            <div className="mono" style={{ fontSize: 15 }}>{challan.totalQuantity} units</div>
          </div>
        </div>

        <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 10 }}>ITEMS</div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, marginBottom: 16 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)", textAlign: "left" }}>
              <th style={{ padding: "8px 0", color: "var(--text-secondary)", fontWeight: 500 }}>Product</th>
              <th style={{ padding: "8px 0", color: "var(--text-secondary)", fontWeight: 500, textAlign: "right" }}>Unit Price</th>
              <th style={{ padding: "8px 0", color: "var(--text-secondary)", fontWeight: 500, textAlign: "right" }}>Qty</th>
              <th style={{ padding: "8px 0", color: "var(--text-secondary)", fontWeight: 500, textAlign: "right" }}>Line Total</th>
            </tr>
          </thead>
          <tbody>
            {challan.items.map((item) => (
              <tr key={item.id} style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "10px 0" }}>{item.productNameSnapshot}</td>
                <td className="mono" style={{ padding: "10px 0", textAlign: "right" }}>
                  ₹{Number(item.unitPriceSnapshot).toFixed(2)}
                </td>
                <td className="mono" style={{ padding: "10px 0", textAlign: "right" }}>{item.quantity}</td>
                <td className="mono" style={{ padding: "10px 0", textAlign: "right" }}>
                  ₹{(Number(item.unitPriceSnapshot) * item.quantity).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 28 }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>TOTAL AMOUNT</div>
            <div className="mono" style={{ fontSize: 24, fontWeight: 700, color: "var(--accent-blue)" }}>
              ₹{totalAmount.toFixed(2)}
            </div>
          </div>
        </div>

        {error && (
          <p style={{ color: "var(--danger)", fontSize: 13, marginBottom: 16 }}>{error}</p>
        )}

        <div style={{ display: "flex", gap: 10 }}>
          {challan.status === "DRAFT" && (
            <>
              <button className="btn-primary" onClick={handleConfirm} disabled={busy} style={{ flex: 1 }}>
                {busy ? "Confirming..." : "Confirm Challan"}
              </button>
              <button className="btn-ghost" onClick={handleCancel} disabled={busy} style={{ flex: 1 }}>
                Cancel Challan
              </button>
            </>
          )}
          {challan.status === "CONFIRMED" && (
            <button className="btn-ghost" onClick={handleCancel} disabled={busy} style={{ flex: 1 }}>
              {busy ? "Cancelling..." : "Cancel Challan (restores stock)"}
            </button>
          )}
          <button className="btn-ghost" onClick={() => window.print()} style={{ flex: 1 }}>
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
}