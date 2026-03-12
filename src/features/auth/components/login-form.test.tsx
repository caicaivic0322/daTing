import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LoginForm } from "@/features/auth/components/login-form";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push
  })
}));

describe("LoginForm", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    push.mockReset();
  });

  it("requests a verification code and saves a session after verify", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ok: true, code: "123456" })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          ok: true,
          sessionToken: "session-user-1",
          user: { id: "user-1", phone: "13800000001" }
        })
      });

    vi.stubGlobal("fetch", fetchMock);

    render(<LoginForm />);

    expect(screen.getByText("30 秒完成登录，接着进入资料问答。")).toBeInTheDocument();
    expect(screen.getByText("我们只会用手机号确认你的登录身份，不会公开展示。"))
      .toBeInTheDocument();

    await user.type(screen.getByLabelText("手机号"), "13800000001");
    await user.click(screen.getByRole("button", { name: "获取验证码" }));

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/api/auth/send-code",
      expect.objectContaining({ method: "POST" })
    );

    await user.type(screen.getByPlaceholderText("验证码"), "123456");
    await user.click(screen.getByRole("button", { name: "登录并继续" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenNthCalledWith(
        2,
        "/api/auth/verify-code",
        expect.objectContaining({ method: "POST" })
      );
    });

    expect(localStorage.getItem("dating-local-session")).toContain("user-1");
    expect(push).toHaveBeenCalledWith("/profile/setup");
  });
});
