import { UploadBox } from "@/shared/ui/upload-box/UploadBox";
import { Button } from "@/shared/ui/button";

const MAX_DURATION = 30;
const MAX_SIZE = 50 * 1024 * 1024;

interface Props {
  videoFile: File | null;
  onVideoChange: (file: File, duration: number) => void;
  onVideoDelete: () => void;
}

const UploadVideo = ({ videoFile, onVideoChange, onVideoDelete }: Props) => {
  const handleVideoUpload = (file: File) => {
    if (file.size > MAX_SIZE) {
      alert("영상은 50MB 이하만 업로드 가능합니다.");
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
        return;
      }

      if (video.videoWidth > video.videoHeight) {
        alert("세로형 영상만 업로드 가능합니다.");
        return;
      }

      onVideoChange(file, video.duration);
    };
  };

  return (
    <section className="space-y-3">
      {!videoFile && (
        <UploadBox
          text="갤러리에서 영상 선택하기"
          subText="최대 30초 길이의 세로형 영상"
          accept="video/*"
          onChange={handleVideoUpload}
        />
      )}

      {videoFile && (
        <div className="space-y-3">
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
              width="fit"
              className="!h-8 !px-3 !text-xs"
              onClick={onVideoDelete}
            >
              삭제
            </Button>
          </div>
        </div>
      )}
    </section>
  );
};

export default UploadVideo;
