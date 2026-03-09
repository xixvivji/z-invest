import type { CSSProperties } from "react";

export const renderIcon = (
  path: string,
  colorClass: string,
  sizeClass: string,
  style?: CSSProperties,
) => (
  <span
    className={`${sizeClass} ${colorClass} inline-block transition-all`}
    style={{
      backgroundColor: "currentColor",
      maskImage: `url(${path})`,
      WebkitMaskImage: `url(${path})`,
      maskRepeat: "no-repeat",
      WebkitMaskRepeat: "no-repeat",
      maskSize: "contain",
      WebkitMaskSize: "contain",
      ...style,
    }}
  />
);
