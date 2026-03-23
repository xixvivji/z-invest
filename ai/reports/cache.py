from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any


class ReportCache:
    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._initialize()

    def _get_conn(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _initialize(self) -> None:
        with self._get_conn() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS ai_report_cache (
                    report_type TEXT NOT NULL,
                    cache_key TEXT NOT NULL,
                    json_text TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    PRIMARY KEY (report_type, cache_key)
                );
                """
            )
            conn.commit()

    def load_cache(
        self,
        report_type: str,
        cache_key: str,
        ttl_minutes: int,
    ) -> dict[str, Any] | None:
        with self._get_conn() as conn:
            row = conn.execute(
                """
                SELECT json_text, updated_at
                FROM ai_report_cache
                WHERE report_type = ?
                  AND cache_key = ?
                """,
                (report_type, cache_key),
            ).fetchone()

        if row is None:
            return None

        try:
            updated_at = datetime.fromisoformat(row["updated_at"])
        except ValueError:
            return None

        if datetime.now() - updated_at > timedelta(minutes=ttl_minutes):
            return None

        try:
            return json.loads(row["json_text"])
        except (TypeError, json.JSONDecodeError):
            return None

    def save_cache(
        self,
        report_type: str,
        cache_key: str,
        payload: dict[str, Any],
    ) -> None:
        now_str = datetime.now().isoformat(timespec="seconds")
        with self._get_conn() as conn:
            conn.execute(
                """
                INSERT INTO ai_report_cache (report_type, cache_key, json_text, updated_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(report_type, cache_key) DO UPDATE SET
                    json_text = excluded.json_text,
                    updated_at = excluded.updated_at
                """,
                (report_type, cache_key, json.dumps(payload, ensure_ascii=False), now_str),
            )
            conn.commit()
