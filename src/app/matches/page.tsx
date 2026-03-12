import Link from "next/link";

import { Shell } from "@/components/ui/shell";
import { MatchList } from "@/features/chat/components/match-list";

export default function MatchesPage() {
  return (
    <Shell
      eyebrow="Matches"
      title="从互相喜欢开始，再进入聊天"
      description="这里展示已经确认双向兴趣的人。新用户第一次来到这里时，也能清楚知道匹配出现的条件和下一步。"
      aside={
        <div className="space-y-5">
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 font-body text-sm leading-6 text-sand/80">
            还没有匹配也没关系。每天的推荐和资料质量，会逐步决定这里出现的人。
          </div>
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 font-body text-sm leading-6 text-sand/80">
            聊天每天最多发送 10 条消息，帮助双方保持清晰、克制和高质量沟通。
          </div>
          <Link className="inline-flex rounded-full border border-white/15 px-4 py-3 font-body text-sm" href="/discover">
            返回推荐页
          </Link>
        </div>
      }
    >
      <MatchList />
    </Shell>
  );
}
