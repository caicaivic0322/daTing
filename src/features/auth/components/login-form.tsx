"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";

import { writeClientSession } from "@/lib/session";
import { apiRequest } from "@/services/api-client";

type VerifyCodeResponse = {
  ok: true;
  sessionToken: string;
  user: {
    id: string;
    phone: string;
  };
};

export function LoginForm() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("输入手机号后获取验证码。");
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSendCode() {
    if (!phone.trim()) {
      setMessage("请先输入手机号。");
      return;
    }

    setIsSendingCode(true);
    try {
      const result = await apiRequest<{ ok: true; code: string }>("/api/auth/send-code", {
        method: "POST",
        body: { phone }
      });
      setMessage(`验证码已发送，当前演示码为 ${result.code}。`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "发送失败");
    } finally {
      setIsSendingCode(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!phone.trim() || !code.trim()) {
      setMessage("请输入手机号和验证码。");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiRequest<VerifyCodeResponse>("/api/auth/verify-code", {
        method: "POST",
        body: { phone, code }
      });

      writeClientSession({
        userId: result.user.id,
        sessionToken: result.sessionToken
      });

      setMessage("登录成功，正在进入资料填写。");
      startTransition(() => {
        router.push("/profile/setup");
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "登录失败");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-5 rounded-[1.75rem] border border-black/10 bg-white p-6" onSubmit={handleSubmit}>
      <div className="rounded-[1.5rem] border border-[#edd8cf] bg-[#fff7f1] p-4">
        <p className="font-body text-sm font-semibold text-ink">30 秒完成登录，接着进入资料问答。</p>
        <p className="mt-2 font-body text-sm leading-6 text-black/60">
          我们只会用手机号确认你的登录身份，不会公开展示。
        </p>
      </div>
      <div className="space-y-2">
        <label className="font-body text-xs uppercase tracking-[0.24em] text-black/55" htmlFor="phone">
          手机号
        </label>
        <input
          aria-label="手机号"
          className="w-full rounded-2xl border border-black/10 bg-[#fffaf5] px-4 py-4 outline-none transition focus:border-ember"
          id="phone"
          name="phone"
          onChange={(event) => setPhone(event.target.value)}
          placeholder="请输入手机号"
          type="tel"
          value={phone}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <input
          className="w-full rounded-2xl border border-black/10 bg-[#fffaf5] px-4 py-4 outline-none transition focus:border-ember"
          name="code"
          onChange={(event) => setCode(event.target.value)}
          placeholder="验证码"
          type="text"
          value={code}
        />
        <button
          className="rounded-full border border-ember px-5 py-3 font-body text-sm font-semibold text-ember transition hover:bg-ember hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSendingCode}
          type="button"
          onClick={handleSendCode}
        >
          {isSendingCode ? "发送中..." : "获取验证码"}
        </button>
      </div>
      <div className="grid gap-3 rounded-[1.5rem] border border-black/10 bg-[#fffaf5] p-4 font-body text-sm text-black/60 sm:grid-cols-3">
        <div>
          <p className="font-semibold text-ink">第 1 步</p>
          <p className="mt-1 leading-6">登录</p>
        </div>
        <div>
          <p className="font-semibold text-ink">第 2 步</p>
          <p className="mt-1 leading-6">完成资料问答</p>
        </div>
        <div>
          <p className="font-semibold text-ink">第 3 步</p>
          <p className="mt-1 leading-6">开始今日推荐</p>
        </div>
      </div>
      <p className="rounded-2xl bg-[#f8efe8] px-4 py-3 font-body text-sm text-ember">{message}</p>
      <button
        className="w-full rounded-full bg-ink px-5 py-4 font-body text-sm font-semibold text-sand transition hover:bg-pine disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "登录中..." : "登录并继续"}
      </button>
    </form>
  );
}
