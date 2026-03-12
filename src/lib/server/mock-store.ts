import { BROWSE_LIMIT_PER_DAY, MESSAGE_LIMIT_PER_DAY, getRemainingBrowseCount, getRemainingMessageCount, isBrowseAllowed, isMessageAllowed } from "@/lib/domain/quotas";
import type {
  AuthCodeEntry,
  DailyUsage,
  Match,
  MatchReadState,
  Message,
  Preference,
  Profile,
  ProfileMedia,
  RecommendationItem,
  Swipe,
  SwipeAction,
  User
} from "@/lib/types";

type SwipeInput = {
  actorUserId: string;
  targetUserId: string;
  action: SwipeAction;
};

type MessageInput = {
  matchId: string;
  senderUserId: string;
  content: string;
};

type SaveProfileInput = {
  profile: Profile;
  preference: Preference;
  media?: ProfileMedia[];
};

type StoreState = {
  users: User[];
  profiles: Profile[];
  preferences: Preference[];
  media: ProfileMedia[];
  swipes: Swipe[];
  matches: Match[];
  matchReadStates: MatchReadState[];
  messages: Message[];
  dailyUsage: DailyUsage[];
  authCodes: AuthCodeEntry[];
};

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function createInitialState(): StoreState {
  return {
    users: [
      { id: "user-1", phone: "13800000001", authStatus: "verified", createdAt: "2026-03-12T00:00:00.000Z" },
      { id: "user-2", phone: "13800000002", authStatus: "verified", createdAt: "2026-03-12T00:00:00.000Z" },
      { id: "user-3", phone: "13800000003", authStatus: "verified", createdAt: "2026-03-12T00:00:00.000Z" },
      { id: "user-4", phone: "13800000004", authStatus: "verified", createdAt: "2026-03-12T00:00:00.000Z" }
    ],
    profiles: [
      { userId: "user-1", nickname: "Wei", age: 29, gender: "male", city: "西安", isShaanxiLocal: true, heightCm: 178, occupation: "产品经理", education: "硕士", maritalStatus: "never_married", bio: "喜欢摄影、城市散步和认真聊天。" },
      { userId: "user-2", nickname: "Lin", age: 27, gender: "female", city: "西安", isShaanxiLocal: true, heightCm: 165, occupation: "建筑设计师", education: "本科", maritalStatus: "never_married", bio: "喜欢慢跑、电影和周末短途旅行。" },
      { userId: "user-3", nickname: "Ming", age: 30, gender: "female", city: "咸阳", isShaanxiLocal: true, heightCm: 168, occupation: "教师", education: "硕士", maritalStatus: "never_married", bio: "喜欢阅读、做饭和稳定的生活节奏。" },
      { userId: "user-4", nickname: "Qiao", age: 26, gender: "female", city: "渭南", isShaanxiLocal: false, heightCm: 166, occupation: "品牌策划", education: "本科", maritalStatus: "never_married", bio: "喜欢展览、爵士乐和沿街小店。" }
    ],
    preferences: [
      { userId: "user-1", preferredMinAge: 25, preferredMaxAge: 31, preferredCity: "西安", intent: "serious_relationship" },
      { userId: "user-2", preferredMinAge: 27, preferredMaxAge: 33, preferredCity: "西安", intent: "serious_relationship" },
      { userId: "user-3", preferredMinAge: 28, preferredMaxAge: 35, preferredCity: "西安", intent: "serious_relationship" },
      { userId: "user-4", preferredMinAge: 26, preferredMaxAge: 33, preferredCity: "西安", intent: "serious_relationship" }
    ],
    media: [],
    swipes: [],
    matches: [],
    matchReadStates: [],
    messages: [],
    dailyUsage: [],
    authCodes: []
  };
}

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function getDailyUsageRecord(state: StoreState, userId: string) {
  const usageDate = getTodayKey();
  let record = state.dailyUsage.find((entry) => entry.userId === userId && entry.usageDate === usageDate);

  if (!record) {
    record = { userId, usageDate, browseCount: 0, messageCount: 0 };
    state.dailyUsage.push(record);
  }

  return record;
}

function ensureUser(state: StoreState, userId: string) {
  const user = state.users.find((entry) => entry.id === userId);

  if (!user) {
    throw new Error("User not found");
  }

  return user;
}

function getProfileByUserId(state: StoreState, userId: string) {
  const profile = state.profiles.find((entry) => entry.userId === userId);

  if (!profile) {
    throw new Error("Profile not found");
  }

  return profile;
}

function getPreferenceByUserId(state: StoreState, userId: string) {
  const preference = state.preferences.find((entry) => entry.userId === userId);

  if (!preference) {
    throw new Error("Preference not found");
  }

  return preference;
}

function getMatchById(state: StoreState, matchId: string) {
  const match = state.matches.find((entry) => entry.id === matchId);

  if (!match) {
    throw new Error("Match not found");
  }

  return match;
}

function getMatchReadState(state: StoreState, matchId: string, userId: string) {
  let readState = state.matchReadStates.find((entry) => entry.matchId === matchId && entry.userId === userId);

  if (!readState) {
    readState = { matchId, userId };
    state.matchReadStates.push(readState);
  }

  return readState;
}

function hasMutualLike(state: StoreState, actorUserId: string, targetUserId: string) {
  return state.swipes.some(
    (entry) => entry.actorUserId === targetUserId && entry.targetUserId === actorUserId && entry.action === "like"
  );
}

function existingMatch(state: StoreState, userAId: string, userBId: string) {
  return state.matches.find(
    (entry) =>
      (entry.userAId === userAId && entry.userBId === userBId) ||
      (entry.userAId === userBId && entry.userBId === userAId)
  );
}

function buildRecommendationItem(profile: Profile): RecommendationItem {
  return {
    userId: profile.userId,
    name: profile.nickname,
    age: profile.age,
    city: profile.city,
    occupation: profile.occupation,
    summary: profile.bio
  };
}

let singletonState = createInitialState();

export function createMockStore(options?: { reset?: boolean }) {
  if (options?.reset) {
    singletonState = createInitialState();
  }

  const state = singletonState;

  return {
    sendCode(phone: string) {
      const code = "123456";
      state.authCodes = state.authCodes.filter((entry) => entry.phone !== phone);
      state.authCodes.push({
        phone,
        code,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString()
      });
      return { phone, code, expiresInSeconds: 300 };
    },

    verifyCode(phone: string, code: string) {
      const entry = state.authCodes.find((authCode) => authCode.phone === phone && authCode.code === code);

      if (!entry) {
        throw new Error("Invalid verification code");
      }

      let user = state.users.find((item) => item.phone === phone);

      if (!user) {
        user = {
          id: createId("user"),
          phone,
          authStatus: "verified",
          createdAt: new Date().toISOString()
        };
        state.users.push(user);
      }

      user.authStatus = "verified";

      if (!state.profiles.some((profile) => profile.userId === user!.id)) {
        state.profiles.push({
          userId: user.id,
          nickname: "New Member",
          age: 26,
          gender: "male",
          city: "西安",
          isShaanxiLocal: true,
          heightCm: 172,
          occupation: "Pending",
          education: "Pending",
          maritalStatus: "never_married",
          bio: "请完善你的资料"
        });
        state.preferences.push({
          userId: user.id,
          preferredMinAge: 23,
          preferredMaxAge: 30,
          preferredCity: "西安",
          intent: "serious_relationship"
        });
      }

      return {
        user,
        sessionToken: `session-${user.id}`
      };
    },

    getProfile(userId: string) {
      ensureUser(state, userId);
      return {
        profile: getProfileByUserId(state, userId),
        preference: getPreferenceByUserId(state, userId),
        media: state.media.filter((item) => item.userId === userId)
      };
    },

    saveProfile(input: SaveProfileInput) {
      ensureUser(state, input.profile.userId);

      state.profiles = state.profiles.filter((entry) => entry.userId !== input.profile.userId);
      state.preferences = state.preferences.filter((entry) => entry.userId !== input.preference.userId);
      state.media = state.media.filter((entry) => entry.userId !== input.profile.userId);

      state.profiles.push(input.profile);
      state.preferences.push(input.preference);

      if (input.media?.length) {
        state.media.push(...input.media);
      }

      return this.getProfile(input.profile.userId);
    },

    getRecommendations(userId: string) {
      const profile = getProfileByUserId(state, userId);
      const preference = getPreferenceByUserId(state, userId);
      const usage = getDailyUsageRecord(state, userId);
      const remainingCount = getRemainingBrowseCount(usage.browseCount);

      if (!isBrowseAllowed(usage.browseCount)) {
        return { remainingCount: 0, items: [] as RecommendationItem[] };
      }

      const swipedTargetIds = new Set(
        state.swipes.filter((entry) => entry.actorUserId === userId).map((entry) => entry.targetUserId)
      );

      const items = state.profiles
        .filter((entry) => entry.userId !== userId)
        .filter((entry) => entry.gender !== profile.gender)
        .filter((entry) => entry.age >= preference.preferredMinAge && entry.age <= preference.preferredMaxAge)
        .filter((entry) => !preference.preferredCity || entry.city === preference.preferredCity)
        .filter((entry) => !swipedTargetIds.has(entry.userId))
        .slice(0, remainingCount)
        .map(buildRecommendationItem);

      return { remainingCount, items };
    },

    recordSwipe(input: SwipeInput) {
      ensureUser(state, input.actorUserId);
      ensureUser(state, input.targetUserId);

      const usage = getDailyUsageRecord(state, input.actorUserId);

      if (!isBrowseAllowed(usage.browseCount)) {
        throw new Error("Daily browse limit reached");
      }

      usage.browseCount += 1;

      const swipe: Swipe = {
        id: createId("swipe"),
        actorUserId: input.actorUserId,
        targetUserId: input.targetUserId,
        action: input.action,
        createdAt: new Date().toISOString()
      };

      state.swipes.push(swipe);

      let matchId: string | null = null;
      let createdMatch = false;

      if (input.action === "like" && hasMutualLike(state, input.actorUserId, input.targetUserId)) {
        const match = existingMatch(state, input.actorUserId, input.targetUserId);
        if (match) {
          matchId = match.id;
        } else {
          const newMatch: Match = {
            id: createId("match"),
            userAId: input.actorUserId,
            userBId: input.targetUserId,
            matchedAt: new Date().toISOString(),
            status: "active"
          };
          state.matches.push(newMatch);
          getMatchReadState(state, newMatch.id, newMatch.userAId);
          getMatchReadState(state, newMatch.id, newMatch.userBId);
          matchId = newMatch.id;
          createdMatch = true;
        }
      }

      return {
        swipe,
        createdMatch,
        matchId,
        remainingBrowseCount: getRemainingBrowseCount(usage.browseCount)
      };
    },

    listMatches(userId: string) {
      ensureUser(state, userId);

      return state.matches
        .filter((entry) => entry.userAId === userId || entry.userBId === userId)
        .map((entry) => {
          const otherUserId = entry.userAId === userId ? entry.userBId : entry.userAId;
          const otherProfile = getProfileByUserId(state, otherUserId);
          const latestMessage = [...state.messages].reverse().find((message) => message.matchId === entry.id);
          const readState = getMatchReadState(state, entry.id, userId);
          const lastReadAt = readState.lastReadAt ? new Date(readState.lastReadAt).getTime() : Number.NEGATIVE_INFINITY;
          const unreadCount = state.messages.filter(
            (message) =>
              message.matchId === entry.id &&
              message.senderUserId !== userId &&
              new Date(message.createdAt).getTime() > lastReadAt
          ).length;

          return {
            ...entry,
            unreadCount,
            lastMessagePreview: latestMessage?.content,
            lastMessageSenderUserId: latestMessage?.senderUserId,
            lastMessageAt: latestMessage?.createdAt,
            otherUser: buildRecommendationItem(otherProfile)
          };
        });
    },

    listMessages(matchId: string, requesterUserId?: string) {
      const match = getMatchById(state, matchId);

      if (requesterUserId && requesterUserId !== match.userAId && requesterUserId !== match.userBId) {
        throw new Error("Forbidden");
      }

      if (requesterUserId) {
        const readState = getMatchReadState(state, matchId, requesterUserId);
        readState.lastReadAt = new Date().toISOString();
      }

      return state.messages.filter((entry) => entry.matchId === matchId);
    },

    createMessage(input: MessageInput) {
      const match = getMatchById(state, input.matchId);

      if (match.userAId !== input.senderUserId && match.userBId !== input.senderUserId) {
        throw new Error("Forbidden");
      }

      const usage = getDailyUsageRecord(state, input.senderUserId);

      if (!isMessageAllowed(usage.messageCount)) {
        throw new Error("Daily message limit reached");
      }

      usage.messageCount += 1;

      const message: Message = {
        id: createId("message"),
        matchId: input.matchId,
        senderUserId: input.senderUserId,
        content: input.content,
        createdAt: new Date().toISOString()
      };

      state.messages.push(message);

      return {
        message,
        remainingMessageCount: getRemainingMessageCount(usage.messageCount)
      };
    },

    setDailyUsage(userId: string, input: { browseCount: number; messageCount: number }) {
      const usageDate = getTodayKey();
      state.dailyUsage = state.dailyUsage.filter((entry) => !(entry.userId === userId && entry.usageDate === usageDate));
      state.dailyUsage.push({
        userId,
        usageDate,
        browseCount: input.browseCount,
        messageCount: input.messageCount
      });
    },

    getState() {
      return state;
    },

    getLimits() {
      return {
        browsePerDay: BROWSE_LIMIT_PER_DAY,
        messagesPerDay: MESSAGE_LIMIT_PER_DAY
      };
    }
  };
}
