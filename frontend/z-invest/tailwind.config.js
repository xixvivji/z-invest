/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // 서비스 메인 컬러 (파랑)
        primary: {
          DEFAULT: "#542BE9",
          1: "#6840F5",
          2: "#836CF6",
          3: "#9F8DF6",
          4: "#E5E1FC",
        },
        // 서비스 메인 컬러2 (초록)
        secondary: {
          DEFAULT: "#2DC98E",
          1: "#71EBBE",
          2: "#A2F1D6",
        },
        // 서비스 서브 컬러 (회색)
        gray: {
          1: "#F9FAFB",
          2: "#F3F4F6",
          3: "#E5E7EB",
          4: "#D1D5DB",
          5: "#9CA3AF",
          6: "#6B7280",
        },
        red: {
          DEFAULT: "#EF4444",
        },
        blue: {
          DEFAULT: "#4458FF",
        },
      },
      fontFamily: {
        // 프리텐다드 등 프로젝트에서 사용할 기본 폰트
        sans: ["Pretendard", "ui-sans-serif", "system-ui"],
      },
    },
  },
  plugins: [],
};
