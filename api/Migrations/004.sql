CREATE TABLE IF NOT EXISTS question_reviews (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, player CHAR(64) NOT NULL, questionId VARCHAR(160) NOT NULL,
 vocabularyId VARCHAR(128), senseId VARCHAR(144), needsImmediateRetry BOOLEAN NOT NULL,
 lastAttemptAt DATETIME(6) NOT NULL, lastIndependentSuccessAt DATETIME(6), lastPromotionAt DATETIME(6),
 resolvedAt DATETIME(6), UNIQUE(player,questionId), INDEX(player,vocabularyId,senseId), INDEX(player,needsImmediateRetry,id)
) COLLATE utf8mb4_bin;
