CREATE TABLE IF NOT EXISTS legacy_save_imports(
 player CHAR(64) PRIMARY KEY, original JSON NOT NULL, importedAt DATETIME(6) NOT NULL
);
CREATE TABLE IF NOT EXISTS player_world_states(
 player CHAR(64), worldId VARCHAR(64), state JSON NOT NULL, saveVersion BIGINT NOT NULL,
 PRIMARY KEY(player,worldId)
);
CREATE TABLE IF NOT EXISTS player_quests(
 player CHAR(64), questId VARCHAR(64), periodKey VARCHAR(16), questVersion INT NOT NULL,
 stepIndex INT NOT NULL, completedActions JSON NOT NULL, startedAt DATETIME(6) NOT NULL,
 updatedAt DATETIME(6) NOT NULL, completedAt DATETIME(6), claimedAt DATETIME(6),
 PRIMARY KEY(player,questId,periodKey)
);
CREATE TABLE IF NOT EXISTS learning_events(
 player CHAR(64), eventId VARCHAR(128), digest BINARY(32) NOT NULL, response JSON NOT NULL,
 receivedAt DATETIME(6) NOT NULL, PRIMARY KEY(player,eventId)
) COLLATE utf8mb4_bin;
CREATE TABLE IF NOT EXISTS learning_attempts(
 id BIGINT AUTO_INCREMENT PRIMARY KEY, player CHAR(64) NOT NULL, attemptId VARCHAR(128) NOT NULL,
 eventId VARCHAR(128) NOT NULL, eventType VARCHAR(48) NOT NULL, questionId VARCHAR(160),
 vocabularyId VARCHAR(128), sessionId VARCHAR(128), hintLevel INT NOT NULL, reported VARCHAR(48),
 status VARCHAR(48) NOT NULL, occurredAt DATETIME(6), receivedAt DATETIME(6) NOT NULL,
 UNIQUE(player,attemptId), INDEX(player,id), INDEX(player,questionId,sessionId)
) COLLATE utf8mb4_bin;
CREATE TABLE IF NOT EXISTS vocabulary_progress(
 id BIGINT AUTO_INCREMENT PRIMARY KEY, player CHAR(64) NOT NULL, vocabularyId VARCHAR(128) NOT NULL,
 senseId VARCHAR(144) NOT NULL DEFAULT '', status VARCHAR(24) NOT NULL DEFAULT 'seen',
 firstSeenAt DATETIME(6) NOT NULL, savedAt DATETIME(6), lastReviewedAt DATETIME(6), nextReviewAt DATETIME(6),
 correctCount INT DEFAULT 0, incorrectCount INT DEFAULT 0, consecutiveCorrect INT DEFAULT 0,
 independentCorrectCount INT DEFAULT 0, assistedCorrectCount INT DEFAULT 0, masteryLevel INT DEFAULT 0,
 updatedAt DATETIME(6) NOT NULL, version BIGINT DEFAULT 1, algorithmVersion VARCHAR(32),
 UNIQUE(player,vocabularyId,senseId), INDEX(player,id), INDEX(player,nextReviewAt)
) COLLATE utf8mb4_bin;
