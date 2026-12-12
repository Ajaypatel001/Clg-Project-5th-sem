const db = require('./config/db');

async function fixDatabaseConstraints() {
    try {
        console.log("Adding job_id column if it doesn't exist...");
        
        try {
            await db.query(`ALTER TABLE job_applications ADD COLUMN job_id INT NULL`);
            console.log("Added job_id column.");
            await db.query(`ALTER TABLE job_applications ADD CONSTRAINT fk_job_applications_job FOREIGN KEY (job_id) REFERENCES Jobs(job_id) ON DELETE SET NULL`);
            console.log("Added foreign key for job_id.");
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log("job_id column already exists.");
            } else {
                console.error("Error adding column:", e.message);
            }
        }

        console.log("Creating rp_saved_jobs table if not exists...");
        try {
            await db.query(`
                CREATE TABLE IF NOT EXISTS rp_saved_jobs (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    user_email VARCHAR(100) NOT NULL,
                    job_id INT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE KEY unique_user_job (user_email, job_id),
                    FOREIGN KEY (job_id) REFERENCES Jobs(job_id) ON DELETE CASCADE
                )
            `);
            console.log("rp_saved_jobs table ready.");
        } catch (e) {
            console.error("Error creating saved jobs table:", e.message);
        }

        console.log("Re-applying composite constraint...");
        try {
            const [compositeIndex] = await db.query(`SHOW INDEX FROM job_applications WHERE Key_name = 'unique_application'`);
            if (compositeIndex.length === 0) {
                await db.query(`ALTER TABLE job_applications ADD UNIQUE KEY unique_application (email, job_id)`);
                console.log("Added composite UNIQUE constraint on (email, job_id).");
            }
        } catch (e) {
            console.log("Error adding unique application constraint:", e.message);
        }

        console.log("Database perfectly fixed!");
    } catch (error) {
        console.error("Critical error:", error);
    } finally {
        process.exit();
    }
}

fixDatabaseConstraints();

