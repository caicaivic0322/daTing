import Link from "next/link";

import { Shell } from "@/components/ui/shell";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <Shell
      eyebrow="Auth"
      title="进入 DaTing"
      description="用手机号继续，先完成进入前的确认。"
      aside={
        <div className="space-y-5">
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
            <p className="font-body text-xs uppercase tracking-[0.3em] text-blush">Why Login First</p>
            <p className="mt-4 font-body text-sm leading-6 text-sand/80">
              先登录，再填写资料和浏览推荐。
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 font-body text-sm leading-6 text-sand/80">
            不需要一开始就写很长的资料。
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
