import Link from "next/link";

import { Shell } from "@/components/ui/shell";
import { ChatRoom } from "@/features/chat/components/chat-room";

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <Shell
      eyebrow="Chat"
      title="慢一点，认真聊"
      description="聊天只在互相喜欢后开启，并带有每日消息上限，帮助双方把注意力放在有效沟通上。"
      aside={
        <div className="space-y-5">
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 font-body text-sm leading-6 text-sand/80">
            当前是演示阶段，聊天对象名称先使用匹配页入口带来的默认标题。
          </div>
          <Link className="inline-flex rounded-full border border-white/15 px-4 py-3 font-body text-sm" href="/matches">
            返回匹配列表
          </Link>
        </div>
      }
    >
      <ChatRoom matchId={id} title="Matched Chat" />
    </Shell>
  );
}
