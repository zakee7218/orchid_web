import pool from './db';

const initDb = async () => {
  try {
    // 1. Create menu_items table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS menu_items (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        category VARCHAR(50) NOT NULL,
        image VARCHAR(255) NOT NULL,
        popular BOOLEAN DEFAULT FALSE,
        available BOOLEAN DEFAULT TRUE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 2. Create notices table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS notices (
        id VARCHAR(50) PRIMARY KEY,
        message TEXT NOT NULL,
        type VARCHAR(20) NOT NULL,
        active BOOLEAN DEFAULT TRUE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 3. Create orders table
    // Note: Storing JSON stringified arrays of items/customer_info for simplicity, 
    // a production app might normalize this further into order_items and customers tables.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(50) PRIMARY KEY,
        items JSON NOT NULL,
        customer JSON NOT NULL,
        delivery JSON NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        order_type VARCHAR(20) DEFAULT 'delivery',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 4. Create delivery_settings table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS delivery_settings (
        id INT PRIMARY KEY DEFAULT 1,
        charge_type VARCHAR(20) DEFAULT 'fixed',
        fixed_amount DECIMAL(10,2) DEFAULT 0,
        percentage DECIMAL(5,2) DEFAULT 0
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 5. Create users table to store both user and admin credentials
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'user'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Migration: gracefully migrate admins to users if users table is empty and admins exists
    try {
      const [users]: any = await pool.query('SELECT COUNT(*) as count FROM users');
      if (users[0].count === 0) {
        try {
          // If admins table exists, migrate them to users
          await pool.query('INSERT INTO users (username, password, role) SELECT username, password, "admin" FROM admins');
          console.log('Migrated old admins to users table.');
        } catch (e) { /* admins table might not exist, ignore */ }
      }
    } catch (e) { }

    // Drop legacy admins table if it exists (admin auth now uses users table)
    try {
      await pool.query('DROP TABLE IF EXISTS admins');
      console.log('Dropped legacy admins table if present.');
    } catch (e: any) {
      console.error('Drop admins table:', e.message);
    }

    console.log('Database tables verified/created successfully.');

    // Seed / reset default admin user
    try {
      const defaultUsername = process.env.ADMIN_USER || 'admin';
      const defaultPassword = 'orchid2026';

      const [superusers]: any = await pool.query('SELECT * FROM users WHERE username = ?', [defaultUsername]);

      if (superusers.length === 0) {
        await pool.query(
          'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
          [defaultUsername, defaultPassword, 'admin']
        );
        console.log(`Seeded default admin user "${defaultUsername}" with password "${defaultPassword}".`);
      } else {
        // Ensure admin retains access under new unified table structure
        await pool.query(
          'UPDATE users SET password = ?, role = ? WHERE username = ?',
          [defaultPassword, 'admin', defaultUsername]
        );
        console.log(`Reset admin user "${defaultUsername}" password and role.`);
      }
    } catch (e: any) {
      console.error('Error seeding/resetting admin user:', e.message || e);
    }

    // Migration: add order_type column if missing
    try {
      await pool.query(`ALTER TABLE orders ADD COLUMN order_type VARCHAR(20) DEFAULT 'delivery'`);
      console.log('Added order_type column to orders table.');
    } catch (e: any) {
      if (!e.message?.includes('Duplicate column')) console.error('Migration check order_type:', e.message);
    }

    // Migration: add user_id column if missing
    try {
      await pool.query(`ALTER TABLE orders ADD COLUMN user_id INT DEFAULT NULL`);
      console.log('Added user_id column to orders table.');
    } catch (e: any) {
      if (!e.message?.includes('Duplicate column')) console.error('Migration check user_id:', e.message);
    }

    // Migration: add receive_status column if missing
    try {
      await pool.query(`ALTER TABLE orders ADD COLUMN receive_status VARCHAR(20) DEFAULT 'pending'`);
      console.log('Added receive_status column to orders table.');
    } catch (e: any) {
      if (!e.message?.includes('Duplicate column')) console.error('Migration check receive_status:', e.message);
    }
  } catch (error) {
    console.error('Error initializing database tables:', error);
  }
};

export default initDb;
