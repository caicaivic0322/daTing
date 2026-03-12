import { afterEach, describe, expect, it, vi } from "vitest";

describe("repository adapter", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("falls back to the mock repository when DATABASE_URL is missing", async () => {
    vi.stubEnv("DATABASE_URL", "");

    const { getRepositoryKind } = await import("@/lib/server/repository-adapter");

    expect(getRepositoryKind()).toBe("mock");
  });

  it("switches to prisma repository when DATABASE_URL is present", async () => {
    vi.stubEnv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/dating_local");

    const { getRepositoryKind } = await import("@/lib/server/repository-adapter");

    expect(getRepositoryKind()).toBe("prisma");
  });
});
