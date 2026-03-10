import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "red"
  | "blue"
  | "gray"
  | "ghost"
  | "outline";
export type ButtonWidth = "full" | "medium" | "fit";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  width?: ButtonWidth;
}

const variantClassName: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white active:brightness-90",
  secondary: "bg-secondary text-white active:brightness-90",
  red: "bg-red text-white active:brightness-90",
  blue: "bg-blue text-white active:brightness-90",
  gray: "bg-gray-100 text-gray-500 active:bg-gray-200",
  ghost: "bg-transparent active:bg-gray-100",
  outline: "border border-gray-300 bg-white active:bg-gray-50",
};

const widthClassName: Record<ButtonWidth, string> = {
  full: "w-full",
  medium: "w-[200px]",
  fit: "px-6 w-fit",
};

export function Button({
  children,
  variant = "primary",
  width = "full",
  className,
  ...props
}: ButtonProps) {
  const baseStyle =
    "h-[52px] rounded-xl font-bold text-[16px] transition-all active:scale-[0.98] flex items-center justify-center disabled:opacity-50";

  // 모든 스타일을 하나로 합칩니다.
  const mergedClassName = [
    baseStyle,
    variantClassName[variant],
    widthClassName[width],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button {...props} className={mergedClassName}>
      {children}
    </button>
  );
}
