-- ======================================================
-- Create Single Database: path_for_you
-- ======================================================
DROP DATABASE IF EXISTS path_for_you;
CREATE DATABASE path_for_you;
USE path_for_you;


-- ======================================================
-- Section 1: Admin Table (mad_admin)
-- ======================================================
CREATE TABLE mad_admin (
    mad_admin_id INT AUTO_INCREMENT PRIMARY KEY,
    mad_email VARCHAR(255) NOT NULL UNIQUE,
    mad_password_hash VARCHAR(255) NOT NULL,
    mad_name VARCHAR(100),
    mad_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    mad_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO mad_admin (mad_email, mad_password_hash, mad_name)
VALUES ('admin1@example.com', 'admin1', 'Admin One');


-- ======================================================
-- Section 2: Training & Jobs Management System Tables
-- ======================================================

-- 1. tp_users Table
CREATE TABLE tp_users (
  tp_uid INT NOT NULL AUTO_INCREMENT,
  tp_uname VARCHAR(100) NOT NULL,
  tp_uemail VARCHAR(150) NOT NULL,
  tp_upassword VARCHAR(255) NOT NULL,
  tp_ucontact VARCHAR(15),
  tp_uuser_type ENUM('Technical', 'Non-Technical') NOT NULL,
  tp_ucreated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  tp_uupdated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (tp_uid),
  UNIQUE KEY tp_uemail (tp_uemail)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO tp_users (tp_uname, tp_uemail, tp_upassword, tp_ucontact, tp_uuser_type) 
VALUES 
('John Doe', 'john.doe@example.com', 'hashed_password_1', '1234567890', 'Technical'),
('Jane Smith', 'jane.smith@example.com', 'hashed_password_2', '9876543210', 'Non-Technical'),
('Alice Johnson', 'alice.johnson@example.com', 'hashed_password_3', '5555555555', 'Technical');

-- 2. Jobs Table (MOVED UP so foreign keys can reference it)
CREATE TABLE Jobs (
    job_id INT PRIMARY KEY AUTO_INCREMENT,
    jobtitle VARCHAR(100) NOT NULL,
    description TEXT,
    jobType ENUM('Technical', 'Non-Technical') NOT NULL,
	job_company VARCHAR(100) NOT NULL,
    jobLocation VARCHAR(100),
    jobSalary DECIMAL(10, 2),
    experience VARCHAR(100),
    responsibility TEXT,
    requirements TEXT,
    job_post VARCHAR(100),
    job_work_profile VARCHAR(100),
    qualification VARCHAR(200),
    salary_LPA DECIMAL(10, 2),
    working_home ENUM('Yes', 'No') DEFAULT 'No',
    ta ENUM('Yes', 'No') DEFAULT 'No',
    da ENUM('Yes', 'No') DEFAULT 'No',
    hra ENUM('Yes', 'No') DEFAULT 'No',
    pf ENUM('Yes', 'No') DEFAULT 'No',
    esic ENUM('Yes', 'No') DEFAULT 'No',
    insurance ENUM('Yes', 'No') DEFAULT 'No',
	hostel ENUM('Yes', 'No') DEFAULT 'No',
	canteen ENUM('Yes', 'No') DEFAULT 'No',
    gratuity ENUM('Yes', 'No') DEFAULT 'No',
    accommodation ENUM('Yes', 'No') DEFAULT 'No',
    other_facility TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	applyStartDate DATE NOT NULL, 
    deadline DATE NOT NULL,
    job_time_type ENUM('Full-Time', 'Part-Time') DEFAULT 'Full-Time' -- NEW COLUMN ADDED HERE
);

-- ======================================================
-- Inserting ALL TYPES of Realistic Job Data
-- ======================================================
INSERT INTO Jobs (
    jobtitle, description, jobType, job_company, jobLocation, jobSalary, experience, responsibility, 
    requirements, job_post, job_work_profile, qualification, salary_LPA, working_home, applyStartDate, deadline, job_time_type
) VALUES
    -- TECHNICAL | FULL-TIME | FRESHER
    ('Junior Software Developer', 'We are looking for an enthusiastic fresher to join our backend team.', 'Technical', 'TechGenix Ltd', 'Pune', 30000.00, 'Fresher', 'Write clean code, fix bugs, learn from senior devs.', 'Basic knowledge of Java/Python, Data Structures.', 'Junior Developer', 'Backend Development', 'B.Tech / MCA in CS', 3.60, 'No', '2025-01-10', '2025-03-10', 'Full-Time'),
    
    -- NON-TECHNICAL | FULL-TIME | FRESHER
    ('HR Trainee', 'Excellent opportunity for a fresher to start a career in Human Resources.', 'Non-Technical', 'Global Solutions', 'Bangalore', 25000.00, 'Fresher', 'Assist in recruitment, onboarding, and employee engagement.', 'Good communication skills, MS Office.', 'HR Executive', 'Human Resources', 'BBA / MBA in HR', 3.00, 'No', '2025-01-15', '2025-03-20', 'Full-Time'),
    
    -- TECHNICAL | PART-TIME | EXPERIENCED
    ('Part-Time React Developer', 'Need an experienced React developer for a part-time remote role.', 'Technical', 'Innovate UI', 'Remote (Anywhere)', 40000.00, '2-4 years', 'Build reusable React components, optimize app performance.', 'React.js, Redux, Tailwind CSS.', 'Frontend Developer', 'Web Development', 'Any Graduate', 4.80, 'Yes', '2025-02-01', '2025-04-15', 'Part-Time'),
    
    -- NON-TECHNICAL | PART-TIME | FRESHER
    ('Customer Support Executive (Night Shift)', 'Looking for part-time customer support reps.', 'Non-Technical', 'CallConnect BPO', 'Hyderabad', 15000.00, 'Fresher', 'Handle customer queries via chat and email.', 'Fluent English, Typing speed 40 WPM.', 'Support Agent', 'Customer Service', '12th Pass / Graduate', 1.80, 'Yes', '2025-02-05', '2025-05-01', 'Part-Time'),
    
    -- TECHNICAL | FULL-TIME | EXPERIENCED
    ('Senior Cloud Architect', 'Lead our cloud migration and infrastructure planning.', 'Technical', 'CloudSync Corp', 'Mumbai', 150000.00, '7-10 years', 'Design AWS architecture, ensure security and scalability.', 'AWS Certified Solutions Architect, Kubernetes.', 'Cloud Architect', 'Cloud Infrastructure', 'B.Tech / M.Tech', 18.00, 'Yes', '2025-01-20', '2025-03-30', 'Full-Time'),
    
    -- NON-TECHNICAL | FULL-TIME | EXPERIENCED
    ('Marketing Strategy Manager', 'Drive our digital marketing campaigns globally.', 'Non-Technical', 'BrandBoosters', 'Delhi', 80000.00, '4-6 years', 'Plan SEO/SEM campaigns, manage marketing budget.', 'Proven experience in Google Ads, SEO tools.', 'Marketing Manager', 'Marketing', 'MBA in Marketing', 9.60, 'No', '2025-02-10', '2025-04-10', 'Full-Time'),
    
    -- TECHNICAL | PART-TIME | FRESHER
    ('Python Data Analyst Intern', 'Part-time internship for students or freshers.', 'Technical', 'DataMinds Pvt Ltd', 'Chennai', 12000.00, 'Fresher', 'Data cleaning, running SQL queries, Python scripts.', 'Python, Pandas, SQL basics.', 'Intern', 'Data Analytics', 'B.Sc / B.Tech pursuing', 1.44, 'Yes', '2025-02-15', '2025-04-25', 'Part-Time'),
    
    -- NON-TECHNICAL | PART-TIME | EXPERIENCED
    ('Freelance Content Writer', 'Write technical blogs and marketing copy on a part-time basis.', 'Non-Technical', 'WriteRight Media', 'Remote', 20000.00, '1-3 years', 'Deliver 3-4 articles per week, SEO optimized.', 'Excellent grammar, SEO knowledge.', 'Content Writer', 'Content Creation', 'BA / MA in English or Journalism', 2.40, 'Yes', '2025-01-25', '2025-03-15', 'Part-Time'),
    
    -- TECHNICAL | FULL-TIME | FRESHER (Another one)
    ('QA Tester (Manual & Automation)', 'Great starting point for freshers wanting to enter software testing.', 'Technical', 'BugFree Tech', 'Pune', 28000.00, 'Fresher', 'Write test cases, perform manual testing, learn Selenium.', 'Attention to detail, basic programming.', 'QA Engineer', 'Software Testing', 'B.E / B.Tech', 3.36, 'No', '2025-02-01', '2025-04-05', 'Full-Time'),
    
    -- NON-TECHNICAL | FULL-TIME | FRESHER
    ('Business Development Associate', 'B2B sales and lead generation role for fresh graduates.', 'Non-Technical', 'SalesPro', 'Bangalore', 35000.00, 'Fresher', 'Cold calling, client meetings, lead conversion.', 'Confidence, Negotiation skills.', 'BDE', 'Sales', 'Any Graduate', 4.20, 'No', '2025-02-05', '2025-04-20', 'Full-Time'),
    
    -- TECHNICAL | FULL-TIME | MID-LEVEL
    ('Cyber Security Analyst', 'Protect enterprise networks from threats.', 'Technical', 'SecureNet', 'Gurgaon', 70000.00, '2-5 years', 'Monitor logs, incident response, vulnerability scanning.', 'CEH, CompTIA Security+.', 'Security Analyst', 'Cyber Security', 'B.Tech / M.Tech', 8.40, 'No', '2025-02-12', '2025-04-30', 'Full-Time');


-- 3. job_applications Table (Updated with Job ID and correct constraints)
CREATE TABLE job_applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL, -- UNIQUE removed to allow multiple applications
    phone VARCHAR(15) NOT NULL, 
    dob DATE NULL,
    gender ENUM('Male', 'Female', 'Other') NULL,
    qualification VARCHAR(50) NOT NULL,
    specialization VARCHAR(100) NULL,
    passing_year YEAR NULL,
    university VARCHAR(100) NULL,
    work_experience INT DEFAULT 0,
    skills TEXT NULL,
    resume_path VARCHAR(255) NULL,
    aadhar_no CHAR(12) NOT NULL, -- UNIQUE removed to allow multiple applications
    photo_path VARCHAR(255) NULL,
    state VARCHAR(100) NULL,
    district VARCHAR(100) NULL,
    city VARCHAR(100) NULL,
    application_status ENUM('Pending', 'Reviewed', 'Accepted', 'Rejected') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    job_id INT NULL, -- NEW COLUMN ADDED HERE
    UNIQUE KEY unique_application (email, job_id), -- Prevents same user from applying to the same job twice
    CONSTRAINT fk_job_applications_job FOREIGN KEY (job_id) REFERENCES Jobs(job_id) ON DELETE SET NULL
);

INSERT INTO job_applications (
    name, email, phone, dob, gender, qualification, specialization, passing_year, university,
    work_experience, skills, resume_path, aadhar_no, photo_path, state, district, city, application_status, job_id
) VALUES
('Ravi Kumar', 'ravi.kumar@example.com', '9000000001', '1998-05-12', 'Male', 'B.Tech', 'Computer Science', 2020, 'Osmania University', 2, 'Java, SQL, React', '/resumes/ravi_kumar.pdf', '123456789012', '/photos/ravi_kumar.jpg', 'Telangana', 'Hyderabad', 'Hyderabad', 'Pending', 1),
('Priya Reddy', 'priya.reddy@example.com', '9000000002', '1999-08-21', 'Female', 'MBA', 'Marketing', 2021, 'Andhra University', 1, 'Digital Marketing, SEO', '/resumes/priya_reddy.pdf', '123456789013', '/photos/priya_reddy.jpg', 'Andhra Pradesh', 'Vijayawada', 'Vijayawada', 'Reviewed', 2),
('Amit Singh', 'amit.singh@example.com', '9000000003', '1997-02-10', 'Male', 'B.Sc', 'Networking', 2019, 'Delhi University', 3, 'CCNA, Networking', '/resumes/amit_singh.pdf', '123456789014', '/photos/amit_singh.jpg', 'Delhi', 'New Delhi', 'New Delhi', 'Accepted', 3);

-- 4. Saved Jobs Table (NEWLY ADDED FOR BOOKMARK FEATURE)
CREATE TABLE rp_saved_jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_email VARCHAR(100) NOT NULL,
    job_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_job (user_email, job_id),
    FOREIGN KEY (job_id) REFERENCES Jobs(job_id) ON DELETE CASCADE
);

-- 5. Courses Table
CREATE TABLE Courses (
    course_id INT AUTO_INCREMENT PRIMARY KEY,
    course_name VARCHAR(100) NOT NULL,
    course_description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO Courses (course_name, course_description)
VALUES
('Full Stack Web Development', 'Learn HTML, CSS, JavaScript, React and Node.js from scratch.'),
('Data Science with Python', 'Hands-on course covering Pandas, NumPy, and Machine Learning basics.'),
('Digital Marketing Fundamentals', 'Covers SEO, SEM, social media marketing and content strategy.');

-- 6. Training Table
CREATE TABLE Training (
    training_id INT AUTO_INCREMENT PRIMARY KEY,
    training_name VARCHAR(100) NOT NULL,
    training_description TEXT,
    training_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO Training (training_name, training_description, training_date)
VALUES
('Resume Building Workshop', 'A session to help candidates build strong, ATS-friendly resumes.', '2025-03-10'),
('Interview Skills Bootcamp', 'Mock interviews and soft-skills training for job seekers.', '2025-03-18'),
('Technical Aptitude Training', 'Covers coding, data structures, and logical reasoning basics.', '2025-03-25');


-- ======================================================
-- Section 3: Research Publication Hub Tables
-- ======================================================

-- 7. rp_registration (Parent table for Publication Users)
CREATE TABLE rp_registration (
    rp_uid int auto_increment primary key, 
    rp_fullname varchar(100) not null, 
    rp_email varchar(100) unique not null, 
    rp_contact varchar(15) not null, 
    rp_password varchar(255) not null, 
    rp_confirm_password varchar (255) not null,
    rp_gender enum('male', 'female', 'other') null, 
    rp_category_type enum('technical', 'non-technical') not null,
    rp_qualification varchar(50) null, 
    rp_branch varchar(50) null, 
    rp_specialization varchar(100) null, 
    rp_passingyear year null, 
    rp_university varchar(100) null, 
    rp_lastUniversity varchar(100) null,
    rp_researcharea text null, 
    rp_requirementtype enum('thesis', 'synopsis', 'paper publication', 'presentation') not null, 
    rp_synopsis text null, 
    rp_researchpapers text null, 
    rp_researchpresentation text null, 
    rp_profilepic varchar(255) 
);

INSERT INTO rp_registration (
    rp_fullname, rp_email, rp_contact, rp_password, rp_confirm_password, rp_gender, rp_category_type,
    rp_qualification, rp_branch, rp_specialization, rp_passingyear, rp_university,
    rp_lastUniversity, rp_researcharea, rp_requirementtype, rp_synopsis,
    rp_researchpapers, rp_researchpresentation, rp_profilepic
) VALUES
('John Doe', 'john.doe@example.com', '9876543210', 'hashedpassword1', 'hashedpassword1', 'male', 'technical',
 'B.Tech', 'Computer Science', 'Artificial Intelligence', 2023, 'Eklavya University',
 'ABC High School', 'AI and Machine Learning', 'thesis',
 'Exploring the impact of AI on healthcare', 'Paper 1: AI in Diagnosis, Paper 2: Machine Learning in Surgery',
 'Presentation: AI Applications in Healthcare', '/images/profiles/john_doe.jpg'),
('Jane Smith', 'jane.smith@example.com', '8765432109', 'hashedpassword2', 'hashedpassword2', 'female', 'technical',
 'M.Tech', 'Electronics', 'Embedded Systems', 2022, 'Eklavya University',
 'XYZ College', 'IoT and Smart Devices', 'paper publication',
 NULL, 'Paper 1: IoT in Smart Homes',
 'Presentation: IoT Solutions for Urban Areas', '/images/profiles/jane_smith.jpg'),
('Rahul Sharma', 'rahul.sharma@example.com', '7654321098', 'hashedpassword3', 'hashedpassword3', 'male', 'technical',
 'PhD', 'Mechanical Engineering', 'Robotics', 2021, 'Eklavya University',
 'GHI Institute', 'Robotic Process Automation', 'synopsis',
 'Developing robots for industrial automation', 'Paper 1: Robotics in Manufacturing, Paper 2: Automation Techniques',
 'Presentation: Robotics in Industry 4.0', '/images/profiles/rahul_sharma.jpg'),
('Sneha Verma', 'sneha.verma@example.com', '6543210987', 'hashedpassword4', 'hashedpassword4', 'female', 'non-technical',
 'MBA', 'Marketing', 'Digital Marketing', 2024, 'Eklavya University',
 'JKL University', 'Digital Marketing Strategies', 'presentation',
 NULL, NULL,
 'Presentation: Marketing in the Digital Age', '/images/profiles/sneha_verma.jpg'),
('Aman Gupta', 'aman.gupta@example.com', '5432109876', 'hashedpassword5', 'hashedpassword5', 'male', 'technical',
 'B.Tech', 'IT', 'Cloud Computing', 2025, 'Eklavya University',
 'DEF School', 'Cloud Solutions for SMEs', 'thesis',
 'Optimizing cloud architecture for small businesses', 'Paper 1: Cloud Optimization, Paper 2: Serverless Computing',
 'Presentation: Cloud Security Challenges', '/images/profiles/aman_gupta.jpg');

-- 8. rp_publication_users Table
CREATE TABLE rp_publication_users (
    user_id int auto_increment primary key, 
    fullname varchar(255) not null, 
    email varchar(255) unique not null, 
    contact varchar(15) not null, 
    passwordhash varchar(255) not null, 
    gender enum('male', 'female', 'other') not null, 
    qualification varchar(255), 
    branch varchar(255), 
    specialization varchar(255), 
    passingyear int, 
    university varchar(255), 
    state varchar(100), 
    district varchar(100), 
    city varchar(100), 
    category_type enum('technical', 'non-technical'),
    registrationdate datetime default current_timestamp, 
    status enum('active', 'inactive', 'deactivated') default 'active', 
    lastlogin datetime, 
    rolename varchar(50) not null, 
    title varchar(255) NOT null, 
    title_need enum('yes', 'no'),
    requirementtype enum('thesis', 'synopsis', 'paper publication', 'presentation') not null, 
    filelabel enum('file 1', 'file 2', 'file 3', 'file 4') not null, 
    filetype enum('pdf', 'docx', 'ppt', 'other') not null, 
    filepath varchar(500) not null, 
    uploaddate datetime default current_timestamp, 
    comments text, 
    worklog_date DATE NULL, 
    work_description TEXT NULL, 
    work_start_time TIME NULL, 
    work_end_time TIME NULL, 
    work_status ENUM('pending', 'in-progress', 'completed') DEFAULT 'pending', 
	foreign key (user_id) references rp_registration(rp_uid) 
);

INSERT INTO rp_publication_users (
    user_id, fullname, email, contact, passwordhash, gender, qualification, branch, specialization, passingyear,
    university, state, district, city, category_type, rolename, title, title_need, requirementtype,
    filelabel, filetype, filepath, comments
) VALUES
(1, 'John Doe', 'john.doe@example.com', '9876543210', 'hashedpassword1', 'male', 'B.Tech', 'Computer Science', 'Artificial Intelligence', 2023,
 'Eklavya University', 'State1', 'District1', 'City1', 'technical', 'User', 'Mr.', 'yes', 'thesis',
 'file 1', 'pdf', '/files/john_doe.pdf', 'No comments'),
(2, 'Jane Smith', 'jane.smith@example.com', '8765432109', 'hashedpassword2', 'female', 'M.Tech', 'Electronics', 'Embedded Systems', 2022,
 'Eklavya University', 'State2', 'District2', 'City2', 'technical', 'User', 'Ms.', 'yes', 'paper publication',
 'file 2', 'docx', '/files/jane_smith.docx', 'No comments'),
(3, 'Rahul Sharma', 'rahul.sharma@example.com', '7654321098', 'hashedpassword3', 'male', 'PhD', 'Mechanical Engineering', 'Robotics', 2021,
 'Eklavya University', 'State3', 'District3', 'City3', 'technical', 'User', 'Mr.', 'yes', 'synopsis',
 'file 3', 'ppt', '/files/rahul_sharma.ppt', 'No comments'),
(4, 'Sneha Verma', 'sneha.verma@example.com', '6543210987', 'hashedpassword4', 'female', 'MBA', 'Marketing', 'Digital Marketing', 2024,
 'Eklavya University', 'State4', 'District4', 'City4', 'non-technical', 'User', 'Ms.', 'yes', 'presentation',
 'file 4', 'other', '/files/sneha_verma.txt', 'No comments'),
(5, 'Aman Gupta', 'aman.gupta@example.com', '5432109876', 'hashedpassword5', 'male', 'B.Tech', 'IT', 'Cloud Computing', 2025,
 'Eklavya University', 'State5', 'District5', 'City5', 'technical', 'User', 'Mr.', 'yes', 'thesis',
 'file 1', 'pdf', '/files/aman_gupta.pdf', 'No comments');

-- 9. rp_researchrequests Table
CREATE TABLE rp_researchrequests (
    request_id int auto_increment primary key, 
    user_id int not null, 
    title varchar(255) not null, 
    description text, 
    priority enum('high', 'medium', 'low') default 'medium', 
    status enum('pending', 'in progress', 'completed', 'overdue') default 'pending', 
    assigned_to int, 
    deadline datetime, 
    created_at datetime default current_timestamp, 
    updated_at datetime default current_timestamp on update current_timestamp, 
    foreign key (user_id) references rp_publication_users(user_id), 
    foreign key (assigned_to) references rp_publication_users(user_id) 
);

INSERT INTO rp_researchrequests (user_id, title, description, priority, status, assigned_to, deadline)
VALUES
(1, 'Review AI Healthcare Paper', 'Requesting a thorough review of the submitted AI in healthcare paper.', 'high', 'pending', 2, '2025-04-01 18:00:00'),
(2, 'Formatting Help for IoT Paper', 'Need assistance formatting the IoT smart homes paper for submission.', 'medium', 'in progress', 3, '2025-04-05 18:00:00'),
(3, 'Synopsis Feedback', 'Requesting feedback on the robotics synopsis before final submission.', 'low', 'completed', 4, '2025-03-20 18:00:00');

-- 10. rp_papers Table
CREATE TABLE rp_papers (
    paper_id VARCHAR(50) PRIMARY KEY, 
    paper_title VARCHAR(200) NOT NULL, 
    description TEXT, 
    category VARCHAR(100), 
    file_url TEXT, 
    requested_by int , 
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 
    status VARCHAR(20) DEFAULT 'pending', 
    admin_comments TEXT, 
    fulfilled_by int , 
    fulfilled_at TIMESTAMP, 
    FOREIGN KEY (requested_by) REFERENCES  rp_publication_users(user_id), 
    FOREIGN KEY (fulfilled_by) REFERENCES  rp_publication_users(user_id), 
	CHECK (status IN ('pending', 'approved', 'rejected'))
);

INSERT INTO rp_papers (paper_id, paper_title, description, category, file_url, requested_by, requested_at, status, admin_comments, fulfilled_by, fulfilled_at)
VALUES
('P001', 'AI in Healthcare', 'Exploring AI applications in healthcare.', 'research', '/files/paper1.pdf', 1, '2025-01-25 12:30:00', 'pending', 'Needs review', NULL, NULL),
('P002', 'Machine Learning Basics', 'Introduction to machine learning techniques and algorithms.', 'educational', '/files/paper2.pdf', 2, '2025-01-25 13:00:00', 'approved', 'Approved', 1, '2025-01-26 10:00:00');


-- 11. rp_presentations Table
CREATE TABLE rp_presentations (
    ppt_id VARCHAR(50) PRIMARY KEY, 
    ppt_title VARCHAR(200) NOT NULL, 
    description TEXT, 
    slides_count INT NOT NULL, 
    category ENUM('technical', 'educational', 'research', 'other') NOT NULL, 
    request_file_url TEXT, 
    requested_by int , 
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 
    status VARCHAR(20) DEFAULT 'pending', 
    admin_comments TEXT, 
    fulfilled_by int, 
    fulfilled_at TIMESTAMP, 
    FOREIGN KEY (requested_by) REFERENCES  rp_publication_users(user_id), 
    FOREIGN KEY (fulfilled_by) REFERENCES  rp_publication_users(user_id), 
	CHECK (status IN ('pending', 'approved', 'rejected'))
);

INSERT INTO rp_presentations (ppt_id, ppt_title, description, slides_count, category, request_file_url, requested_by, requested_at, status, admin_comments, fulfilled_by, fulfilled_at)
VALUES
('PPT001', 'AI in Healthcare Presentation', 'Presentation on AI applications in healthcare.', 20, 'research', '/files/ppt1.pptx', 3, '2025-01-25 14:00:00', 'pending', 'Pending review', NULL, NULL),
('PPT002', 'ML Algorithms', 'Presentation on machine learning algorithms with examples.', 25, 'educational', '/files/ppt2.pptx', 4, '2025-01-25 15:00:00', 'approved', 'Approved by admin', 2, '2025-01-26 12:00:00');


-- 12. rp_synopses Table
CREATE TABLE rp_synopses (
    synopsis_id VARCHAR(50) PRIMARY KEY, 
    synopsis_title VARCHAR(200) NOT NULL, 
    description TEXT, 
    category VARCHAR(100), 
    file_url TEXT, 
    requested_by int , 
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 
    status VARCHAR(20) DEFAULT 'pending', 
    admin_comments TEXT, 
    fulfilled_by int , 
    fulfilled_at TIMESTAMP, 
    FOREIGN KEY (requested_by) REFERENCES  rp_publication_users(user_id), 
    FOREIGN KEY (fulfilled_by) REFERENCES  rp_publication_users(user_id), 
	CHECK (status IN ('pending', 'approved', 'rejected'))
);

INSERT INTO rp_synopses (synopsis_id, synopsis_title, description, category, file_url, requested_by, requested_at, status, admin_comments, fulfilled_by, fulfilled_at)
VALUES
('SYN001', 'Research on AI', 'Synopsis on AI research advancements and challenges.', 'engineering', '/files/synopsis1.pdf', 5, '2025-01-25 16:00:00', 'pending', 'Needs review', NULL, NULL),
('SYN002', 'ML Model Development', 'Synopsis for developing machine learning models in real-world applications.', 'computer science', '/files/synopsis2.pdf', 4, '2025-01-25 17:00:00', 'approved', 'Approved by admin', 3, '2025-01-26 13:00:00');


-- 13. rp_theses Table
CREATE TABLE rp_theses (
    thesis_id VARCHAR(50) PRIMARY KEY, 
    thesis_title VARCHAR(200) NOT NULL, 
    description TEXT, 
    research_area VARCHAR(100), 
    file_url TEXT, 
    requested_by int , 
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 
    status VARCHAR(20) DEFAULT 'pending', 
    admin_comments TEXT, 
    fulfilled_by int , 
    fulfilled_at TIMESTAMP, 
    FOREIGN KEY (requested_by) REFERENCES  rp_publication_users(user_id), 
    FOREIGN KEY (fulfilled_by) REFERENCES  rp_publication_users(user_id), 
	CHECK (status IN ('pending', 'approved', 'rejected'))
);

INSERT INTO rp_theses (thesis_id, thesis_title, description, research_area, file_url, requested_by, requested_at, status, admin_comments, fulfilled_by, fulfilled_at)
VALUES
('T001', 'Thesis on AI and Healthcare', 'Thesis on the impact of AI in healthcare systems.', 'AI and Healthcare', '/files/thesis1.pdf', 2, '2025-01-25 18:00:00', 'pending', 'Needs review', NULL, NULL),
('T002', 'Data Science in Healthcare', 'Exploring data science techniques used in healthcare.', 'Data Science', '/files/thesis2.pdf', 3, '2025-01-25 19:00:00', 'approved', 'Approved by admin', 4, '2025-01-26 14:00:00');


-- 14. rp_notifications Table
CREATE TABLE rp_notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY, 
    recipient_id INT NOT NULL, 
    message TEXT NOT NULL, 
    channel ENUM('email', 'sms', 'push') NOT NULL, 
    status ENUM('unread', 'read') DEFAULT 'unread', 
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP, 
    FOREIGN KEY (recipient_id) REFERENCES rp_publication_users(user_id)
);

INSERT INTO rp_notifications (recipient_id, message, channel, status)
VALUES
(1, 'Your paper submission is pending review.', 'email', 'unread'),
(2, 'Your presentation has been approved.', 'sms', 'unread');


-- 15. rp_feedback Table
CREATE TABLE rp_feedback (
    feedback_id INT AUTO_INCREMENT PRIMARY KEY, 
    user_id INT NOT NULL, 
    score INT CHECK (score BETWEEN 1 AND 5), 
    comments TEXT, 
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 
    FOREIGN KEY (user_id) REFERENCES rp_publication_users(user_id)
);

INSERT INTO rp_feedback (user_id, score, comments)
VALUES
(1, 5, 'Excellent service'),
(2, 4, 'Good, but can improve.');


-- 16. rp_subadminperformance Table
CREATE TABLE rp_subadminperformance (
    subadmin_id INT AUTO_INCREMENT PRIMARY KEY NOT NULL, 
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, 
    confirm_password VARCHAR(255) NOT NULL,
    tasks_handled INT DEFAULT 0, 
    average_resolution_time FLOAT, 
    feedback_score FLOAT, 
    report_date DATE NOT NULL
);

INSERT INTO rp_subadminperformance (name, email, username, password, confirm_password, tasks_handled, average_resolution_time, feedback_score, report_date)
VALUES
('Subadmin One', 'subadmin1@example.com', 'subadmin1', 'pass123', 'pass123', 10, 2.5, 4.8, '2025-01-26'),
('Subadmin Two', 'subadmin2@example.com', 'subadmin2', 'pass456', 'pass456', 8, 3.0, 4.5, '2025-01-26');


-- 17. u_profile Table
CREATE TABLE u_profile (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, 
    confirm_password varchar (255) not null, 
    phone VARCHAR(15) UNIQUE,
    role ENUM('Student', 'Professor', 'Researcher', 'Admin') NOT NULL,
    university VARCHAR(150),
    department VARCHAR(100),
    designation VARCHAR(100), 
    profile_picture VARCHAR(255) DEFAULT NULL,
    bio TEXT, 
    research_interests TEXT, 
    thesis_title VARCHAR(255), 
    publications INT DEFAULT 0, 
    linkedin VARCHAR(255),
    website VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO u_profile (
    full_name, email, password, confirm_password, phone, role, university, department, designation,
    bio, research_interests, thesis_title, publications, linkedin, website
) VALUES
('Dr. Anil Kapoor', 'anil.kapoor@example.com', 'hashedpass1', 'hashedpass1', '9111111111', 'Professor', 'Eklavya University', 'Computer Science', 'Associate Professor', 'Passionate about AI research and mentoring students.', 'Artificial Intelligence, Machine Learning', 'Deep Learning for Medical Imaging', 15, 'https://linkedin.com/in/anilkapoor', 'https://anilkapoor.example.com'),
('Sunita Rao', 'sunita.rao@example.com', 'hashedpass2', 'hashedpass2', '9222222222', 'Researcher', 'Eklavya University', 'Electronics', 'Senior Researcher', 'Working on IoT and embedded systems for smart cities.', 'IoT, Embedded Systems', 'Smart City IoT Framework', 8, 'https://linkedin.com/in/sunitarao', 'https://sunitarao.example.com'),
('Karthik Iyer', 'karthik.iyer@example.com', 'hashedpass3', 'hashedpass3', '9333333333', 'Student', 'Eklavya University', 'Mechanical Engineering', 'PhD Scholar', 'Researching robotic automation in manufacturing.', 'Robotics, Automation', 'Robotic Process Automation in Industry 4.0', 3, 'https://linkedin.com/in/karthikiyer', 'https://karthikiyer.example.com');


-- 18. guidance_options Table
CREATE TABLE guidance_options (
    option_id INT AUTO_INCREMENT PRIMARY KEY,
    option_name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT
);

INSERT INTO guidance_options (option_name, description)
VALUES
('Option A', 'Description for option A'),
('Option B', 'Description for option B');


-- 19. rp_settings Table
CREATE TABLE rp_settings (
    setting_id INT AUTO_INCREMENT PRIMARY KEY, 
    name VARCHAR(255) NOT NULL UNIQUE, 
    value TEXT NOT NULL 
);

INSERT INTO rp_settings (name, value)
VALUES
('SiteName', 'Research Publication Hub'),
('MaintenanceMode', 'off');


-- 20. Subadmin Table
CREATE TABLE Subadmin (
    subadmin_id INT AUTO_INCREMENT PRIMARY KEY,
    subadmin_name VARCHAR(255) NOT NULL,
    subadmin_modname VARCHAR(255) NOT NULL,
    subadmin_email VARCHAR(255) UNIQUE NOT NULL,
    subadmin_password VARCHAR(255) NOT NULL,
    subadmin_contact VARCHAR(15),
    role ENUM('subadmin') DEFAULT 'subadmin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO Subadmin (subadmin_name, subadmin_modname, subadmin_email, subadmin_password, subadmin_contact)
VALUES
('Vikram Malhotra', 'Jobs Module', 'vikram.malhotra@example.com', 'subpass1', '9444444444'),
('Neha Kapoor', 'Research Publication Module', 'neha.kapoor@example.com', 'subpass2', '9555555555');
