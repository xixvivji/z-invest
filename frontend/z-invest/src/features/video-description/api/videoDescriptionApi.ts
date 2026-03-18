// 동영상 설명 관련 API 예시
import axios from "@/shared/api/axios";

export const updateVideoDescription = async (
  videoId: string,
  description: string,
) => {
  // 실제 API 엔드포인트로 교체 필요
  const { data } = await axios.patch(`/videos/${videoId}/description`, {
    description,
  });
  return data;
};
