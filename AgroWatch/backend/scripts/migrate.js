/**
 * Idempotent migration runner for AgroWatch.
 * Runs database/migrations/*.sql in numeric order against the configured MySQL database.
 */
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mysql = require('mysql2/promise');

async function runMigrations() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'agrowatch',
    multipleStatements: true
  });

  const migrationsDir = path.join(__dirname, '..', '..', 'database', 'migrations');
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

  for (const file of files) {
    console.log(`Running migration: ${file}`);
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    try {
      await connection.query(sql);
      console.log(`  ✓ ${file} applied`);
    } catch (err) {
      // Handle MySQL 5.7 lack of ADD COLUMN IF NOT EXISTS gracefully
      if (err.code === 'ER_PARSE_ERROR' && sql.includes('ADD COLUMN IF NOT EXISTS')) {
        console.warn(`  ! Syntax compatibility fallback for ${file} (MySQL < 8.0)`);
        const statements = sql.split(';').map(s => s.trim()).filter(Boolean);
        for (const stmt of statements) {
          if (stmt.toUpperCase().startsWith('ALTER TABLE')) {
            const cleanStmt = stmt.replace(/ADD COLUMN IF NOT EXISTS/gi, 'ADD COLUMN');
            const parts = cleanStmt.split(/,\s*(?=ADD COLUMN)/i);
            const tableMatch = parts[0].match(/ALTER TABLE\s+(\S+)/i);
            const tableName = tableMatch ? tableMatch[1] : null;
            for (let i = 0; i < parts.length; i++) {
              const single = i === 0 ? parts[i] : `ALTER TABLE ${tableName} ${parts[i]}`;
              try {
                await connection.query(single);
              } catch (colErr) {
                if (colErr.code !== 'ER_DUP_FIELDNAME') throw colErr;
              }
            }
          } else {
            await connection.query(stmt);
          }
        }
        console.log(`  ✓ ${file} applied (fallback)`);
      } else {
        throw err;
      }
    }
  }

  await connection.end();
  console.log('All migrations completed successfully.');
}

runMigrations().catch(err => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
