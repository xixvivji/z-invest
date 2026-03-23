import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export default function AdminLoginPage() {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!id || !password) {
      alert("아이디와 비밀번호를 입력해주세요.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE_URL}/admins/login`, {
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

      if (!res.ok) {
        alert(data.message || "로그인에 실패했습니다.");
        return;
      }

      localStorage.setItem("accessToken", data.token);
      navigate("/admin");
    } catch (error) {
      console.error(error);
      alert("서버 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      void handleLogin();
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-primary/20">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-lg">
        <div className="bg-primary py-6 text-center text-xl font-bold text-white">
          관리자 페이지
        </div>

        <div className="flex flex-col gap-4 p-6">
          <input
            type="text"
            placeholder="아이디"
            value={id}
            onChange={(e) => setId(e.target.value)}
            onKeyDown={handleKeyDown}
            className="rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            className="rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            onClick={() => void handleLogin()}
            disabled={loading}
            className={`rounded-lg py-3 font-semibold text-white transition ${
              loading ? "bg-gray-400" : "bg-primary hover:bg-primary-dark"
            }`}
          >
            {loading ? "로그인 중..." : "로그인"}
          </button>

          <p className="mt-2 text-center text-sm text-gray-500">
            관리자 전용 로그인입니다.
          </p>
        </div>
      </div>
    </div>
  );
}
