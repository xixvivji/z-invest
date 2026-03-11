import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

// 외부 페이지에서도 아이콘 스타일을 입힐 때 사용할 수 있도록 export 합니다.
export const getIconStyle = (src: string) => ({
  WebkitMaskImage: `url(${src})`,
  maskImage: `url(${src})`,
  WebkitMaskSize: "contain",
  WebkitMaskRepeat: "no-repeat",
  WebkitMaskPosition: "center",
});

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

  // 내부용 아이콘 스타일 헬퍼
  const iconStyle = getIconStyle;

  return (
    <header
      className={`${positionClass} z-[100] h-14 border-b ${borderColor} ${backgroundClass} px-4 pt-[env(safe-area-inset-top,0px)]`}
    >
      <div className="flex items-center justify-between h-full max-w-[920px] mx-auto">
        {/* 왼쪽 영역: 커스텀 컨텐츠가 있으면 보여주고, 없으면 뒤로가기 버튼 노출 */}
        <div className="flex items-center min-w-[40px]">
          {leftContent ? (
            leftContent
          ) : showBackButton ? (
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 flex items-center justify-start text-gray-800 active:opacity-50"
            >
              <span
                className="w-5 h-5 bg-current"
                style={iconStyle("/icons/header/back.svg")}
              />
            </button>
          ) : null}
        </div>

        {/* 중앙 영역: 텍스트는 h1으로, JSX는 그대로 렌더링 */}
        <div className="flex-1 flex flex-col items-center justify-center overflow-hidden">
          {title &&
            (typeof title === "string" ? (
              <h1 className="text-[17px] font-bold text-gray-900 truncate px-2">
                {title}
              </h1>
            ) : (
              <div className="flex flex-col items-center justify-center">
                {title}
              </div>
            ))}
        </div>

        {/* 오른쪽 영역: 내부 span 아이콘 크기를 w-5 h-5로 통일 */}
        <div className="flex items-center justify-end min-w-[40px] [&_span]:w-5 [&_span]:h-5">
          {rightContent}
        </div>
      </div>
    </header>
  );
};

export default Header;
