import { UploadBox } from "@/shared/ui/upload-box/UploadBox";
import { Button } from "@/shared/ui/button";

interface Props {
  thumbnailFile: File | null;
  onThumbnailChange: (file: File) => void;
  onThumbnailDelete: () => void;
}

const UploadThumbnail = ({ thumbnailFile, onThumbnailChange, onThumbnailDelete }: Props) => {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-sm font-semibold text-gray-800">썸네일 선택</h2>
      </div>

      {!thumbnailFile && (
        <UploadBox
          text="썸네일 선택"
          accept="image/*"
          className="w-[150px]"
          onChange={onThumbnailChange}
        />
      )}

      {thumbnailFile && (
        <div className="space-y-3">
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
              width="fit"
              className="!h-8 !px-3 !text-xs"
              onClick={onThumbnailDelete}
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
