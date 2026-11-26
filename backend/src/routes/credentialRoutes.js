
const express = require('express');
const multer = require('multer');
const yauzl = require('yauzl');

const {
  issueCredential,
  revokeCredential,
  getCredentialById,
  getCredentialByHash,
  getAllCredentials,
} = require('../controllers/credentialController');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  },
});

function validateCertificateFile(req, res, next) {
  if (!req.file) {
    return next();
  }

  const buffer = req.file.buffer;
  const extension = req.file.originalname
    .toLowerCase()
    .split('.')
    .pop();

  const signatures = {
    pdf: buffer.subarray(0, 5).toString() === '%PDF-',
    jpg:
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff,
    jpeg:
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff,
    png: buffer
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  };

  const supportedImageOrPdf = ['pdf', 'jpg', 'jpeg', 'png'];

if (supportedImageOrPdf.includes(extension)) {
  if (!signatures[extension]) {
    return res.status(400).json({
      error: 'File content does not match its extension.',
    });
  }

  return next();
}

  if (extension !== 'docx') {
    return res.status(400).json({
      error: 'Unsupported file format. Upload PDF, JPG, JPEG, PNG, or DOCX.',
    });
  }

  const hasZipSignature =
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04;

  if (!hasZipSignature) {
    return res.status(400).json({
      error: 'Invalid DOCX file.',
    });
  }

  yauzl.fromBuffer(
    buffer,
    { lazyEntries: true },
    (error, zipFile) => {
      if (error || !zipFile) {
        return res.status(400).json({
          error: 'Invalid or corrupted DOCX file.',
        });
      }

      let hasDocumentXml = false;
      let finished = false;

      function rejectInvalidDocx() {
        if (finished) return;
        finished = true;

        return res.status(400).json({
          error: 'Invalid DOCX structure. Required document content is missing.',
        });
      }

      zipFile.on('error', rejectInvalidDocx);

      zipFile.on('entry', (entry) => {
        if (entry.fileName === 'word/document.xml') {
          hasDocumentXml = true;
        }

        zipFile.readEntry();
      });

      zipFile.on('end', () => {
        if (finished) return;
        finished = true;

        if (!hasDocumentXml) {
          return res.status(400).json({
            error: 'Invalid DOCX structure. Required document content is missing.',
          });
        }

        return next();
      });

      zipFile.readEntry();
    }
  );
}

// List all credentials
router.get('/', getAllCredentials);

// Get single credential by ID
router.get('/hash/:hash', getCredentialByHash);

// Get single credential by ID
router.get('/:id', getCredentialById);

// Issue new credential
router.post(
  '/issue',
  upload.single('file'),
  validateCertificateFile,
  issueCredential
);

// Revoke credential
router.post('/revoke/:id', revokeCredential);

module.exports = router;
