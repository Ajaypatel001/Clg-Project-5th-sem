const fs = require('fs');
const mysql = require('mysql2/promise');

async function run() {
    const db = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '83054473',
        multipleStatements: true
    });

    try {
        const sql = fs.readFileSync('C:/Users/ajayp/.gemini/antigravity/brain/ab9b228f-6070-4d35-9a0b-e49dd89af6de/final_database_with_features.sql', 'utf8');
        console.log('Executing SQL...');
        await db.query(sql);
        console.log('Database updated successfully!');
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await db.end();
    }
}
run();
