import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QuestionStep } from "@/features/profile/components/question-step";

describe("QuestionStep", () => {
  it("renders one question at a time with progress copy", () => {
    render(
      <QuestionStep
        currentStep={2}
        totalSteps={6}
        question="你目前居住在哪个城区？"
        hint="用于优先推荐附近的人"
      />
    );

    expect(screen.getByText("Step 2 / 6")).toBeInTheDocument();
    expect(screen.getByText("你目前居住在哪个城区？")).toBeInTheDocument();
    expect(screen.getByText("用于优先推荐附近的人")).toBeInTheDocument();
  });
});
