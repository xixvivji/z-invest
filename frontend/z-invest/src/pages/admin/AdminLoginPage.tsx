import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminLoginPage() {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!id || !password) {
      alert("아이디와 비밀번호를 입력해주세요");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("http://localhost:8080/admins/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          password,
        }),
      });

      const data = await res.json();

      // ❌ 로그인 실패
      if (!res.ok) {
        alert(data.message || "로그인 실패");
        return;
      }

      // ✅ 로그인 성공
      console.log("로그인 성공:", data);

      // 👉 토큰 저장
      localStorage.setItem("accessToken", data.token);

      // 👉 관리자 메인 페이지 이동
      navigate("/admin");
    } catch (error) {
      console.error(error);
      alert("서버 오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  };

  // Enter 키 로그인
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary/20">
      {/* 카드 */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* 헤더 */}
        <div className="bg-primary text-white text-center py-6 text-xl font-bold">
          관리자 페이지
        </div>

        {/* 로그인 폼 */}
        <div className="p-6 flex flex-col gap-4">
          {/* 아이디 */}
          <input
            type="text"
            placeholder="아이디"
            value={id}
            onChange={(e) => setId(e.target.value)}
            onKeyDown={handleKeyDown}
            className="border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* 비밀번호 */}
          <input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            className="border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* 로그인 버튼 */}
          <button
            onClick={handleLogin}
            disabled={loading}
            className={`py-3 rounded-lg font-semibold text-white transition
              ${loading ? "bg-gray-400" : "bg-primary hover:bg-primary-dark"}
            `}
          >
            {loading ? "로그인 중..." : "로그인"}
          </button>

          {/* 안내 문구 */}
          <p className="text-center text-gray-500 text-sm mt-2">
            관리자 전용 로그인입니다.
          </p>
        </div>
      </div>
    </div>
  );
}
