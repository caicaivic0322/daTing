import { createMockStore } from "@/lib/server/mock-store";
import { prismaRepository } from "@/lib/server/prisma-repository";
import type { AppRepository, RepositoryKind } from "@/lib/server/repository";

export function getRepositoryKind(): RepositoryKind {
  return process.env.DATABASE_URL ? "prisma" : "mock";
}

function createMockRepository(): AppRepository {
  const store = createMockStore();

  return {
    async sendCode(phone) {
      return store.sendCode(phone);
    },
    async verifyCode(phone, code) {
      return store.verifyCode(phone, code);
    },
    async getProfile(userId) {
      return store.getProfile(userId);
    },
    async saveProfile(input) {
      return store.saveProfile(input);
    },
    async getRecommendations(userId) {
      return store.getRecommendations(userId);
    },
    async recordSwipe(input) {
      return store.recordSwipe(input);
    },
    async listMatches(userId) {
      return store.listMatches(userId);
    },
    async getMatch(matchId, requesterUserId) {
      const userId = requesterUserId;

      if (!userId) {
        throw new Error("userId is required");
      }

      const match = store.listMatches(userId).find((item) => item.id === matchId);

      if (!match) {
        throw new Error("Match not found");
      }

      return match;
    },
    async listMessages(matchId, requesterUserId) {
      return store.listMessages(matchId, requesterUserId);
    },
    async createMessage(input) {
      return store.createMessage(input);
    },
    async getLimits() {
      return store.getLimits();
    }
  };
}

export function getRepository(): AppRepository {
  return getRepositoryKind() === "prisma" ? prismaRepository : createMockRepository();
}
