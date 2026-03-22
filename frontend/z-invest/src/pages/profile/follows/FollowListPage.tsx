import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { FollowUserResponse } from "@/shared/api/profile";
import { getFollowers, getFollowings, getMyProfile } from "@/shared/api/profile";

type FollowTab = "followers" | "followings";

function parseAppUserId(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

const FollowListPage = () => {
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState<FollowUserResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const requestedTab = searchParams.get("tab");
  const tab: FollowTab =
    requestedTab === "followings" ? "followings" : "followers";
  const requestedAppUserId = parseAppUserId(searchParams.get("appUserId"));

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const targetAppUserId =
          requestedAppUserId ?? (await getMyProfile()).data.appUserId;

        const response =
          tab === "followers"
            ? await getFollowers(targetAppUserId)
            : await getFollowings(targetAppUserId);

        if (!mounted) return;
        setItems(response.data);
      } catch (error) {
        console.error(error);
        if (!mounted) return;
        setErrorMessage("목록을 불러오지 못했습니다.");
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [requestedAppUserId, tab]);

  return (
    <section className="min-h-[calc(100vh-56px)] bg-white">
      <div className="mx-auto max-w-[420px] px-4 pb-8 pt-6">
        <h1 className="text-[22px] font-bold text-[#1d2033]">
          {tab === "followers" ? "팔로워" : "팔로잉"}
        </h1>

        {errorMessage ? (
          <div className="mt-4 rounded-[16px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
            {errorMessage}
          </div>
        ) : null}

        {isLoading ? (
          <div className="mt-4 rounded-[16px] bg-[#F7F8FB] px-4 py-6 text-center text-[14px] text-[#7d8293]">
            불러오는 중입니다.
          </div>
        ) : items.length === 0 ? (
          <div className="mt-4 rounded-[16px] bg-[#F7F8FB] px-4 py-6 text-center text-[14px] text-[#7d8293]">
            표시할 사용자가 없습니다.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {items.map((item) => (
              <Link
                key={item.appUserId}
                to={`/profile/user?appUserId=${item.appUserId}`}
                className="flex items-center gap-3 rounded-[18px] border border-[#ECEEF4] bg-white px-4 py-3 shadow-[0_8px_18px_rgba(40,42,59,0.04)]"
              >
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#F1F3F8]">
                  {item.profileImageUrl ? (
                    <img
                      src={item.profileImageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-[#9AA2B2]">
                      person
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-[#1d2033]">
                    {item.name}
                  </p>
                  <p className="truncate text-[13px] text-[#7d8293]">
                    @{item.userId}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FollowListPage;
