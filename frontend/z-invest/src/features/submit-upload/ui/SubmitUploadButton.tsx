import { Button } from "@/shared/ui/button";

const SubmitUploadButton = () => {
  const handleUpload = () => {
    console.log("업로드 실행");
  };

  return (
    <div className="pt-4">
      <Button onClick={handleUpload}>올리기</Button>
    </div>
  );
};

export default SubmitUploadButton;
