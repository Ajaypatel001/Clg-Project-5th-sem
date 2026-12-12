-- Create database
CREATE DATABASE IF NOT EXISTS moviestracker;

-- Drop the database if exists
DROP DATABASE IF EXISTS moviestracker;

-- Use the created database
USE moviestracker;

-- Create the category table
CREATE TABLE category (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(16),
  PRIMARY KEY(id)
);

-- Create the movie table with foreign key reference to the category table
CREATE TABLE movie (
  movieid INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(120),
  rating INT,
  category INT,
  mlength INT,
  PRIMARY KEY (movieid),
  FOREIGN KEY (category) REFERENCES category(id)  -- Added foreign key constraint
);

-- Insert categories
INSERT INTO category (name) VALUES 
  ("Horror"),
  ("sci-fi"),
  ("History"),
  ("Action"),
  ("Comedy"),
  ("Drama"),
  ("Thriller"),
  ("Romance"),
  ("Adventure"),
  ("Fantasy");

-- Insert movies
INSERT INTO movie (name, rating, category, mlength) VALUES
  ("Robot", 5, 3, 210),                -- History
  ("Kuch Kuch Hota Hai", 5, 1, 250),  -- Horror
  ("The Last Samurai", 4, 3, 154),    -- History
  ("Avengers: Endgame", 5, 4, 180),   -- Action
  ("Interstellar", 5, 2, 169),        -- Sci-fi
  ("The Conjuring", 4, 1, 112),       -- Horror
  ("Inception", 5, 7, 148),           -- Thriller
  ("Titanic", 5, 8, 195),             -- Romance
  ("The Lord of the Rings", 5, 10, 228),  -- Fantasy
  ("Pirates of the Caribbean", 4, 9, 143); -- Adventure
  
  
       select*from category;
       select*from movie;
       
       drop table category;
       drop table movie;
       
