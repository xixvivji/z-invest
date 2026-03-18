// 썸네일 업로드 관련 API 예시
import axios from "@/shared/api/axios";

export const uploadThumbnail = async (file: File) => {
  const formData = new FormData();
  formData.append("thumbnail", file);
  // 실제 API 엔드포인트로 교체 필요
  const { data } = await axios.post(`/uploads/thumbnail`, formData);
  return data;
};
