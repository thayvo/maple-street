CREATE INDEX ix_attempt_time ON learning_attempts(player,receivedAt);
CREATE INDEX ix_sync ON learning_events(player,receivedAt);
CREATE INDEX ix_mastery ON vocabulary_progress(player,status,vocabularyId);
CREATE INDEX ix_evidence ON learning_attempts(player,eventId);
