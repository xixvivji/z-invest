import { useState } from "react";
import { UploadBox } from "@/shared/ui/upload-box/UploadBox";
import { Button } from "@/shared/ui/button";

const MAX_DURATION = 30;
const MAX_SIZE = 50 * 1024 * 1024;

const UploadVideo = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleVideoUpload = (file: File) => {
    setLoading(true);

    if (file.size > MAX_SIZE) {
      alert("영상은 50MB 이하만 업로드 가능합니다.");
      setLoading(false);
      return;
    }

    const video = document.createElement("video");
    const url = URL.createObjectURL(file);

    video.preload = "metadata";
    video.src = url;

    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);

      if (video.duration > MAX_DURATION) {
        alert("30초 이하 영상만 업로드 가능합니다.");
        setLoading(false);
        return;
      }

      if (video.videoWidth > video.videoHeight) {
        alert("세로형 영상만 업로드 가능합니다.");
        setLoading(false);
        return;
      }

      setVideoFile(file);
      setLoading(false);
    };
  };

  const handleDelete = () => {
    setVideoFile(null);
  };

  return (
    <section className="space-y-3">
      {/* <h2 className="text-sm font-semibold text-gray-800">영상 업로드</h2> */}

      {!videoFile && !loading && (
        <UploadBox
          text="갤러리에서 영상 선택하기"
          subText="최대 30초 길이의 세로형 영상"
          accept="video/*"
          onChange={handleVideoUpload}
        />
      )}

      {loading && (
        <div className="w-full h-[220px] flex items-center justify-center border rounded-xl">
          <p className="text-sm text-gray-500">영상 확인 중...</p>
        </div>
      )}

      {videoFile && (
        <div className="space-y-3">
          {/* 360x740 기준 preview */}
          <div className="w-full max-w-[360px] aspect-[360/740] rounded-xl overflow-hidden bg-black">
            <video
              src={URL.createObjectURL(videoFile)}
              controls
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="red"
              widthSize="fit"
              className="!h-8 !px-3 !text-xs"
              onClick={handleDelete}
            >
              삭제
            </Button>

            {/* <UploadBox
              text="영상 다시 선택"
              accept="video/*"
              onChange={handleVideoUpload}
            /> */}
          </div>
        </div>
      )}
    </section>
  );
};

export default UploadVideo;
