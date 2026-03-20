import { isAxiosError } from "axios";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { ProfileResponse } from "@/entities/profile/model/profile";
import type { ShortformProfileItemResponse } from "@/entities/shortform/model/shortform";
import {
  fetchDemandDepositAccountSummaries,
  type DemandDepositAccountSummary,
} from "@/shared/api/account-open";
import { getMyProfile } from "@/shared/api/profile";
import { fetchMyProfileShortforms } from "@/shared/api/shortform";
import type { ApiResponse } from "@/shared/type/api";

type TabId = "mine" | "liked";

interface LoadableState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  initialized: boolean;
}

interface ProfileHomeAccountViewModel {
  accountName: string;
  accountType: string;
  maskedAccountNo: string;
  balanceText: string;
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
  primaryAccount: ProfileHomeAccountViewModel | null;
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

const buildPrimaryAccount = (
  profile: ProfileResponse,
  accountSummary: DemandDepositAccountSummary | null,
): ProfileHomeAccountViewModel | null => {
  const profilePrimaryAccount = profile.primaryAccount;
  const accountNo = accountSummary?.accountNo ?? profilePrimaryAccount?.accountNo;

  if (!accountNo) {
    return null;
  }

  const balanceText =
    typeof accountSummary?.balance === "number"
      ? formatCurrency(accountSummary.balance)
      : typeof profilePrimaryAccount?.balance === "number"
        ? formatCurrency(profilePrimaryAccount.balance)
      : "-";

  return {
    accountName:
      accountSummary?.accountName || profilePrimaryAccount?.accountName || "-",
    accountType:
      accountSummary?.accountType || profilePrimaryAccount?.accountType || "-",
    maskedAccountNo: maskAccountNumber(accountNo),
    balanceText,
  };
};

const mapProfile = (
  profile: ProfileResponse,
  accountSummary: DemandDepositAccountSummary | null = null,
): ProfileHomeProfileViewModel => ({
  appUserId: profile.appUserId,
  name: profile.name,
  handle: profile.userId ? `@${profile.userId}` : "@-",
  // TODO: Swagger profile response does not currently expose a profile image field.
  profileImageUrl: null,
  followerCountText: formatCount(profile.followerCount),
  followingCountText: formatCount(profile.followingCount),
  financialLinked: profile.financialLinked,
  financialLinkedLabel: profile.financialLinked
    ? profile.financialInstitution
      ? `${profile.financialInstitution} 연동 완료`
      : "금융 연동 완료"
    : "금융 미연동",
  primaryAccount: buildPrimaryAccount(profile, accountSummary),
});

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
      let primaryAccountSummary: DemandDepositAccountSummary | null = null;

      if (profile.accountCount > 0 && profile.userKey) {
        try {
          const accountSummaries = await fetchDemandDepositAccountSummaries(
            profile.userKey,
          );
          primaryAccountSummary =
            accountSummaries.find((account) => account.accountType === "PERSONAL") ??
            accountSummaries[0] ??
            null;
        } catch (error) {
          console.warn(
            "Failed to load demand deposit account summaries for profile home.",
            error,
          );
        }
      }

      setProfileState({
        data: mapProfile(profile, primaryAccountSummary),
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
