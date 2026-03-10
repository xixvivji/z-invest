import type { InputHTMLAttributes, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: ReactNode;
  error?: string;
  className?: string;
}

const Input = ({ icon, error, className = "", ...props }: InputProps) => {
  return (
    <div className="w-full">
      <div
        className={`flex items-center gap-2 px-4 h-[48px] rounded-xl border border-gray-200 bg-white focus-within:border-primary ${className}`}
      >
        {icon && <div className="text-gray-400">{icon}</div>}

        <input
          className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400"
          {...props}
        />
      </div>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default Input;
