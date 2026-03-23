import base from "./base";

export const getFaqList = async () => {
  try {
    const res = await base.get("/faqs");
    return res.data;
  } catch {
    throw new Error("FAQ 조회 실패");
  }
};
