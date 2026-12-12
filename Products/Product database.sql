create database product;
DROP DATABASE product;

use product;

CREATE TABLE users (
  id int NOT NULL AUTO_INCREMENT,
  name varchar(100) NOT NULL,
  email varchar(150) NOT NULL,
  password varchar(255) NOT NULL,
  created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO users (id, name, email, password) VALUES
(1, 'Alice', 'alice@example.com', 'pass123'),
(2, 'Bob', 'bob@example.com', 'pass456'),
(3, 'Charlie', 'charlie@example.com', 'pass789'),
(4, 'David', 'david@example.com', 'pass000');



CREATE TABLE Category (
    id INT AUTO_INCREMENT PRIMARY KEY,  -- Unique ID for each category
    Category_name VARCHAR(100) NOT NULL          -- Name of the category (e.g., Electronics, Furniture)
);
	
INSERT INTO Category (Category_name)
VALUES
('Electronics'),
('Furniture'),
('Clothing'),
('Books');


CREATE TABLE Items (
    id INT AUTO_INCREMENT PRIMARY KEY, -- Unique ID for each item
    Items_name VARCHAR(255) NOT NULL, -- Name of the item (e.g., Phone, Laptop)
    description TEXT NOT NULL, -- Details about the item
    price DECIMAL(10, 2) NOT NULL, -- Price in INR with up to 2 decimal places	
    category VARCHAR(100) NOT NULL, -- Item category
    image_url VARCHAR(255), -- Path or URL of the uploaded image (optional)
    item_condition ENUM('New', 'Used', 'Refurbished') DEFAULT 'New', -- Condition of the item
    user_id INT NOT NULL, -- ID of the user who added the item (foreign key to Users table)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Timestamp when the item was added
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, -- Timestamp for last update
    FOREIGN KEY (user_id) REFERENCES Users(id) -- Linking user_id to Users table
);


-- Insert sample data into AddItems table
INSERT INTO Items (Items_name, description, price, category, image_url, item_condition, user_id)
VALUES
('Laptop', 'A high-performance laptop suitable for gaming and programming.', 65000.00, 'Electronics', 'https://example.com/images/laptop.jpg', 'New', 1),
('Smartphone', 'Latest model with advanced features and a sleek design.', 30000.00, 'Electronics', 'https://example.com/images/smartphone.jpg', 'New', 2),
('Washing Machine', 'A top-load washing machine with energy-saving features.', 15000.00, 'Home Appliances', 'https://example.com/images/washing-machine.jpg', 'Refurbished', 3),
('Refrigerator', 'Double-door refrigerator with a large storage capacity.', 35000.00, 'Home Appliances', 'https://example.com/images/refrigerator.jpg', 'Used', 4);


select * from users;
select * from Category;
select * from Items;

Drop table users;
Drop table Category;
Drop table Items;