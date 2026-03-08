import mysql from 'mysql2/promise';

async function checkIds() {
    const pool = mysql.createPool({ host: 'localhost', user: 'root', password: '', database: 'orchid_db' });
    const [rows]: any = await pool.query('SELECT id FROM menu_items ORDER BY CAST(id AS UNSIGNED) DESC LIMIT 10');
    console.log("LAST IDS:", rows.map((r: any) => r.id));
    process.exit(0);
}
checkIds();
