-- ========================
-- DROP DATABASE IF EXISTS
-- ========================
DROP DATABASE IF EXISTS agrowatch;
CREATE DATABASE agrowatch;
USE agrowatch;

-- ========================
-- USERS
-- ========================
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  mobile VARCHAR(15),
  location VARCHAR(100),
  primary_crop VARCHAR(100),
  farm_size VARCHAR(50),
  status VARCHAR(20) DEFAULT 'active',
  is_public BOOLEAN DEFAULT TRUE,
  hide_location BOOLEAN DEFAULT FALSE,
  image_url VARCHAR(255),
  role VARCHAR(20) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (name,email,password,mobile,location,primary_crop,farm_size,role,image_url) VALUES
('Ramesh Patel','ramesh@gmail.com','$2a$10$abc','9876543210','Bhopal','Wheat','5 acre','user','https://randomuser.me/api/portraits/men/1.jpg'),
('Suresh Yadav','suresh@gmail.com','$2a$10$abc','9876543211','Indore','Rice','3 acre','admin','https://randomuser.me/api/portraits/men/2.jpg'),
('Amit Sharma','amit@gmail.com','$2a$10$abc','9876543212','Nagpur','Cotton','4 acre','user','https://randomuser.me/api/portraits/men/3.jpg'),
('Neha Singh','neha@gmail.com','$2a$10$abc','9876543213','Bhopal','Wheat','2 acre','user','https://randomuser.me/api/portraits/women/1.jpg'),
('Pooja Verma','pooja@gmail.com','$2a$10$abc','9876543214','Indore','Rice','1.5 acre','user','https://randomuser.me/api/portraits/women/2.jpg');

-- ========================
-- CROPS
-- ========================
CREATE TABLE crops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  season VARCHAR(50),
  description TEXT
);

INSERT INTO crops (name,season,description) VALUES
('Wheat','Rabi','Winter crop, high in protein'),
('Rice','Kharif','Water-intensive crop, staple food'),
('Cotton','Kharif','Cash crop used for textile industry'),
('Maize','Kharif','Used for food and fodder'),
('Sugarcane','Rabi','Cash crop, long-duration crop');

-- ========================
-- FARMS
-- ========================
CREATE TABLE farms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  name VARCHAR(100),
  location VARCHAR(200),
  area_acres DECIMAL(10,2),
  soil_type VARCHAR(100),
  crop_type VARCHAR(100),
  irrigation_type VARCHAR(100),
  status ENUM('active','inactive','harvested') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO farms (user_id,name,location,area_acres,soil_type,crop_type,irrigation_type,status) VALUES
(1,'Ramesh Farm','Bhopal, Madhya Pradesh',5.5,'Black Soil','Wheat','Drip','active'),
(2,'Suresh Rice Fields','Indore, Madhya Pradesh',3.2,'Alluvial','Rice','Canal','active'),
(3,'Amit Cotton Estate','Nagpur, Maharashtra',4.0,'Red Soil','Cotton','Sprinkler','active'),
(4,'Neha Wheat Land','Bhopal, Madhya Pradesh',2.0,'Loamy','Wheat','Drip','active'),
(5,'Pooja Rice Patch','Indore, Madhya Pradesh',1.5,'Clay','Rice','Canal','active');

-- ========================
-- WEATHER
-- ========================
CREATE TABLE weather (
  id INT AUTO_INCREMENT PRIMARY KEY,
  location VARCHAR(200),
  temperature DECIMAL(5,2),
  humidity INT,
  wind_speed DECIMAL(5,2),
  condition_text VARCHAR(100),
  pressure DECIMAL(7,2),
  visibility DECIMAL(5,2),
  uv_index DECIMAL(3,1),
  forecast_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO weather (location,temperature,humidity,wind_speed,condition_text,pressure,visibility,uv_index,forecast_date) VALUES
('Bhopal',32,60,10.5,'Sunny',1012.5,10,7.2,CURDATE()),
('Indore',34,55,12.0,'Cloudy',1010.8,9,6.5,CURDATE()),
('Nagpur',36,50,8.0,'Hot',1008.2,10,8.0,CURDATE());

-- ========================
-- MANDI PRICES
-- ========================
CREATE TABLE mandi_prices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  crop_name VARCHAR(100),
  price INT,
  location VARCHAR(100),
  date DATE
);

INSERT INTO mandi_prices (crop_name,price,location,date) VALUES
('Wheat',2200,'Bhopal',CURDATE()),
('Rice',1800,'Indore',CURDATE()),
('Cotton',6000,'Nagpur',CURDATE()),
('Maize',1500,'Bhopal',CURDATE()),
('Sugarcane',3500,'Indore',CURDATE());

-- ========================
-- MARKET HISTORY
-- ========================
CREATE TABLE market_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  commodity VARCHAR(100),
  market VARCHAR(200),
  price DECIMAL(10,2),
  unit VARCHAR(50),
  recorded_at DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO market_history (commodity,market,price,unit,recorded_at) VALUES
('Wheat','Bhopal Mandi',2200,'Quintal',CURDATE()),
('Rice','Indore Mandi',1800,'Quintal',CURDATE()),
('Cotton','Nagpur Market',6000,'Bale',CURDATE());

-- ========================
-- ALERTS
-- ========================
CREATE TABLE alerts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  type VARCHAR(50),
  title VARCHAR(200),
  message TEXT,
  severity VARCHAR(20),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO alerts (user_id,type,title,message,severity,is_read) VALUES
(1,'weather','Heavy Rain Alert','Heavy rain expected tomorrow','high',FALSE),
(2,'market','Price Drop Alert','Rice prices dropping rapidly','medium',FALSE),
(3,'disease','Pest Alert','Cotton bollworm detected','high',FALSE),
(4,'weather','Frost Alert','Frost expected in wheat fields','medium',FALSE);

-- ========================
-- CROP DISEASES
-- ========================
CREATE TABLE crop_diseases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  crop_id INT,
  name VARCHAR(150),
  symptoms TEXT,
  treatment TEXT,
  prevention TEXT,
  severity VARCHAR(20),
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE CASCADE
);

INSERT INTO crop_diseases (crop_id,name,symptoms,treatment,prevention,severity,image_url) VALUES
(1,'Rust','Yellow-orange spots on leaves','Use fungicide sprays','Crop rotation, resistant varieties','high','https://example.com/images/rust.jpg'),
(2,'Blast','Leaf blast, wilting','Apply tricyclazole','Resistant rice varieties','high','https://example.com/images/blast.jpg'),
(3,'Bollworm','Bolls damaged, holes','Use pheromone traps, pesticides','Timely monitoring, trap crops','high','https://example.com/images/bollworm.jpg');

-- ========================
-- MESSAGES
-- ========================
CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT,
  receiver_id INT,
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO messages (sender_id,receiver_id,message) VALUES
(1,2,'Hello Suresh, how are the rice crops this season?'),
(2,1,'Hi Ramesh, rice crops are doing well.'),
(3,1,'Ramesh, need advice on cotton pest control.'),
(4,1,'Hey Ramesh, wheat harvest time update?');

-- ========================
-- FEEDBACK
-- ========================
CREATE TABLE feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  name VARCHAR(100),
  message TEXT,
  type VARCHAR(50),
  rating INT,
  comment TEXT,
  is_resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO feedback (user_id,name,message,type,rating,comment,is_resolved) VALUES
(1,'Ramesh','App is very useful','suggestion',5,'Add more crop data',TRUE),
(2,'Suresh','Mandi prices feature is great','complaint',4,'Need real-time update',FALSE),
(3,'Amit','Good weather info','compliment',5,'Keep it up',TRUE);

-- ========================
-- SEEDS
-- ========================
CREATE TABLE seeds (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  company VARCHAR(100),
  crop_type VARCHAR(100),
  season VARCHAR(50),
  yield_per_acre INT,
  description TEXT
);

INSERT INTO seeds (name,company,crop_type,season,yield_per_acre,description) VALUES
('Wheat-101','Kisan Seeds','Wheat','Rabi',30,'High yield wheat variety'),
('Rice-202','AgroSeeds','Rice','Kharif',25,'Disease-resistant rice variety'),
('Cotton-303','FarmGrow','Cotton','Kharif',20,'High-quality cotton seeds');

-- ========================
-- NOTIFICATIONS
-- ========================
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO notifications (user_id,message) VALUES
(1,'Weather updated for Bhopal'),
(2,'Mandi prices updated for Indore'),
(3,'New pest alert for cotton'),
(4,'Wheat harvest reminder for Bhopal');