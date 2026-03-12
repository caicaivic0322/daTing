"use client";

import { useRef, useState } from "react";

type RecommendationProfile = {
  name: string;
  age: number;
  city: string;
  occupation: string;
  summary: string;
};

type RecommendationCardProps = {
  profile: RecommendationProfile;
  remainingCount: number;
  disabled?: boolean;
  onPass?: () => void;
  onLike?: () => void;
  dragOffsetX?: number;
  previewLabel?: string | null;
  onDragOffsetChange?: (offsetX: number) => void;
};

export function resolveSwipeAction(offsetX: number, threshold = 120) {
  if (offsetX >= threshold) {
    return "like";
  }

  if (offsetX <= -threshold) {
    return "pass";
  }

  return null;
}

export function RecommendationCard({
  profile,
  remainingCount,
  disabled,
  onPass,
  onLike,
  dragOffsetX,
  previewLabel,
  onDragOffsetChange
}: RecommendationCardProps) {
  const dragStartX = useRef<number | null>(null);
  const dragOffsetRef = useRef(0);
  const [offsetX, setOffsetX] = useState(0);

  function beginDrag(clientX: number) {
    if (disabled) {
      return;
    }

    dragStartX.current = clientX;
  }

  function updateDrag(clientX: number) {
    if (dragStartX.current === null || disabled) {
      return;
    }

    const nextOffset = clientX - dragStartX.current;
    dragOffsetRef.current = nextOffset;
    setOffsetX(nextOffset);
    onDragOffsetChange?.(nextOffset);
  }

  function handlePointerEnd(clientX?: number) {
    if (dragStartX.current === null || disabled) {
      return;
    }

    const finalOffset = clientX === undefined ? dragOffsetRef.current : clientX - dragStartX.current;
    const action = resolveSwipeAction(finalOffset);

    if (action === "like") {
      onLike?.();
    } else if (action === "pass") {
      onPass?.();
    }

    dragStartX.current = null;
    dragOffsetRef.current = 0;
    setOffsetX(0);
    onDragOffsetChange?.(0);
  }

  const effectiveOffsetX = dragOffsetX ?? offsetX;
  const swipeIntent = resolveSwipeAction(effectiveOffsetX, 80);
  const dragLabel = swipeIntent === "like" ? "LIKE" : swipeIntent === "pass" ? "NOPE" : previewLabel;

  return (
    <section
      data-testid="recommendation-card"
      className="relative overflow-hidden rounded-[2.2rem] border border-black/10 bg-[#fffaf5] shadow-panel transition-transform duration-200"
      style={{
        transform: `translateX(${effectiveOffsetX}px) rotate(${effectiveOffsetX / 30}deg)`
      }}
      onMouseDown={(event) => beginDrag(event.clientX)}
      onMouseMove={(event) => updateDrag(event.clientX)}
      onMouseUp={(event) => handlePointerEnd(event.clientX)}
      onMouseLeave={() => handlePointerEnd()}
      onPointerDown={(event) => beginDrag(event.clientX)}
      onPointerMove={(event) => updateDrag(event.clientX)}
      onPointerUp={(event) => handlePointerEnd(event.clientX)}
      onPointerCancel={() => handlePointerEnd()}
      onPointerLeave={() => handlePointerEnd()}
    >
      <div className="relative h-[30rem] overflow-hidden bg-[linear-gradient(145deg,#1b2f29_0%,#263e37_32%,#88614d_74%,#d7b5a1_100%)] p-5 text-sand sm:h-[32rem] sm:p-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(255,255,255,0.2),transparent_22%),radial-gradient(circle_at_78%_18%,rgba(255,255,255,0.12),transparent_18%),linear-gradient(180deg,rgba(17,17,17,0.05)_0%,rgba(17,17,17,0.24)_100%)]" />
        <div className="absolute inset-x-5 top-5 flex items-start justify-between gap-4 sm:inset-x-6 sm:top-6">
          <span className="w-fit rounded-full border border-white/18 bg-black/10 px-3 py-1.5 font-body text-xs uppercase tracking-[0.25em] backdrop-blur-sm">
            今日剩余 {remainingCount} 次
          </span>
          <div className="rounded-full border border-white/18 bg-black/10 px-3 py-1.5 font-body text-xs uppercase tracking-[0.25em] text-sand/85 backdrop-blur-sm">
            Curated Match
          </div>
        </div>
        {dragLabel ? (
          <div className="absolute left-6 top-20 rounded-full border border-white/28 bg-black/18 px-4 py-2 font-body text-xs font-semibold uppercase tracking-[0.4em] text-white backdrop-blur-sm">
            {dragLabel}
          </div>
        ) : null}
        <div className="relative flex h-full flex-col justify-between rounded-[1.8rem] border border-white/14 bg-[linear-gradient(180deg,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.02)_100%)] p-5 backdrop-blur-[2px] sm:p-6">
          <div className="ml-auto w-fit rounded-[1.4rem] border border-white/14 bg-[rgba(255,250,244,0.1)] px-4 py-3 text-right backdrop-blur-sm">
            <p className="font-body text-[11px] uppercase tracking-[0.28em] text-sand/70">Reading Note</p>
            <p className="mt-2 max-w-[11rem] font-body text-sm leading-6 text-sand/88">先看她的生活节奏，再决定是否继续认识。</p>
          </div>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 font-body text-xs uppercase tracking-[0.22em] text-sand/72">
              <span className="rounded-full border border-white/14 px-3 py-1">陕西优先</span>
              <span className="rounded-full border border-white/14 px-3 py-1">认真交往</span>
            </div>
            <div className="space-y-3">
              <p className="font-display text-[clamp(3.2rem,8vw,5.2rem)] leading-[0.88] text-[#fff7f1]">
                {profile.name}, {profile.age}
              </p>
              <div className="flex flex-wrap gap-2 font-body text-sm text-sand/82">
                <span>{profile.city}</span>
                <span>•</span>
                <span>{profile.occupation}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-6 p-6 sm:p-7">
        <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <div>
              <p className="font-body text-xs uppercase tracking-[0.28em] text-ember">Profile Summary</p>
              <p className="mt-3 font-body text-sm leading-7 text-black/72">{profile.summary}</p>
            </div>
            <div className="rounded-[1.6rem] border border-black/10 bg-[linear-gradient(135deg,#fff8f1_0%,#f8f0e8_100%)] p-4">
              <p className="font-body text-xs uppercase tracking-[0.24em] text-ember">Before You Like</p>
              <p className="mt-3 font-body text-sm leading-6 text-black/62">
                点“感兴趣”后，对方不会立刻收到消息；只有双方都表达感兴趣，聊天才会解锁。
              </p>
            </div>
          </div>
          <div className="rounded-[1.6rem] border border-black/10 bg-white p-4">
            <p className="font-body text-xs uppercase tracking-[0.24em] text-ember">Quick Read</p>
            <dl className="mt-4 space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-black/8 pb-3">
                <dt className="font-body text-sm text-black/50">城市</dt>
                <dd className="font-body text-sm font-semibold text-ink">{profile.city}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-black/8 pb-3">
                <dt className="font-body text-sm text-black/50">职业</dt>
                <dd className="font-body text-sm font-semibold text-ink">{profile.occupation}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="font-body text-sm text-black/50">今日机会</dt>
                <dd className="font-body text-sm font-semibold text-ink">还剩 {remainingCount} 次</dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            className="rounded-full border border-black/10 bg-white px-4 py-3 font-body text-sm font-semibold text-black/70 transition hover:border-black hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
            disabled={disabled}
            type="button"
            onClick={onPass}
          >
            不感兴趣
          </button>
          <button
            className="rounded-full bg-[linear-gradient(135deg,#ad5a38_0%,#8f4328_100%)] px-4 py-3 font-body text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={disabled}
            type="button"
            onClick={onLike}
          >
            感兴趣
          </button>
        </div>
      </div>
    </section>
  );
}
