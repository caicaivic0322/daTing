import { describe, expect, it } from "vitest";

import {
  BROWSE_LIMIT_PER_DAY,
  MESSAGE_LIMIT_PER_DAY,
  getRemainingBrowseCount,
  getRemainingMessageCount,
  isBrowseAllowed,
  isMessageAllowed
} from "@/lib/domain/quotas";

describe("quota rules", () => {
  it("stops browse actions after twenty cards", () => {
    expect(BROWSE_LIMIT_PER_DAY).toBe(20);
    expect(isBrowseAllowed(19)).toBe(true);
    expect(isBrowseAllowed(20)).toBe(false);
    expect(getRemainingBrowseCount(7)).toBe(13);
  });

  it("stops messages after ten sends", () => {
    expect(MESSAGE_LIMIT_PER_DAY).toBe(10);
    expect(isMessageAllowed(9)).toBe(true);
    expect(isMessageAllowed(10)).toBe(false);
    expect(getRemainingMessageCount(4)).toBe(6);
  });

  it("never returns a negative remaining count", () => {
    expect(getRemainingBrowseCount(28)).toBe(0);
    expect(getRemainingMessageCount(99)).toBe(0);
  });
});
