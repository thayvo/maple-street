CREATE TABLE IF NOT EXISTS player_profiles (
 player CHAR(64) PRIMARY KEY, settings JSON NOT NULL, version BIGINT NOT NULL, updatedAt DATETIME(6) NOT NULL
);
CREATE TABLE IF NOT EXISTS achievement_definitions (
 achievementId VARCHAR(64) PRIMARY KEY, metric VARCHAR(64) NOT NULL, goal INT NOT NULL
);
INSERT INTO achievement_definitions VALUES
 ('first-steps','milo',1),('word-collector','bookmarks',100),('memory-builder','mastered',100),
 ('early-bird','morning',1),('perfect-week','dailyStreak',7),
 ('city-explorer','districts',12),('chart-analyst','charts',50),
 ('restaurant-regular','ordering',5),('environmental-advocate','environment',1)
 ON DUPLICATE KEY UPDATE achievementId=achievement_definitions.achievementId;
CREATE TABLE IF NOT EXISTS npc_unlock_rules (
 npcId VARCHAR(128), dialogueId VARCHAR(128), requiredDays INT NOT NULL,
 requiredQuest VARCHAR(64), storyline VARCHAR(128) NOT NULL, PRIMARY KEY(npcId,dialogueId)
);
CREATE TABLE IF NOT EXISTS study_days (
 player CHAR(64), studyDate DATE, PRIMARY KEY(player,studyDate)
);
INSERT INTO study_days
 SELECT DISTINCT player,DATE(DATE_ADD(receivedAt,INTERVAL 7 HOUR)) AS localDay FROM learning_attempts
 WHERE status IN ('incorrect','correct-independently','correct-after-hint','open-response-practiced')
 ON DUPLICATE KEY UPDATE studyDate=study_days.studyDate;
