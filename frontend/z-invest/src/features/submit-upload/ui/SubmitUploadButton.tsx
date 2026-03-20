import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/ui/button";
import {
  initShortformUpload,
  confirmShortformUpload,
} from "@/shared/api/shortform-upload";
import type { StockTag } from "@/pages/feed/upload/FeedUploadPage";

interface Props {
  videoFile: File | null;
  videoDuration: number;
  thumbnailFile: File | null;
  selectedTag: StockTag | null;
  title: string;
  aiSummary: string;
}

const SubmitUploadButton = ({
  videoFile,
  videoDuration,
  thumbnailFile,
  selectedTag,
  title,
  aiSummary,
}: Props) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleUpload = async () => {
    if (!videoFile) {
      alert("영상을 선택해주세요.");
      return;
    }
    if (!thumbnailFile) {
      alert("썸네일을 선택해주세요.");
      return;
    }
    if (!title.trim()) {
      alert("제목을 입력해주세요.");
      return;
    }

    setLoading(true);
    try {
      // 1. 업로드 초기화 → presigned URL 발급
      const initRes = await initShortformUpload({
        videoContentType: videoFile.type,
        videoSizeBytes: videoFile.size,
        thumbnailContentType: thumbnailFile.type,
        thumbnailSizeBytes: thumbnailFile.size,
      });

      const { uploadId, videoPresignedUrl, thumbnailPresignedUrl } =
        initRes.data;

      // 2. S3에 영상 직접 업로드 (auth 헤더 없이 fetch 사용)
      const videoUpload = fetch(videoPresignedUrl, {
        method: "PUT",
        body: videoFile,
        headers: { "Content-Type": videoFile.type },
      });

      const thumbnailUpload = fetch(thumbnailPresignedUrl, {
        method: "PUT",
        body: thumbnailFile,
        headers: { "Content-Type": thumbnailFile.type },
      });

      const [videoRes, thumbnailRes] = await Promise.all([
        videoUpload,
        thumbnailUpload,
      ]);

      if (!videoRes.ok || !thumbnailRes.ok) {
        throw new Error("S3 업로드에 실패했습니다.");
      }

      // 3. 업로드 확정
      await confirmShortformUpload({
        uploadId,
        title: title.trim(),
        aiSummary: aiSummary.trim(),
        durationSeconds: Math.round(videoDuration),
        stockTags: selectedTag
          ? [
              {
                stockTicker: selectedTag.code,
                stockName: selectedTag.name,
                market: selectedTag.market,
              },
            ]
          : [],
      });

      alert("업로드가 완료됐습니다!");
      navigate("/feed");
    } catch (e) {
      console.error(e);
      alert("업로드 중 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-4">
      <Button onClick={handleUpload} disabled={loading}>
        {loading ? "업로드 중..." : "올리기"}
      </Button>
    </div>
  );
};

export default SubmitUploadButton;
