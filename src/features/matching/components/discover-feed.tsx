"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { readClientSession } from "@/lib/session";
import type { RecommendationItem, SwipeAction } from "@/lib/types";
import { apiRequest } from "@/services/api-client";
import { RecommendationCard } from "@/features/matching/components/recommendation-card";

type RecommendationResponse = {
  remainingCount: number;
  items: RecommendationItem[];
};

type SwipeResponse = {
  createdMatch: boolean;
  remainingBrowseCount: number;
};

export function DiscoverFeed() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [remainingCount, setRemainingCount] = useState(0);
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  useEffect(() => {
    const session = readClientSession();

    if (!session) {
      setError("请先登录后再查看推荐。");
      setIsLoading(false);
      return;
    }

    const userId = session.userId;
    let active = true;

    async function load() {
      try {
        const result = await apiRequest<RecommendationResponse>(
          `/api/recommendations?userId=${encodeURIComponent(userId)}`,
          { method: "GET" }
        );

        if (!active) {
          return;
        }

        setRemainingCount(result.remainingCount);
        setItems(result.items);
        setFeedback(null);
      } catch (fetchError) {
        if (!active) {
          return;
        }

        setError(fetchError instanceof Error ? fetchError.message : "加载失败");
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  async function handleSwipe(action: SwipeAction) {
    const session = readClientSession();
    const currentProfile = items[0];

    if (!session || !currentProfile) {
      setError("请先登录后再查看推荐。");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setDragOffsetX(0);

    try {
      const result = await apiRequest<SwipeResponse>("/api/swipes", {
        method: "POST",
        body: {
          actorUserId: session.userId,
          targetUserId: currentProfile.userId,
          action
        }
      });

      setRemainingCount(result.remainingBrowseCount);
      setItems((currentItems) => currentItems.slice(1));
      setFeedback(
        result.createdMatch
          ? "已互相喜欢，聊天窗口已解锁。"
          : action === "like"
            ? "已标记感兴趣，继续看下一位。"
            : "已跳过这张卡片。"
      );
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "提交失败");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-[1.75rem] border border-black/10 bg-white p-8 font-body text-sm text-black/60">
        正在加载今日推荐...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[1.75rem] border border-[#dcb5a8] bg-[#fff4ef] p-8 font-body text-sm text-ember">
        {error}
      </div>
    );
  }

  const firstProfile = items[0];
  const nextProfile = items[1];

  if (!firstProfile) {
    return (
      <div className="space-y-4">
        {feedback ? (
          <div className="rounded-[1.75rem] border border-[#dcb5a8] bg-[#fff4ef] p-5 font-body text-sm text-ember">
            {feedback}
          </div>
        ) : null}
        <div className="rounded-[1.75rem] border border-black/10 bg-white p-8 shadow-panel">
          <div className="space-y-3">
            <p className="font-body text-xs uppercase tracking-[0.25em] text-ember">All Done For Today</p>
            <h2 className="font-display text-4xl text-ink">今日推荐已看完</h2>
            <p className="max-w-xl font-body text-sm leading-6 text-black/60">
              明天会继续为你准备最多 20 张新卡片，今晚可以先去看看已经互相喜欢的人。
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link className="inline-flex rounded-full bg-ink px-5 py-3 font-body text-sm font-semibold text-sand" href="/matches">
                查看我的匹配
              </Link>
              <Link className="inline-flex rounded-full border border-black/10 px-5 py-3 font-body text-sm font-semibold text-ink" href="/profile/setup">
                继续完善资料
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-[1.5rem] border border-[#edd8cf] bg-[#fff7f1] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-body text-xs uppercase tracking-[0.25em] text-ember">How To Decide</p>
            <p className="mt-2 font-body text-sm font-semibold text-ink">先看资料，再决定要不要继续认识。</p>
            <p className="mt-1 font-body text-sm leading-6 text-black/60">右滑或点 ♥ 表示感兴趣，左滑表示先跳过。</p>
          </div>
          <div className="rounded-full bg-white px-4 py-2 font-body text-sm text-black/60">今日还剩 {remainingCount} 次判断</div>
        </div>
      </div>
      {feedback ? (
        <div className="flex items-center justify-between gap-4 rounded-[1.75rem] border border-[#dcb5a8] bg-[#fff4ef] p-5 font-body text-sm text-ember">
          <span>{feedback}</span>
          {feedback.includes("互相喜欢") ? (
            <Link className="rounded-full bg-ember px-4 py-2 font-semibold text-white" href="/matches">
              查看匹配
            </Link>
          ) : null}
        </div>
      ) : null}
      <RecommendationCard
        disabled={isSubmitting}
        dragOffsetX={dragOffsetX}
        onDragOffsetChange={setDragOffsetX}
        profile={firstProfile}
        previewLabel={dragOffsetX === 0 ? "拖动卡片试试" : null}
        remainingCount={remainingCount}
        onLike={() => void handleSwipe("like")}
        onPass={() => void handleSwipe("pass")}
      />
      {nextProfile ? (
        <div className="rounded-[2rem] border border-black/10 bg-[#f4ebe3] p-5 shadow-[0_12px_35px_rgba(17,17,17,0.06)]">
          <p className="font-body text-xs uppercase tracking-[0.3em] text-black/45">下一位：{nextProfile.name}</p>
          <div className="mt-3 flex items-center justify-between gap-4">
            <div>
              <p className="font-display text-3xl text-ink">{nextProfile.name}, {nextProfile.age}</p>
              <p className="font-body text-sm text-black/55">{nextProfile.city} · {nextProfile.occupation}</p>
            </div>
            <div className="h-12 w-24 rounded-full bg-[linear-gradient(135deg,rgba(165,82,51,0.22),rgba(41,69,61,0.22))]" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
