import { apiFetch, BASE_URL } from "@/api/client";

export interface CreateOrderPayload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zip_code: string;
  country: string;
  shipping_cost: number;
  items: Array<{
    product_id: string;
    quantity: number;
    unit_price: number;
  }>;
}

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface OrderListItem {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
  items?: Array<{
    product_id: string;
    product_name: string;
    quantity: number;
    unit_price: number;
  }>;
}

export async function fetchOrders(): Promise<OrderListItem[]> {
  const response = await apiFetch(`${BASE_URL}/api/orders/`);
  if (!response.ok) throw new Error("Failed to fetch orders");
  return response.json();
}

export async function createOrder(payload: CreateOrderPayload): Promise<void> {
  const response = await apiFetch(`${BASE_URL}/api/orders/`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!response.ok) throw new Error("Failed to place order");
}