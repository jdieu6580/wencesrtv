const nodemailer = require('nodemailer');

let transporter;

// Initialize Transporter
const initEmail = async () => {
    // 1. Try to use Environment Variables first
    if (process.env.SMTP_HOST) {
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT || 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
        console.log('✅ Email Service: Configured with SMTP variables.');
    } else {
        // 2. Fallback to Ethereal (Test Account)
        console.log('⚠️ Email Service: No SMTP vars found. Generating Ethereal test account...');
        try {
            const testAccount = await nodemailer.createTestAccount();
            transporter = nodemailer.createTransport({
                host: "smtp.ethereal.email",
                port: 587,
                secure: false,
                auth: {
                    user: testAccount.user,
                    pass: testAccount.pass,
                },
            });
            console.log('✅ Email Service: Using Ethereal (Test Mode).');
            console.log(`   User: ${testAccount.user}`);
            console.log(`   Pass: ${testAccount.pass}`);
        } catch (err) {
            console.error('❌ Email Service: Failed to create Ethereal account', err);
        }
    }
};

// Initialize on load
initEmail();

exports.sendEmail = async ({ to, subject, html }) => {
    if (!transporter) {
        console.error('❌ Email Service: Transporter not ready.');
        return false;
    }

    try {
        const info = await transporter.sendMail({
            from: '"Securiti Phone" <no-reply@wencesretrouve.com>',
            to,
            subject,
            html,
        });

        console.log(`📧 Email sent: ${info.messageId}`);
        // Preview only available when using Ethereal
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
            console.log(`🌍 Preview URL: ${previewUrl}`);
            return { success: true, previewUrl };
        }
        return { success: true };
    } catch (error) {
        console.error('❌ Email Service: Error sending email', error);
        return { success: false, error };
    }
};
