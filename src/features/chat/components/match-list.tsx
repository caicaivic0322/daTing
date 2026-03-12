"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { readClientSession } from "@/lib/session";
import { apiRequest } from "@/services/api-client";
import type { RecommendationItem } from "@/lib/types";

type MatchListItem = {
  id: string;
  unreadCount?: number;
  lastMessagePreview?: string;
  lastMessageSenderUserId?: string;
  lastMessageAt?: string;
  otherUser: RecommendationItem;
};

type MatchesResponse = {
  items: MatchListItem[];
};

function formatMatchTime(value?: string) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  const now = new Date();

  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isSameDay) {
    return new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  }

  if (date.getFullYear() === now.getFullYear()) {
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }

  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
}

function sanitizePreviewText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function sortMatches(items: MatchListItem[]) {
  return [...items].sort((left, right) => {
    const leftUnread = left.unreadCount ?? 0;
    const rightUnread = right.unreadCount ?? 0;

    if (leftUnread > 0 && rightUnread === 0) {
      return -1;
    }

    if (rightUnread > 0 && leftUnread === 0) {
      return 1;
    }

    const leftTime = left.lastMessageAt ? new Date(left.lastMessageAt).getTime() : null;
    const rightTime = right.lastMessageAt ? new Date(right.lastMessageAt).getTime() : null;

    if (leftTime !== null && rightTime === null) {
      return -1;
    }

    if (rightTime !== null && leftTime === null) {
      return 1;
    }

    if (leftTime !== null && rightTime !== null && leftTime !== rightTime) {
      return rightTime - leftTime;
    }

    return 0;
  });
}

export function MatchList() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<MatchListItem[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const session = readClientSession();

    if (!session) {
      setError("请先登录后查看匹配。");
      setIsLoading(false);
      return;
    }

    const userId = session.userId;
    setCurrentUserId(userId);
    let active = true;

    async function loadMatches() {
      try {
        const result = await apiRequest<MatchesResponse>(`/api/matches?userId=${encodeURIComponent(userId)}`, {
          method: "GET"
        });

        if (!active) {
          return;
        }

        setItems(sortMatches(result.items));
      } catch (fetchError) {
        if (active) {
          setError(fetchError instanceof Error ? fetchError.message : "加载匹配失败");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadMatches();

    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return <div className="rounded-[1.75rem] border border-black/10 bg-white p-8 font-body text-sm text-black/60">正在加载匹配...</div>;
  }

  if (error) {
    return <div className="rounded-[1.75rem] border border-[#dcb5a8] bg-[#fff4ef] p-8 font-body text-sm text-ember">{error}</div>;
  }

  if (!items.length) {
    return (
      <div className="rounded-[1.75rem] border border-black/10 bg-white p-8 shadow-panel">
        <div className="space-y-3">
          <p className="font-body text-sm uppercase tracking-[0.25em] text-ember">No Matches Yet</p>
          <h2 className="font-display text-4xl text-ink">暂时还没有新的互相喜欢。</h2>
          <p className="max-w-lg font-body text-sm leading-6 text-black/60">
            继续浏览今日卡片，遇到互相感兴趣的人后，这里就会出现可开始聊天的新匹配。
          </p>
          <Link className="inline-flex rounded-full bg-ember px-5 py-3 font-body text-sm font-semibold text-white" href="/discover">
            去推荐页看看
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border border-black/10 bg-[#fffaf5] px-5 py-4">
        <div>
          <p className="font-body text-xs uppercase tracking-[0.25em] text-ember">Matches Overview</p>
          <p className="mt-2 font-display text-3xl text-ink">当前匹配 {items.length} 位</p>
        </div>
        <Link className="inline-flex rounded-full border border-black/10 px-4 py-3 font-body text-sm font-semibold text-ink transition hover:border-black/20" href="/discover">
          返回推荐页
        </Link>
      </div>
      {items.map((item) => {
        const previewText = item.lastMessagePreview ? sanitizePreviewText(item.lastMessagePreview) : null;
        const openChat = () => router.push(`/chat/${item.id}`);

        return (
        <article
          key={item.id}
          className="cursor-pointer rounded-[1.75rem] border border-black/10 bg-white p-6 shadow-panel transition hover:border-black/20 hover:shadow-[0_20px_50px_rgba(18,18,18,0.08)]"
          data-testid={`match-card-${item.id}`}
          role="button"
          tabIndex={0}
          onClick={openChat}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openChat();
            }
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-4xl">{item.otherUser.name}, {item.otherUser.age}</h2>
                {item.unreadCount ? (
                  <span className="rounded-full bg-ember px-3 py-1 font-body text-xs font-semibold text-white">
                    {item.unreadCount} 条未读
                  </span>
                ) : null}
              </div>
              <p className="font-body text-sm text-black/55">
                {item.otherUser.city} · {item.otherUser.occupation}
              </p>
              <p className="max-w-xl font-body text-sm leading-6 text-black/70">{item.otherUser.summary}</p>
              {previewText ? (
                <div className="flex flex-wrap items-center gap-3 pt-2 font-body text-sm text-black/55">
                  <span
                    className="truncate rounded-full bg-[#fff7f1] px-3 py-1 text-black/65"
                    data-testid={`match-preview-${item.id}`}
                  >
                    {item.lastMessageSenderUserId === currentUserId ? "你" : item.otherUser.name}: {previewText}
                  </span>
                  {item.lastMessageAt ? <span>{formatMatchTime(item.lastMessageAt)}</span> : null}
                </div>
              ) : null}
            </div>
            <button
              aria-label={`打开 ${item.otherUser.name} 的聊天`}
              className="rounded-full bg-ink px-4 py-3 font-body text-sm font-semibold text-sand"
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                openChat();
              }}
            >
              去聊天
            </button>
          </div>
        </article>
      )})}
    </div>
  );
}
