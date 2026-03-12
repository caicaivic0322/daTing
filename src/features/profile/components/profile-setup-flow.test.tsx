import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ProfileSetupFlow } from "@/features/profile/components/profile-setup-flow";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push
  })
}));

describe("ProfileSetupFlow", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    push.mockReset();
  });

  it("walks through multiple profile questions and saves the selected answers with an uploaded avatar", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({
        userId: "user-1",
        sessionToken: "session-user-1"
      })
    );

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          profile: {
            userId: "user-1",
            nickname: "Wei",
            age: 29,
            gender: "male",
            city: "西安",
            isShaanxiLocal: false,
            heightCm: 178,
            occupation: "Product Designer",
            education: "Master",
            maritalStatus: "never_married",
            bio: "喜欢摄影、城市散步和认真聊天。"
          },
          preference: {
            userId: "user-1",
            preferredMinAge: 25,
            preferredMaxAge: 31,
            preferredCity: "西安",
            intent: "serious_relationship"
          },
          media: []
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          profile: {
            userId: "user-1",
            nickname: "Wei",
            age: 29,
            gender: "male",
            city: "咸阳",
            isShaanxiLocal: true,
            heightCm: 172,
            occupation: "工程师",
            education: "硕士",
            maritalStatus: "never_married",
            bio: "喜欢爬山、看展，也希望认真开始一段关系。"
          },
          preference: {
            userId: "user-1",
            preferredMinAge: 24,
            preferredMaxAge: 30,
            preferredCity: "西安",
            intent: "serious_relationship"
          },
          media: [
            {
              id: "media-user-1-avatar",
              userId: "user-1",
              url: "data:image/png;base64,avatar-data",
              sortOrder: 0
            }
          ]
        })
      });

    vi.stubGlobal("fetch", fetchMock);

    class MockFileReader {
      result = "data:image/png;base64,avatar-data";
      onload: null | (() => void) = null;

      readAsDataURL() {
        this.onload?.();
      }
    }

    vi.stubGlobal("FileReader", MockFileReader as unknown as typeof FileReader);

    render(<ProfileSetupFlow />);

    expect(await screen.findByText("你现在常住在陕西哪个城市？")).toBeInTheDocument();
    expect(screen.getByText("完成这些问题后，我们就能开始给你推荐更合适的人。"))
      .toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "咸阳" }));
    await user.click(screen.getByRole("button", { name: "下一题" }));

    await user.click(screen.getByRole("button", { name: "陕西本地人" }));
    await user.click(screen.getByRole("button", { name: "下一题" }));

    await user.click(screen.getByRole("button", { name: "170-175 cm" }));
    await user.click(screen.getByRole("button", { name: "下一题" }));

    await user.click(screen.getByRole("button", { name: "工程师 / 技术" }));
    await user.click(screen.getByRole("button", { name: "下一题" }));

    await user.click(screen.getByRole("button", { name: "硕士" }));
    await user.click(screen.getByRole("button", { name: "下一题" }));

    await user.click(screen.getByRole("button", { name: "未婚" }));
    await user.click(screen.getByRole("button", { name: "下一题" }));

    await user.click(screen.getByRole("button", { name: "24-30 岁" }));
    await user.click(screen.getByRole("button", { name: "下一题" }));

    await user.click(screen.getByRole("button", { name: "西安" }));
    await user.click(screen.getByRole("button", { name: "下一题" }));

    await user.click(screen.getByRole("button", { name: "认真交往" }));
    await user.click(screen.getByRole("button", { name: "下一题" }));

    await user.clear(screen.getByLabelText("自我介绍"));
    await user.type(screen.getByLabelText("自我介绍"), "喜欢爬山、看展，也希望认真开始一段关系。");
    await user.click(screen.getByRole("button", { name: "下一题" }));

    const file = new File(["avatar"], "avatar.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("上传头像"), file);
    expect(screen.getByAltText("头像预览")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "保存并进入推荐页" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenNthCalledWith(
        2,
        "/api/profile",
        expect.objectContaining({
          method: "POST"
        })
      );
    });

    const secondCall = fetchMock.mock.calls[1];
    const body = JSON.parse(String(secondCall?.[1]?.body));

    expect(body.profile.city).toBe("咸阳");
    expect(body.profile.isShaanxiLocal).toBe(true);
    expect(body.profile.heightCm).toBe(172);
    expect(body.profile.occupation).toBe("工程师");
    expect(body.profile.education).toBe("硕士");
    expect(body.profile.maritalStatus).toBe("never_married");
    expect(body.profile.bio).toBe("喜欢爬山、看展，也希望认真开始一段关系。");
    expect(body.preference.preferredMinAge).toBe(24);
    expect(body.preference.preferredMaxAge).toBe(30);
    expect(body.preference.preferredCity).toBe("西安");
    expect(body.preference.intent).toBe("serious_relationship");
    expect(body.media).toHaveLength(1);

    expect(screen.getByText("资料已保存，开始进入推荐页。")).toBeInTheDocument();
    expect(push).toHaveBeenCalledWith("/discover");
  });
});
