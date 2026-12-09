-- CreateTable
CREATE TABLE "UserSection" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "sectionKey" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "UserSection_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SectionSpace" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "sectionKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "kind" TEXT NOT NULL DEFAULT 'check',
    "frequency" TEXT NOT NULL DEFAULT 'daily',
    "targetValue" INTEGER NOT NULL DEFAULT 1,
    "unit" TEXT,
    "timeOfDay" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SectionSpace_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SectionSpaceLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "spaceId" TEXT NOT NULL,
    "dateKey" TEXT NOT NULL,
    "value" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SectionSpaceLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SectionSpaceLog_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "SectionSpace" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "UserSection_userId_idx" ON "UserSection"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserSection_userId_sectionKey_key" ON "UserSection"("userId", "sectionKey");

-- CreateIndex
CREATE INDEX "SectionSpace_userId_sectionKey_order_idx" ON "SectionSpace"("userId", "sectionKey", "order");

-- CreateIndex
CREATE INDEX "SectionSpaceLog_userId_dateKey_idx" ON "SectionSpaceLog"("userId", "dateKey");

-- CreateIndex
CREATE UNIQUE INDEX "SectionSpaceLog_spaceId_dateKey_key" ON "SectionSpaceLog"("spaceId", "dateKey");
