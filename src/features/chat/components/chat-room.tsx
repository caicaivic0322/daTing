"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { readClientSession } from "@/lib/session";
import { apiRequest } from "@/services/api-client";

type ChatMessage = {
  id: string;
  matchId: string;
  senderUserId: string;
  content: string;
  createdAt: string;
};

type MessagesResponse = {
  items: ChatMessage[];
};

type MatchDetailResponse = {
  item: {
    id: string;
    otherUser: {
      userId: string;
      name: string;
      age: number;
      city: string;
      occupation: string;
      summary: string;
    };
  };
};

type SendMessageResponse = {
  remainingMessageCount: number;
  message: ChatMessage;
};

function formatMessageTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export function ChatRoom({ matchId, title }: { matchId: string; title: string }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [remainingCount, setRemainingCount] = useState<number | null>(null);
  const [matchTitle, setMatchTitle] = useState(title);
  const [matchMeta, setMatchMeta] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const session = readClientSession();

    if (!session) {
      setError("请先登录后再聊天。");
      setIsLoading(false);
      return;
    }

    const userId = session.userId;
    setCurrentUserId(userId);
    let active = true;

    async function loadMessages() {
      try {
        const matchResult = await apiRequest<MatchDetailResponse>(
          `/api/matches/${encodeURIComponent(matchId)}?userId=${encodeURIComponent(userId)}`,
          { method: "GET" }
        );

        if (!active) {
          return;
        }

        setMatchTitle(matchResult.item.otherUser.name);
        setMatchMeta(`${matchResult.item.otherUser.city} · ${matchResult.item.otherUser.occupation}`);

        const result = await apiRequest<MessagesResponse>(
          `/api/matches/${encodeURIComponent(matchId)}/messages?userId=${encodeURIComponent(userId)}`,
          { method: "GET" }
        );

        if (!active) {
          return;
        }

        setMessages(result.items);
      } catch (fetchError) {
        if (active) {
          setError(fetchError instanceof Error ? fetchError.message : "加载消息失败");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadMessages();

    return () => {
      active = false;
    };
  }, [matchId]);

  async function handleSend() {
    const session = readClientSession();

    if (!session) {
      setError("请先登录后再聊天。");
      return;
    }

    if (!draft.trim()) {
      return;
    }

    setIsSending(true);
    setError(null);

    try {
      const result = await apiRequest<SendMessageResponse>(`/api/matches/${encodeURIComponent(matchId)}/messages`, {
        method: "POST",
        body: {
          senderUserId: session.userId,
          content: draft
        }
      });

      setMessages((current) => [...current, result.message]);
      setRemainingCount(result.remainingMessageCount);
      setDraft("");
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "发送失败");
    } finally {
      setIsSending(false);
    }
  }

  if (isLoading) {
    return <div className="rounded-[1.75rem] border border-black/10 bg-white p-8 font-body text-sm text-black/60">正在加载聊天...</div>;
  }

  if (error) {
    return <div className="rounded-[1.75rem] border border-[#dcb5a8] bg-[#fff4ef] p-8 font-body text-sm text-ember">{error}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border border-black/10 bg-[#fffaf5] px-5 py-4">
        <div className="space-y-1">
          <p className="font-body text-xs uppercase tracking-[0.25em] text-ember">Conversation Rules</p>
          <p className="font-body text-sm text-black/60">互相喜欢后才开启聊天，每天最多发送 10 条消息。</p>
        </div>
        <Link className="inline-flex rounded-full border border-black/10 px-4 py-3 font-body text-sm font-semibold text-ink transition hover:border-black/20" href="/matches">
          返回匹配列表
        </Link>
      </div>
      <div className="rounded-[1.75rem] border border-black/10 bg-white p-6 shadow-panel">
        <div className="flex items-center justify-between border-b border-black/10 pb-4">
          <div>
            <p className="font-body text-xs uppercase tracking-[0.25em] text-ember">Chat</p>
            <h2 className="font-display text-4xl">{matchTitle}</h2>
            {matchMeta ? <p className="mt-2 font-body text-sm text-black/55">{matchMeta}</p> : null}
          </div>
          <p className="font-body text-sm text-black/60">
            {remainingCount === null ? "每日最多发送 10 条" : `今日还可发送 ${remainingCount} 条`}
          </p>
        </div>
        <div className="space-y-3 py-5">
          {messages.map((message, index) => {
            const isSelf = currentUserId === message.senderUserId;
            const previousMessage = messages[index - 1];
            const showGroupLabel =
              !previousMessage ||
              previousMessage.senderUserId !== message.senderUserId ||
              new Date(message.createdAt).getTime() - new Date(previousMessage.createdAt).getTime() > 5 * 60 * 1000;

            return (
              <div key={message.id} className={`flex ${isSelf ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] ${isSelf ? "items-end" : "items-start"} flex flex-col gap-1`}>
                  {showGroupLabel ? (
                    <p className="px-1 font-body text-[11px] uppercase tracking-[0.2em] text-black/35">
                      {isSelf ? "我发送的" : "对方发送的"}
                    </p>
                  ) : null}
                  <div
                    className={`rounded-[1.5rem] px-4 py-3 font-body text-sm leading-6 ${
                      isSelf ? "bg-ember text-white" : "bg-[#fff7f1] text-black/75"
                    }`}
                    data-testid={`message-${isSelf ? "self" : "other"}-${message.id}`}
                  >
                    {message.content}
                  </div>
                  <p className="px-1 font-body text-xs text-black/45">{formatMessageTime(message.createdAt)}</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <input
            className="w-full rounded-2xl border border-black/10 bg-[#fffaf5] px-4 py-4 outline-none transition focus:border-ember"
            placeholder="输入今天想说的话"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button
            className="rounded-full bg-ember px-5 py-3 font-body text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSending}
            type="button"
            onClick={handleSend}
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
}
