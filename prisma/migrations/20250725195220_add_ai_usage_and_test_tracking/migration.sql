-- CreateTable
CREATE TABLE "ai_usage_tracking" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "operationType" TEXT NOT NULL,
    "tokensUsed" INTEGER NOT NULL,
    "costUsd" REAL NOT NULL,
    "modelUsed" TEXT NOT NULL,
    "executionTime" INTEGER NOT NULL,
    "provider" TEXT NOT NULL,
    "success" BOOLEAN NOT NULL DEFAULT true,
    "errorMessage" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ai_usage_tracking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ai_test_results" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "testType" TEXT NOT NULL,
    "testScenario" TEXT NOT NULL,
    "expectedResult" TEXT NOT NULL,
    "actualResult" TEXT NOT NULL,
    "accuracyScore" REAL,
    "executionTime" INTEGER NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "testSuite" TEXT,
    "version" TEXT,
    "environment" TEXT NOT NULL DEFAULT 'test',
    "metadata" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
