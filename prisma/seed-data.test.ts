import { describe, expect, it } from "vitest";

import { seedUsers, seedProfiles, seedPreferences } from "./seed-data";

describe("seed data", () => {
  it("includes the demo phone login accounts used by the app", () => {
    expect(seedUsers).toHaveLength(4);
    expect(seedUsers.map((user) => user.phone)).toEqual([
      "13800000001",
      "13800000002",
      "13800000003",
      "13800000004"
    ]);
  });

  it("keeps profiles and preferences aligned by user id", () => {
    expect(seedProfiles).toHaveLength(seedPreferences.length);
    expect(seedProfiles.every((profile) => seedPreferences.some((preference) => preference.userId === profile.userId))).toBe(true);
  });
});
