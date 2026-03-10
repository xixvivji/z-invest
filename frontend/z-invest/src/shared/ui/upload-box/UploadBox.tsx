import type { ChangeEvent, DragEvent } from "react";

interface UploadBoxProps {
  text: string;
  subText?: string;
  accept?: string;
  onChange: (file: File) => void;
  className?: string;
}

export const UploadBox = ({
  text,
  subText,
  accept,
  onChange,
  className = "",
}: UploadBoxProps) => {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onChange(file);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    onChange(file);
  };

  const handleDragOver = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
  };

  return (
    <label
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className={`w-full h-[220px] border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition ${className}`}
    >
      <input
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleFileChange}
      />

      {/* + 아이콘 */}
      <div className="relative mb-3 h-[45px] w-[45px] rounded-full bg-primary-2/10">
        <span className="absolute left-1/2 top-1/2 h-[2px] w-5 -translate-x-1/2 -translate-y-1/2  bg-primary" />
        <span className="absolute left-1/2 top-1/2 h-5 w-[2px] -translate-x-1/2 -translate-y-1/2  bg-primary" />
      </div>

      <p className="text-sm font-medium text-gray-700">{text}</p>

      {subText && <p className="text-xs text-gray-400 mt-1">{subText}</p>}
    </label>
  );
};
