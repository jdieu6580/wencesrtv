const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const { verifyAdmin, verifyToken } = require('../middlewares/auth.middleware');
const multer = require('multer');
const path = require('path');
const { body } = require('express-validator');

// Multer Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => { cb(null, 'uploads/'); },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|webp/;
        if (filetypes.test(file.mimetype) && filetypes.test(path.extname(file.originalname).toLowerCase())) {
            return cb(null, true);
        }
        cb(new Error("Images uniquement (jpeg, jpg, png, webp)"));
    }
});

const reportValidation = [
    body('imei_confirmed').isNumeric().isLength({ min: 15, max: 15 }).withMessage('IMEI 1 doit contenir 15 chiffres'),
    body('imei_2').optional({ checkFalsy: true }).isNumeric().isLength({ min: 15, max: 15 }).withMessage('IMEI 2 doit contenir 15 chiffres'),
    body('full_name').notEmpty().trim().withMessage('Le nom complet est requis'),
    body('phone').notEmpty().withMessage('Le numéro de téléphone est requis'),
    body('description').notEmpty().withMessage('La description est requise')
];

// Public
router.post('/', upload.single('image'), reportValidation, reportController.createReport);

// Tech/Pro
router.get('/recent-stolen', verifyToken, reportController.getRecentStolen);

// Admin
router.get('/all', verifyAdmin, reportController.getAllReports);
router.put('/:id/status', verifyAdmin, reportController.updateStatus);

module.exports = router;
