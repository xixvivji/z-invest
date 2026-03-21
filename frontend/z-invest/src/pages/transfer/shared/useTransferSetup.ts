import { isAxiosError } from "axios";
import { useEffect, useEffectEvent, useState } from "react";
import {
  getTransferSetup,
  type TransferSetupResponse,
} from "@/shared/api/transfers";
import type { ApiResponse } from "@/shared/type/api";

type LoadableState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
  initialized: boolean;
};

const initialState: LoadableState<TransferSetupResponse> = {
  data: null,
  loading: true,
  error: null,
  initialized: false,
};

const getErrorMessage = (error: unknown) => {
  if (isAxiosError<ApiResponse<unknown>>(error)) {
    return error.response?.data?.message ?? "이체 정보를 불러오지 못했습니다.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "이체 정보를 불러오지 못했습니다.";
};

export const useTransferSetup = () => {
  const [state, setState] = useState(initialState);

  const loadTransferSetup = useEffectEvent(async () => {
    setState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));

    try {
      const response = await getTransferSetup();

      setState({
        data: response.data,
        loading: false,
        error: null,
        initialized: true,
      });
    } catch (error) {
      setState({
        data: null,
        loading: false,
        error: getErrorMessage(error),
        initialized: true,
      });
    }
  });

  useEffect(() => {
    void loadTransferSetup();
  }, []);

  return {
    transferSetup: state.data,
    transferSetupLoading: state.loading,
    transferSetupError: state.error,
    transferSetupInitialized: state.initialized,
    reloadTransferSetup: loadTransferSetup,
  };
};
