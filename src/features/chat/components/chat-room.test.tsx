import React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ChatRoom } from "@/features/chat/components/chat-room";

describe("ChatRoom", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("loads messages and sends a new message through the API", async () => {
    localStorage.setItem(
      "dating-local-session",
      JSON.stringify({ userId: "user-1", sessionToken: "session-user-1" })
    );

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          item: {
            id: "match-1",
            otherUser: {
              userId: "user-2",
              name: "Lin",
              age: 27,
              city: "Shanghai",
              occupation: "Architect",
              summary: "喜欢慢跑、电影和周末短途旅行。"
            }
          }
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [
            {
              id: "message-1",
              matchId: "match-1",
              senderUserId: "user-2",
              content: "你好，很高兴认识你。",
              createdAt: "2026-03-12T10:00:00.000Z"
            }
          ]
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          remainingMessageCount: 8,
          message: {
            id: "message-2",
            matchId: "match-1",
            senderUserId: "user-1",
            content: "你好，我也很高兴。",
            createdAt: "2026-03-12T10:01:00.000Z"
          }
        })
      });

    vi.stubGlobal("fetch", fetchMock);

    render(<ChatRoom matchId="match-1" title="Matched Chat" />);

    expect(await screen.findByText("Lin")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "返回匹配列表" })).toHaveAttribute("href", "/matches");
    expect(screen.getByText("互相喜欢后才开启聊天，每天最多发送 10 条消息。")).toBeInTheDocument();
    expect(screen.getByText("Shanghai · Architect")).toBeInTheDocument();
    expect(screen.getByText("18:00")).toBeInTheDocument();
    expect(await screen.findByText("你好，很高兴认识你。")).toBeInTheDocument();
    expect(screen.getByTestId("message-other-message-1")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.type(screen.getByPlaceholderText("输入今天想说的话"), "你好，我也很高兴。");
    await user.click(screen.getByRole("button", { name: "发送" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenNthCalledWith(
        3,
        "/api/matches/match-1/messages",
        expect.objectContaining({ method: "POST" })
      );
    });

    expect(screen.getByText("你好，我也很高兴。")).toBeInTheDocument();
    expect(screen.getByTestId("message-self-message-2")).toBeInTheDocument();
    expect(screen.getByText("今日还可发送 8 条")).toBeInTheDocument();
  });
});
