import Input from "@/shared/ui/input/Input";
import Textarea from "@/shared/ui/textarea/Textarea";

interface Props {
  title: string;
  onTitleChange: (value: string) => void;
  aiSummary: string;
  onAiSummaryChange: (value: string) => void;
}

const VideoDescription = ({ title, onTitleChange, aiSummary, onAiSummaryChange }: Props) => {
  return (
    <section className="space-y-4">
      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-gray-800">제목</h2>
        <Input
          placeholder="영상 제목을 입력해주세요."
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          maxLength={100}
        />
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-gray-800">영상 설명</h2>
        <Textarea
          placeholder="AI가 요약할 수 있도록 영상에 대한 설명을 간단히 적어주세요."
          value={aiSummary}
          onChange={(e) => onAiSummaryChange(e.target.value)}
          showCount
          maxLength={200}
        />
      </div>
    </section>
  );
};

export default VideoDescription;
