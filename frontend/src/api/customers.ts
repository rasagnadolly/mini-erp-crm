import api from "./client";

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  businessName?: string;
  gstNumber?: string;
  customerType: "RETAIL" | "WHOLESALE" | "DISTRIBUTOR";
  address?: string;
  status: "LEAD" | "ACTIVE" | "INACTIVE";
  followUpDate?: string;
  createdAt: string;
}

export interface Note {
  id: string;
  content: string;
  createdAt: string;
}

export async function listCustomers(search = "", status = "", page = 1) {
  const res = await api.get("/customers", {
    params: { search, status, page, limit: 10 },
  });
  return res.data as { data: Customer[]; pagination: { total: number; totalPages: number; page: number } };
}

export async function getCustomer(id: string) {
  const res = await api.get(`/customers/${id}`);
  return res.data as Customer & { notes: Note[] };
}

export async function createCustomer(payload: Partial<Customer>) {
  const res = await api.post("/customers", payload);
  return res.data as Customer;
}

export async function updateCustomer(id: string, payload: Partial<Customer>) {
  const res = await api.put(`/customers/${id}`, payload);
  return res.data as Customer;
}

export async function addFollowUp(id: string, content: string) {
  const res = await api.post(`/customers/${id}/followup`, { content });
  return res.data as Note;
}