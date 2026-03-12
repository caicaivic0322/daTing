import React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MatchList } from "@/features/chat/components/match-list";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push
  })
}));

describe("MatchList", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
    localStorage.clear();
    push.mockReset();
  });

  it("loads matches for the current user and opens the selected chat", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({ userId: "user-1", sessionToken: "session-user-1" })
    );

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "match-1",
            unreadCount: 1,
            lastMessagePreview: "你好，很高兴认识你。",
            lastMessageSenderUserId: "user-2",
            lastMessageAt: "2026-03-12T10:00:00.000Z",
            otherUser: {
              userId: "user-2",
              name: "Lin",
              age: 27,
              city: "Shanghai",
              occupation: "Architect",
              summary: "喜欢慢跑、电影和周末短途旅行。"
            }
          }
        ]
      })
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<MatchList />);

    expect(await screen.findByText("Lin, 27")).toBeInTheDocument();
    expect(screen.getByText("当前匹配 1 位")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "返回推荐页" })).toHaveAttribute("href", "/discover");
    expect(screen.getByText("1 条未读")).toBeInTheDocument();
    expect(screen.getByText("Lin: 你好，很高兴认识你。")).toBeInTheDocument();
    expect(screen.getByText("18:00")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "打开 Lin 的聊天" }));

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith("/chat/match-1");
    });
  });

  it("shows unread matches before already-read matches", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({ userId: "user-1", sessionToken: "session-user-1" })
    );

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "match-older",
            unreadCount: 0,
            lastMessagePreview: "改天一起喝咖啡。",
            lastMessageSenderUserId: "user-1",
            lastMessageAt: "2026-03-12T09:50:00.000Z",
            otherUser: {
              userId: "user-3",
              name: "Ming",
              age: 30,
              city: "Shanghai",
              occupation: "Teacher",
              summary: "喜欢阅读、做饭和稳定的生活节奏。"
            }
          },
          {
            id: "match-unread",
            unreadCount: 2,
            lastMessagePreview: "晚上有空聊聊吗？",
            lastMessageSenderUserId: "user-2",
            lastMessageAt: "2026-03-12T10:10:00.000Z",
            otherUser: {
              userId: "user-2",
              name: "Lin",
              age: 27,
              city: "Shanghai",
              occupation: "Architect",
              summary: "喜欢慢跑、电影和周末短途旅行。"
            }
          }
        ]
      })
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<MatchList />);

    const titles = await screen.findAllByRole("heading", { level: 2 });

    expect(titles[0]).toHaveTextContent("Lin, 27");
    expect(titles[1]).toHaveTextContent("Ming, 30");
    expect(screen.getByText("Lin: 晚上有空聊聊吗？")).toBeInTheDocument();
    expect(screen.getByText("你: 改天一起喝咖啡。")).toBeInTheDocument();
  });

  it("sorts matches with the same unread status by latest message time, with empty timestamps last", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({ userId: "user-1", sessionToken: "session-user-1" })
    );

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "match-no-time",
            unreadCount: 0,
            lastMessagePreview: "以后再约。",
            lastMessageSenderUserId: "user-4",
            otherUser: {
              userId: "user-4",
              name: "Qiao",
              age: 26,
              city: "Suzhou",
              occupation: "Brand Strategist",
              summary: "喜欢展览、爵士乐和沿街小店。"
            }
          },
          {
            id: "match-old",
            unreadCount: 0,
            lastMessagePreview: "周末聊。",
            lastMessageSenderUserId: "user-3",
            lastMessageAt: "2026-03-11T10:00:00.000Z",
            otherUser: {
              userId: "user-3",
              name: "Ming",
              age: 30,
              city: "Shanghai",
              occupation: "Teacher",
              summary: "喜欢阅读、做饭和稳定的生活节奏。"
            }
          },
          {
            id: "match-new",
            unreadCount: 0,
            lastMessagePreview: "今晚见。",
            lastMessageSenderUserId: "user-2",
            lastMessageAt: "2026-03-12T10:00:00.000Z",
            otherUser: {
              userId: "user-2",
              name: "Lin",
              age: 27,
              city: "Shanghai",
              occupation: "Architect",
              summary: "喜欢慢跑、电影和周末短途旅行。"
            }
          }
        ]
      })
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<MatchList />);

    const titles = await screen.findAllByRole("heading", { level: 2 });

    expect(titles[0]).toHaveTextContent("Lin, 27");
    expect(titles[1]).toHaveTextContent("Ming, 30");
    expect(titles[2]).toHaveTextContent("Qiao, 26");
  });

  it("formats message timestamps based on recency", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-12T12:00:00+08:00"));

    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({ userId: "user-1", sessionToken: "session-user-1" })
    );

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "match-today",
            unreadCount: 1,
            lastMessagePreview: "今晚见。",
            lastMessageSenderUserId: "user-2",
            lastMessageAt: "2026-03-12T10:00:00.000Z",
            otherUser: {
              userId: "user-2",
              name: "Lin",
              age: 27,
              city: "Shanghai",
              occupation: "Architect",
              summary: "喜欢慢跑、电影和周末短途旅行。"
            }
          },
          {
            id: "match-this-year",
            unreadCount: 0,
            lastMessagePreview: "周末可以去看展。",
            lastMessageSenderUserId: "user-3",
            lastMessageAt: "2026-02-11T10:00:00.000Z",
            otherUser: {
              userId: "user-3",
              name: "Ming",
              age: 30,
              city: "Shanghai",
              occupation: "Teacher",
              summary: "喜欢阅读、做饭和稳定的生活节奏。"
            }
          },
          {
            id: "match-last-year",
            unreadCount: 0,
            lastMessagePreview: "新年快乐。",
            lastMessageSenderUserId: "user-4",
            lastMessageAt: "2025-12-31T10:00:00.000Z",
            otherUser: {
              userId: "user-4",
              name: "Qiao",
              age: 26,
              city: "Suzhou",
              occupation: "Brand Strategist",
              summary: "喜欢展览、爵士乐和沿街小店。"
            }
          }
        ]
      })
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<MatchList />);

    await vi.runAllTimersAsync();

    expect(screen.getAllByText("18:00")).toHaveLength(1);
    expect(screen.getByText("2月11日")).toBeInTheDocument();
    expect(screen.getByText("2025/12/31")).toBeInTheDocument();
  });

  it("hides the message time when the latest message has no timestamp", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({ userId: "user-1", sessionToken: "session-user-1" })
    );

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "match-1",
            unreadCount: 1,
            lastMessagePreview: "晚点再聊。",
            lastMessageSenderUserId: "user-2",
            otherUser: {
              userId: "user-2",
              name: "Lin",
              age: 27,
              city: "Shanghai",
              occupation: "Architect",
              summary: "喜欢慢跑、电影和周末短途旅行。"
            }
          }
        ]
      })
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<MatchList />);

    expect(await screen.findByText("Lin: 晚点再聊。")).toBeInTheDocument();
    expect(screen.queryByText(/^\d{1,2}:\d{2}$/)).not.toBeInTheDocument();
  });

  it("hides the preview row when there is no latest message preview", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({ userId: "user-1", sessionToken: "session-user-1" })
    );

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "match-1",
            unreadCount: 1,
            lastMessageAt: "2026-03-12T10:00:00.000Z",
            otherUser: {
              userId: "user-2",
              name: "Lin",
              age: 27,
              city: "Shanghai",
              occupation: "Architect",
              summary: "喜欢慢跑、电影和周末短途旅行。"
            }
          }
        ]
      })
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<MatchList />);

    expect(await screen.findByText("Lin, 27")).toBeInTheDocument();
    expect(screen.queryByText("18:00")).not.toBeInTheDocument();
    expect(screen.queryByText(/Lin:/)).not.toBeInTheDocument();
  });

  it("hides the unread badge when the unread count is zero", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({ userId: "user-1", sessionToken: "session-user-1" })
    );

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "match-1",
            unreadCount: 0,
            lastMessagePreview: "收到。",
            lastMessageSenderUserId: "user-1",
            lastMessageAt: "2026-03-12T10:00:00.000Z",
            otherUser: {
              userId: "user-2",
              name: "Lin",
              age: 27,
              city: "Shanghai",
              occupation: "Architect",
              summary: "喜欢慢跑、电影和周末短途旅行。"
            }
          }
        ]
      })
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<MatchList />);

    expect(await screen.findByText("你: 收到。")).toBeInTheDocument();
    expect(screen.queryByText(/条未读/)).not.toBeInTheDocument();
  });

  it("shows an error state when the user is not logged in", async () => {
    render(<MatchList />);

    expect(await screen.findByText("请先登录后查看匹配。")).toBeInTheDocument();
  });

  it("shows an empty-state action back to discover when there are no matches", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({ userId: "user-1", sessionToken: "session-user-1" })
    );

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: []
      })
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<MatchList />);

    expect(await screen.findByText("暂时还没有新的互相喜欢。")).toBeInTheDocument();
    expect(screen.getByText("继续浏览今日卡片，遇到互相感兴趣的人后，这里就会出现可开始聊天的新匹配。"))
      .toBeInTheDocument();
    expect(screen.getByRole("link", { name: "去推荐页看看" })).toHaveAttribute("href", "/discover");
  });

  it("opens chat when the user clicks the match card body", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({ userId: "user-1", sessionToken: "session-user-1" })
    );

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "match-1",
            unreadCount: 1,
            lastMessagePreview: "周末见面吧。",
            lastMessageSenderUserId: "user-2",
            lastMessageAt: "2026-03-12T10:00:00.000Z",
            otherUser: {
              userId: "user-2",
              name: "Lin",
              age: 27,
              city: "Shanghai",
              occupation: "Architect",
              summary: "喜欢慢跑、电影和周末短途旅行。"
            }
          }
        ]
      })
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<MatchList />);

    const user = userEvent.setup();
    await user.click(await screen.findByTestId("match-card-match-1"));

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith("/chat/match-1");
    });
  });

  it("sanitizes newlines and keeps the preview on a single truncated line", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({ userId: "user-1", sessionToken: "session-user-1" })
    );

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "match-1",
            unreadCount: 1,
            lastMessagePreview: "第一行\n第二行   第三行",
            lastMessageSenderUserId: "user-2",
            lastMessageAt: "2026-03-12T10:00:00.000Z",
            otherUser: {
              userId: "user-2",
              name: "Lin",
              age: 27,
              city: "Shanghai",
              occupation: "Architect",
              summary: "喜欢慢跑、电影和周末短途旅行。"
            }
          }
        ]
      })
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<MatchList />);

    const preview = await screen.findByTestId("match-preview-match-1");

    expect(preview).toHaveTextContent("Lin: 第一行 第二行 第三行");
    expect(preview).toHaveClass("truncate");
    expect(preview.textContent).not.toContain("\n");
  });
});
