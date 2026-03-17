from __future__ import annotations

from pydantic import BaseModel, Field


class NewsItemResponse(BaseModel):
    title: str = Field(..., description="Original news title")
    summary: str = Field(..., description="One-sentence summary")
    sentiment: str = Field(..., description="Stock sentiment for this news")
    url: str = Field(..., description="Original article URL")
    time: str = Field(..., description="Article date in YYYY-MM-DD")


class StockNewsResponse(BaseModel):
    stock: str = Field(..., description="Stock name")
    news: list[NewsItemResponse] = Field(default_factory=list)


class RawNewsItemResponse(BaseModel):
    id: int = Field(..., description="Primary key in stock_news_raw")
    stock_name: str = Field(..., description="Queried stock name")
    title: str = Field(..., description="Original news title from Naver")
    description: str = Field("", description="Original description from Naver")
    link: str = Field("", description="Naver redirect link")
    originallink: str = Field("", description="Original article link")
    url: str = Field("", description="Preferred article URL")
    pub_date: str | None = Field(None, description="Article datetime in ISO format")
    pub_date_ymd: str | None = Field(None, description="Article date in YYYY-MM-DD")
    source: str = Field("", description="Article source hostname")
    collected_at: str | None = Field(None, description="Cache collection time in ISO format")
    stock: str = Field(..., description="Normalized target stock name")
    stock_aliases: list[str] = Field(default_factory=list, description="Normalized aliases for target stock")
    entities: list[str] = Field(default_factory=list, description="Entities extracted from title and description")


class RawStockNewsResponse(BaseModel):
    stock: str = Field(..., description="Stock name")
    raw_news: list[RawNewsItemResponse] = Field(default_factory=list)
