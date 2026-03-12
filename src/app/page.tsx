import Link from "next/link";

import { Shell } from "@/components/ui/shell";

const features = [
  "手机号快速注册和登录",
  "问答式资料填写，减少长表单压力",
  "每天 20 张异性推荐卡片",
  "互相喜欢后开启聊天，每天最多 10 条消息"
];

const steps = [
  {
    title: "30 秒登录",
    detail: "只用手机号进入，不先逼你填一大堆资料。"
  },
  {
    title: "3 分钟问答",
    detail: "像聊天一样一步步完成资料，系统更快理解你。"
  },
  {
    title: "开始认真匹配",
    detail: "每天至多 20 张卡片，把注意力留给真正值得看的人。"
  }
];

const proofPoints = [
  {
    label: "匹配节奏",
    value: "20 张 / 天",
    detail: "不是无限刷，而是留给认真判断的空间。"
  },
  {
    label: "资料方式",
    value: "11 个问题",
    detail: "用轻量问答替代冗长表单，更适合第一次使用。"
  },
  {
    label: "聊天门槛",
    value: "双向喜欢",
    detail: "先确认意愿，再开始消息往来。"
  }
];

const editorialNotes = [
  "更像被认真编辑过的相遇体验，而不是普通资料池。",
  "先建立判断，再开始互动，减少社交疲劳。",
  "从手机开始设计，也能稳定适配桌面浏览。"
];

export default function HomePage() {
  return (
    <Shell
      eyebrow="DaTing"
      title="先看见真诚的人，再开始一段认真关系"
      description="DaTing 把初次上手拆成很轻的三步：手机号进入、问答式完善资料、开始浏览每天有限的推荐。第一次来也不会迷路。"
      aside={
        <>
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
            <p className="font-body text-xs uppercase tracking-[0.3em] text-blush">First Time Here</p>
            <div className="mt-4 space-y-4">
              {steps.map((step, index) => (
                <div key={step.title} className="flex gap-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 font-body text-xs font-semibold text-white">
                    0{index + 1}
                  </div>
                  <div>
                    <p className="font-body text-sm font-semibold text-white">{step.title}</p>
                    <p className="mt-1 font-body text-sm leading-6 text-sand/70">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <p className="font-body text-xs uppercase tracking-[0.3em] text-blush">Product Rules</p>
            <ul className="space-y-3 font-body text-sm leading-6 text-sand/80">
              {features.map((feature) => (
                <li key={feature} className="border-b border-white/10 pb-3">
                  {feature}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-auto space-y-3 rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
            <p className="font-display text-3xl">Start Now</p>
            <p className="font-body text-sm leading-6 text-sand/75">建议从登录开始。完成资料后，系统就能立刻给你推荐第一批卡片。</p>
            <div className="grid gap-3 font-body text-sm">
              <Link className="rounded-full bg-sand px-4 py-3 text-center font-semibold text-ink" href="/login">
                先去登录
              </Link>
              <Link className="rounded-full border border-white/15 px-4 py-3 text-center" href="/profile/setup">
                直接看资料问答
              </Link>
              <Link className="rounded-full border border-white/15 px-4 py-3 text-center" href="/discover">
                预览推荐页
              </Link>
            </div>
          </div>
        </>
      }
    >
      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-[2rem] border border-black/10 bg-[linear-gradient(135deg,#fff9f3_0%,#f7eee4_50%,#fdf9f5_100%)] p-6 sm:p-8">
          <div className="absolute inset-y-0 right-0 hidden w-[42%] bg-[radial-gradient(circle_at_top,rgba(41,69,61,0.16),transparent_56%),radial-gradient(circle_at_70%_50%,rgba(165,82,51,0.14),transparent_42%)] lg:block" />
          <div className="relative grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-end">
            <div>
              <p className="font-body text-xs uppercase tracking-[0.35em] text-ember">Editorial Introduction</p>
              <h2 className="mt-4 max-w-3xl font-display text-[clamp(3rem,7vw,5.8rem)] leading-[0.92] text-ink">
                第一次使用时，
                <br />
                你会感受到
                <br />
                被认真安排过。
              </h2>
              <p className="mt-5 max-w-2xl font-body text-sm leading-7 text-black/68 sm:text-base">
                首页告诉你流程，登录页说明为什么要手机号，资料页一步一步提问，推荐页会提醒你怎样判断和下一步会发生什么。
              </p>
              <div className="mt-7 flex flex-wrap gap-3 font-body text-sm">
                <Link
                  className="rounded-full bg-ink px-6 py-3 font-semibold text-sand transition hover:bg-pine"
                  href="/login"
                >
                  开始第一次使用
                </Link>
                <Link
                  className="rounded-full border border-black/10 bg-white/75 px-6 py-3 font-semibold text-ink backdrop-blur transition hover:border-black/20"
                  href="/matches"
                >
                  看看匹配页状态
                </Link>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {proofPoints.map((point, index) => (
                <article
                  key={point.label}
                  className={`rounded-[1.6rem] border border-black/10 p-5 ${
                    index === 1 ? "bg-ink text-sand" : "bg-white/88 backdrop-blur-sm"
                  }`}
                >
                  <p
                    className={`font-body text-[11px] uppercase tracking-[0.3em] ${
                      index === 1 ? "text-sand/55" : "text-ember"
                    }`}
                  >
                    {point.label}
                  </p>
                  <p className="mt-3 font-display text-4xl leading-none">{point.value}</p>
                  <p className={`mt-3 font-body text-sm leading-6 ${index === 1 ? "text-sand/72" : "text-black/60"}`}>
                    {point.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[0.92fr_1.08fr]">
          <article className="rounded-[1.9rem] border border-black/10 bg-white p-6 sm:p-7">
            <p className="font-body text-xs uppercase tracking-[0.3em] text-ember">Why It Feels Different</p>
            <ul className="mt-5 space-y-4">
              {editorialNotes.map((note) => (
                <li key={note} className="flex gap-4">
                  <span className="mt-2 h-2.5 w-2.5 rounded-full bg-ember/85" />
                  <p className="font-body text-sm leading-7 text-black/68">{note}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-[1.5rem] bg-[linear-gradient(135deg,#fbf0e6_0%,#fffaf4_100%)] p-5">
              <p className="font-body text-xs uppercase tracking-[0.24em] text-ember">For New Users</p>
              <p className="mt-3 font-display text-4xl text-ink">3 分钟</p>
              <p className="mt-2 font-body text-sm leading-6 text-black/60">
                完成资料后即可开始今日推荐，不需要先研究规则。
              </p>
            </div>
          </article>
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="flex min-h-[15rem] flex-col justify-between rounded-[1.9rem] border border-black/10 bg-[linear-gradient(180deg,#fffdf9_0%,#f6ecdf_100%)] p-6">
              <div>
                <p className="font-body text-xs uppercase tracking-[0.25em] text-ember">01</p>
                <h2 className="mt-4 font-display text-3xl text-ink">低摩擦注册</h2>
              </div>
              <p className="mt-3 font-body text-sm leading-7 text-black/65">
                用手机号快速进入流程，重点把精力放在资料质量和推荐体验，而不是复杂注册步骤。
              </p>
            </article>
            <article className="flex min-h-[15rem] flex-col justify-between rounded-[1.9rem] border border-black/10 bg-[linear-gradient(180deg,#f6f3ef_0%,#ffffff_100%)] p-6">
              <div>
                <p className="font-body text-xs uppercase tracking-[0.25em] text-ember">02</p>
                <h2 className="mt-4 font-display text-3xl text-ink">节制推荐</h2>
              </div>
              <p className="mt-3 font-body text-sm leading-7 text-black/65">
                每天只给有限卡片，鼓励认真阅读和明确反馈，避免无穷浏览带来的疲劳。
              </p>
            </article>
          </div>
        </section>
      </div>
    </Shell>
  );
}
