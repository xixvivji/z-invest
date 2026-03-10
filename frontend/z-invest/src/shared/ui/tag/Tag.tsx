import type { ReactNode } from "react";

interface TagProps {
  children: ReactNode;
  onRemove?: () => void;
  className?: string;
}

const Tag = ({ children, onRemove, className = "" }: TagProps) => {
  return (
    <div
      className={`flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700 ${className}`}
    >
      <span>{children}</span>

      {onRemove && (
        <button
          onClick={onRemove}
          className="text-gray-400 hover:text-gray-600 text-xs"
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default Tag;
