import type { CursorPageResponse } from "@/shared/type/api";

export interface ShortformProfileItemResponse {
  shortformId: string;
  thumbnailUrl: string;
  likeCount: number;
  viewCount: number;
}

export type ShortformProfileCursorResponse =
  CursorPageResponse<ShortformProfileItemResponse>;
