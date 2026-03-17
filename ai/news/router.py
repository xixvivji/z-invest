from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query

from .schemas import RawStockNewsResponse, StockNewsResponse
from .service import (
    NewsConfigurationError,
    NewsService,
    NewsUpstreamError,
    get_news_service,
)

router = APIRouter(prefix="/ai/news", tags=["news"])


@router.get("", response_model=StockNewsResponse, summary="종목 뉴스 요약 조회")
def get_stock_news(
    stock: str = Query(..., min_length=1, description="조회할 종목명"),
    force_refresh: bool = Query(False, description="캐시를 무시하고 다시 조회"),
    service: NewsService = Depends(get_news_service),
) -> dict[str, object]:
    try:
        return service.get_news_for_front(stock_name=stock, force_refresh=force_refresh)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except NewsConfigurationError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except NewsUpstreamError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.get("/raw", response_model=RawStockNewsResponse, summary="종목 원본 뉴스 캐시 조회")
def get_stock_raw_news(
    stock: str = Query(..., min_length=1, description="조회할 종목명"),
    days: int | None = Query(None, ge=1, description="최근 N일 내 원본 뉴스만 조회, 비우면 전체"),
    limit: int = Query(50, ge=1, le=200, description="최대 조회 개수"),
    service: NewsService = Depends(get_news_service),
) -> dict[str, object]:
    try:
        return service.get_raw_news(stock_name=stock, days=days, limit=limit)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except NewsConfigurationError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
