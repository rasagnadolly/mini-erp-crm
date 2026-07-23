import api from "./client";

export interface DashboardStats {
  totalCustomers: number;
  totalProducts: number;
  lowStockCount: number;
  draftChallans: number;
  confirmedChallans: number;
  recentChallans: { id: string; challanNumber: string; customerName: string; status: string; totalQuantity: number; createdAt: string }[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [customersRes, productsRes, challansRes] = await Promise.all([
    api.get("/customers", { params: { limit: 1 } }),
    api.get("/products", { params: { limit: 100 } }),
    api.get("/challans", { params: { limit: 5 } }),
  ]);

  const products = productsRes.data.data;
  const lowStockCount = products.filter((p: any) => p.currentStock <= p.minStock).length;

  const allChallans = challansRes.data.data;
  const draftChallans = allChallans.filter((c: any) => c.status === "DRAFT").length;
  const confirmedChallans = allChallans.filter((c: any) => c.status === "CONFIRMED").length;

  return {
    totalCustomers: customersRes.data.pagination.total,
    totalProducts: productsRes.data.pagination.total,
    lowStockCount,
    draftChallans,
    confirmedChallans,
    recentChallans: allChallans.slice(0, 5).map((c: any) => ({
      id: c.id,
      challanNumber: c.challanNumber,
      customerName: c.customer?.name || "—",
      status: c.status,
      totalQuantity: c.totalQuantity,
      createdAt: c.createdAt,
    })),
  };
}