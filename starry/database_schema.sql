-- StarryNight Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Create posts table
CREATE TABLE IF NOT EXISTS posts (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT,
  image_url TEXT,
  spotify_track_id BIGINT,
  upvotes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create spotify_tracks table (this should match your existing table structure)
CREATE TABLE IF NOT EXISTS spotify_tracks (
  id BIGSERIAL PRIMARY KEY,
  spotify_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  artist TEXT NOT NULL,
  album TEXT,
  image_url TEXT,
  preview_url TEXT,
  external_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id BIGSERIAL PRIMARY KEY,
  post_id BIGINT REFERENCES posts(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  author TEXT DEFAULT 'Anonymous',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add foreign key constraint for spotify_tracks
ALTER TABLE posts 
ADD CONSTRAINT fk_posts_spotify_track 
FOREIGN KEY (spotify_track_id) REFERENCES spotify_tracks(id);

-- Enable Row Level Security (RLS)
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE spotify_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations (for development)
-- Posts policies
CREATE POLICY "Posts are viewable by everyone" ON posts FOR SELECT USING (true);
CREATE POLICY "Posts are insertable by everyone" ON posts FOR INSERT WITH CHECK (true);
CREATE POLICY "Posts are updatable by everyone" ON posts FOR UPDATE USING (true);
CREATE POLICY "Posts are deletable by everyone" ON posts FOR DELETE USING (true);

-- Spotify tracks policies
CREATE POLICY "Spotify tracks are viewable by everyone" ON spotify_tracks FOR SELECT USING (true);
CREATE POLICY "Spotify tracks are insertable by everyone" ON spotify_tracks FOR INSERT WITH CHECK (true);
CREATE POLICY "Spotify tracks are updatable by everyone" ON spotify_tracks FOR UPDATE USING (true);
CREATE POLICY "Spotify tracks are deletable by everyone" ON spotify_tracks FOR DELETE USING (true);

-- Comments policies
CREATE POLICY "Comments are viewable by everyone" ON comments FOR SELECT USING (true);
CREATE POLICY "Comments are insertable by everyone" ON comments FOR INSERT WITH CHECK (true);
CREATE POLICY "Comments are updatable by everyone" ON comments FOR UPDATE USING (true);
CREATE POLICY "Comments are deletable by everyone" ON comments FOR DELETE USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_upvotes ON posts(upvotes DESC);
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments(post_id);
CREATE INDEX IF NOT EXISTS idx_spotify_tracks_spotify_id ON spotify_tracks(spotify_id);

-- Insert some sample data (optional)
-- INSERT INTO spotify_tracks (spotify_id, name, artist, album) VALUES 
-- ('sample123', 'Starlight', 'Sample Artist', 'Night Sky Album');

-- INSERT INTO posts (title, content, image_url, upvotes) VALUES 
-- ('Beautiful Starry Night', 'Amazing view of the milky way from my backyard!', 'https://example.com/starry-night.jpg', 5);
