const mysql = require('mysql2/promise');
async function run() {
    const db = await mysql.createConnection({ host: 'localhost', user: 'root', password: '83054473', database: 'path_for_you' });
    const [rows] = await db.query("SELECT tp_uname, tp_uemail FROM tp_users");
    console.log(rows);
    await db.end();
}
run();

