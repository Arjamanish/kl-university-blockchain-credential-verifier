const express = require('express');
const multer = require('multer');
const { verifyCredential } = require('../controllers/aiVerificationController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// Verify credential via ID or document upload (O3)
router.post('/verify', upload.single('file'), verifyCredential);

module.exports = router;
