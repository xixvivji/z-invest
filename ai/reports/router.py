from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from .schemas import (
    ShortformGenerateRequest,
    ShortformReportResponse,
    StockDetailGenerateRequest,
    StockDetailReportResponse,
    TradeGenerateRequest,
    TradeReportResponse,
)
from .service import ReportService, get_report_service

router = APIRouter(prefix="/ai/reports", tags=["reports"])


@router.post("/trade", response_model=TradeReportResponse, summary="Generate trade AI report")
def generate_trade_report(
    request: TradeGenerateRequest,
    service: ReportService = Depends(get_report_service),
) -> TradeReportResponse:
    try:
        return service.generate_trade_report(request)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/shortform", response_model=ShortformReportResponse, summary="Generate shortform AI report")
def generate_shortform_report(
    request: ShortformGenerateRequest,
    service: ReportService = Depends(get_report_service),
) -> ShortformReportResponse:
    try:
        return service.generate_shortform_report(request)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/stock-detail", response_model=StockDetailReportResponse, summary="Generate stock detail AI report")
def generate_stock_detail_report(
    request: StockDetailGenerateRequest,
    service: ReportService = Depends(get_report_service),
) -> StockDetailReportResponse:
    try:
        return service.generate_stock_detail_report(request)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
