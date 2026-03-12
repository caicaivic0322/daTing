import React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DiscoverFeed } from "@/features/matching/components/discover-feed";

describe("DiscoverFeed", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("loads recommendation data for the current session", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({
        userId: "user-1",
        sessionToken: "session-user-1"
      })
    );

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        remainingCount: 12,
        items: [
          {
            userId: "user-2",
            name: "Lin",
            age: 27,
            city: "Shanghai",
            occupation: "Architect",
            summary: "喜欢慢跑、电影和周末短途旅行。"
          },
          {
            userId: "user-3",
            name: "Ming",
            age: 30,
            city: "Shanghai",
            occupation: "Teacher",
            summary: "喜欢阅读、做饭和稳定的生活节奏。"
          }
        ]
      })
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<DiscoverFeed />);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/recommendations?userId=user-1", expect.any(Object));
    });

    expect(await screen.findByText("Lin, 27")).toBeInTheDocument();
    expect(screen.getByText("今日剩余 12 次")).toBeInTheDocument();
    expect(screen.getByText("先看资料，再决定要不要继续认识。")).toBeInTheDocument();
    expect(screen.getByText("下一位：Ming")).toBeInTheDocument();
  });

  it("submits swipe actions and advances to the next card", async () => {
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
          remainingCount: 12,
          items: [
            {
              userId: "user-2",
              name: "Lin",
              age: 27,
              city: "Shanghai",
              occupation: "Architect",
              summary: "喜欢慢跑、电影和周末短途旅行。"
            },
            {
              userId: "user-3",
              name: "Ming",
              age: 30,
              city: "Shanghai",
              occupation: "Teacher",
              summary: "喜欢阅读、做饭和稳定的生活节奏。"
            }
          ]
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          createdMatch: true,
          remainingBrowseCount: 11
        })
      });

    vi.stubGlobal("fetch", fetchMock);

    render(<DiscoverFeed />);

    expect(await screen.findByText("Lin, 27")).toBeInTheDocument();
    expect(screen.getByText("右滑或点 ♥ 表示感兴趣，左滑表示先跳过。")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click((await screen.findAllByRole("button", { name: "感兴趣" }))[0]);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenNthCalledWith(
        2,
        "/api/swipes",
        expect.objectContaining({
          method: "POST"
        })
      );
    });

    expect(screen.getByText("已互相喜欢，聊天窗口已解锁。")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "查看匹配" })).toHaveAttribute("href", "/matches");
    expect(screen.getByText("Ming, 30")).toBeInTheDocument();
    expect(screen.getByText("今日剩余 11 次")).toBeInTheDocument();
  });

  it("shows a richer empty state when the daily recommendations are exhausted", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({
        userId: "user-1",
        sessionToken: "session-user-1"
      })
    );

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        remainingCount: 0,
        items: []
      })
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<DiscoverFeed />);

    expect(await screen.findByText("今日推荐已看完")).toBeInTheDocument();
    expect(screen.getByText("明天会继续为你准备最多 20 张新卡片，今晚可以先去看看已经互相喜欢的人。"))
      .toBeInTheDocument();
    expect(screen.getByRole("link", { name: "查看我的匹配" })).toHaveAttribute("href", "/matches");
  });
});
