const db = require('./config/db');

async function fixTimeType() {
    try {
        console.log("Adding job_time_type to Jobs table...");
        try {
            await db.query(`ALTER TABLE Jobs ADD COLUMN job_time_type ENUM('Full-Time', 'Part-Time') DEFAULT 'Full-Time'`);
            console.log("Added job_time_type column successfully.");
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log("job_time_type already exists.");
            } else {
                console.error(e.message);
            }
        }
        
        // Randomly set a few to Part-Time so they can test it
        await db.query(`UPDATE Jobs SET job_time_type = 'Part-Time' WHERE job_id % 3 = 0`);
        console.log("Updated some jobs to Part-Time for testing.");
        
    } catch (e) {
        console.error("Database error:", e);
    } finally {
        process.exit();
    }
}

fixTimeType();

