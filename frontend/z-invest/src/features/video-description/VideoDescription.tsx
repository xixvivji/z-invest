import { useState } from "react";
import Textarea from "@/shared/ui/textarea/Textarea";

const VideoDescription = () => {
  const [description, setDescription] = useState("");

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-800">영상 설명</h2>

      <Textarea
        placeholder="AI가 요약할 수 있도록 영상에 대한 설명을 간단히 적어주세요."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        showCount
        maxLength={200}
      />
    </section>
  );
};

export default VideoDescription;
