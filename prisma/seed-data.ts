import { AuthStatus, Gender, MatchStatus, SwipeAction } from "@prisma/client";

export const seedUsers = [
  { id: "user-1", phone: "13800000001", authStatus: AuthStatus.verified },
  { id: "user-2", phone: "13800000002", authStatus: AuthStatus.verified },
  { id: "user-3", phone: "13800000003", authStatus: AuthStatus.verified },
  { id: "user-4", phone: "13800000004", authStatus: AuthStatus.verified }
];

export const seedProfiles = [
  { userId: "user-1", nickname: "Wei", age: 29, gender: Gender.male, city: "西安", isShaanxiLocal: true, heightCm: 178, occupation: "产品经理", education: "硕士", maritalStatus: "never_married", bio: "喜欢摄影、城市散步和认真聊天。" },
  { userId: "user-2", nickname: "Lin", age: 27, gender: Gender.female, city: "西安", isShaanxiLocal: true, heightCm: 165, occupation: "建筑设计师", education: "本科", maritalStatus: "never_married", bio: "喜欢慢跑、电影和周末短途旅行。" },
  { userId: "user-3", nickname: "Ming", age: 30, gender: Gender.female, city: "咸阳", isShaanxiLocal: true, heightCm: 168, occupation: "教师", education: "硕士", maritalStatus: "never_married", bio: "喜欢阅读、做饭和稳定的生活节奏。" },
  { userId: "user-4", nickname: "Qiao", age: 26, gender: Gender.female, city: "渭南", isShaanxiLocal: false, heightCm: 166, occupation: "品牌策划", education: "本科", maritalStatus: "never_married", bio: "喜欢展览、爵士乐和沿街小店。" }
];

export const seedPreferences = [
  { userId: "user-1", preferredMinAge: 25, preferredMaxAge: 31, preferredCity: "西安", intent: "serious_relationship" },
  { userId: "user-2", preferredMinAge: 27, preferredMaxAge: 33, preferredCity: "西安", intent: "serious_relationship" },
  { userId: "user-3", preferredMinAge: 28, preferredMaxAge: 35, preferredCity: "西安", intent: "serious_relationship" },
  { userId: "user-4", preferredMinAge: 26, preferredMaxAge: 33, preferredCity: "西安", intent: "serious_relationship" }
];

export const seedMatches = [
  {
    id: "match-seed-1",
    userAId: "user-1",
    userBId: "user-2",
    status: MatchStatus.active
  }
];

export const seedMatchReadStates = [
  {
    id: "match-read-seed-1",
    matchId: "match-seed-1",
    userId: "user-1",
    lastReadAt: null
  },
  {
    id: "match-read-seed-2",
    matchId: "match-seed-1",
    userId: "user-2",
    lastReadAt: null
  }
];

export const seedMessages = [
  {
    id: "message-seed-1",
    matchId: "match-seed-1",
    senderUserId: "user-2",
    content: "你好，很高兴认识你。"
  }
];

export const seedSwipes = [
  {
    id: "swipe-seed-1",
    actorUserId: "user-1",
    targetUserId: "user-2",
    action: SwipeAction.like
  },
  {
    id: "swipe-seed-2",
    actorUserId: "user-2",
    targetUserId: "user-1",
    action: SwipeAction.like
  }
];

export const seedDailyUsage = [
  {
    userId: "user-1",
    browseCount: 2,
    messageCount: 1
  }
];
