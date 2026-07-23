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
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 6 }}>Sales Challan</div>
          <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.02 }}>CHN-{challan.challanNumber.slice(3)}</div>
          <div style={{ marginTop: 8, color: "var(--text-secondary)", fontSize: 13 }}>
            Created on {new Date(challan.createdAt).toLocaleString()} by <span style={{ color: "var(--text-primary)" }}>{challan.createdBy?.name || "Sales User"}</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {challan.status === "DRAFT" && (
            <>
              <button className="btn-primary" onClick={handleConfirm} disabled={busy}>
                {busy ? "Confirming..." : "Confirm & Deduct Stock"}
              </button>
              <button className="btn-danger" onClick={handleCancel} disabled={busy}>
                {busy ? "Cancelling..." : "Cancel Challan"}
              </button>
            </>
          )}
          {challan.status !== "DRAFT" && (
            <button className="btn-ghost" onClick={handleCancel} disabled={busy}>
              {busy ? "Processing..." : "Cancel Challan"}
            </button>
          )}
          <button className="btn-outline" onClick={() => window.print()}>
            Print Document
          </button>
        </div>
      </div>

      <div className="panel receipt-card" style={{ padding: 32 }}>
        <div className="receipt-top" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 24, marginBottom: 28 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 0.7 }}>APEX DISTRIBUTION ERP</div>
            <div style={{ marginTop: 6, color: "var(--text-secondary)", fontSize: 13, lineHeight: 1.7 }}>
              Wholesale Logistics & Fulfillment Hub<br />GSTIN: 27AAAAA1234A1Z0<br />Tel: +91 11 2345 6789
            </div>
          </div>
          <div style={{ textAlign: "right", minWidth: 220 }}>
            <div style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 8 }}>SALES CHALLAN</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{challan.challanNumber}</div>
            <div style={{ marginTop: 6, color: "var(--text-secondary)", fontSize: 13 }}>Date: {new Date(challan.createdAt).toLocaleDateString()}</div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 24, marginBottom: 28 }}>
          <div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 8 }}>BILLED TO (CUSTOMER)</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{challan.customer?.name || "—"}</div>
            <div style={{ marginTop: 4, fontSize: 13, color: "var(--text-secondary)" }}>{challan.customer?.businessName || ""}</div>
            {challan.customer?.address && (
              <div style={{ marginTop: 10, fontSize: 13, lineHeight: 1.6 }}>{challan.customer.address}</div>
            )}
            <div style={{ marginTop: 12, fontSize: 13, color: "var(--text-secondary)" }}>
              Mobile: {challan.customer?.mobile || "—"}<br />
              Email: {challan.customer?.email || "—"}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 8 }}>CHALLAN METADATA</div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 10 }}>
              <span>Status:</span><strong>{challan.status}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 10 }}>
              <span>Created By:</span><strong>{challan.createdBy?.name || "Sales User"}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
              <span>Total Qty:</span><strong>{challan.totalQuantity} units</strong>
            </div>
          </div>
        </div>

        <div style={{ width: "100%", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 10px", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", color: "var(--text-secondary)", fontSize: 12, textTransform: "uppercase" }}>
                <th style={{ padding: "14px 16px" }}>#</th>
                <th style={{ padding: "14px 16px" }}>Product Description</th>
                <th style={{ padding: "14px 16px" }}>SKU</th>
                <th style={{ padding: "14px 16px", textAlign: "right" }}>Unit Price</th>
                <th style={{ padding: "14px 16px", textAlign: "right" }}>Qty</th>
                <th style={{ padding: "14px 16px", textAlign: "right" }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {challan.items.map((item, index) => (
                <tr key={item.id} style={{ background: "var(--bg-elevated)", borderRadius: 14 }}>
                  <td style={{ padding: "18px 16px", fontWeight: 600 }}>{index + 1}</td>
                  <td style={{ padding: "18px 16px" }}>{item.productNameSnapshot}</td>
                  <td style={{ padding: "18px 16px" }} className="mono">{item.productId}</td>
                  <td style={{ padding: "18px 16px", textAlign: "right" }} className="mono">₹{Number(item.unitPriceSnapshot).toFixed(2)}</td>
                  <td style={{ padding: "18px 16px", textAlign: "right" }} className="mono">{item.quantity}</td>
                  <td style={{ padding: "18px 16px", textAlign: "right" }} className="mono">₹{(Number(item.unitPriceSnapshot) * item.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, flexWrap: "wrap", gap: 12 }}>
          <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>Note: This is a computer-generated Sales Challan. Product prices are snapshot at time of issuance.</div>
          <div style={{ minWidth: 240, textAlign: "right" }}>
            <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>Total Quantity</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{challan.totalQuantity} Units</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "var(--accent-blue)" }}>Grand Total: ₹{totalAmount.toFixed(2)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}