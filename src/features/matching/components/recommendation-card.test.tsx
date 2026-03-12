import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RecommendationCard, resolveSwipeAction } from "@/features/matching/components/recommendation-card";

describe("RecommendationCard", () => {
  it("shows profile summary and remaining browse quota", () => {
    render(
      <RecommendationCard
        profile={{
          name: "Lin",
          age: 27,
          city: "Shanghai",
          occupation: "Architect",
          summary: "喜欢慢跑、电影和周末短途旅行。"
        }}
        remainingCount={12}
      />
    );

    expect(screen.getByText("Lin, 27")).toBeInTheDocument();
    expect(screen.getAllByText("Shanghai").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Architect").length).toBeGreaterThan(0);
    expect(screen.getByText("今日剩余 12 次")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "不感兴趣" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "感兴趣" })).toBeInTheDocument();
  });

  it("resolves swipe intent from horizontal drag distance", () => {
    expect(resolveSwipeAction(150)).toBe("like");
    expect(resolveSwipeAction(-150)).toBe("pass");
    expect(resolveSwipeAction(40)).toBeNull();
  });

  it("shows direction feedback while dragging", () => {
    render(
      <RecommendationCard
        profile={{
          name: "Lin",
          age: 27,
          city: "Shanghai",
          occupation: "Architect",
          summary: "喜欢慢跑、电影和周末短途旅行。"
        }}
        remainingCount={12}
        dragOffsetX={150}
      />
    );

    expect(screen.getByText("LIKE")).toBeInTheDocument();
  });
});
