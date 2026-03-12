import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { getIconStyle } from "@/widgets/header/getIconStyle";

interface HeaderProps {
  title?: ReactNode; // 문자열 또는 JSX를 모두 받을 수 있도록 설정
  leftContent?: ReactNode; // 왼쪽 커스텀 요소
  rightContent?: ReactNode; // 오른쪽 커스텀 요소 (아이콘 등)
  showBackButton?: boolean; // 뒤로가기 버튼 표시 여부
  borderColor?: string; // 테두리 색상 (기본값: border-gray-100)
  backgroundClass?: string; // 배경/블러 클래스 (기본값: bg-white/80 backdrop-blur-md)
  positionClass?: string; // 위치 클래스 (기본값: fixed top-0 left-0 right-0)
}

export const Header = ({
  title,
  leftContent,
  rightContent,
  showBackButton = true,
  borderColor = "border-gray-100",
  backgroundClass = "bg-white/80 backdrop-blur-md",
  positionClass = "fixed top-0 left-0 right-0",
}: HeaderProps) => {
  const navigate = useNavigate();

  return (
    <header
      className={`${positionClass} z-[100] h-14 border-b ${borderColor} ${backgroundClass} px-4 pt-[env(safe-area-inset-top,0px)]`}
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
