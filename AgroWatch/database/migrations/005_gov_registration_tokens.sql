-- 005_gov_registration_tokens.sql
-- Government Crop Registration, Schemes & Mandi/Procurement Token Booking

USE agrowatch;

CREATE TABLE IF NOT EXISTS gov_schemes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  department VARCHAR(150) NOT NULL,
  season VARCHAR(60) DEFAULT 'Rabi / Kharif',
  benefits TEXT,
  eligibility TEXT,
  deadline DATE NULL,
  status ENUM('open', 'closed') DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS procurement_centers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  district VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  supported_crops VARCHAR(255) DEFAULT 'Wheat, Rice, Cotton, Maize',
  daily_slot_capacity INT DEFAULT 40,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS crop_registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  registration_code VARCHAR(40) UNIQUE NOT NULL,
  user_id INT NOT NULL,
  farm_id INT NULL,
  scheme_id INT NULL,
  crop_name VARCHAR(100) NOT NULL,
  variety VARCHAR(100) NULL,
  season VARCHAR(50) NOT NULL,
  survey_number VARCHAR(80) NOT NULL,
  village_tehsil VARCHAR(150) NOT NULL,
  area_acres DECIMAL(8,2) NOT NULL,
  expected_quantity_qtl DECIMAL(8,2) NOT NULL,
  bank_last4 VARCHAR(10) NULL,
  status ENUM('submitted', 'under_review', 'approved', 'rejected') DEFAULT 'submitted',
  admin_remarks TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE SET NULL,
  FOREIGN KEY (scheme_id) REFERENCES gov_schemes(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS token_bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  token_code VARCHAR(40) UNIQUE NOT NULL,
  user_id INT NOT NULL,
  registration_id INT NULL,
  center_id INT NOT NULL,
  crop_name VARCHAR(100) NOT NULL,
  booking_date DATE NOT NULL,
  time_slot ENUM('08:00-10:00', '10:00-12:00', '12:00-14:00', '14:00-16:00', '16:00-18:00') NOT NULL,
  quantity_qtl DECIMAL(8,2) NOT NULL,
  vehicle_number VARCHAR(30) NULL,
  queue_number INT DEFAULT 1,
  status ENUM('booked', 'checked_in', 'completed', 'cancelled') DEFAULT 'booked',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (registration_id) REFERENCES crop_registrations(id) ON DELETE SET NULL,
  FOREIGN KEY (center_id) REFERENCES procurement_centers(id) ON DELETE CASCADE
);

INSERT INTO gov_schemes (code, title, department, season, benefits, eligibility, deadline, status)
SELECT * FROM (
  SELECT 'MSP-PROC-2026', 'Minimum Support Price (MSP) Crop Procurement', 'Dept. of Food & Public Distribution', 'Rabi 2026', 'Guaranteed MSP payout directly to bank account within 72 hours of procurement.', 'Registered farmers with verified land Khasra/Survey number.', DATE_ADD(CURDATE(), INTERVAL 60 DAY), 'open' UNION ALL
  SELECT 'PMFBY-2026', 'Pradhan Mantri Fasal Bima Yojana (Crop Insurance)', 'Ministry of Agriculture & Farmers Welfare', 'Kharif / Rabi', 'Comprehensive risk cover against natural calamities, pests, and post-harvest losses.', 'All farmers cultivating notified crops in notified areas.', DATE_ADD(CURDATE(), INTERVAL 45 DAY), 'open' UNION ALL
  SELECT 'SEED-SUB-2026', 'Certified High-Yield Seed Subsidy Scheme', 'State Agriculture Department', 'All Season', 'Up to 50% subsidy on certified Wheat, Paddy, and Pulses seeds.', 'Small & marginal farmers with valid Kisan registration.', DATE_ADD(CURDATE(), INTERVAL 90 DAY), 'open'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM gov_schemes LIMIT 1);

INSERT INTO procurement_centers (name, district, state, supported_crops, daily_slot_capacity)
SELECT * FROM (
  SELECT 'Bhopal Krishi Upaj Mandi Center', 'Bhopal', 'Madhya Pradesh', 'Wheat, Maize, Soybean, Gram', 50 UNION ALL
  SELECT 'Indore Devi Ahilya Procurement Yard', 'Indore', 'Madhya Pradesh', 'Wheat, Rice, Soybean, Sugarcane', 60 UNION ALL
  SELECT 'Nagpur APMC Cotton & Grain Hub', 'Nagpur', 'Maharashtra', 'Cotton, Wheat, Rice, Tur', 45
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM procurement_centers LIMIT 1);
