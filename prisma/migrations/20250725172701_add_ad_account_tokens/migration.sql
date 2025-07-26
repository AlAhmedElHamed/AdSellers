-- CreateTable
CREATE TABLE "ad_account_tokens" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "encryptedTokens" TEXT NOT NULL,
    "permissions" TEXT NOT NULL DEFAULT '[]',
    "expiresAt" DATETIME,
    "lastUsed" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ad_account_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ad_account_tokens_userId_platform_key" ON "ad_account_tokens"("userId", "platform");
