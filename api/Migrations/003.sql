CREATE TABLE IF NOT EXISTS player_milestones(
 player CHAR(64), kind VARCHAR(32), targetId VARCHAR(128), firstAt DATETIME(6) NOT NULL,
 PRIMARY KEY(player,kind,targetId)
) COLLATE utf8mb4_bin;
CREATE TABLE IF NOT EXISTS learning_context(
 player CHAR(64), eventId VARCHAR(128), metadata JSON NOT NULL,
 PRIMARY KEY(player,eventId)
) COLLATE utf8mb4_bin;
