export type TradeMode = "buy" | "sell";

export interface OrderBookLevel {
  price: number;
  quantity: number;
}

export interface OrderBookSnapshot {
  asks: OrderBookLevel[];
  bids: OrderBookLevel[];
  currentPrice: number;
  unit: number;
}

export const samsungOrderBookMock: OrderBookSnapshot = {
  asks: [
    { price: 325900, quantity: 100 },
    { price: 325800, quantity: 30000 },
    { price: 325700, quantity: 10000 },
    { price: 325600, quantity: 1000 },
    { price: 325500, quantity: 300 },
    { price: 325400, quantity: 7000 },
    { price: 325300, quantity: 900 },
    { price: 325200, quantity: 6000 },
    { price: 325100, quantity: 4 },
  ],
  bids: [
    { price: 324900, quantity: 8 },
    { price: 324800, quantity: 600 },
    { price: 324700, quantity: 40000 },
    { price: 324600, quantity: 5000 },
    { price: 324500, quantity: 700 },
    { price: 324400, quantity: 300 },
    { price: 324300, quantity: 200 },
    { price: 324200, quantity: 100 },
  ],
  currentPrice: 325000,
  unit: 100,
};
