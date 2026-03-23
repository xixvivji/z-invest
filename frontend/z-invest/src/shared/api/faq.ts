import base from "./base";

// 📌 FAQ 목록 조회
export const getFaqList = async () => {
  const res = await base.get("/faqs");
  return res.data;
};

// 📌 FAQ 등록 (관리자)
export const createFaq = async (data: { question: string; answer: string }) => {
  const res = await base.post("/admin/faqs", data);
  return res.data;
};

// 📌 FAQ 수정 (관리자)
export const updateFaq = async (
  id: number,
  data: { question?: string; answer?: string },
) => {
  const res = await base.put(`/admin/faqs/${id}`, data);
  return res.data;
};

// 📌 FAQ 삭제 (관리자)
export const deleteFaq = async (id: number) => {
  const res = await base.delete(`/admin/faqs/${id}`);
  return res.data;
};
