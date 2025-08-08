-- Migration to update posts table to work with spotify_tracks table

-- Add new column to reference spotify_tracks
ALTER TABLE posts ADD COLUMN spotify_track_id BIGINT REFERENCES spotify_tracks(id);

-- If you have existing data with spotify_track as JSONB, you might want to migrate it
-- This is optional - you can skip this if you don't have existing data
-- UPDATE posts SET spotify_track_id = NULL WHERE spotify_track IS NOT NULL;

-- Remove the old spotify_track column (optional - you can keep it for backup)
-- ALTER TABLE posts DROP COLUMN spotify_track;

-- Add some additional useful columns to spotify_tracks if they don't exist
-- (These might already exist based on your table structure)
ALTER TABLE spotify_tracks ADD COLUMN IF NOT EXISTS preview_url TEXT;
ALTER TABLE spotify_tracks ADD COLUMN IF NOT EXISTS external_url TEXT;
