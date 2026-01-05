const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'database.sqlite');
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

        // phone and email were already added in a previous manual step but maybe not persisted?
        // certificate_path and imei_1 are definitely candidates for missing
        const requiredColumns = [
            { name: 'phone', type: 'TEXT DEFAULT ""' },
            { name: 'email', type: 'TEXT DEFAULT ""' },
            { name: 'certificate_path', type: 'TEXT' },
            { name: 'imei_1', type: 'TEXT DEFAULT ""' }
        ];

        requiredColumns.forEach(rCol => {
            if (!columns.includes(rCol.name)) {
                console.log(`Adding missing column: ${rCol.name}`);
                db.run(`ALTER TABLE device_registrations ADD COLUMN ${rCol.name} ${rCol.type}`, (alterErr) => {
                    if (alterErr) {
                        console.error(`Error adding column ${rCol.name}:`, alterErr);
                    } else {
                        console.log(`Successfully added column: ${rCol.name}`);
                    }
                });
            }
        });
    });
});

setTimeout(() => {
    db.close();
    console.log('Database repair process finished.');
}, 3000);
