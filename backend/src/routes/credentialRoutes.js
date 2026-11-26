const express = require('express');
const multer = require('multer');
const {
  issueCredential,
  revokeCredential,
  getCredentialById,
  getCredentialByHash,
  getAllCredentials,
} = require('../controllers/credentialController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// List all credentials
router.get('/', getAllCredentials);

// Get single credential by ID
router.get('/:id', getCredentialById);

// Get single credential by SHA-256 hash
router.get('/hash/:hash', getCredentialByHash);

// Issue new credential (O1/O4)
router.post('/issue', upload.single('file'), issueCredential);

// Revoke credential (O4)
router.post('/revoke/:id', revokeCredential);

module.exports = router;
