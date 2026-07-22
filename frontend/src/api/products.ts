import api from "./client";

export interface Product {
  id: string;
  name: string;
  sku: string;
  category?: string;
  unitPrice: number;
  currentStock: number;
  minStock: number;
  location?: string;
  createdAt: string;
}

export interface StockMovement {
  id: string;
  quantity: number;
  movementType: "IN" | "OUT";
  reason?: string;
  createdAt: string;
}

export async function listProducts(search = "", lowStock = false) {
  const res = await api.get("/products", {
    params: { search, lowStock: lowStock ? "true" : undefined, limit: 50 },
  });
  return res.data as { data: Product[] };
}

export async function getProduct(id: string) {
  const res = await api.get(`/products/${id}`);
  return res.data as Product;
}

export async function createProduct(payload: Partial<Product>) {
  const res = await api.post("/products", payload);
  return res.data as Product;
}

export async function updateProduct(id: string, payload: Partial<Product>) {
  const res = await api.put(`/products/${id}`, payload);
  return res.data as Product;
}

export async function stockMovement(id: string, quantity: number, movementType: "IN" | "OUT", reason?: string) {
  const res = await api.post(`/products/${id}/stock-movement`, { quantity, movementType, reason });
  return res.data;
}