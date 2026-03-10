import type { TextareaHTMLAttributes } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
  showCount?: boolean;
  maxLength?: number;
  className?: string;
}

const Textarea = ({
  error,
  showCount = false,
  maxLength,
  className = "",
  value,
  ...props
}: TextareaProps) => {
  const length = typeof value === "string" ? value.length : 0;

  return (
    <div className="w-full">
      <textarea
        className={`w-full min-h-[120px] p-4 rounded-xl border border-gray-200 text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:border-primary resize-none ${className}`}
        maxLength={maxLength}
        value={value}
        {...props}
      />

      <div className="flex justify-between mt-1">
        {error ? <p className="text-xs text-red-500">{error}</p> : <div />}

        {showCount && maxLength && (
          <p className="text-xs text-gray-400">
            {length}/{maxLength}
          </p>
        )}
      </div>
    </div>
  );
};

export default Textarea;
