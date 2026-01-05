const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Generate a professional registration certificate PDF
 * @param {object} data - Registration data
 * @param {string} outputPath - Full path where PDF will be saved
 * @returns {Promise<string>} - Path to generated PDF
 */
exports.generateRegistrationCertificate = (data, outputPath) => {
    return new Promise((resolve, reject) => {
        try {
            // Ensure certificates directory exists
            const dir = path.dirname(outputPath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }

            // Create PDF document
            const doc = new PDFDocument({
                size: 'A4',
                margins: { top: 50, bottom: 50, left: 50, right: 50 }
            });

            // Pipe to file
            const stream = fs.createWriteStream(outputPath);
            doc.pipe(stream);

            // Header with logo placeholder
            doc.fontSize(24)
                .fillColor('#1e40af')
                .text('WencesRetrouve', { align: 'center' })
                .moveDown(0.5);

            // Title
            doc.fontSize(20)
                .fillColor('#1e293b')
                .text('CERTIFICAT D\'ENREGISTREMENT', { align: 'center' })
                .fontSize(18)
                .text('DE PROPRIÉTÉ', { align: 'center' })
                .moveDown(1);

            // Certificate number and date
            doc.fontSize(10)
                .fillColor('#64748b')
                .text(`N° Certificat: REG-${new Date().getFullYear()}-${String(data.id).padStart(6, '0')}`, { align: 'center' })
                .text(`Date d'émission: ${new Date().toLocaleDateString('fr-FR')}`, { align: 'center' })
                .moveDown(1.5);

            // Horizontal line
            doc.moveTo(50, doc.y)
                .lineTo(545, doc.y)
                .strokeColor('#cbd5e1')
                .stroke()
                .moveDown(1);

            // Device Information Section
            doc.fontSize(14)
                .fillColor('#1e40af')
                .text('INFORMATIONS APPAREIL', { underline: true })
                .moveDown(0.5);

            doc.fontSize(11)
                .fillColor('#1e293b')
                .text(`IMEI 1: ${data.imei_1}`, { indent: 20 })
                .text(`IMEI Confirmé: ${data.imei_confirmed}`, { indent: 20 });

            if (data.imei_2) {
                doc.text(`IMEI 2: ${data.imei_2}`, { indent: 20 });
            }

            doc.moveDown(1);

            // Owner Information Section
            doc.fontSize(14)
                .fillColor('#1e40af')
                .text('INFORMATIONS PROPRIÉTAIRE', { underline: true })
                .moveDown(0.5);

            doc.fontSize(11)
                .fillColor('#1e293b')
                .text(`Nom: ${data.firstName} ${data.lastName}`, { indent: 20 })
                .text(`Téléphone: ${data.phone}`, { indent: 20 })
                .text(`Email: ${data.email}`, { indent: 20 })
                .moveDown(1);

            // Purchase Information Section
            doc.fontSize(14)
                .fillColor('#1e40af')
                .text('INFORMATIONS D\'ACHAT', { underline: true })
                .moveDown(0.5);

            doc.fontSize(11)
                .fillColor('#1e293b')
                .text(`Prix d'achat: ${new Intl.NumberFormat('fr-FR').format(data.purchasePrice)} FCFA`, { indent: 20 })
                .text(`Lieu d'achat: ${data.purchaseLocation}`, { indent: 20 })
                .text(`Date d'achat: ${new Date(data.purchaseDate).toLocaleDateString('fr-FR')}`, { indent: 20 });

            if (data.storeNpi) {
                doc.text(`NPI Boutique: ${data.storeNpi}`, { indent: 20 });
            }

            doc.moveDown(1.5);

            // Horizontal line
            doc.moveTo(50, doc.y)
                .lineTo(545, doc.y)
                .strokeColor('#cbd5e1')
                .stroke()
                .moveDown(1);

            // Recovery Token Section
            doc.fontSize(14)
                .fillColor('#1e40af')
                .text('TOKEN DE RÉCUPÉRATION', { underline: true })
                .moveDown(0.5);

            doc.fontSize(10)
                .fillColor('#64748b')
                .text('Conservez ce token pour retrouver votre enregistrement :', { indent: 20 })
                .moveDown(0.3);

            doc.fontSize(12)
                .fillColor('#1e293b')
                .font('Courier')
                .text(data.token, { indent: 20, align: 'left' })
                .font('Helvetica')
                .moveDown(1.5);

            // Important Notice
            doc.fontSize(10)
                .fillColor('#92400e')
                .rect(50, doc.y, 495, 60)
                .fillAndStroke('#fef3c7', '#f59e0b')
                .fillColor('#92400e')
                .text('IMPORTANT:', 60, doc.y + 10, { continued: true })
                .fillColor('#78350f')
                .text(' Conservez ce certificat comme preuve de propriété de votre appareil.', { width: 475 })
                .text('En cas de vol ou de perte, utilisez le token ci-dessus pour signaler rapidement.', 60, doc.y + 5, { width: 475 })
                .moveDown(2);

            // Footer
            doc.fontSize(9)
                .fillColor('#94a3b8')
                .text('Ce certificat a été généré automatiquement par WencesRetrouve', { align: 'center' })
                .text(`le ${new Date().toLocaleString('fr-FR')}`, { align: 'center' })
                .moveDown(0.5);

            doc.fontSize(8)
                .fillColor('#cbd5e1')
                .text('WencesRetrouve - Plateforme de Protection contre le Vol de Téléphones', { align: 'center' });

            // Finalize PDF
            doc.end();

            stream.on('finish', () => {
                resolve(outputPath);
            });

            stream.on('error', (err) => {
                reject(err);
            });

        } catch (error) {
            reject(error);
        }
    });
};
