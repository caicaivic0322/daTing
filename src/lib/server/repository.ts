import type { Preference, Profile, ProfileMedia, SwipeAction } from "@/lib/types";

export type RepositoryKind = "mock" | "prisma";

export type MatchListItem = {
  id: string;
  unreadCount?: number;
  lastMessagePreview?: string;
  lastMessageSenderUserId?: string;
  lastMessageAt?: string;
  otherUser: {
    userId: string;
    name: string;
    age: number;
    city: string;
    occupation: string;
    summary: string;
  };
};

export interface AppRepository {
  sendCode(phone: string): Promise<{ phone: string; code: string; expiresInSeconds: number }>;
  verifyCode(phone: string, code: string): Promise<{
    user: { id: string; phone: string; authStatus: string; createdAt: string };
    sessionToken: string;
  }>;
  getProfile(userId: string): Promise<{
    profile: Profile;
    preference: Preference;
    media: ProfileMedia[];
  }>;
  saveProfile(input: { profile: Profile; preference: Preference; media?: ProfileMedia[] }): Promise<{
    profile: Profile;
    preference: Preference;
    media: ProfileMedia[];
  }>;
  getRecommendations(userId: string): Promise<{
    remainingCount: number;
    items: Array<{
      userId: string;
      name: string;
      age: number;
      city: string;
      occupation: string;
      summary: string;
    }>;
  }>;
  recordSwipe(input: { actorUserId: string; targetUserId: string; action: SwipeAction }): Promise<{
    swipe: unknown;
    createdMatch: boolean;
    matchId: string | null;
    remainingBrowseCount: number;
  }>;
  listMatches(userId: string): Promise<MatchListItem[]>;
  getMatch(matchId: string, requesterUserId?: string): Promise<MatchListItem>;
  listMessages(matchId: string, requesterUserId?: string): Promise<Array<{
    id: string;
    matchId: string;
    senderUserId: string;
    content: string;
    createdAt: string;
  }>>;
  createMessage(input: { matchId: string; senderUserId: string; content: string }): Promise<{
    message: {
      id: string;
      matchId: string;
      senderUserId: string;
      content: string;
      createdAt: string;
    };
    remainingMessageCount: number;
  }>;
  getLimits(): Promise<{ browsePerDay: number; messagesPerDay: number }>;
}
