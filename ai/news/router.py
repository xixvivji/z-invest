from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query

from .schemas import StockNewsResponse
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
