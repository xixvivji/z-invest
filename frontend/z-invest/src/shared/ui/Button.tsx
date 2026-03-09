import { ButtonHTMLAttributes, ReactNode } from "react";

// 1. 요청하신 타입 정의를 그대로 반영합니다.
type ButtonVariant = "primary" | "secondary" | "red" | "blue" | "gray";
type ButtonWidth = "full" | "medium" | "fit";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  widthSize?: ButtonWidth;
  className?: string;
}

export const Button = ({
  children,
  variant = "primary",
  widthSize = "full",
  className = "",
  ...props
}: ButtonProps) => {
  const baseStyle =
    "h-[52px] rounded-xl font-bold text-[16px] transition-all active:scale-[0.98] flex items-center justify-center disabled:opacity-50";

  // 2. tailwind.config.js에 등록한 색상명을 클래스로 사용합니다.
  const variants = {
    primary: "bg-primary text-white active:brightness-90",
    secondary: "bg-secondary text-white active:brightness-90", // 초록색 배경엔 어두운 글자가 잘 보입니다.
    red: "bg-red text-white active:brightness-90",
    blue: "bg-blue text-white active:brightness-90",
    gray: "bg-gray-100 text-gray-500 active:bg-gray-200",
  };

  const widths = {
    full: "w-full",
    medium: "w-[200px]",
    fit: "px-6 w-fit",
  };

  return (
    <button
      className={`${baseStyle} ${variants[variant]} ${widths[widthSize]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
