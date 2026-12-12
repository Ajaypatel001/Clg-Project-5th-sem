-- 007_fertilizer_and_production.sql
-- Additive migration for Fertilizer Booking, Crop Production Records, Wheat Procurement links, and Farmer Payments
-- Reuses existing crop_cycles, crop_registrations, token_bookings, procurement_centers, and notifications tables.

USE agrowatch;

-- 1. Extend crop_cycles with complete production & stock tracking
ALTER TABLE crop_cycles
  ADD COLUMN IF NOT EXISTS cultivated_area_acres DECIMAL(8,2) DEFAULT 1.00,
  ADD COLUMN IF NOT EXISTS seed_qty_kg DECIMAL(8,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS fertilizer_qty_kg DECIMAL(8,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS irrigation_history TEXT NULL,
  ADD COLUMN IF NOT EXISTS health_status ENUM('healthy', 'needs_attention', 'critical') DEFAULT 'healthy',
  ADD COLUMN IF NOT EXISTS available_for_sale_qtl DECIMAL(8,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS sold_qtl DECIMAL(8,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS image_url VARCHAR(500) NULL;

-- 2. Extend crop_registrations and token_bookings for wheat selling & demo/official mode clarity
ALTER TABLE crop_registrations
  ADD COLUMN IF NOT EXISTS crop_cycle_id INT NULL,
  ADD COLUMN IF NOT EXISTS quality_grade VARCHAR(60) DEFAULT 'Grade A (FAQ)',
  ADD COLUMN IF NOT EXISTS moisture_content_pct DECIMAL(5,2) NULL,
  ADD COLUMN IF NOT EXISTS booking_mode ENUM('demo', 'official') DEFAULT 'demo';

ALTER TABLE token_bookings
  ADD COLUMN IF NOT EXISTS crop_cycle_id INT NULL,
  ADD COLUMN IF NOT EXISTS quality_grade VARCHAR(60) DEFAULT 'Grade A (FAQ)',
  ADD COLUMN IF NOT EXISTS booking_mode ENUM('demo', 'official') DEFAULT 'demo';

-- 3. Fertilizer Products
CREATE TABLE IF NOT EXISTS fertilizer_products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  type VARCHAR(80) NOT NULL,
  unit VARCHAR(40) DEFAULT '50 kg Bag',
  price_per_unit DECIMAL(10,2) NOT NULL,
  subsidized_note VARCHAR(160) NULL,
  description TEXT NULL,
  image_url VARCHAR(500) NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Fertilizer Distribution Centers
CREATE TABLE IF NOT EXISTS fertilizer_centers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  district VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  address VARCHAR(255) NULL,
  daily_capacity INT DEFAULT 60,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Per-Center Fertilizer Stock Inventory
CREATE TABLE IF NOT EXISTS fertilizer_center_stock (
  id INT AUTO_INCREMENT PRIMARY KEY,
  center_id INT NOT NULL,
  product_id INT NOT NULL,
  stock_qty INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_center_product (center_id, product_id),
  FOREIGN KEY (center_id) REFERENCES fertilizer_centers(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES fertilizer_products(id) ON DELETE CASCADE
);

-- 6. Fertilizer Bookings
CREATE TABLE IF NOT EXISTS fertilizer_bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_ref VARCHAR(40) UNIQUE NOT NULL,
  user_id INT NOT NULL,
  crop_cycle_id INT NULL,
  product_id INT NOT NULL,
  center_id INT NOT NULL,
  quantity INT NOT NULL,
  collection_date DATE NOT NULL,
  time_slot ENUM('08:00-10:00', '10:00-12:00', '12:00-14:00', '14:00-16:00', '16:00-18:00') NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('Pending', 'Approved', 'Ready for Collection', 'Collected', 'Rejected', 'Cancelled') DEFAULT 'Pending',
  booking_mode ENUM('demo', 'official') DEFAULT 'demo',
  admin_remarks TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (crop_cycle_id) REFERENCES crop_cycles(id) ON DELETE SET NULL,
  FOREIGN KEY (product_id) REFERENCES fertilizer_products(id) ON DELETE CASCADE,
  FOREIGN KEY (center_id) REFERENCES fertilizer_centers(id) ON DELETE CASCADE
);

-- 7. Farmer Payments & Ledger
CREATE TABLE IF NOT EXISTS farmer_payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  payment_ref VARCHAR(40) UNIQUE NOT NULL,
  user_id INT NOT NULL,
  category ENUM('fertilizer', 'seed_order', 'wheat_procurement', 'subsidy') NOT NULL,
  reference_code VARCHAR(60) NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(50) DEFAULT 'Demo Ledger',
  status ENUM('pending', 'paid', 'credited', 'cancelled') DEFAULT 'pending',
  booking_mode ENUM('demo', 'official') DEFAULT 'demo',
  notes VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Seed Demo Fertilizer Products
INSERT INTO fertilizer_products (name, type, unit, price_per_unit, subsidized_note, description)
SELECT * FROM (
  SELECT 'Neem Coated Urea (46% N)', 'Urea', '45 kg Bag', 266.50, 'Demo reference rate (Not linked to official iFMS)', 'Slow-release nitrogen fertilizer suitable for top dressing in wheat, paddy, and maize.' UNION ALL
  SELECT 'DAP (18-46-0) Di-Ammonium Phosphate', 'DAP', '50 kg Bag', 1350.00, 'Demo reference rate (Not linked to official iFMS)', 'Basal phosphate + nitrogen fertilizer ideal during sowing for strong root development.' UNION ALL
  SELECT 'NPK 19:19:19 Water Soluble', 'NPK', '25 kg Bag', 1650.00, 'Standard retail demo pricing', 'Balanced foliar and fertigation nutrition for vegetative and flowering stages.' UNION ALL
  SELECT 'MOP (Muriate of Potash 60%)', 'Potash', '50 kg Bag', 1700.00, 'Standard retail demo pricing', 'Improves grain weight, drought tolerance, and disease resistance.' UNION ALL
  SELECT 'Nano Urea Liquid (500 ml)', 'Bio/Nano', '500 ml Bottle', 225.00, 'Demo reference rate', 'High-efficiency foliar nitrogen spray reducing bulk bag usage.'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM fertilizer_products LIMIT 1);

-- Seed Demo Distribution Centers
INSERT INTO fertilizer_centers (name, district, state, address, daily_capacity)
SELECT * FROM (
  SELECT 'Bhopal Kisan Seva Fertilizer Kendra', 'Bhopal', 'Madhya Pradesh', 'Berasia Road Mandi Gate 2, Bhopal', 80 UNION ALL
  SELECT 'Indore Cooperative Agri Input Center', 'Indore', 'Madhya Pradesh', 'Laxmibai Nagar Mandi Campus, Indore', 70 UNION ALL
  SELECT 'Nagpur Vidarbha Agro Distribution Hub', 'Nagpur', 'Maharashtra', 'Kalamna Market Yard, Nagpur', 60
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM fertilizer_centers LIMIT 1);

-- Seed Center Stock
INSERT IGNORE INTO fertilizer_center_stock (center_id, product_id, stock_qty)
SELECT c.id, p.id, 120
FROM fertilizer_centers c
CROSS JOIN fertilizer_products p;
