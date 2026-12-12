-- 001_repair_missing_tables.sql
-- Additive, non-destructive repair for tables referenced by existing backend routes
-- Safe to run multiple times (CREATE TABLE IF NOT EXISTS)

USE agrowatch;

-- 1. Soil Data (queried by /api/soil)
CREATE TABLE IF NOT EXISTS soil_data (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  farm_id INT NULL,
  zone_id INT NULL,
  location VARCHAR(150) DEFAULT 'Bhopal',
  time VARCHAR(50) NULL,
  moisture DECIMAL(5,2) NOT NULL DEFAULT 45.00,
  ph DECIMAL(4,2) NOT NULL DEFAULT 6.80,
  temperature DECIMAL(5,2) NOT NULL DEFAULT 26.50,
  nitrogen DECIMAL(6,2) NULL,
  phosphorus DECIMAL(6,2) NULL,
  potassium DECIMAL(6,2) NULL,
  ec DECIMAL(5,2) NULL,
  notes TEXT NULL,
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE SET NULL
);

INSERT INTO soil_data (location, time, moisture, ph, temperature, nitrogen, phosphorus, potassium)
SELECT * FROM (
  SELECT 'Bhopal', '08:00 AM', 48.5, 6.8, 25.0, 140.0, 42.0, 185.0 UNION ALL
  SELECT 'Bhopal', '12:00 PM', 45.2, 6.8, 27.4, 138.0, 41.0, 182.0 UNION ALL
  SELECT 'Bhopal', '04:00 PM', 42.8, 6.7, 28.1, 136.0, 40.0, 180.0 UNION ALL
  SELECT 'Indore', '08:00 AM', 54.0, 7.1, 24.5, 152.0, 48.0, 195.0 UNION ALL
  SELECT 'Nagpur', '08:00 AM', 36.4, 6.5, 29.2, 122.0, 35.0, 168.0
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM soil_data LIMIT 1);

-- 2. Irrigation Schedules (queried by /api/irrigation)
CREATE TABLE IF NOT EXISTS irrigation_schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  farm_id INT NULL,
  plot_name VARCHAR(120) NOT NULL,
  crop_name VARCHAR(100) NOT NULL,
  next_irrigation DATETIME NOT NULL,
  duration_minutes INT DEFAULT 45,
  water_liters DECIMAL(10,2) DEFAULT 500.00,
  status ENUM('scheduled', 'active', 'completed', 'paused') DEFAULT 'scheduled',
  auto_mode BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE SET NULL
);

-- 3. Farmer Groups (queried by /api/groups)
CREATE TABLE IF NOT EXISTS farmer_groups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  location VARCHAR(150),
  crop VARCHAR(100),
  members TEXT,
  creator_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE SET NULL
);

INSERT INTO farmer_groups (name, description, location, crop, members, creator_id)
SELECT * FROM (
  SELECT 'MP Wheat Growers Association', 'Sharing best practices on Rabi wheat varieties, irrigation, and MSP procurement.', 'Bhopal, Madhya Pradesh', 'Wheat', 'Ramesh Patel, Neha Singh, Suresh Yadav', 1 UNION ALL
  SELECT 'Vidarbha Cotton Collective', 'Integrated pest management and bollworm prevention for cotton farmers.', 'Nagpur, Maharashtra', 'Cotton', 'Amit Sharma, Rajesh Deshmukh', 3 UNION ALL
  SELECT 'Malwa Organic Rice Network', 'Sustainable SRI rice cultivation and direct mandi linkage.', 'Indore, Madhya Pradesh', 'Rice', 'Suresh Yadav, Pooja Verma', 2
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM farmer_groups LIMIT 1);

-- 4. Followers (queried by /api/farmers/:id and /api/farmers/:id/follow)
CREATE TABLE IF NOT EXISTS followers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  follower_id INT NOT NULL,
  following_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_follow (follower_id, following_id),
  FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. Testimonials (queried by /api/testimonials and /api/admin/stats)
CREATE TABLE IF NOT EXISTS testimonials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(150),
  crop VARCHAR(100),
  rating INT NOT NULL DEFAULT 5,
  comment TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

INSERT INTO testimonials (user_id, name, location, crop, rating, comment)
SELECT * FROM (
  SELECT 1, 'Ramesh Patel', 'Bhopal', 'Wheat', 5, 'AgroWatch weather alerts saved my Rabi wheat harvest from unexpected unseasonal rain.' UNION ALL
  SELECT 2, 'Suresh Yadav', 'Indore', 'Rice', 5, 'Tracking live mandi prices helped me sell my rice stock at a 12% better rate.' UNION ALL
  SELECT 3, 'Amit Sharma', 'Nagpur', 'Cotton', 4, 'Disease prevention tips and peer advice from cotton growers reduced my pesticide cost.'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM testimonials LIMIT 1);
