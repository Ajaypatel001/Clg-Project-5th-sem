-- 003_seed_marketplace.sql
-- Agriculture Seeds Buying & Selling Marketplace

USE agrowatch;

CREATE TABLE IF NOT EXISTS seed_listings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seller_id INT NOT NULL,
  seed_id INT NULL,
  title VARCHAR(180) NOT NULL,
  company VARCHAR(120) NULL,
  crop_type VARCHAR(100) NOT NULL,
  variety VARCHAR(120) NULL,
  season ENUM('Kharif', 'Rabi', 'Zaid', 'All Season') DEFAULT 'Rabi',
  price_per_unit DECIMAL(10,2) NOT NULL,
  unit VARCHAR(40) DEFAULT 'kg',
  pack_size VARCHAR(50) DEFAULT '1 kg',
  stock_qty INT NOT NULL DEFAULT 0,
  germination_rate INT DEFAULT 90,
  yield_per_acre VARCHAR(80) NULL,
  is_organic BOOLEAN DEFAULT FALSE,
  is_certified BOOLEAN DEFAULT TRUE,
  location VARCHAR(150) NULL,
  image_url VARCHAR(500) NULL,
  description TEXT NULL,
  status ENUM('active', 'out_of_stock', 'paused') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (seed_id) REFERENCES seeds(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS seed_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(40) UNIQUE NOT NULL,
  buyer_id INT NOT NULL,
  seller_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  delivery_address TEXT NOT NULL,
  contact_phone VARCHAR(20) NOT NULL,
  payment_method ENUM('cod', 'mandi_pickup', 'upi_pending') DEFAULT 'cod',
  status ENUM('pending', 'confirmed', 'dispatched', 'delivered', 'cancelled') DEFAULT 'pending',
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS seed_order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  listing_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES seed_orders(id) ON DELETE CASCADE,
  FOREIGN KEY (listing_id) REFERENCES seed_listings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS seed_reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  listing_id INT NOT NULL,
  user_id INT NOT NULL,
  rating INT NOT NULL,
  comment TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (listing_id) REFERENCES seed_listings(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO seed_listings (seller_id, seed_id, title, company, crop_type, variety, season, price_per_unit, unit, pack_size, stock_qty, germination_rate, yield_per_acre, is_organic, is_certified, location, description)
SELECT * FROM (
  SELECT 1, 1, 'HD-3226 Pusa Yashasvi Wheat Seeds', 'Kisan Seeds Co-op', 'Wheat', 'HD-3226', 'Rabi', 65.00, 'kg', '40 kg Bag', 250, 94, '24-28 Qtl/Acre', FALSE, TRUE, 'Bhopal, Madhya Pradesh', 'High-yielding rust-resistant wheat variety suitable for timely sowing in irrigated conditions.' UNION ALL
  SELECT 2, 2, 'Pusa Basmati 1121 Certified Paddy', 'AgroSeeds India', 'Rice', 'PB-1121', 'Kharif', 110.00, 'kg', '25 kg Bag', 180, 92, '20-22 Qtl/Acre', FALSE, TRUE, 'Indore, Madhya Pradesh', 'Extra-long slender grain aromatic rice variety with strong export & mandi demand.' UNION ALL
  SELECT 3, 3, 'Organic Desi Cotton Seeds (Suraj)', 'FarmGrow Organic', 'Cotton', 'Suraj', 'Kharif', 480.00, 'packet', '450 g Packet', 120, 88, '12-15 Qtl/Acre', TRUE, TRUE, 'Nagpur, Maharashtra', 'Naturally resilient cotton seeds suited for black cotton soil with low water requirement.'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM seed_listings LIMIT 1);
