import { AuthStatus, Gender, MatchStatus, SwipeAction as PrismaSwipeAction } from "@prisma/client";

import { BROWSE_LIMIT_PER_DAY, MESSAGE_LIMIT_PER_DAY, getRemainingBrowseCount, getRemainingMessageCount, isBrowseAllowed, isMessageAllowed } from "@/lib/domain/quotas";
import { prisma } from "@/lib/server/db";
import type { MatchListItem } from "@/lib/server/repository";
import type { Preference, Profile, ProfileMedia, RecommendationItem, SwipeAction } from "@/lib/types";

function getTodayDate() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function normalizeMatchPair(a: string, b: string) {
  return a < b ? { userAId: a, userBId: b } : { userAId: b, userBId: a };
}

function toProfile(profile: {
  userId: string;
  nickname: string;
  age: number;
  gender: Gender;
  city: string;
  isShaanxiLocal: boolean | null;
  heightCm: number | null;
  occupation: string;
  education: string;
  maritalStatus: string | null;
  bio: string;
}): Profile {
  return {
    ...profile,
    isShaanxiLocal: profile.isShaanxiLocal ?? undefined,
    heightCm: profile.heightCm ?? undefined,
    maritalStatus: profile.maritalStatus ?? undefined,
    gender: profile.gender
  };
}

function toPreference(preference: {
  userId: string;
  preferredMinAge: number;
  preferredMaxAge: number;
  preferredCity: string | null;
  intent: string;
}): Preference {
  return {
    ...preference,
    preferredCity: preference.preferredCity ?? undefined
  };
}

function toRecommendation(profile: {
  userId: string;
  nickname: string;
  age: number;
  city: string;
  occupation: string;
  bio: string;
}): RecommendationItem {
  return {
    userId: profile.userId,
    name: profile.nickname,
    age: profile.age,
    city: profile.city,
    occupation: profile.occupation,
    summary: profile.bio
  };
}

async function getDailyUsage(userId: string) {
  const usageDate = getTodayDate();

  const usage = await prisma.dailyUsage.upsert({
    where: {
      userId_usageDate: {
        userId,
        usageDate
      }
    },
    create: {
      userId,
      usageDate,
      browseCount: 0,
      messageCount: 0
    },
    update: {}
  });

  return usage;
}

export const prismaRepository = {
  async sendCode(phone: string) {
    const code = "123456";
    await prisma.authCode.upsert({
      where: { phone },
      update: {
        code,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000)
      },
      create: {
        phone,
        code,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000)
      }
    });

    return { phone, code, expiresInSeconds: 300 };
  },

  async verifyCode(phone: string, code: string) {
    const entry = await prisma.authCode.findUnique({ where: { phone } });

    if (!entry || entry.code !== code) {
      throw new Error("Invalid verification code");
    }

    let user = await prisma.user.findUnique({ where: { phone } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          phone,
          authStatus: AuthStatus.verified
        }
      });

      await prisma.profile.create({
        data: {
          userId: user.id,
          nickname: "New Member",
          age: 26,
          gender: Gender.male,
          city: "西安",
          isShaanxiLocal: true,
          heightCm: 172,
          occupation: "Pending",
          education: "Pending",
          maritalStatus: "never_married",
          bio: "请完善你的资料"
        }
      });

      await prisma.preference.create({
        data: {
          userId: user.id,
          preferredMinAge: 23,
          preferredMaxAge: 30,
          preferredCity: "西安",
          intent: "serious_relationship"
        }
      });
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { authStatus: AuthStatus.verified }
      });
    }

    return {
      user: {
        id: user.id,
        phone: user.phone,
        authStatus: user.authStatus,
        createdAt: user.createdAt.toISOString()
      },
      sessionToken: `session-${user.id}`
    };
  },

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        preference: true,
        media: {
          orderBy: { sortOrder: "asc" }
        }
      }
    });

    if (!user || !user.profile || !user.preference) {
      throw new Error("Profile not found");
    }

    return {
      profile: toProfile(user.profile),
      preference: toPreference(user.preference),
      media: user.media
    };
  },

  async saveProfile(input: { profile: Profile; preference: Preference; media?: ProfileMedia[] }) {
    await prisma.user.findUniqueOrThrow({ where: { id: input.profile.userId } });

    await prisma.$transaction([
      prisma.profile.upsert({
        where: { userId: input.profile.userId },
        update: {
          nickname: input.profile.nickname,
          age: input.profile.age,
          gender: input.profile.gender,
          city: input.profile.city,
          isShaanxiLocal: input.profile.isShaanxiLocal ?? null,
          heightCm: input.profile.heightCm ?? null,
          occupation: input.profile.occupation,
          education: input.profile.education,
          maritalStatus: input.profile.maritalStatus ?? null,
          bio: input.profile.bio
        },
        create: {
          ...input.profile
        }
      }),
      prisma.preference.upsert({
        where: { userId: input.preference.userId },
        update: {
          preferredMinAge: input.preference.preferredMinAge,
          preferredMaxAge: input.preference.preferredMaxAge,
          preferredCity: input.preference.preferredCity ?? null,
          intent: input.preference.intent
        },
        create: {
          userId: input.preference.userId,
          preferredMinAge: input.preference.preferredMinAge,
          preferredMaxAge: input.preference.preferredMaxAge,
          preferredCity: input.preference.preferredCity ?? null,
          intent: input.preference.intent
        }
      }),
      prisma.profileMedia.deleteMany({
        where: { userId: input.profile.userId }
      }),
      ...(input.media?.length
        ? [
            prisma.profileMedia.createMany({
              data: input.media.map((media) => ({
                id: media.id,
                userId: media.userId,
                url: media.url,
                sortOrder: media.sortOrder
              }))
            })
          ]
        : [])
    ]);

    return this.getProfile(input.profile.userId);
  },

  async getRecommendations(userId: string) {
    const profile = await prisma.profile.findUnique({ where: { userId } });
    const preference = await prisma.preference.findUnique({ where: { userId } });

    if (!profile || !preference) {
      throw new Error("Profile not found");
    }

    const usage = await getDailyUsage(userId);
    const remainingCount = getRemainingBrowseCount(usage.browseCount);

    if (!isBrowseAllowed(usage.browseCount)) {
      return { remainingCount: 0, items: [] as RecommendationItem[] };
    }

    const swipes = await prisma.swipe.findMany({
      where: { actorUserId: userId },
      select: { targetUserId: true }
    });

    const swipedTargetIds = swipes.map((entry) => entry.targetUserId);

    const items = await prisma.profile.findMany({
      where: {
        userId: { not: userId, notIn: swipedTargetIds },
        gender: profile.gender === Gender.male ? Gender.female : Gender.male,
        age: {
          gte: preference.preferredMinAge,
          lte: preference.preferredMaxAge
        },
        ...(preference.preferredCity ? { city: preference.preferredCity } : {})
      },
      take: remainingCount,
      orderBy: { age: "asc" }
    });

    return {
      remainingCount,
      items: items.map(toRecommendation)
    };
  },

  async recordSwipe(input: { actorUserId: string; targetUserId: string; action: SwipeAction }) {
    await prisma.user.findUniqueOrThrow({ where: { id: input.actorUserId } });
    await prisma.user.findUniqueOrThrow({ where: { id: input.targetUserId } });

    const usage = await getDailyUsage(input.actorUserId);

    if (!isBrowseAllowed(usage.browseCount)) {
      throw new Error("Daily browse limit reached");
    }

    const swipe = await prisma.$transaction(async (tx) => {
      const updatedUsage = await tx.dailyUsage.update({
        where: {
          userId_usageDate: {
            userId: input.actorUserId,
            usageDate: usage.usageDate
          }
        },
        data: {
          browseCount: { increment: 1 }
        }
      });

      const createdSwipe = await tx.swipe.create({
        data: {
          actorUserId: input.actorUserId,
          targetUserId: input.targetUserId,
          action: input.action === "like" ? PrismaSwipeAction.like : PrismaSwipeAction.pass
        }
      });

      let createdMatch = false;
      let matchId: string | null = null;

      if (input.action === "like") {
        const reverseLike = await tx.swipe.findFirst({
          where: {
            actorUserId: input.targetUserId,
            targetUserId: input.actorUserId,
            action: PrismaSwipeAction.like
          }
        });

        if (reverseLike) {
          const pair = normalizeMatchPair(input.actorUserId, input.targetUserId);
          const match = await tx.match.upsert({
            where: {
              userAId_userBId: pair
            },
            update: {},
            create: {
              ...pair,
              status: MatchStatus.active
            }
          });

          await tx.matchReadState.upsert({
            where: {
              matchId_userId: {
                matchId: match.id,
                userId: input.actorUserId
              }
            },
            update: {},
            create: {
              matchId: match.id,
              userId: input.actorUserId
            }
          });

          await tx.matchReadState.upsert({
            where: {
              matchId_userId: {
                matchId: match.id,
                userId: input.targetUserId
              }
            },
            update: {},
            create: {
              matchId: match.id,
              userId: input.targetUserId
            }
          });

          matchId = match.id;
          createdMatch = true;
        }
      }

      return {
        swipe: createdSwipe,
        createdMatch,
        matchId,
        remainingBrowseCount: getRemainingBrowseCount(updatedUsage.browseCount)
      };
    });

    return swipe;
  },

  async listMatches(userId: string) {
    const matches = await prisma.match.findMany({
      where: {
        OR: [{ userAId: userId }, { userBId: userId }]
      },
      include: {
        readStates: {
          where: { userId }
        },
        messages: {
          take: 1,
          orderBy: { createdAt: "desc" }
        },
        userA: { include: { profile: true } },
        userB: { include: { profile: true } }
      },
      orderBy: { matchedAt: "desc" }
    });

    return Promise.all(matches.map(async (match): Promise<MatchListItem> => {
      const other = match.userAId === userId ? match.userB : match.userA;

      if (!other.profile) {
        throw new Error("Profile not found");
      }

      const readState = match.readStates[0];
      const unreadCount = await prisma.message.count({
        where: {
          matchId: match.id,
          senderUserId: { not: userId },
          ...(readState?.lastReadAt ? { createdAt: { gt: readState.lastReadAt } } : {})
        }
      });

      const latestMessage = match.messages[0];

      return {
        id: match.id,
        unreadCount,
        lastMessagePreview: latestMessage?.content,
        lastMessageSenderUserId: latestMessage?.senderUserId,
        lastMessageAt: latestMessage?.createdAt.toISOString(),
        otherUser: toRecommendation(other.profile)
      };
    }));
  },

  async getMatch(matchId: string, requesterUserId?: string) {
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        userA: { include: { profile: true } },
        userB: { include: { profile: true } }
      }
    });

    if (!match) {
      throw new Error("Match not found");
    }

    if (requesterUserId && requesterUserId !== match.userAId && requesterUserId !== match.userBId) {
      throw new Error("Forbidden");
    }

    const userId = requesterUserId ?? match.userAId;
    const other = match.userAId === userId ? match.userB : match.userA;

    if (!other.profile) {
      throw new Error("Profile not found");
    }

    return {
      id: match.id,
      otherUser: toRecommendation(other.profile)
    };
  },

  async listMessages(matchId: string, requesterUserId?: string) {
    const match = await prisma.match.findUnique({ where: { id: matchId } });

    if (!match) {
      throw new Error("Match not found");
    }

    if (requesterUserId && requesterUserId !== match.userAId && requesterUserId !== match.userBId) {
      throw new Error("Forbidden");
    }

    if (requesterUserId) {
      await prisma.matchReadState.upsert({
        where: {
          matchId_userId: {
            matchId,
            userId: requesterUserId
          }
        },
        create: {
          matchId,
          userId: requesterUserId,
          lastReadAt: new Date()
        },
        update: {
          lastReadAt: new Date()
        }
      });
    }

    const messages = await prisma.message.findMany({
      where: { matchId },
      orderBy: { createdAt: "asc" }
    });

    return messages.map((message) => ({
      id: message.id,
      matchId: message.matchId,
      senderUserId: message.senderUserId,
      content: message.content,
      createdAt: message.createdAt.toISOString()
    }));
  },

  async createMessage(input: { matchId: string; senderUserId: string; content: string }) {
    const match = await prisma.match.findUnique({ where: { id: input.matchId } });

    if (!match) {
      throw new Error("Match not found");
    }

    if (match.userAId !== input.senderUserId && match.userBId !== input.senderUserId) {
      throw new Error("Forbidden");
    }

    const usage = await getDailyUsage(input.senderUserId);

    if (!isMessageAllowed(usage.messageCount)) {
      throw new Error("Daily message limit reached");
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedUsage = await tx.dailyUsage.update({
        where: {
          userId_usageDate: {
            userId: input.senderUserId,
            usageDate: usage.usageDate
          }
        },
        data: {
          messageCount: { increment: 1 }
        }
      });

      const message = await tx.message.create({
        data: {
          matchId: input.matchId,
          senderUserId: input.senderUserId,
          content: input.content
        }
      });

      return {
        message: {
          id: message.id,
          matchId: message.matchId,
          senderUserId: message.senderUserId,
          content: message.content,
          createdAt: message.createdAt.toISOString()
        },
        remainingMessageCount: getRemainingMessageCount(updatedUsage.messageCount)
      };
    });

    return result;
  },

  async getLimits() {
    return {
      browsePerDay: BROWSE_LIMIT_PER_DAY,
      messagesPerDay: MESSAGE_LIMIT_PER_DAY
    };
  }
};
