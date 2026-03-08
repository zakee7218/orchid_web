import mysql from 'mysql2/promise';

async function fixIds() {
    const pool = mysql.createPool({ host: 'localhost', user: 'root', password: '', database: 'orchid_db' });
    const [rows]: any = await pool.query('SELECT id, name FROM menu_items ORDER BY CAST(id AS UNSIGNED) ASC');

    // We want to reassign IDs for any ID > 100 or huge timestamp.
    // Let's just reassign everything to be clean 1, 2, 3...
    let nextId = 1;
    for (const row of rows) {
        const currentId = row.id;
        const targetId = String(nextId);

        if (currentId !== targetId) {
            console.log(`Updating ${currentId} -> ${targetId} (${row.name})`);
            await pool.query('UPDATE menu_items SET id = ? WHERE id = ?', [targetId, currentId]);
        }
        nextId++;
    }
    console.log("Finished updating IDs. Max ID is now:", nextId - 1);
    process.exit(0);
}
fixIds();
