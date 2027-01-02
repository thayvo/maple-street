CREATE TABLE IF NOT EXISTS reward_ledger(
 rewardId CHAR(36) PRIMARY KEY,player CHAR(64) NOT NULL,rewardType VARCHAR(20) NOT NULL,
 sourceType VARCHAR(32) NOT NULL,sourceId VARCHAR(160) NOT NULL,periodKey VARCHAR(16) NOT NULL,
 amount INT NOT NULL,createdAt DATETIME(6) NOT NULL,
 UNIQUE(player,sourceType,sourceId,periodKey),INDEX(createdAt,player)
) COLLATE utf8mb4_bin;
CREATE TABLE IF NOT EXISTS quest_definitions(
 questId VARCHAR(64) PRIMARY KEY, requirements JSON NOT NULL
);
INSERT INTO quest_definitions VALUES
 ('daily','{"word":3}'),('weekly','{"staff":5}'),('monthly','{"district":8,"chart":5}')
 ON DUPLICATE KEY UPDATE questId=quest_definitions.questId;
CREATE TABLE IF NOT EXISTS player_quest_objectives(
 player CHAR(64), questId VARCHAR(64), periodKey VARCHAR(16), objective VARCHAR(32),
 targetId VARCHAR(160),createdAt DATETIME(6) NOT NULL,
 PRIMARY KEY(player,questId,periodKey,objective,targetId)
) COLLATE utf8mb4_bin;
