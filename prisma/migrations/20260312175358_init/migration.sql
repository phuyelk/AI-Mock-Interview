-- CreateTable
CREATE TABLE "UserSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME,
    "roleType" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "interviewMode" TEXT NOT NULL,
    "resumeText" TEXT,
    "jobDescriptionText" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "timerEnabled" BOOLEAN NOT NULL DEFAULT true,
    "secondsPerQuestion" INTEGER NOT NULL DEFAULT 180,
    "totalDurationSec" INTEGER,
    "overallScore" INTEGER,
    "categoryScores" JSONB,
    "summary" TEXT,
    "improvementRoadmap" JSONB,
    "strongestAnswers" JSONB,
    "weakestAnswers" JSONB,
    "recurringWeaknesses" JSONB
);

-- CreateTable
CREATE TABLE "InterviewQuestion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "questionText" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "intent" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InterviewQuestion_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "UserSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InterviewAnswer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "answerText" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "strengths" JSONB NOT NULL,
    "weaknesses" JSONB NOT NULL,
    "suggestions" JSONB NOT NULL,
    "sampleAnswer" TEXT NOT NULL,
    "clarityFeedback" TEXT NOT NULL,
    "technicalFeedback" TEXT NOT NULL,
    "communicationFeedback" TEXT NOT NULL,
    "elapsedSec" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InterviewAnswer_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "UserSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "InterviewAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "InterviewQuestion" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "UserSession_createdAt_idx" ON "UserSession"("createdAt");

-- CreateIndex
CREATE INDEX "UserSession_roleType_idx" ON "UserSession"("roleType");

-- CreateIndex
CREATE INDEX "InterviewQuestion_sessionId_orderIndex_idx" ON "InterviewQuestion"("sessionId", "orderIndex");

-- CreateIndex
CREATE INDEX "InterviewAnswer_sessionId_idx" ON "InterviewAnswer"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "InterviewAnswer_sessionId_questionId_key" ON "InterviewAnswer"("sessionId", "questionId");
