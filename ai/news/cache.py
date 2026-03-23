from __future__ import annotations

import hashlib
import html
import json
import re
import sqlite3
from datetime import datetime, timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path
from typing import Any

from .entity import clean_html_text as entity_clean_html_text, collect_news_entities


def clean_html_text(text: str) -> str:
    text = html.unescape(text or "")
    return entity_clean_html_text(text)


def md5_text(text: str) -> str:
    return hashlib.md5((text or "").encode("utf-8")).hexdigest()


def parse_pub_date(pub_date_str: str) -> datetime | None:
    try:
        return parsedate_to_datetime(pub_date_str)
    except Exception:
        return None


def normalize_title(title: str) -> str:
    title = (title or "").lower().strip()
    title = re.sub(r"\s+", " ", title)
    title = re.sub(r"[\"'“”‘’\[\]\(\)]", "", title)
    return title


class NewsCache:
    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self.initialize()

    def _get_conn(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def initialize(self) -> None:
        with self._get_conn() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS stock_news_cache (
                    stock_name TEXT PRIMARY KEY,
                    json_text TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS stock_news_raw (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    stock_name TEXT NOT NULL,
                    title TEXT NOT NULL,
                    description TEXT,
                    link TEXT,
                    originallink TEXT,
                    pub_date TEXT,
                    pub_date_ymd TEXT,
                    source TEXT,
                    title_hash TEXT,
                    url_hash TEXT,
                    collected_at TEXT,
                    UNIQUE(stock_name, url_hash)
                );
                """
            )
            conn.commit()

    def save_raw_news(self, stock_name: str, items: list[dict[str, Any]]) -> int:
        now_str = datetime.now().isoformat(timespec="seconds")
        saved = 0

        with self._get_conn() as conn:
            cur = conn.cursor()

            for item in items:
                title = clean_html_text(item.get("title", ""))
                description = clean_html_text(item.get("description", ""))
                link = (item.get("link") or "").strip()
                originallink = (item.get("originallink") or "").strip()
                canonical_url = originallink or link

                if not title or not canonical_url:
                    continue

                pub_dt = parse_pub_date(item.get("pubDate", ""))
                pub_date = pub_dt.isoformat() if pub_dt else None
                pub_date_ymd = pub_dt.date().isoformat() if pub_dt else None

                source = ""
                if originallink and "://" in originallink:
                    source = originallink.split("/")[2]
                elif link and "://" in link:
                    source = link.split("/")[2]

                cur.execute(
                    """
                    INSERT INTO stock_news_raw (
                        stock_name, title, description, link, originallink,
                        pub_date, pub_date_ymd, source, title_hash, url_hash, collected_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(stock_name, url_hash) DO UPDATE SET
                        title = excluded.title,
                        description = excluded.description,
                        link = excluded.link,
                        originallink = excluded.originallink,
                        pub_date = excluded.pub_date,
                        pub_date_ymd = excluded.pub_date_ymd,
                        source = excluded.source,
                        title_hash = excluded.title_hash,
                        collected_at = excluded.collected_at
                    """,
                    (
                        stock_name,
                        title,
                        description,
                        link,
                        originallink,
                        pub_date,
                        pub_date_ymd,
                        source,
                        md5_text(normalize_title(title)),
                        md5_text(canonical_url),
                        now_str,
                    ),
                )
                saved += 1

            conn.commit()

        return saved

    def get_recent_candidates(
        self,
        stock_name: str,
        days: int,
        limit: int,
    ) -> list[dict[str, Any]]:
        cutoff = (datetime.now().date() - timedelta(days=days)).isoformat()

        with self._get_conn() as conn:
            rows = conn.execute(
                """
                SELECT id, stock_name, title, description, link, originallink, pub_date_ymd
                FROM stock_news_raw
                WHERE stock_name = ?
                  AND pub_date_ymd IS NOT NULL
                  AND pub_date_ymd >= ?
                ORDER BY pub_date_ymd DESC, id DESC
                LIMIT ?
                """,
                (stock_name, cutoff, limit),
            ).fetchall()

        deduped: list[dict[str, Any]] = []
        seen_titles: set[str] = set()

        for row in rows:
            item = dict(row)
            item["url"] = item["originallink"] or item["link"]
            item.update(
                collect_news_entities(
                    stock_name=stock_name,
                    title=item["title"],
                    description=item["description"] or "",
                )
            )

            normalized_title = normalize_title(item["title"])
            if normalized_title in seen_titles:
                continue

            seen_titles.add(normalized_title)
            deduped.append(item)

        return deduped

    def get_raw_news(
        self,
        stock_name: str,
        limit: int,
        days: int | None = None,
    ) -> list[dict[str, Any]]:
        query = [
            """
            SELECT
                id,
                stock_name,
                title,
                description,
                link,
                originallink,
                pub_date,
                pub_date_ymd,
                source,
                collected_at
            FROM stock_news_raw
            WHERE stock_name = ?
            """
        ]
        params: list[Any] = [stock_name]

        if days is not None:
            cutoff = (datetime.now().date() - timedelta(days=days)).isoformat()
            query.append("AND pub_date_ymd IS NOT NULL AND pub_date_ymd >= ?")
            params.append(cutoff)

        query.append("ORDER BY pub_date_ymd DESC, id DESC")
        query.append("LIMIT ?")
        params.append(limit)

        with self._get_conn() as conn:
            rows = conn.execute("\n".join(query), params).fetchall()

        items: list[dict[str, Any]] = []
        for row in rows:
            item = dict(row)
            item["description"] = item.get("description") or ""
            item["link"] = item.get("link") or ""
            item["originallink"] = item.get("originallink") or ""
            item["source"] = item.get("source") or ""
            item["url"] = item["originallink"] or item["link"]
            item.update(
                collect_news_entities(
                    stock_name=stock_name,
                    title=item["title"],
                    description=item["description"],
                )
            )
            items.append(item)

        return items

    def save_cache(self, stock_name: str, result: dict[str, Any]) -> None:
        now_str = datetime.now().isoformat(timespec="seconds")

        with self._get_conn() as conn:
            conn.execute(
                """
                INSERT INTO stock_news_cache (stock_name, json_text, updated_at)
                VALUES (?, ?, ?)
                ON CONFLICT(stock_name) DO UPDATE SET
                    json_text = excluded.json_text,
                    updated_at = excluded.updated_at
                """,
                (stock_name, json.dumps(result, ensure_ascii=False), now_str),
            )
            conn.commit()

    def load_cache(self, stock_name: str, ttl_minutes: int) -> dict[str, Any] | None:
        with self._get_conn() as conn:
            row = conn.execute(
                """
                SELECT stock_name, json_text, updated_at
                FROM stock_news_cache
                WHERE stock_name = ?
                """,
                (stock_name,),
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
