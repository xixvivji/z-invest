import { isAxiosError } from "axios";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { ShortformProfileItemResponse } from "@/entities/shortform/model/shortform";
import { getMyProfile, type ProfileResponse } from "@/shared/api/profile";
import { fetchMyProfileShortforms } from "@/shared/api/shortform";
import type { ApiResponse } from "@/shared/type/api";

type TabId = "mine" | "liked";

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
  followerCountText: string;
  followingCountText: string;
  financialLinked: boolean;
  financialLinkedLabel: string;
  accountCards: ProfileHomeAccountCardViewModel[];
  hasTransferableAccount: boolean;
}

export interface ProfileHomeShortformCardViewModel {
  id: string;
  thumbnail: string | null;
  viewsText: string;
}

interface ProfileHomeShortformsViewModel {
  items: ProfileHomeShortformCardViewModel[];
  nextCursor: string | null;
  hasMore: boolean;
}

const profileNumberFormatter = new Intl.NumberFormat("ko-KR");
const PROFILE_SHORTFORMS_PAGE_SIZE = 12;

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

const formatCount = (value: number) => profileNumberFormatter.format(value);

const formatCurrency = (value: number) =>
  `₩${profileNumberFormatter.format(value)}`;

const maskAccountNumber = (accountNo: string) => {
  const parts = accountNo.split("-").filter(Boolean);

  if (parts.length >= 3) {
    return parts
      .map((part, index) =>
        index === parts.length - 2 ? "*".repeat(Math.min(part.length, 3)) : part,
      )
      .join("-");
  }

  const digitsOnly = accountNo.replace(/\D/g, "");

  if (digitsOnly.length < 7) {
    return accountNo;
  }

  return `${digitsOnly.slice(0, 3)}-${digitsOnly.slice(3, 6)}-***-${digitsOnly.slice(-3)}`;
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
    accountNumberText: maskAccountNumber(accountNo),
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
    ? maskAccountNumber(investmentAccount.linkedCashAccountNo)
    : "-";

  return {
    id: "investment-account",
    kind: "investment",
    sectionLabel: "투자 계좌",
    accountName: investmentAccount?.investmentAccountName || "투자 계좌",
    badgeLabel: formatInvestmentStatus(investmentAccount?.status),
    accountNumberText: investmentAccountNo,
    detailText: "주식 투자 전용 계좌",
    valueCaption: "연결 계좌",
    valueText: linkedCashAccountText,
  };
};

const mapProfile = (profile: ProfileResponse): ProfileHomeProfileViewModel => {
  const financialLinked = isFinanceLinked(profile.financeLinkStatus);
  const financialLinkedLabel = financialLinked ? "금융 연동 완료" : "금융 미연동";
  const accountCards = [
    buildPrimaryAccountCard(profile.primaryAccount, financialLinkedLabel),
    buildInvestmentAccountCard(profile.investmentAccount),
  ].filter((card): card is ProfileHomeAccountCardViewModel => card !== null);

  return {
    appUserId: profile.appUserId,
    name: profile.name,
    handle: profile.userId ? `@${profile.userId}` : "@-",
    // TODO: Swagger profile response does not currently expose a profile image field.
    profileImageUrl: null,
    followerCountText: formatCount(profile.followerCount),
    followingCountText: formatCount(profile.followingCount),
    financialLinked,
    financialLinkedLabel,
    accountCards,
    hasTransferableAccount: Boolean(profile.primaryAccount?.accountNo),
  };
};

const mapShortformItem = (
  item: ShortformProfileItemResponse,
): ProfileHomeShortformCardViewModel => ({
  id: item.shortformId,
  thumbnail: item.thumbnailUrl || null,
  viewsText: formatCount(item.viewCount),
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
  const [shortformsState, setShortformsState] =
    useState<LoadableState<ProfileHomeShortformsViewModel>>(
      initialShortformsState,
    );

  const profileRequestedRef = useRef(false);
  const shortformsRequestedRef = useRef(false);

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

  const loadMyShortforms = useEffectEvent(async () => {
    setShortformsState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));

    try {
      const profile = profileState.data;
      if (!profile) {
        throw new Error("프로필 정보가 아직 준비되지 않았습니다.");
      }

      const response = await fetchMyProfileShortforms({
        userId: profile.appUserId,
        size: PROFILE_SHORTFORMS_PAGE_SIZE,
      });

      setShortformsState({
        data: {
          items: response.data.items.map(mapShortformItem),
          nextCursor: response.data.nextCursor,
          hasMore: response.data.hasMore,
        },
        loading: false,
        error: null,
        initialized: true,
      });
    } catch (error) {
      setShortformsState((current) => ({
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
  }, []);

  useEffect(() => {
    if (activeTab !== "mine" || !profileState.initialized) {
      return;
    }

    if (shortformsRequestedRef.current) {
      return;
    }

    shortformsRequestedRef.current = true;
    void loadMyShortforms();
  }, [activeTab, profileState.data, profileState.initialized]);

  return {
    profile: profileState.data,
    profileLoading: profileState.loading,
    profileError: profileState.error,
    reloadProfile: loadProfile,
    myShortforms: shortformsState.data?.items ?? [],
    myShortformsHasMore: shortformsState.data?.hasMore ?? false,
    myShortformsLoading: shortformsState.loading,
    myShortformsError: shortformsState.error,
    myShortformsInitialized: shortformsState.initialized,
    reloadMyShortforms: loadMyShortforms,
  };
};
