create database Blog_code;
 drop database blog_code;
use blog_code;

create table authors(
  author_id int auto_increment primary key,
  author_name varchar(100) not null
);

create table categories(
  category_id int auto_increment primary key,
  category_name varchar(100) not null
);

CREATE TABLE blogs (
  blog_id INT AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  author_id INT,
  category_id INT,
  tags VARCHAR(255),
  content VARCHAR(500),
  date DATE,
  likes INT DEFAULT 0,  -- Like column added with default value 0
  PRIMARY KEY (blog_id),
  FOREIGN KEY (author_id) REFERENCES authors(author_id),
  FOREIGN KEY (category_id) REFERENCES categories(category_id)
);


create table comments(
  comment_id int auto_increment primary key,
  blog_id int,
  author varchar(100),
  content varchar(255),
  date Date,
  foreign key(blog_id) references blogs(blog_id)
);

CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL
);


drop table comments;

insert into authors(author_name) values
('Alice Johnson'),
('Bob Smith'),
('Jane Doe'),
('John Doe');
drop table author;


insert into categories (category_name) values
('JavaScript'),
('Python'),
('CSS'),
('Machine Learning'),
('React'),
('Version Control'),
('Web Design'),
('Node.js'),
('SQL');
drop table categories;

INSERT INTO blogs (title, author_id, category_id, tags, content, date, likes)
VALUES
('Understanding JavaScript Closures', 1, 1, '["JavaScript", "Closures", "Programming"]', 
'Closures are a fundamental concept in JavaScript. They allow functions to access variables from an outer function scope, even after the outer function has returned.', '2024-11-12', 0),

('Getting Started with Python Data Science', 2, 2, '["Python", "Data Science", "Tutorial"]', 
'Python is a powerful language for data science due to its vast array of libraries like NumPy, Pandas, and Matplotlib.', '2024-11-10', 0),

('CSS Grid Layout: A Beginner''s Guide', 3, 3, '["CSS", "Web Design", "Grid Layout"]', 
'CSS Grid Layout is a powerful layout system for creating responsive and flexible web designs.', '2024-10-25', 0),

('Exploring Machine Learning with Python', 1, 4, '["Machine Learning", "Python", "AI"]', 
'Machine learning is a branch of AI that focuses on building models that improve with data.', '2024-11-05', 0),

('An Introduction to React JS', 3, 5, '["React", "JavaScript", "Frontend"]', 
'React is a popular JavaScript library for building user interfaces.', '2024-10-30', 0),

('How to Use Git for Version Control', 4, 6, '["Git", "Version Control", "Collaboration"]', 
'Git is an essential tool for developers to track code changes and collaborate with others.', '2024-09-15', 0),

('Responsive Web Design Principles', 2, 7, '["Web Design", "Responsive", "CSS"]', 
'Responsive design ensures that a website looks good on any device.', '2024-10-01', 0),

('Building REST APIs with Node.js', 1, 8, '["Node.js", "API", "Backend"]', 
'Node.js is a great choice for building scalable backend applications with RESTful APIs.', '2024-09-20', 0),

('Understanding Asynchronous JavaScript', 3, 1, '["JavaScript", "Async", "Programming"]', 
'Asynchronous programming is essential for tasks that involve waiting, such as fetching data from APIs.', '2024-10-05', 0),

('A Guide to SQL for Data Analysis', 2, 9, '["SQL", "Data Analysis", "Database"]', 
'SQL is a language designed for managing and analyzing data in databases.', '2024-08-22', 0);

drop table blogs;

insert into comments (blog_id, author, content, date) VALUES
(1, 'John Doe', 'Great explanation! Closures were confusing...', '2024-11-12'),
(3, 'Alice Johnson', 'Thanks for this guide! CSS Grid really simplifies...', '2024-10-26'),
(4, 'Bob Smith', 'Nice introduction! Looking forward to more...', '2024-11-06'),
(6, 'Jane Doe', 'This was very helpful, thanks!', '2024-09-16'),
(8, 'John Doe', 'Clear and concise. I found this very useful.', '2024-09-21'),
(10, 'Alice Johnson', 'This was exactly what I needed, thanks!', '2024-08-23');
drop table comments;


select * from authors;
select * from categories;
select * from blogs;
select * from comments;
select * from users;



drop table authors;
drop table comments;
drop table categories;
drop table blogs;
drop table users;

SELECT 
    blog.blog_id, 
    blog.title, 
    authors.author_name, 
    categories.category_name
  FROM blogs blog
  INNER JOIN authors ON blog.author_id = authors.author_id
  INNER JOIN categories ON blog.category_id = categories.category_id