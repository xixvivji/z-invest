import base from "./base";

export interface OrderExecution {
  executionId: number;
  orderId: number;
  stockCode: string;
  stockName: string;
  side: "BUY" | "SELL";
  orderType: string;
  quantity: number;
  price: number;
  amount: number;
  externalExecutionId: string;
  message: string;
  executedAt: string;
}

export async function getOrderExecutions(): Promise<OrderExecution[]> {
  const res = await base.get("v1/invest/orders/executions");
  return res.data?.data ?? [];
}
