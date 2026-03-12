import { PrismaClient } from "@prisma/client";

import {
  seedDailyUsage,
  seedMatchReadStates,
  seedMatches,
  seedMessages,
  seedPreferences,
  seedProfiles,
  seedSwipes,
  seedUsers
} from "./seed-data";

const prisma = new PrismaClient();

function todayUtcDate() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

async function main() {
  await prisma.message.deleteMany();
  await prisma.matchReadState.deleteMany();
  await prisma.match.deleteMany();
  await prisma.swipe.deleteMany();
  await prisma.profileMedia.deleteMany();
  await prisma.preference.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.dailyUsage.deleteMany();
  await prisma.authCode.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.createMany({
    data: seedUsers
  });

  await prisma.profile.createMany({
    data: seedProfiles
  });

  await prisma.preference.createMany({
    data: seedPreferences
  });

  await prisma.swipe.createMany({
    data: seedSwipes
  });

  await prisma.match.createMany({
    data: seedMatches
  });

  await prisma.matchReadState.createMany({
    data: seedMatchReadStates
  });

  await prisma.message.createMany({
    data: seedMessages
  });

  await prisma.dailyUsage.createMany({
    data: seedDailyUsage.map((item, index) => ({
      id: `daily-usage-seed-${index + 1}`,
      userId: item.userId,
      usageDate: todayUtcDate(),
      browseCount: item.browseCount,
      messageCount: item.messageCount
    }))
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
