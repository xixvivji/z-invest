/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // 서비스 메인 컬러 (파랑)
        primary: {
          DEFAULT: "#542BE9",
        },
        // 서비스 메인 컬러2 (초록)
        secondary: {
          DEFAULT: "#2DC98E",
        },
        // 서비스 서브 컬러 (회색)
        gray: {
          50: "#F9FAFB",
          100: "#F3F4F6",
          200: "#E5E7EB",
          300: "#D1D5DB",
          400: "#9CA3AF",
          500: "#6B7280",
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
