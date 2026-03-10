import { useState } from "react";
import { UploadBox } from "@/shared/ui/upload-box/UploadBox";
import Checkbox from "@/shared/ui/checkbox/Checkbox";
import { Button } from "@/shared/ui/button";

const UploadThumbnail = () => {
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [autoExtract, setAutoExtract] = useState(false);

  const handleUpload = (file: File) => {
    setThumbnailFile(file);
    setAutoExtract(false);
  };

  const handleDelete = () => {
    setThumbnailFile(null);
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-800">썸네일 선택</h2>

        <Checkbox
          label="영상에서 자동 추출하기"
          checked={autoExtract}
          onChange={(e) => {
            setAutoExtract(e.target.checked);
            if (e.target.checked) {
              setThumbnailFile(null);
            }
          }}
        />
      </div>

      {!thumbnailFile && !autoExtract && (
        <UploadBox
          text="썸네일 선택"
          accept="image/*"
          className="w-[150px]"
          onChange={handleUpload}
        />
      )}

      {thumbnailFile && (
        <div className="space-y-3">
          {/* 360x740 기준 비율 */}
          <div className="w-full max-w-[360px] aspect-[360/740] rounded-xl overflow-hidden bg-gray-100">
            <img
              src={URL.createObjectURL(thumbnailFile)}
              alt="thumbnail"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex justify-end">
            <Button
              variant="red"
              widthSize="fit"
              className="!h-8 !px-3 !text-xs"
              onClick={handleDelete}
            >
              삭제
            </Button>
          </div>
        </div>
      )}
    </section>
  );
};

export default UploadThumbnail;
