import { isAxiosError } from "axios";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import type { ShortformFeedItemResponse } from "@/entities/shortform/model/shortform";
import { getMyProfile, type ProfileResponse } from "@/shared/api/profile";
import {
  fetchMyProfileShortforms,
  fetchShortformFeed,
} from "@/shared/api/shortform";
import { investmentApi, type InvestmentTestResult } from "@/shared/api/investmentApi";
import type { ApiResponse } from "@/shared/type/api";

type TabId = "mine" | "liked";
type ProfileHomeShortformFeedType = "RECOMMEND" | "FOLLOWING" | "OFFICIAL";

interface LoadableState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  initialized: boolean;
}

type ProfileHomeAccountCardKind = "primary" | "investment";

interface ProfileHomeAccountCardViewModel {
  id: string;
  kind: ProfileHomeAccountCardKind;
  sectionLabel: string;
  accountName: string;
  badgeLabel: string;
  accountNumberText: string;
  detailText: string;
  valueCaption: string;
  valueText: string;
}

export interface ProfileHomeProfileViewModel {
  appUserId: number;
  name: string;
  handle: string;
  profileImageUrl: string | null;
  profilePublic: boolean;
  followerCountText: string;
  followingCountText: string;
  financialLinked: boolean;
  financialLinkedLabel: string;
  accountCards: ProfileHomeAccountCardViewModel[];
  hasTransferableAccount: boolean;
  feeDiscountCount: number;
}

export interface ProfileHomeShortformCardViewModel {
  id: string;
  thumbnail: string | null;
  title: string | null;
  viewsText: string;
  feedType?: ProfileHomeShortformFeedType;
}

interface ProfileHomeShortformsViewModel {
  items: ProfileHomeShortformCardViewModel[];
  nextCursor: string | null;
  hasMore: boolean;
}

const profileNumberFormatter = new Intl.NumberFormat("ko-KR");
const PROFILE_SHORTFORMS_PAGE_SIZE = 12;
const LIKED_SHORTFORMS_PAGE_SIZE = 99;
const LIKED_SHORTFORM_FEED_TYPES = [
  "RECOMMEND",
  "FOLLOWING",
  "OFFICIAL",
] as const;

const initialProfileState: LoadableState<ProfileHomeProfileViewModel> = {
  data: null,
  loading: true,
  error: null,
  initialized: false,
};

const initialShortformsState: LoadableState<ProfileHomeShortformsViewModel> = {
  data: null,
  loading: false,
  error: null,
  initialized: false,
};

const initialInvestmentPropensityState: LoadableState<InvestmentTestResult> = {
  data: null,
  loading: true,
  error: null,
  initialized: false,
};

const formatCount = (value: number) => profileNumberFormatter.format(value);

const formatCurrency = (value: number) =>
  `₩${profileNumberFormatter.format(value)}`;

const formatProfileHandle = (value: string | null | undefined) => {
  const normalized = value?.trim();

  if (!normalized) {
    return "@-";
  }

  return normalized.includes("@") ? normalized : `@${normalized}`;
};

const formatAccountNumber = (accountNo: string) => {
  const digitsOnly = accountNo.replace(/\D/g, "");

  if (digitsOnly.length !== 16) {
    return accountNo;
  }

  return `${digitsOnly.slice(0, 3)}-${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6, 13)}-${digitsOnly.slice(13, 16)}`;
};

const isFinanceLinked = (financeLinkStatus: string | null) =>
  financeLinkStatus === "LINKED";

const investmentStatusLabelMap: Record<string, string> = {
  ACTIVE: "운용 중",
  INACTIVE: "준비 중",
  SUSPENDED: "운용 중지",
  CLOSED: "해지됨",
};

const formatInvestmentStatus = (status: string | null | undefined) => {
  const normalizedStatus = status?.trim().toUpperCase();

  if (!normalizedStatus) {
    return "상태 확인";
  }

  return investmentStatusLabelMap[normalizedStatus] ?? normalizedStatus;
};

const buildPrimaryAccountCard = (
  primaryAccount: ProfileResponse["primaryAccount"],
  financialLinkedLabel: string,
): ProfileHomeAccountCardViewModel | null => {
  const accountNo = primaryAccount?.accountNo;

  if (!accountNo) {
    return null;
  }

  const balanceText =
    typeof primaryAccount?.balance === "number"
      ? formatCurrency(primaryAccount.balance)
      : "-";

  return {
    id: "primary-account",
    kind: "primary",
    sectionLabel: "대표 계좌",
    accountName: primaryAccount?.accountName || "-",
    badgeLabel: primaryAccount?.accountType || "-",
    accountNumberText: formatAccountNumber(accountNo),
    detailText: financialLinkedLabel,
    valueCaption: "잔액",
    valueText: balanceText,
  };
};

const buildInvestmentAccountCard = (
  investmentAccount: ProfileResponse["investmentAccount"],
): ProfileHomeAccountCardViewModel | null => {
  const investmentAccountNo = investmentAccount?.investmentAccountNo?.trim();

  if (!investmentAccountNo) {
    return null;
  }

  const linkedCashAccountText = investmentAccount?.linkedCashAccountNo
    ? formatAccountNumber(investmentAccount.linkedCashAccountNo)
    : "-";

  return {
    id: "investment-account",
    kind: "investment",
    sectionLabel: "투자 계좌",
    accountName: investmentAccount?.investmentAccountName || "투자 계좌",
    badgeLabel: formatInvestmentStatus(investmentAccount?.status),
    accountNumberText: formatAccountNumber(investmentAccountNo),
    detailText: "주식 투자 전용 계좌",
    valueCaption: "연결 계좌",
    valueText: linkedCashAccountText,
  };
};

const mapProfile = (profile: ProfileResponse): ProfileHomeProfileViewModel => {
  const financialLinked = isFinanceLinked(profile.financeLinkStatus);
  const financialLinkedLabel = financialLinked
    ? "금융 연동 완료"
    : "금융 미연동";
  const accountCards = [
    buildPrimaryAccountCard(profile.primaryAccount, financialLinkedLabel),
    buildInvestmentAccountCard(profile.investmentAccount),
  ].filter((card): card is ProfileHomeAccountCardViewModel => card !== null);

  return {
    appUserId: profile.appUserId,
    name: profile.name,
    handle: formatProfileHandle(profile.userId),
    profileImageUrl: profile.profileImageUrl ?? null,
    profilePublic: profile.profilePublic,
    followerCountText: formatCount(profile.followerCount),
    followingCountText: formatCount(profile.followingCount),
    financialLinked,
    financialLinkedLabel,
    accountCards,
    hasTransferableAccount: Boolean(profile.primaryAccount?.accountNo),
    feeDiscountCount: profile.feeDiscountCount ?? 0,
  };
};


const mapFeedShortformItem = (
  item: ShortformFeedItemResponse,
  feedType: ProfileHomeShortformFeedType,
): ProfileHomeShortformCardViewModel => ({
  id: item.shortformId,
  thumbnail: item.thumbnailUrl || null,
  title: item.title || null,
  viewsText: formatCount(item.viewCount),
  feedType,
});

const getErrorMessage = (error: unknown) => {
  if (isAxiosError<ApiResponse<unknown>>(error)) {
    return error.response?.data?.message ?? "잠시 후 다시 시도해 주세요.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "잠시 후 다시 시도해 주세요.";
};

export const useProfileHomeData = (activeTab: TabId) => {
  const [profileState, setProfileState] =
    useState<LoadableState<ProfileHomeProfileViewModel>>(initialProfileState);
  const [myShortformsState, setMyShortformsState] = useState<
    LoadableState<ProfileHomeShortformsViewModel>
  >(initialShortformsState);
  const [likedShortformsState, setLikedShortformsState] = useState<
    LoadableState<ProfileHomeShortformsViewModel>
  >(initialShortformsState);

  const [investmentPropensityState, setInvestmentPropensityState] =
    useState<LoadableState<InvestmentTestResult>>(initialInvestmentPropensityState);

  const profileRequestedRef = useRef(false);
  const myShortformsRequestedRef = useRef(false);
  const likedShortformsRequestedRef = useRef(false);

  const loadProfile = useEffectEvent(async () => {
    setProfileState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));

    try {
      const response = await getMyProfile();
      const profile = response.data;

      setProfileState({
        data: mapProfile(profile),
        loading: false,
        error: null,
        initialized: true,
      });
    } catch (error) {
      setProfileState((current) => ({
        ...current,
        loading: false,
        error: getErrorMessage(error),
        initialized: true,
      }));
    }
  });

  const loadInvestmentPropensity = useEffectEvent(async () => {
    setInvestmentPropensityState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));

    try {
      const data = await investmentApi.getMyPropensity();
      setInvestmentPropensityState({
        data: data ?? null,
        loading: false,
        error: null,
        initialized: true,
      });
    } catch (error) {
      setInvestmentPropensityState((current) => ({
        ...current,
        loading: false,
        error: getErrorMessage(error),
        initialized: true,
      }));
    }
  });

  const loadMyShortforms = useEffectEvent(async () => {
    setMyShortformsState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));

    try {
      const profile = profileState.data;
      if (!profile) {
        throw new Error("프로필 정보가 아직 준비되지 않았습니다.");
      }

      const [profileResponse, ...feedResponses] = await Promise.all([
        fetchMyProfileShortforms({
          userId: profile.appUserId,
          size: PROFILE_SHORTFORMS_PAGE_SIZE,
        }),
        ...LIKED_SHORTFORM_FEED_TYPES.map((type) =>
          fetchShortformFeed({
            type,
            size: LIKED_SHORTFORMS_PAGE_SIZE,
          }),
        ),
      ]);

      const feedItemMap = new Map<
        string,
        { title: string | null; feedType: ProfileHomeShortformFeedType }
      >();
      feedResponses.forEach((response, index) => {
        const feedType = LIKED_SHORTFORM_FEED_TYPES[index];
        response.data.items.forEach((item) => {
          if (!feedItemMap.has(item.shortformId)) {
            feedItemMap.set(item.shortformId, {
              title: item.title || null,
              feedType,
            });
          }
        });
      });

      setMyShortformsState({
        data: {
          items: profileResponse.data.items.map((item) => {
            const feedData = feedItemMap.get(item.shortformId);
            return {
              id: item.shortformId,
              thumbnail: item.thumbnailUrl || null,
              title: feedData?.title ?? null,
              viewsText: formatCount(item.viewCount),
              feedType: feedData?.feedType,
            };
          }),
          nextCursor: profileResponse.data.nextCursor,
          hasMore: profileResponse.data.hasMore,
        },
        loading: false,
        error: null,
        initialized: true,
      });
    } catch (error) {
      setMyShortformsState((current) => ({
        ...current,
        loading: false,
        error: getErrorMessage(error),
        initialized: true,
      }));
    }
  });

  const loadLikedShortforms = useEffectEvent(async () => {
    setLikedShortformsState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));

    try {
      const responses = await Promise.all(
        LIKED_SHORTFORM_FEED_TYPES.map((type) =>
          fetchShortformFeed({
            type,
            size: LIKED_SHORTFORMS_PAGE_SIZE,
          }),
        ),
      );

      const likedShortformsMap = new Map<
        string,
        ProfileHomeShortformCardViewModel
      >();

      responses.forEach((response, index) => {
        const feedType = LIKED_SHORTFORM_FEED_TYPES[index];
        response.data.items
          .filter((item) => item.liked)
          .forEach((item) => {
            if (!likedShortformsMap.has(item.shortformId)) {
              likedShortformsMap.set(
                item.shortformId,
                mapFeedShortformItem(item, feedType),
              );
            }
          });
      });

      const hasMore = responses.some((response) => response.data.hasMore);

      setLikedShortformsState({
        data: {
          items: Array.from(likedShortformsMap.values()),
          nextCursor: null,
          hasMore,
        },
        loading: false,
        error: null,
        initialized: true,
      });
    } catch (error) {
      setLikedShortformsState((current) => ({
        ...current,
        loading: false,
        error: getErrorMessage(error),
        initialized: true,
      }));
    }
  });

  useEffect(() => {
    if (profileRequestedRef.current) {
      return;
    }

    profileRequestedRef.current = true;
    void loadProfile();
    void loadInvestmentPropensity();
  }, []);

  useEffect(() => {
    if (activeTab !== "mine" || !profileState.initialized) {
      return;
    }

    if (myShortformsRequestedRef.current) {
      return;
    }

    myShortformsRequestedRef.current = true;
    void loadMyShortforms();
  }, [activeTab, profileState.data, profileState.initialized]);

  useEffect(() => {
    if (activeTab !== "liked") {
      return;
    }

    if (likedShortformsRequestedRef.current) {
      return;
    }

    likedShortformsRequestedRef.current = true;
    void loadLikedShortforms();
  }, [activeTab]);

  const myShortforms = useMemo(
    () => myShortformsState.data?.items ?? [],
    [myShortformsState.data],
  );

  const likedShortforms = useMemo(
    () => likedShortformsState.data?.items ?? [],
    [likedShortformsState.data],
  );

  return {
    profile: profileState.data,
    profileLoading: profileState.loading,
    profileError: profileState.error,
    investmentPropensity: investmentPropensityState.data,
    investmentPropensityLoading: investmentPropensityState.loading,
    investmentPropensityError: investmentPropensityState.error,
    investmentPropensityInitialized: investmentPropensityState.initialized,
    myShortforms,
    myShortformsHasMore: myShortformsState.data?.hasMore ?? false,
    myShortformsLoading: myShortformsState.loading,
    myShortformsError: myShortformsState.error,
    myShortformsInitialized: myShortformsState.initialized,
    likedShortforms,
    likedShortformsHasMore: likedShortformsState.data?.hasMore ?? false,
    likedShortformsLoading: likedShortformsState.loading,
    likedShortformsError: likedShortformsState.error,
    likedShortformsInitialized: likedShortformsState.initialized,
  };
};
