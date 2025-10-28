-- Supabase Database Setup for Discord Nickname Bot
-- Run this SQL query in your Supabase SQL Editor to create the nick_history table

-- Create the nick_history table
CREATE TABLE nick_history (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  guild_id TEXT NOT NULL,
  nickname TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create an index for faster queries
CREATE INDEX idx_nick_history_user_guild ON nick_history(user_id, guild_id, timestamp DESC);

-- Optional: View all data in the table
-- SELECT * FROM nick_history ORDER BY timestamp DESC;

-- Optional: Enable Row Level Security (RLS) if needed
-- ALTER TABLE nick_history ENABLE ROW LEVEL SECURITY;
