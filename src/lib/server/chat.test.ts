import { beforeEach, describe, expect, it } from "vitest";

import { createMockStore } from "@/lib/server/mock-store";

describe("mock store chat flow", () => {
  beforeEach(() => {
    createMockStore({ reset: true });
  });

  it("blocks sending messages for unmatched users", () => {
    const store = createMockStore();

    expect(() =>
      store.createMessage({
        matchId: "missing-match",
        senderUserId: "user-1",
        content: "你好"
      })
    ).toThrow("Match not found");
  });

  it("enforces the ten-message daily limit", () => {
    const store = createMockStore();

    store.recordSwipe({ actorUserId: "user-1", targetUserId: "user-2", action: "like" });
    const swipeResult = store.recordSwipe({ actorUserId: "user-2", targetUserId: "user-1", action: "like" });

    if (!swipeResult.matchId) {
      throw new Error("Expected a match to be created");
    }

    store.setDailyUsage("user-1", { browseCount: 0, messageCount: 10 });

    expect(() =>
      store.createMessage({
        matchId: swipeResult.matchId,
        senderUserId: "user-1",
        content: "还在吗？"
      })
    ).toThrow("Daily message limit reached");
  });

  it("tracks unread counts and clears them when the chat is opened", () => {
    const store = createMockStore();

    store.recordSwipe({ actorUserId: "user-1", targetUserId: "user-2", action: "like" });
    const swipeResult = store.recordSwipe({ actorUserId: "user-2", targetUserId: "user-1", action: "like" });

    if (!swipeResult.matchId) {
      throw new Error("Expected a match to be created");
    }

    store.createMessage({
      matchId: swipeResult.matchId,
      senderUserId: "user-2",
      content: "晚上好，今天过得怎么样？"
    });

    const beforeOpen = store.listMatches("user-1")[0];
    expect(beforeOpen.unreadCount).toBe(1);
    expect(beforeOpen.lastMessagePreview).toBe("晚上好，今天过得怎么样？");
    expect(beforeOpen.lastMessageAt).toBeTruthy();

    store.listMessages(swipeResult.matchId, "user-1");

    const afterOpen = store.listMatches("user-1")[0];
    expect(afterOpen.unreadCount).toBe(0);

    store.createMessage({
      matchId: swipeResult.matchId,
      senderUserId: "user-1",
      content: "还不错，你呢？"
    });

    const otherSide = store.listMatches("user-2")[0];
    expect(otherSide.unreadCount).toBe(1);
    expect(otherSide.lastMessagePreview).toBe("还不错，你呢？");
  });
});
