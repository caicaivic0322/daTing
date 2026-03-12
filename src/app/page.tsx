import Link from "next/link";

import { Shell } from "@/components/ui/shell";

export default function HomePage() {
  return (
    <Shell
      eyebrow="DaTing"
      title="在本地，认真认识一个人。"
      description="用更少打扰的方式，开始一段清楚、真诚的关系。"
      aside={
        <div className="flex h-full flex-col justify-end">
          <div className="rounded-[1.45rem] border border-white/12 bg-white/6 p-5 backdrop-blur-sm">
            <p className="font-body text-[11px] uppercase tracking-[0.34em] text-blush/90">Enter</p>
            <p className="mt-3 max-w-[15rem] font-display text-2xl leading-[1.14] text-white">
              先留下基本信息，
              <br />
              再开始今日推荐。
            </p>
            <div className="mt-5 grid gap-3 font-body text-sm">
              <Link
                className="rounded-full bg-sand px-4 py-3 text-center font-semibold text-ink transition hover:bg-white"
                href="/login"
              >
                注册 / 登录
              </Link>
              <Link className="rounded-full border border-white/16 px-4 py-3 text-center text-sand/88" href="/discover">
                看看推荐页
              </Link>
            </div>
          </div>
        </div>
      }
    >
      <div className="flex min-h-[16rem] items-center sm:min-h-[18rem]">
        <div className="max-w-lg space-y-4 sm:space-y-5">
          <h2 className="font-display text-[clamp(2rem,6vw,3.6rem)] leading-[1.06] tracking-[-0.02em] text-[color:var(--ink-soft)]">
            把注意力留给，
            <br />
            真正值得认识的人。
          </h2>
          <p className="max-w-md font-body text-[15px] leading-7 text-[color:rgba(35,31,27,0.62)]">
            手机号进入，回答几步资料问题，互相喜欢之后才开启聊天。
          </p>
          <div className="flex flex-wrap gap-3 font-body text-sm">
            <Link
              className="rounded-full bg-[linear-gradient(135deg,#2d2824_0%,#4e4037_100%)] px-6 py-3 font-semibold text-sand transition hover:brightness-95"
              href="/login"
            >
              立即开始
            </Link>
          </div>
        </div>
      </div>
    </Shell>
  );
}
