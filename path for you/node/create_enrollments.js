const mysql = require('mysql2/promise');
async function run() {
    const db = await mysql.createConnection({ host: 'localhost', user: 'root', password: '83054473', database: 'path_for_you' });
    await db.query(\
    await db.query(`
        CREATE TABLE IF NOT EXISTS tp_enrollments (
            enrollment_id INT AUTO_INCREMENT PRIMARY KEY,
            user_email VARCHAR(100) NOT NULL,
            course_id INT NULL,
            training_id INT NULL,
            enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE,
            FOREIGN KEY (training_id) REFERENCES Training(training_id) ON DELETE CASCADE
        )
    \);
    `);
    console.log('Enrollments table created');
    await db.end();
}
run();
