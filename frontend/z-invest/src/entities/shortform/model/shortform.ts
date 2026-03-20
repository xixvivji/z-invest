import type { CursorPageResponse } from "@/shared/type/api";

export interface ShortformProfileItemResponse {
  shortformId: string;
  thumbnailUrl: string;
  likeCount: number;
  viewCount: number;
}

export type ShortformProfileCursorResponse =
  CursorPageResponse<ShortformProfileItemResponse>;

export interface ShortformFeedStockTag {
  stockTicker: string;
}

export interface ShortformFeedItemResponse {
  shortformId: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  stockTags?: ShortformFeedStockTag[];
  liked: boolean;
  likeCount: number;
  viewCount: number;
  sttSummary1?: string;
  sttSummary2?: string;
  sttSummary3?: string;
  sttStatus?: string;
}

export type ShortformFeedCursorResponse =
  CursorPageResponse<ShortformFeedItemResponse>;
