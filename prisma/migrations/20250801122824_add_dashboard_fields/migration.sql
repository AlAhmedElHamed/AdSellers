-- AlterTable
ALTER TABLE "campaigns" ADD COLUMN "clicks" INTEGER DEFAULT 0;
ALTER TABLE "campaigns" ADD COLUMN "conversions" INTEGER DEFAULT 0;
ALTER TABLE "campaigns" ADD COLUMN "cpc" DECIMAL DEFAULT 0;
ALTER TABLE "campaigns" ADD COLUMN "cpm" DECIMAL DEFAULT 0;
ALTER TABLE "campaigns" ADD COLUMN "ctr" REAL DEFAULT 0;
ALTER TABLE "campaigns" ADD COLUMN "impressions" INTEGER DEFAULT 0;
ALTER TABLE "campaigns" ADD COLUMN "roas" REAL DEFAULT 0;
ALTER TABLE "campaigns" ADD COLUMN "totalRevenue" DECIMAL DEFAULT 0;
ALTER TABLE "campaigns" ADD COLUMN "totalSpend" DECIMAL DEFAULT 0;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "password" TEXT,
    "name" TEXT NOT NULL,
    "avatar" TEXT,
    "emailVerified" DATETIME,
    "emailVerificationToken" TEXT,
    "passwordResetToken" TEXT,
    "passwordResetExpires" DATETIME,
    "companyName" TEXT,
    "position" TEXT,
    "industry" TEXT,
    "bio" TEXT,
    "accountType" TEXT NOT NULL DEFAULT 'individual',
    "businessType" TEXT,
    "primaryPlatform" TEXT,
    "monthlyAdSpend" DECIMAL,
    "country" TEXT,
    "interests" TEXT,
    "age" INTEGER,
    "profile" TEXT,
    "subscriptionFeatures" TEXT,
    "connectedPlatforms" TEXT,
    "businessSettings" TEXT,
    "notificationPreferences" TEXT,
    "onboardingCompletedAt" DATETIME,
    "subscriptionStartsAt" DATETIME,
    "subscriptionEndsAt" DATETIME,
    "currentPlan" TEXT DEFAULT 'free',
    "subscriptionId" TEXT,
    "stripeCustomerId" TEXT,
    "defaultPaymentMethodId" TEXT,
    "currentTeamId" TEXT,
    "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
    "twoFactorSecret" TEXT,
    "twoFactorConfirmedAt" DATETIME,
    "twoFactorRequiredAt" DATETIME,
    "twoFactorRecoveryCodes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "lastLoginAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "users_currentTeamId_fkey" FOREIGN KEY ("currentTeamId") REFERENCES "teams" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_users" ("accountType", "age", "avatar", "bio", "businessSettings", "businessType", "companyName", "connectedPlatforms", "country", "createdAt", "currentPlan", "currentTeamId", "defaultPaymentMethodId", "email", "emailVerificationToken", "emailVerified", "id", "industry", "interests", "monthlyAdSpend", "name", "notificationPreferences", "onboardingCompletedAt", "password", "passwordResetExpires", "passwordResetToken", "position", "primaryPlatform", "profile", "stripeCustomerId", "subscriptionEndsAt", "subscriptionFeatures", "subscriptionId", "subscriptionStartsAt", "twoFactorConfirmedAt", "twoFactorEnabled", "twoFactorRecoveryCodes", "twoFactorRequiredAt", "twoFactorSecret", "updatedAt") SELECT "accountType", "age", "avatar", "bio", "businessSettings", "businessType", "companyName", "connectedPlatforms", "country", "createdAt", "currentPlan", "currentTeamId", "defaultPaymentMethodId", "email", "emailVerificationToken", "emailVerified", "id", "industry", "interests", "monthlyAdSpend", "name", "notificationPreferences", "onboardingCompletedAt", "password", "passwordResetExpires", "passwordResetToken", "position", "primaryPlatform", "profile", "stripeCustomerId", "subscriptionEndsAt", "subscriptionFeatures", "subscriptionId", "subscriptionStartsAt", "twoFactorConfirmedAt", "twoFactorEnabled", "twoFactorRecoveryCodes", "twoFactorRequiredAt", "twoFactorSecret", "updatedAt" FROM "users";
DROP TABLE "users";
ALTER TABLE "new_users" RENAME TO "users";
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "users_stripeCustomerId_key" ON "users"("stripeCustomerId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
