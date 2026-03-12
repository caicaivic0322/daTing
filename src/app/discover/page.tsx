import Link from "next/link";

import { Shell } from "@/components/ui/shell";
import { DiscoverFeed } from "@/features/matching/components/discover-feed";
import { getRemainingBrowseCount, getRemainingMessageCount } from "@/lib/domain/quotas";

export default function DiscoverPage() {
  return (
    <Shell
      eyebrow="Discover"
      title="把今天的注意力，留给真正值得认识的人"
      description="这里不会让你无限下滑。每天最多 20 张卡片，先认真看资料，再决定要不要继续认识。"
      aside={
        <div className="space-y-5">
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
            <p className="font-body text-xs uppercase tracking-[0.3em] text-blush">Today</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <p className="font-display text-4xl">{getRemainingBrowseCount(8)}</p>
                <p className="font-body text-sm text-sand/75">剩余浏览次数</p>
              </div>
              <div>
                <p className="font-display text-4xl">{getRemainingMessageCount(3)}</p>
                <p className="font-body text-sm text-sand/75">剩余聊天条数</p>
              </div>
            </div>
          </div>
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 font-body text-sm leading-6 text-sand/80">
            如果你是第一次来，建议先花 5 秒把整张卡片看完，再决定左滑跳过还是右滑表达感兴趣。
          </div>
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 font-body text-sm leading-6 text-sand/80">
            只有双方都点击“感兴趣”后才会创建聊天窗口，并且每天最多发送 10 条消息。
          </div>
          <Link className="inline-flex rounded-full bg-sand px-4 py-3 font-body text-sm font-semibold text-ink" href="/matches">
            查看匹配
          </Link>
          <Link className="inline-flex rounded-full border border-white/15 px-4 py-3 font-body text-sm" href="/profile/setup">
            返回资料页
          </Link>
        </div>
      }
    >
      <DiscoverFeed />
    </Shell>
  );
}
