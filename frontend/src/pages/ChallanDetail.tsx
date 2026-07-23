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
    <div className="page-shell">
      <div className="page-header">
        <div>
          <div className="page-subtitle">Sales Challan</div>
          <div className="page-title">CHN-{challan.challanNumber.slice(3)}</div>
          <div className="page-meta">Created on {new Date(challan.createdAt).toLocaleString()} by <span>{challan.createdBy?.name || "Sales User"}</span></div>
        </div>
        <div className="page-actions">
          {challan.status === "DRAFT" ? (
            <>
              <button className="btn-primary" onClick={handleConfirm} disabled={busy}>
                {busy ? "Confirming..." : "Confirm & Deduct Stock"}
              </button>
              <button className="btn-danger" onClick={handleCancel} disabled={busy}>
                {busy ? "Cancelling..." : "Cancel Challan"}
              </button>
            </>
          ) : (
            <button className="btn-ghost" onClick={handleCancel} disabled={busy}>
              {busy ? "Processing..." : "Cancel Challan"}
            </button>
          )}
          <button className="btn-outline" onClick={() => window.print()}>
            Print Document
          </button>
        </div>
      </div>

      <div className="panel receipt-card">
        <div className="receipt-header">
          <div>
            <div className="receipt-brand">APEX DISTRIBUTION ERP</div>
            <div className="receipt-brand-meta">
              Wholesale Logistics & Fulfillment Hub
              <span>GSTIN: 27AAAAA1234A1Z0</span>
              <span>Tel: +91 11 2345 6789</span>
            </div>
          </div>
          <div className="receipt-identity">
            <div className="receipt-label">SALES CHALLAN</div>
            <div className="receipt-number">{challan.challanNumber}</div>
            <div className="receipt-date">Date: {new Date(challan.createdAt).toLocaleDateString()}</div>
          </div>
        </div>

        <div className="receipt-sections">
          <div className="receipt-section">
            <div className="section-title">Billed To</div>
            <div className="section-heading">{challan.customer?.name || "—"}</div>
            {challan.customer?.businessName && <div className="section-subtitle">{challan.customer.businessName}</div>}
            <div className="customer-pill-row">
              <span className="pill pill-type">{challan.customer?.customerType || "CUSTOMER"}</span>
              {challan.customer?.status && <span className={`pill pill-${challan.customer.status.toLowerCase()}`}>{challan.customer.status}</span>}
            </div>
            {challan.customer?.gstNumber && (
              <div className="section-text" style={{ marginTop: 10 }}>
                GSTIN: {challan.customer.gstNumber}
              </div>
            )}
            {challan.customer?.address && <div className="section-text">{challan.customer.address}</div>}
            <div className="section-text">Mobile: {challan.customer?.mobile || "—"}</div>
            <div className="section-text">Email: {challan.customer?.email || "—"}</div>
          </div>

          <div className="receipt-section receipt-meta">
            <div className="section-title">Challan Metadata</div>
            <div className="meta-row">
              <span>Status</span>
              <strong>{challan.status}</strong>
            </div>
            <div className="meta-row">
              <span>Created By</span>
              <strong>{challan.createdBy?.name || "Sales User"}</strong>
            </div>
            <div className="meta-row">
              <span>Total Qty</span>
              <strong>{challan.totalQuantity} units</strong>
            </div>
          </div>
        </div>

        <div className="receipt-table-wrap">
          <table className="receipt-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product Description</th>
                <th>SKU</th>
                <th className="text-right">Unit Price</th>
                <th className="text-right">Qty</th>
                <th className="text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {challan.items.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>{item.productNameSnapshot}</td>
                  <td className="mono">{item.productId}</td>
                  <td className="mono text-right">₹{Number(item.unitPriceSnapshot).toFixed(2)}</td>
                  <td className="text-right">{item.quantity}</td>
                  <td className="mono text-right">₹{(Number(item.unitPriceSnapshot) * item.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="receipt-footer">
          <div className="receipt-note">Note: This is a computer-generated Sales Challan. Stock deducted upon confirmation.</div>
          <div className="receipt-totals">
            <div>Total Quantity</div>
            <div className="total-value">{challan.totalQuantity} Units</div>
            <div className="grand-total">Grand Total: ₹{totalAmount.toFixed(2)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}