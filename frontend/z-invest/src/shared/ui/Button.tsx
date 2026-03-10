import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "outline";
};

const variantClassName: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "",
  secondary: "",
  ghost: "",
  outline: "",
};

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: ButtonProps) {
  const mergedClassName = [variantClassName[variant], className]
    .filter(Boolean)
    .join(" ");

  return (
    <button {...props} className={mergedClassName || undefined}>
      {children}
    </button>
  );
}
