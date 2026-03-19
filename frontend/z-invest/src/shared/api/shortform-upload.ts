import axios from "@/shared/api/base";

// 숏폼 업로드 초기화
export interface ShortformUploadInitRequest {
  videoContentType: string; // 예: 'video/mp4'
  videoSizeBytes: number;
  thumbnailContentType: string; // 예: 'image/jpeg'
  thumbnailSizeBytes: number;
}

export interface ShortformUploadInitResponse {
  success: boolean;
  status: number;
  code: string;
  message: string;
  data: {
    uploadId: string;
    videoPresignedUrl: string;
    thumbnailPresignedUrl: string;
    expiresIn: number;
  };
  timestamp: string;
}

export const initShortformUpload = async (
  payload: ShortformUploadInitRequest,
): Promise<ShortformUploadInitResponse> => {
  const { data } = await axios.post("/v1/upload/init", payload);
  return data;
};

// 숏폼 업로드 확정
export interface ShortformUploadConfirmRequest {
  uploadId: string;
  title: string;
  aiSummary: string;
  durationSeconds: number;
  stockTags: Array<{
    stockTicker: string;
    stockName: string;
    market: string;
  }>;
}

export interface ShortformUploadConfirmResponse {
  success: boolean;
  status: number;
  code: string;
  message: string;
  data: {
    shortformId: string;
    videoUrl: string;
    thumbnailUrl: string;
    status: string;
    stockTags: Array<{
      stockTicker: string;
      stockName: string;
      market: string;
    }>;
  };
  timestamp: string;
}

export const confirmShortformUpload = async (
  payload: ShortformUploadConfirmRequest,
): Promise<ShortformUploadConfirmResponse> => {
  const { data } = await axios.post("/v1/upload/confirm", payload);
  return data;
};
