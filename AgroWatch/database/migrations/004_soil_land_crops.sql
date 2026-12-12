-- 004_soil_land_crops.sql
-- Farm Zones, Crop Cycles, and Smart Irrigation Logs

USE agrowatch;

CREATE TABLE IF NOT EXISTS farm_zones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  farm_id INT NOT NULL,
  user_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  crop_name VARCHAR(100) NULL,
  area_acres DECIMAL(8,2) DEFAULT 1.00,
  health_index INT DEFAULT 85,
  moisture_pct DECIMAL(5,2) DEFAULT 55.00,
  light_level INT DEFAULT 75,
  status ENUM('healthy', 'needs_attention', 'action_required') DEFAULT 'healthy',
  last_irrigated_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS crop_cycles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  farm_id INT NOT NULL,
  zone_id INT NULL,
  crop_name VARCHAR(100) NOT NULL,
  variety VARCHAR(100) NULL,
  season VARCHAR(50) DEFAULT 'Rabi',
  sowing_date DATE NOT NULL,
  expected_harvest_date DATE NULL,
  actual_harvest_date DATE NULL,
  stage ENUM('sowing', 'germination', 'vegetative', 'flowering', 'ripening', 'harvested') DEFAULT 'sowing',
  expected_yield_qtl DECIMAL(8,2) NULL,
  actual_yield_qtl DECIMAL(8,2) NULL,
  notes TEXT NULL,
  status ENUM('active', 'completed', 'failed') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE,
  FOREIGN KEY (zone_id) REFERENCES farm_zones(id) ON DELETE SET NULL
);
