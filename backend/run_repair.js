const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('--- DATABASE REPAIR SCRIPT ---');
console.log('DB Path:', dbPath);

db.serialize(() => {
    // Check tables
    db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables) => {
        if (err) return console.error(err);
        console.log('Existing tables:', tables.map(t => t.name));

        if (!tables.map(t => t.name).includes('device_registrations')) {
            console.log('Error: table device_registrations DOES NOT EXIST!');
            return;
        }

        db.all("PRAGMA table_info(device_registrations)", (err, columns) => {
            if (err) return console.error(err);
            const colNames = columns.map(c => c.name);
            console.log('Columns in device_registrations:', colNames);

            const required = [
                { name: 'phone', type: 'TEXT' },
                { name: 'email', type: 'TEXT' },
                { name: 'certificate_path', type: 'TEXT' },
                { name: 'imei_1', type: 'TEXT' }
            ];

            required.forEach(req => {
                if (!colNames.includes(req.name)) {
                    console.log('MISSING COLUMN:', req.name, '- ADDING NOW');
                    db.run(`ALTER TABLE device_registrations ADD COLUMN ${req.name} ${req.type}`, (alterErr) => {
                        if (alterErr) console.error('FAILED TO ADD COLUMN:', req.name, alterErr);
                        else console.log('SUCCESSFULLY ADDED:', req.name);
                    });
                }
            });
        });
    });
});

setTimeout(() => {
    db.close();
    console.log('--- END OF REPAIR SCRIPT ---');
}, 5000);
