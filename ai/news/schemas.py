from __future__ import annotations

from pydantic import BaseModel, Field


class NewsItemResponse(BaseModel):
    title: str = Field(..., description="기사 제목")
    summary: str = Field(..., description="LLM 생성 요약")
    sentiment: str = Field(..., description="기사 감성")
    url: str = Field(..., description="원문 URL")
    time: str = Field(..., description="기사 날짜(YYYY-MM-DD)")


class StockNewsResponse(BaseModel):
    stock: str = Field(..., description="종목명")
    news: list[NewsItemResponse] = Field(default_factory=list)
