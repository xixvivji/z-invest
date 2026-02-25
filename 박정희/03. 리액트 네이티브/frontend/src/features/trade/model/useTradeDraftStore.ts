import { create } from 'zustand';

type TradeDraftState = {
  ticker: string | null;
  amountKRW: number;
  riskAccepted: boolean;
};

type TradeDraftActions = {
  startDraft: (ticker: string) => void;
  setAmount: (amountKRW: number) => void;
  acceptRisk: (accepted: boolean) => void;
  reset: () => void;
};

const initialState: TradeDraftState = {
  ticker: null,
  amountKRW: 0,
  riskAccepted: false,
};

export const useTradeDraftStore = create<TradeDraftState & TradeDraftActions>((set) => ({
  ...initialState,
  startDraft: (ticker) =>
    set({
      ticker,
      amountKRW: 0,
      riskAccepted: false,
    }),
  setAmount: (amountKRW) =>
    set({
      amountKRW,
    }),
  acceptRisk: (riskAccepted) =>
    set({
      riskAccepted,
    }),
  reset: () =>
    set({
      ...initialState,
    }),
}));
