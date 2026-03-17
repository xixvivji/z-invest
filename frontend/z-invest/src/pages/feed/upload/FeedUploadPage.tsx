import { Header } from "@/widgets/header/Header";

import UploadVideo from "@/features/Upload-video/UploadVideo";
import UploadThumbnail from "@/features/upload-thumbnail/UploadThumbnail";
import StockTagInput from "@/features/stock-tag-input/StockTagInput";
import VideoDescription from "@/features/video-description/VideoDescription";
import SubmitUploadButton from "@/features/submit-upload/ui/SubmitUploadButton";

const FeedUploadPage = () => {
  return (
    <>
      <Header
        title="영상 업로드"
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
      />

      <main className="p-4 space-y-6">
        <UploadVideo />
        <UploadThumbnail />
        <StockTagInput />
        <VideoDescription />
        <SubmitUploadButton />
      </main>
    </>
  );
};

export default FeedUploadPage;
