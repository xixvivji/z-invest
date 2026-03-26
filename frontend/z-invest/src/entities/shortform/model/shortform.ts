import type { CursorPageResponse } from "@/shared/type/api";

export interface ShortformProfileItemResponse {
  shortformId: string;
  title?: string;
  thumbnailUrl: string;
  likeCount: number;
  viewCount: number;
}

export type ShortformProfileCursorResponse =
  CursorPageResponse<ShortformProfileItemResponse>;

export interface ShortformFeedStockTag {
  stockTicker: string;
  stockName?: string;
}

export interface ShortformUploaderInfo {
  id: number;
  nickname: string;
  profileImageUrl?: string;
  followedByMe?: boolean;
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
  aiSummary1?: string;
  aiSummary2?: string;
  aiSummary3?: string;
  ai_summary_1?: string;
  ai_summary_2?: string;
  ai_summary_3?: string;
  sttStatus?: string;
  uploaderInfo?: ShortformUploaderInfo;
}

export type ShortformFeedCursorResponse =
  CursorPageResponse<ShortformFeedItemResponse>;
