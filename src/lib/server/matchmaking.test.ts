import { beforeEach, describe, expect, it } from "vitest";

import { createMockStore } from "@/lib/server/mock-store";

describe("mock store matching flow", () => {
  beforeEach(() => {
    createMockStore({ reset: true });
  });

  it("creates a match when two users like each other", () => {
    const store = createMockStore();

    const firstSwipe = store.recordSwipe({
      actorUserId: "user-1",
      targetUserId: "user-2",
      action: "like"
    });

    expect(firstSwipe.createdMatch).toBe(false);
    expect(store.listMatches("user-1")).toHaveLength(0);

    const secondSwipe = store.recordSwipe({
      actorUserId: "user-2",
      targetUserId: "user-1",
      action: "like"
    });

    expect(secondSwipe.createdMatch).toBe(true);
    expect(store.listMatches("user-1")).toHaveLength(1);
    expect(store.listMatches("user-2")).toHaveLength(1);
  });

  it("caps daily recommendations at twenty browse actions", () => {
    const store = createMockStore();

    store.setDailyUsage("user-1", { browseCount: 20, messageCount: 0 });

    const feed = store.getRecommendations("user-1");

    expect(feed.remainingCount).toBe(0);
    expect(feed.items).toHaveLength(0);
  });
});
