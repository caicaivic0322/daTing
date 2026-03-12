import Link from "next/link";

import { Shell } from "@/components/ui/shell";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <Shell
      eyebrow="Auth"
      title="先快速登录，再开始认真认识人"
      description="第一次使用只需要手机号。登录后我们会带你进入资料问答，完成后就能开始看今日推荐。"
      aside={
        <div className="space-y-5">
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
            <p className="font-body text-xs uppercase tracking-[0.3em] text-blush">What Happens Next</p>
            <ol className="mt-4 space-y-3 font-body text-sm text-sand/80">
              <li>输入手机号并获取验证码</li>
              <li>验证成功后进入资料问答</li>
              <li>完成资料后开始今日推荐</li>
            </ol>
          </div>
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 font-body text-sm leading-6 text-sand/80">
            我们先只收集登录所需的最少信息。头像、偏好和自我介绍都会在后面的引导里一步步完成。
          </div>
          <Link className="mt-auto inline-flex rounded-full border border-white/15 px-4 py-3 font-body text-sm" href="/">
            返回首页
          </Link>
        </div>
      }
    >
      <LoginForm />
    </Shell>
  );
}
