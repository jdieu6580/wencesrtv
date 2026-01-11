const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
        process.exit(1); // Exit if database connection fails
    } else {
        console.log('Connected to the SQLite database.');
        // Enable foreign key constraints
        db.run('PRAGMA foreign_keys = ON', (err) => {
            if (err) {
                console.error('Failed to enable foreign keys:', err.message);
            }
        });
        initDb();
    }
});

function initDb() {
    db.serialize(() => {
        // 1. Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE,
            password TEXT,
            role TEXT, -- 'admin' or 'tech'
            fullName TEXT,
            phone TEXT,
            patente TEXT,
            is_certified INTEGER DEFAULT 0,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // 2. IMEI Table (Blacklist)
        db.run(`CREATE TABLE IF NOT EXISTS imei (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            imei_confirmed TEXT UNIQUE,
            imei_1 TEXT, -- Secondary IMEIs
            imei_2 TEXT,
            status TEXT, -- 'stolen', 'clean'
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        db.run(`CREATE INDEX IF NOT EXISTS idx_imei_1 ON imei(imei_1)`);
        db.run(`CREATE INDEX IF NOT EXISTS idx_imei_2 ON imei(imei_2)`);

        // 3. Reports Table
        db.run(`CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            imei_confirmed TEXT,
            imei_2 TEXT,
            model TEXT,
            event_date TEXT,
            location TEXT,
            description TEXT,
            image_path TEXT,
            full_name TEXT,
            email TEXT,
            phone TEXT,
            address TEXT,
            status TEXT DEFAULT 'pending',
            type TEXT, -- 'stolen', 'found'
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        db.run(`CREATE INDEX IF NOT EXISTS idx_reports_imei ON reports(imei_confirmed)`);

        // 4. Checks History
        db.run(`CREATE TABLE IF NOT EXISTS checks_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            imei TEXT,
            result TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )`);

        // 5. Activity Logs
        db.run(`CREATE TABLE IF NOT EXISTS activity_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            admin_id INTEGER,
            action TEXT,
            details TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // 6. Contacts
        db.run(`CREATE TABLE IF NOT EXISTS contacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT,
            subject TEXT,
            message TEXT,
            status TEXT DEFAULT 'unread',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // 7. Payments
        db.run(`CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reference TEXT UNIQUE, -- Our internal ref
            external_reference TEXT, -- FeexPay ref
            amount REAL,
            status TEXT DEFAULT 'pending', -- pending, successful, failed
            service_type TEXT, -- registration, report, verification
            payer_name TEXT,
            payer_phone TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // 7b. System Settings
        db.run(`CREATE TABLE IF NOT EXISTS system_settings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            key TEXT UNIQUE NOT NULL,
            value TEXT,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Seed default settings if not exist
        const defaultSettings = [
            { key: 'fedapay_public_key', value: 'pk_live_EvFsbJAjaAgWEBi8o8JSEdru' },
            { key: 'fedapay_secret_key', value: 'sk_live_SZtL0dnA37ZShUUWbPJ2TKAR' },
            { key: 'payment_enabled', value: '1' },
            { key: 'price_verification', value: '50' },
            { key: 'price_registration', value: '100' },
            { key: 'price_report', value: '100' }
        ];

        defaultSettings.forEach(setting => {
            db.run(`INSERT OR IGNORE INTO system_settings (key, value) VALUES (?, ?)`, [setting.key, setting.value]);
        });

        // 8. Device Registrations (No Account Required)
        db.run(`CREATE TABLE IF NOT EXISTS device_registrations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            imei_confirmed TEXT NOT NULL,
            imei_1 TEXT NOT NULL,
            imei_2 TEXT,
            first_name_hash TEXT NOT NULL,
            last_name_hash TEXT NOT NULL,
            phone TEXT NOT NULL,
            email TEXT NOT NULL,
            purchase_price REAL NOT NULL,
            purchase_location TEXT NOT NULL,
            purchase_date TEXT NOT NULL,
            store_npi TEXT,
            registration_token TEXT UNIQUE NOT NULL,
            certificate_path TEXT,
            status TEXT DEFAULT 'pending_payment', -- changed default
            payment_status TEXT DEFAULT 'pending',
            payment_id INTEGER,
            reported_at DATETIME,
            report_id INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(report_id) REFERENCES reports(id) ON DELETE SET NULL,
            FOREIGN KEY(payment_id) REFERENCES payments(id)
        )`);

        db.run(`CREATE INDEX IF NOT EXISTS idx_device_reg_imei ON device_registrations(imei_confirmed)`);
        db.run(`CREATE INDEX IF NOT EXISTS idx_device_reg_token ON device_registrations(registration_token)`);
        db.run(`CREATE INDEX IF NOT EXISTS idx_device_reg_status ON device_registrations(status)`);

        console.log('Database finalized with indices.');

        // 8. Self-healing migrations for existing tables
        const migrations = [
            { table: 'device_registrations', column: 'phone', type: 'TEXT' },
            { table: 'device_registrations', column: 'email', type: 'TEXT' },
            { table: 'device_registrations', column: 'certificate_path', type: 'TEXT' },
            { table: 'device_registrations', column: 'imei_1', type: 'TEXT' },
            { table: 'users', column: 'reset_password_token', type: 'TEXT' },
            { table: 'users', column: 'reset_password_expires', type: 'DATETIME' },
            { table: 'device_registrations', column: 'payment_status', type: 'TEXT DEFAULT "pending"' },
            { table: 'device_registrations', column: 'payment_id', type: 'INTEGER' },
            { table: 'reports', column: 'payment_status', type: 'TEXT DEFAULT "pending"' },
            { table: 'reports', column: 'payment_id', type: 'INTEGER' }
        ];

        migrations.forEach(m => {
            db.all(`PRAGMA table_info(${m.table})`, (err, rows) => {
                if (err) return;
                const columns = rows.map(r => r.name);
                if (!columns.includes(m.column)) {
                    console.log(`Migrating: Adding ${m.column} to ${m.table}`);
                    db.run(`ALTER TABLE ${m.table} ADD COLUMN ${m.column} ${m.type}`, (alterErr) => {
                        if (alterErr) console.error(`Migration failed for ${m.column}:`, alterErr.message);
                    });
                }
            });
        });
    });
}

module.exports = db;
