import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './db';
import initDb from './initDb';
import fs from 'fs';
import path from 'path';
import multer from 'multer';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve uploaded images as static files at /uploads
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// Multer config — store files in uploads/ with original extension
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
        const ext = path.extname(file.originalname);
        cb(null, `dish-${unique}${ext}`);
    }
});
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
    fileFilter: (_req, file, cb) => {
        const allowed = /jpeg|jpg|png|webp|gif/;
        const ok = allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype);
        ok ? cb(null, true) : cb(new Error('Only image files are allowed!'));
    }
});

// Initialize Database and Seed if empty
initDb().then(async () => {
    try {
        const [rows]: any = await pool.query('SELECT COUNT(*) as count FROM menu_items');
        if (rows[0].count === 0) {
            console.log('Seeding initial data from seed.json...');
            const seedDataPath = path.join(__dirname, 'seed.json');
            if (fs.existsSync(seedDataPath)) {
                const data = JSON.parse(fs.readFileSync(seedDataPath, 'utf-8'));
                for (const item of data.menuItems) {
                    await pool.query(
                        'INSERT INTO menu_items (id, name, description, price, category, image, popular, available) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                        [item.id, item.name, item.description, item.price, item.category, item.image, item.popular, item.available]
                    );
                }
                for (const notice of data.notices) {
                    await pool.query(
                        'INSERT INTO notices (id, message, type, active) VALUES (?, ?, ?, ?)',
                        [notice.id, notice.message, notice.type, notice.active]
                    );
                }
                const [dlRows]: any = await pool.query('SELECT COUNT(*) as count FROM delivery_settings');
                if (dlRows[0].count === 0) {
                    await pool.query(
                        'INSERT INTO delivery_settings (id, charge_type, fixed_amount, percentage) VALUES (1, "fixed", 500, 0)'
                    );
                }
                console.log('Seed successful.');
            }
        }
    } catch (e) {
        console.error('Seed check failed:', e);
    }
});

// -- Auth --
app.post('/api/login', async (req: Request, res: Response) => {
    const { username, password } = req.body;

    try {
        const [rows]: any = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
        if (rows.length === 0) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        const user = rows[0];

        // Simple plain-text comparison against DB-stored password
        if (user.password !== password) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        // Simple token: base64 of user:pass (not for production, fine for local use)
        const token = Buffer.from(`${username}:${password}`).toString('base64');
        res.json({ success: true, user: { id: user.id, username: user.username, role: user.role, token } });
    } catch (error: any) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, error: 'Server error during login' });
    }
});

app.post('/api/register', async (req: Request, res: Response) => {
    const { username, password } = req.body;

    try {
        // Check if user exists
        const [existing]: any = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, error: 'Username already taken' });
        }

        const [result]: any = await pool.query(
            'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
            [username, password, 'user']
        );

        const token = Buffer.from(`${username}:${password}`).toString('base64');
        res.status(201).json({ success: true, user: { id: result.insertId, username, role: 'user', token } });
    } catch (error: any) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, error: 'Server error during registration' });
    }
});

// -- API Routes --

app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', message: 'Backend is running successfully with MySQL.' });
});

// Menu Items
app.get('/api/menu', async (req: Request, res: Response) => {
    try {
        const [rows] = await pool.query('SELECT * FROM menu_items');
        // Convert TinyInt (boolean) to actual booleans for frontend compatibility
        const items = (rows as any[]).map(item => ({
            ...item,
            popular: !!item.popular,
            available: !!item.available,
            price: Number(item.price)
        }));
        res.json(items);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch menu items' });
    }
});

app.post('/api/menu', async (req: Request, res: Response) => {
    try {
        const { name, description, price, category, image, popular, available } = req.body;

        // Generate new sequential ID
        const [rows]: any = await pool.query('SELECT MAX(CAST(id AS UNSIGNED)) AS max_id FROM menu_items');
        let newId = 1;
        if (rows.length > 0 && rows[0].max_id != null) {
            newId = rows[0].max_id + 1;
        }
        const id = newId.toString();

        await pool.query(
            'INSERT INTO menu_items (id, name, description, price, category, image, popular, available) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [id, name, description, price, category, image, popular, available]
        );
        res.status(201).json({ id, name, description, price, category, image, popular, available });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/menu/:id', async (req: Request, res: Response) => {
    try {
        // Get image path before deleting row
        const [rows]: any = await pool.query('SELECT image FROM menu_items WHERE id = ?', [req.params.id]);
        if (rows.length > 0) {
            const imageUrl: string = rows[0].image || '';
            // Only delete files from our uploads folder (not external URLs)
            if (imageUrl.includes('/uploads/')) {
                const filename = imageUrl.split('/uploads/').pop();
                if (filename) {
                    const filePath = path.join(uploadsDir, filename);
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                        console.log(`Deleted image: ${filename}`);
                    }
                }
            }
        }
        await pool.query('DELETE FROM menu_items WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Full update via PUT (with optional new image upload)
app.put('/api/menu/:id', upload.single('image'), async (req: Request, res: Response) => {
    try {
        const { name, description, price, category, popular, available } = req.body;
        let imageUrl: string | undefined;

        if (req.file) {
            const serverPort = process.env.PORT || 5000;
            // If a new image is uploaded, delete the old one first
            const [rows]: any = await pool.query('SELECT image FROM menu_items WHERE id = ?', [req.params.id]);
            if (rows.length > 0 && rows[0].image?.includes('/uploads/')) {
                const oldFilename = rows[0].image.split('/uploads/').pop();
                if (oldFilename) {
                    const oldPath = path.join(uploadsDir, oldFilename);
                    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
                }
            }
            imageUrl = `http://localhost:${serverPort}/uploads/${req.file.filename}`;
        }

        const updateFields: any[] = [name, description, Number(price), category, popular === 'true' || popular === true, available === 'true' || available === true];
        let sql = 'UPDATE menu_items SET name=?, description=?, price=?, category=?, popular=?, available=?';
        if (imageUrl) { sql += ', image=?'; updateFields.push(imageUrl); }
        sql += ' WHERE id=?';
        updateFields.push(req.params.id);

        await pool.query(sql, updateFields);
        res.json({ success: true, imageUrl });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.patch('/api/menu/:id', async (req: Request, res: Response) => {
    try {
        const fields = req.body;
        const keys = Object.keys(fields).filter(k => k !== 'id');
        if (keys.length === 0) return res.status(400).json({ error: 'No fields to update' });
        const setClause = keys.map(k => `\`${k}\` = ?`).join(', ');
        const values = keys.map(k => fields[k]);
        await pool.query(`UPDATE menu_items SET ${setClause} WHERE id = ?`, [...values, req.params.id]);
        res.json({ success: true });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Image Upload
app.post('/api/upload', upload.single('image'), (req: Request, res: Response) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const serverPort = process.env.PORT || 5000;
    const imageUrl = `http://localhost:${serverPort}/uploads/${req.file.filename}`;
    res.json({
        success: true,
        filename: req.file.filename,
        url: imageUrl,
    });
});

// Notices
app.get('/api/notices', async (req: Request, res: Response) => {
    try {
        const query = req.query.all === 'true' ? 'SELECT * FROM notices' : 'SELECT * FROM notices WHERE active = TRUE';
        const [rows] = await pool.query(query);
        const notices = (rows as any[]).map(n => ({ ...n, active: !!n.active }));
        res.json(notices);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch notices' });
    }
});

app.post('/api/notices', async (req: Request, res: Response) => {
    try {
        const { id, message, type, active } = req.body;
        // if id is missing generate one
        const finalId = id || Date.now().toString();
        await pool.query(
            'INSERT INTO notices (id, message, type, active) VALUES (?, ?, ?, ?)',
            [finalId, message, type, active]
        );
        res.status(201).json({ id: finalId, message, type, active });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/notices/:id', async (req: Request, res: Response) => {
    try {
        const { message, type, active } = req.body;
        await pool.query(
            'UPDATE notices SET message = ?, type = ?, active = ? WHERE id = ?',
            [message, type, active, req.params.id]
        );
        res.json({ success: true, id: req.params.id, message, type, active });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/notices/:id', async (req: Request, res: Response) => {
    try {
        await pool.query('DELETE FROM notices WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Delivery Settings
app.get('/api/delivery-settings', async (req: Request, res: Response) => {
    try {
        const [rows]: any = await pool.query('SELECT * FROM delivery_settings WHERE id = 1');
        if (rows.length === 0) {
            // Default response if not exists
            return res.json({ charge_type: 'fixed', fixed_amount: 0, percentage: 0 });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch delivery settings' });
    }
});

app.put('/api/delivery-settings', async (req: Request, res: Response) => {
    try {
        const { charge_type, fixed_amount, percentage } = req.body;

        const [rows]: any = await pool.query('SELECT COUNT(*) as count FROM delivery_settings WHERE id = 1');
        if (rows[0].count === 0) {
            await pool.query(
                'INSERT INTO delivery_settings (id, charge_type, fixed_amount, percentage) VALUES (1, ?, ?, ?)',
                [charge_type, fixed_amount, percentage]
            );
        } else {
            await pool.query(
                'UPDATE delivery_settings SET charge_type = ?, fixed_amount = ?, percentage = ? WHERE id = 1',
                [charge_type, fixed_amount, percentage]
            );
        }
        res.json({ success: true });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Orders
app.get('/api/orders', async (req: Request, res: Response) => {
    try {
        const [rows] = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
        const orders = (rows as any[]).map(order => ({
            ...order,
            userId: order.user_id,
            receive_status: order.receive_status,
            items: typeof order.items === 'string' ? JSON.parse(order.items) : order.items,
            customer: typeof order.customer === 'string' ? JSON.parse(order.customer) : order.customer,
            delivery: typeof order.delivery === 'string' ? JSON.parse(order.delivery) : order.delivery,
            orderType: order.order_type || order.orderType || 'delivery',
            createdAt: order.created_at || order.createdAt,
        }));
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

app.post('/api/orders', async (req: Request, res: Response) => {
    try {
        const { id, userId, items, customer, delivery, total, status, receive_status, orderType } = req.body;
        await pool.query(
            'INSERT INTO orders (id, user_id, items, customer, delivery, total, status, receive_status, order_type) VALUES (?, ?, JSON_EXTRACT(?, "$"), JSON_EXTRACT(?, "$"), JSON_EXTRACT(?, "$"), ?, ?, ?, ?)',
            [id, userId || null, JSON.stringify(items), JSON.stringify(customer), JSON.stringify(delivery), total, status || 'pending', receive_status || 'pending', orderType || 'delivery']
        );

        res.status(201).json(req.body);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Update order status — role-based: admin updates delivery status only, user updates receive status only
app.patch('/api/orders/:id/status', async (req: Request, res: Response) => {
    try {
        const { status, receive_status, role } = req.body;

        if (!role || (role !== 'admin' && role !== 'user')) {
            return res.status(400).json({ error: 'Invalid or missing role' });
        }

        // Admin may only send status (delivery status). Reject if admin sends receive_status.
        if (role === 'admin') {
            if (receive_status !== undefined && receive_status !== null) {
                return res.status(403).json({ error: 'Admins cannot update receive status' });
            }
            if (status) {
                const allowed = ['Parcel for Delivery', 'success', 'failed'];
                if (!allowed.includes(status)) {
                    return res.status(400).json({ error: 'Invalid delivery status. Allowed: Parcel for Delivery, success, failed' });
                }
            }
        }

        // User may only send receive_status. Reject if user sends status.
        if (role === 'user') {
            if (status !== undefined && status !== null) {
                return res.status(403).json({ error: 'Users cannot update delivery status' });
            }
            if (receive_status && receive_status !== 'received') {
                return res.status(400).json({ error: 'Invalid receive status. Allowed: received' });
            }
        }

        if (status && role !== 'admin') {
            return res.status(403).json({ error: 'Only admins can update delivery status' });
        }
        if (receive_status && role !== 'user') {
            return res.status(403).json({ error: 'Only users can update receive status' });
        }

        const [rows]: any = await pool.query('SELECT status, receive_status FROM orders WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Order not found' });

        let finalStatus = status;
        if (receive_status === 'received' && role === 'user') {
            finalStatus = 'success';
        }

        const updates: string[] = [];
        const values: any[] = [];
        if (finalStatus) {
            updates.push('status = ?');
            values.push(finalStatus);
        }
        if (receive_status) {
            updates.push('receive_status = ?');
            values.push(receive_status);
        }
        if (updates.length > 0) {
            values.push(req.params.id);
            await pool.query(`UPDATE orders SET ${updates.join(', ')} WHERE id = ?`, values);
        }

        res.json({ success: true, updatedStatus: finalStatus, updatedReceiveStatus: receive_status });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Delete a single order — only success orders can be deleted
app.delete('/api/orders/:id', async (req: Request, res: Response) => {
    try {
        const [rows]: any = await pool.query('SELECT status FROM orders WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Order not found' });
        if (rows[0].status !== 'success') {
            return res.status(400).json({ error: 'Only orders with delivery status Success can be deleted.' });
        }
        await pool.query('DELETE FROM orders WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Delete orders by IDs — only success orders are deleted
app.delete('/api/orders', async (req: Request, res: Response) => {
    try {
        const [result]: any = await pool.query("DELETE FROM orders WHERE status = 'success'");
        res.json({ success: true, deletedCount: result.affectedRows });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
