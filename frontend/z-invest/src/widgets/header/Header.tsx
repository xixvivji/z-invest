import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { getIconStyle } from "@/widgets/header/getIconStyle";

interface HeaderProps {
  title?: ReactNode;
  leftContent?: ReactNode;
  rightContent?: ReactNode;
  showBackButton?: boolean;
  borderColor?: string;
}

export const Header = ({
  title,
  leftContent,
  rightContent,
  showBackButton = true,
  borderColor = "border-gray-100",
}: HeaderProps) => {
  const navigate = useNavigate();

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-[100] h-14 border-b bg-white/80 px-4 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md ${borderColor}`}
    >
      <div className="mx-auto flex h-full max-w-[920px] items-center justify-between">
        <div className="flex min-w-[40px] items-center">
          {leftContent ? (
            leftContent
          ) : showBackButton ? (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex h-10 w-10 items-center justify-start text-gray-800 active:opacity-50"
              aria-label="뒤로 가기"
            >
              <span
                className="h-5 w-5 bg-current"
                style={getIconStyle("/icons/header/back.svg")}
              />
            </button>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col items-center justify-center overflow-hidden">
          {title &&
            (typeof title === "string" ? (
              <h1 className="truncate px-2 text-[17px] font-bold text-gray-900">
                {title}
              </h1>
            ) : (
              <div className="flex flex-col items-center justify-center">
                {title}
              </div>
            ))}
        </div>

        <div className="flex min-w-[40px] items-center justify-end [&_span]:h-5 [&_span]:w-5">
          {rightContent}
        </div>
      </div>
    </header>
  );
};

export default Header;
