import api from "./client";

export interface ChallanItem {
  id: string;
  productId: string;
  productNameSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
}

export interface Challan {
  id: string;
  challanNumber: string;
  customerId: string;
  customer?: {
    id: string;
    name: string;
    mobile: string;
    email?: string;
    businessName?: string;
    gstNumber?: string;
    customerType?: "RETAIL" | "WHOLESALE" | "DISTRIBUTOR";
    status?: "LEAD" | "ACTIVE" | "INACTIVE";
    address?: string;
  };
  totalQuantity: number;
  status: "DRAFT" | "CONFIRMED" | "CANCELLED";
  createdAt: string;
  createdBy?: { id: string; name: string };
  items: ChallanItem[];
}

export async function listChallans(status = "") {
  const res = await api.get("/challans", { params: { status, limit: 50 } });
  return res.data as { data: Challan[] };
}

export async function getChallan(id: string) {
  const res = await api.get(`/challans/${id}`);
  return res.data as Challan;
}

export async function createChallan(customerId: string, items: { productId: string; quantity: number }[]) {
  const res = await api.post("/challans", { customerId, items });
  return res.data as Challan;
}

export async function confirmChallan(id: string) {
  const res = await api.put(`/challans/${id}/confirm`);
  return res.data as Challan;
}

export async function cancelChallan(id: string) {
  const res = await api.put(`/challans/${id}/cancel`);
  return res.data as Challan;
}