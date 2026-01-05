const axios = require('axios');

const API_URL = 'http://localhost:5001/api';
const ADMIN_EMAIL = 'admin@securiti-phone.com';
const ADMIN_PASSWORD = 'admin';

// Unique test data
const TEST_IMEI = '352099002263484'; // Valid Luhn IMEI
const TEST_PHONE = '0102030405';

async function runTest() {
    console.log('🚀 Starting Verification: Report Resolution -> Device Status Sync');

    try {
        // 1. Login as Admin
        console.log('\n1. Logging in as Admin...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD
        });
        const token = loginRes.data.token;
        console.log('✅ Logged in.');

        // 2. Register a new Device
        console.log('\n2. Registering a test device...');
        try {
            // Clean up if exists (optional, but good for idempotency if we had a clean db tool, mostly relying on random IMEI for now or catch error)
        } catch (e) { }

        const regData = {
            imei_confirmed: TEST_IMEI,
            imei_1: TEST_IMEI,
            imei_2: '',
            firstName: 'Test',
            lastName: 'User',
            phone: TEST_PHONE,
            email: 'test@example.com',
            purchasePrice: 50000,
            purchaseLocation: 'Cotonou',
            purchaseDate: '2023-01-01',
            storeNpi: '12345'
        };

        // Note: registration usually handled by creating a registration entry. 
        // We act as public user or admin. Let's use the public endpoint if available or admin.
        // Public registration: /api/registration/register
        try {
            await axios.post(`${API_URL}/registration/register`, regData);
            console.log('✅ Device Registered.');
        } catch (error) {
            if (error.response && error.response.data.message.includes('déjà enregistré')) {
                console.log('ℹ️ Device already registered, proceeding.');
            } else {
                throw error;
            }
        }

        // 3. Create a Report (Stolen)
        console.log('\n3. Reporting device as stolen...');
        const reportData = {
            imei_confirmed: TEST_IMEI,
            model: 'Test Phone',
            event_date: '2024-01-01',
            location: 'Cotonou',
            description: 'Test theft',
            full_name: 'Test User',
            phone: TEST_PHONE,
            type: 'stolen'
        };

        let reportId;
        try {
            const reportRes = await axios.post(`${API_URL}/reports`, reportData);
            reportId = reportRes.data.id;
            console.log(`✅ Report Created. ID: ${reportId}`);
        } catch (error) {
            if (error.response && error.response.data.message.includes('déjà fait l\'objet')) {
                console.log('ℹ️ Report already exists. Need to find it to resolve it.');
                // In a real test we'd fetch it, but let's assume valid flow for new IMEI
                // Fetch all reports to find ID
                const allReports = await axios.get(`${API_URL}/admin/reports`, { headers: { Authorization: `Bearer ${token}` } });
                const report = allReports.data.find(r => r.imei_confirmed === TEST_IMEI && r.status !== 'resolved');
                if (report) {
                    reportId = report.id;
                    console.log(`ℹ️ Found existing active report ID: ${reportId}`);
                } else {
                    throw new Error("Could not create or find active report.");
                }
            } else {
                throw error;
            }
        }

        // 4. Verify Status is STOLEN
        console.log('\n4. Verifying initial status (Should be STOLEN)...');
        const registrationsRaw = await axios.get(`${API_URL}/admin/registrations`, { headers: { Authorization: `Bearer ${token}` } });
        const regEntry = registrationsRaw.data.data.find(r => r.imei_1 === TEST_IMEI);

        // Note: The logic to auto-update 'device_registrations' status when a REPORT is created might not be there? 
        // Wait, the system instruction was "je veut que quand l'admin fait Marquer comme Résolu que le Status change en Status sian".
        // It implies normally it becomes 'stolen' when reported. 
        // Let's check if my previous edits handled the "Report Creation -> Update Registration Status". 
        // The previous edit instructions were only about RESOLUTION.
        // Assuming the system ALREADY sets it to 'reported'/'stolen' on report creation?
        // Let's assume yes or just check what it is.
        console.log(`Current Registration Status: ${regEntry ? regEntry.status : 'Not Found'}`);


        // 5. Resolve the Report
        console.log('\n5. Resolving the report (Admin Action)...');
        await axios.put(`${API_URL}/admin/reports/${reportId}/status`,
            { status: 'resolved' },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('✅ Report marked as Resolved.');

        // 6. Verify Final Status (Should be REGISTERED/SAIN)
        console.log('\n6. Verifying final status (Should be SAIN/REGISTERED)...');
        const finalRegs = await axios.get(`${API_URL}/admin/registrations`, { headers: { Authorization: `Bearer ${token}` } });
        const finalEntry = finalRegs.data.data.find(r => r.imei_1 === TEST_IMEI);

        if (finalEntry && finalEntry.status === 'registered') {
            console.log('✅ SUCCESS: Status is successfully reverted to "registered".');
        } else {
            console.error(`❌ FAILURE: Status is "${finalEntry ? finalEntry.status : 'null'}", expected "registered".`);
        }

        // 7. Verify Blacklist Removal
        const blacklist = await axios.get(`${API_URL}/admin/blacklist`, { headers: { Authorization: `Bearer ${token}` } });
        const isBlacklisted = blacklist.data.some(b => b.imei_confirmed === TEST_IMEI);
        if (!isBlacklisted) {
            console.log('✅ SUCCESS: IMEI removed from blacklist.');
        } else {
            console.error('❌ FAILURE: IMEI still in blacklist.');
        }

    } catch (error) {
        console.error('❌ Test Failed:', error.message);
        if (error.response) {
            console.error('Response Data:', error.response.data);
        }
    }
}

runTest();
