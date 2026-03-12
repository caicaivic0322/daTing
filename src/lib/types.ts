export type Gender = "male" | "female";

export type AuthStatus = "pending" | "verified";
export type SwipeAction = "like" | "pass";
export type MatchStatus = "active";

export type User = {
  id: string;
  phone: string;
  authStatus: AuthStatus;
  createdAt: string;
};

export type Profile = {
  userId: string;
  nickname: string;
  age: number;
  gender: Gender;
  city: string;
  isShaanxiLocal?: boolean;
  heightCm?: number;
  occupation: string;
  education: string;
  maritalStatus?: string;
  bio: string;
};

export type Preference = {
  userId: string;
  preferredMinAge: number;
  preferredMaxAge: number;
  preferredCity?: string;
  intent: string;
};

export type ProfileMedia = {
  id: string;
  userId: string;
  url: string;
  sortOrder: number;
};

export type Swipe = {
  id: string;
  actorUserId: string;
  targetUserId: string;
  action: SwipeAction;
  createdAt: string;
};

export type Match = {
  id: string;
  userAId: string;
  userBId: string;
  matchedAt: string;
  status: MatchStatus;
};

export type MatchReadState = {
  matchId: string;
  userId: string;
  lastReadAt?: string;
};

export type Message = {
  id: string;
  matchId: string;
  senderUserId: string;
  content: string;
  createdAt: string;
};

export type DailyUsage = {
  userId: string;
  usageDate: string;
  browseCount: number;
  messageCount: number;
};

export type AuthCodeEntry = {
  phone: string;
  code: string;
  expiresAt: string;
};

export type RecommendationItem = {
  userId: string;
  name: string;
  age: number;
  city: string;
  occupation: string;
  summary: string;
};
