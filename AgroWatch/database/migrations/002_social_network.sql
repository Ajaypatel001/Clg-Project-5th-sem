-- 002_social_network.sql
-- LinkedIn-style Farmer Profiles, Social Feed, Likes, Comments, and Group Membership

USE agrowatch;

-- Extend users profile safely (run via migrate script or MySQL 8+ ADD COLUMN IF NOT EXISTS)
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS bio TEXT NULL,
  ADD COLUMN IF NOT EXISTS experience_years INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS farming_type VARCHAR(60) DEFAULT 'Mixed Farming',
  ADD COLUMN IF NOT EXISTS languages VARCHAR(150) DEFAULT 'Hindi, English',
  ADD COLUMN IF NOT EXISTS kisan_id VARCHAR(60) NULL,
  ADD COLUMN IF NOT EXISTS cover_image_url VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS secondary_crops VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS soil_type VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS irrigation_method VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS verified_farmer BOOLEAN DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  group_id INT NULL,
  category ENUM('update', 'tip', 'question', 'harvest', 'disease_help', 'market') DEFAULT 'update',
  content TEXT NOT NULL,
  crop_tag VARCHAR(100) NULL,
  location VARCHAR(150) NULL,
  image_url VARCHAR(500) NULL,
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (group_id) REFERENCES farmer_groups(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS post_likes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_post_like (post_id, user_id),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS post_comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  user_id INT NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS group_members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  group_id INT NOT NULL,
  user_id INT NOT NULL,
  role ENUM('member', 'moderator', 'admin') DEFAULT 'member',
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_group_member (group_id, user_id),
  FOREIGN KEY (group_id) REFERENCES farmer_groups(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
