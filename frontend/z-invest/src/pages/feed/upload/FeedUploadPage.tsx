import { useState } from "react";
import { Header } from "@/widgets/header/Header";

import UploadVideo from "@/features/Upload-video/UploadVideo";
import UploadThumbnail from "@/features/upload-thumbnail/UploadThumbnail";
import StockTagInput from "@/features/stock-tag-input/StockTagInput";
import VideoDescription from "@/features/video-description/VideoDescription";
import SubmitUploadButton from "@/features/submit-upload/ui/SubmitUploadButton";

export interface StockTag {
  code: string;
  name: string;
  market: string;
}

const FeedUploadPage = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [selectedTag, setSelectedTag] = useState<StockTag | null>(null);
  const [title, setTitle] = useState("");
  const [aiSummary, setAiSummary] = useState("");

  return (
    <>
      <Header
        title="영상 업로드"
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
      />

      <main className="p-4 space-y-6">
        <UploadVideo
          videoFile={videoFile}
          onVideoChange={(file, duration) => {
            setVideoFile(file);
            setVideoDuration(duration);
          }}
          onVideoDelete={() => {
            setVideoFile(null);
            setVideoDuration(0);
          }}
        />
        <UploadThumbnail
          thumbnailFile={thumbnailFile}
          onThumbnailChange={setThumbnailFile}
          onThumbnailDelete={() => setThumbnailFile(null)}
        />
        <StockTagInput
          selectedTag={selectedTag}
          onTagChange={setSelectedTag}
        />
        <VideoDescription
          title={title}
          onTitleChange={setTitle}
          aiSummary={aiSummary}
          onAiSummaryChange={setAiSummary}
        />
        <SubmitUploadButton
          videoFile={videoFile}
          videoDuration={videoDuration}
          thumbnailFile={thumbnailFile}
          selectedTag={selectedTag}
          title={title}
          aiSummary={aiSummary}
        />
      </main>
    </>
  );
};

export default FeedUploadPage;
