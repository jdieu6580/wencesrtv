const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'backend', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Checking database at:', dbPath);

db.serialize(() => {
    // Check device_registrations table
    db.all("PRAGMA table_info(device_registrations)", (err, rows) => {
        if (err) {
            console.error('Error checking device_registrations:', err);
            return;
        }

        console.log('Table: device_registrations');
        const columns = rows.map(r => r.name);
        console.log('Current columns:', columns);

        const requiredColumns = ['phone', 'email', 'certificate_path', 'imei_1'];
        const missingColumns = requiredColumns.filter(c => !columns.includes(c));

        if (missingColumns.length > 0) {
            console.log('Missing columns found:', missingColumns);
            missingColumns.forEach(col => {
                let type = 'TEXT';
                if (col === 'imei_1') type = 'TEXT NOT NULL DEFAULT ""';

                db.run(`ALTER TABLE device_registrations ADD COLUMN ${col} ${type}`, (alterErr) => {
                    if (alterErr) {
                        console.error(`Error adding column ${col}:`, alterErr);
                    } else {
                        console.log(`Successfully added column: ${col}`);
                    }
                });
            });
        } else {
            console.log('All required columns are present.');
        }

        // Final check on IMEI 1 constraint
        const imei1 = rows.find(r => r.name === 'imei_1');
        if (imei1 && imei1.notnull === 0) {
            console.log('Warning: imei_1 should be NOT NULL. sqlite handles this via table recreation usually, but we will leave it for now if it exists.');
        }
    });
});

setTimeout(() => {
    db.close();
    console.log('Process finished.');
}, 5000);
