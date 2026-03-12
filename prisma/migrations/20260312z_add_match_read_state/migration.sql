-- CreateTable
CREATE TABLE "public"."MatchReadState" (
    "id" TEXT NOT NULL,
    "matchId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lastReadAt" TIMESTAMP(3),

    CONSTRAINT "MatchReadState_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MatchReadState_userId_idx" ON "public"."MatchReadState"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "MatchReadState_matchId_userId_key" ON "public"."MatchReadState"("matchId", "userId");

-- AddForeignKey
ALTER TABLE "public"."MatchReadState" ADD CONSTRAINT "MatchReadState_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "public"."Match"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."MatchReadState" ADD CONSTRAINT "MatchReadState_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
