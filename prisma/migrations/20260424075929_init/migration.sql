-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'MEMBER');

-- CreateEnum
CREATE TYPE "WorkingStatus" AS ENUM ('READY', 'NEEDS_SETUP', 'BROKEN');

-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('DRAFT', 'OPEN', 'FINALIZED');

-- CreateEnum
CREATE TYPE "PlayModeTag" AS ENUM ('SINGLE', 'COUCH_COOP', 'VERSUS', 'LAN', 'CASUAL', 'HARDCORE');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'MEMBER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Game" (
    "id" TEXT NOT NULL,
    "externalSource" TEXT,
    "externalId" TEXT,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "originalDescription" TEXT NOT NULL,
    "translatedDescription" TEXT,
    "coverImageUrl" TEXT,
    "trailerUrl" TEXT,
    "genres" TEXT[],
    "maxPlayers" INTEGER NOT NULL,
    "estimatedSessionMinutes" INTEGER NOT NULL DEFAULT 45,
    "metadataJson" JSONB,
    "playModeTags" "PlayModeTag"[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Game_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GamePlatformEntry" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "platformName" TEXT NOT NULL,
    "releaseName" TEXT,
    "supportedModesFromSource" TEXT[],

    CONSTRAINT "GamePlatformEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LocalInventory" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "platformName" TEXT NOT NULL,
    "owned" BOOLEAN NOT NULL DEFAULT true,
    "availableNow" BOOLEAN NOT NULL DEFAULT false,
    "workingStatus" "WorkingStatus" NOT NULL DEFAULT 'READY',
    "controllerCount" INTEGER NOT NULL DEFAULT 2,
    "lanAvailableHere" BOOLEAN NOT NULL DEFAULT false,
    "couchCoopVerifiedHere" BOOLEAN NOT NULL DEFAULT false,
    "setupNotes" TEXT,

    CONSTRAINT "LocalInventory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vote" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sessionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Vote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "dateTime" TIMESTAMP(3) NOT NULL,
    "status" "SessionStatus" NOT NULL DEFAULT 'DRAFT',
    "hostId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SessionParticipant" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleLabel" TEXT,

    CONSTRAINT "SessionParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SessionBlock" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "plannedDurationMinutes" INTEGER NOT NULL,
    "notes" TEXT,

    CONSTRAINT "SessionBlock_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Game_slug_key" ON "Game"("slug");

-- CreateIndex
CREATE INDEX "GamePlatformEntry_gameId_platformName_idx" ON "GamePlatformEntry"("gameId", "platformName");

-- CreateIndex
CREATE INDEX "LocalInventory_availableNow_platformName_idx" ON "LocalInventory"("availableNow", "platformName");

-- CreateIndex
CREATE UNIQUE INDEX "LocalInventory_gameId_platformName_key" ON "LocalInventory"("gameId", "platformName");

-- CreateIndex
CREATE INDEX "Vote_sessionId_createdAt_idx" ON "Vote"("sessionId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Vote_gameId_userId_sessionId_key" ON "Vote"("gameId", "userId", "sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "SessionParticipant_sessionId_userId_key" ON "SessionParticipant"("sessionId", "userId");

-- CreateIndex
CREATE INDEX "SessionBlock_sessionId_orderIndex_idx" ON "SessionBlock"("sessionId", "orderIndex");

-- AddForeignKey
ALTER TABLE "GamePlatformEntry" ADD CONSTRAINT "GamePlatformEntry_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LocalInventory" ADD CONSTRAINT "LocalInventory_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_hostId_fkey" FOREIGN KEY ("hostId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionParticipant" ADD CONSTRAINT "SessionParticipant_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionParticipant" ADD CONSTRAINT "SessionParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionBlock" ADD CONSTRAINT "SessionBlock_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionBlock" ADD CONSTRAINT "SessionBlock_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;
