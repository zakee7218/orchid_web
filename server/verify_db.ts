import mysql from 'mysql2/promise';

async function verify() {
    const pool = mysql.createPool({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'orchid_db',
    });
    const [rows]: any = await pool.query('SELECT id, status FROM orders');
    console.log("DB ROWS:", rows);
    process.exit(0);
}
verify();
