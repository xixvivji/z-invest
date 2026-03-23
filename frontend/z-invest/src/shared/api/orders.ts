import base from "./base";

export type OrderSide = "BUY" | "SELL";
export type OrderType = "MARKET" | "LIMIT";
export type OrderStatus =
  | "PENDING"
  | "SUBMITTED"
  | "PARTIALLY_FILLED"
  | "FILLED"
  | "CANCELED"
  | "REJECTED"
  | string;

export interface StockOrder {
  orderId: number;
  stockCode: string;
  stockName: string;
  side: OrderSide;
  orderType: string;
  status: OrderStatus;
  source: string | null;
  quantity: number;
  requestedPrice: number | null;
  amount: number;
  executedQuantity: number;
  executedPrice: number;
  externalOrderId: string | null;
  message: string | null;
  orderedAt: string;
  executedAt: string | null;
}

export interface OrderExecution {
  executionId: number;
  orderId: number;
  stockCode: string;
  stockName: string;
  side: OrderSide;
  orderType: string;
  quantity: number;
  price: number;
  amount: number;
  externalExecutionId: string;
  message: string;
  executedAt: string;
}

export interface StockOrderCreateRequest {
  side: OrderSide;
  orderType: OrderType;
  quantity: number;
  price?: number | null;
}

export interface StockOrderUpdateRequest {
  quantity: number;
  price?: number | null;
}

export interface StockOrderCancelResult {
  orderId: number;
  status: OrderStatus | string;
  message: string;
}

export interface StockOrderPreview {
  stockCode: string;
  stockName: string;
  side: OrderSide | string;
  orderType: OrderType | string;
  quantity: number;
  requestedPrice: number | null;
  estimatedExecutionPrice: number;
  estimatedAmount: number;
  orderableCash: number;
  orderable: boolean;
  message: string;
}

export async function getOrders(): Promise<StockOrder[]> {
  const res = await base.get("v1/invest/orders");
  return res.data?.data ?? [];
}

export async function getOrderExecutions(): Promise<OrderExecution[]> {
  const res = await base.get("v1/invest/orders/executions");
  return res.data?.data ?? [];
}

export async function previewOrder(
  stockCode: string,
  payload: StockOrderCreateRequest,
): Promise<StockOrderPreview> {
  const res = await base.post(`v1/invest/orders/preview/${stockCode}`, payload);
  return res.data?.data;
}

export async function createOrder(
  stockCode: string,
  payload: StockOrderCreateRequest,
): Promise<StockOrder> {
  const res = await base.post(`v1/invest/orders/${stockCode}`, payload);
  return res.data?.data;
}

export async function updateOrder(
  orderId: number,
  payload: StockOrderUpdateRequest,
): Promise<StockOrder> {
  const res = await base.patch(`v1/invest/orders/${orderId}`, payload);
  return res.data?.data;
}

export async function cancelOrder(
  orderId: number,
): Promise<StockOrderCancelResult> {
  const res = await base.delete(`v1/invest/orders/${orderId}`);
  return res.data?.data;
}
