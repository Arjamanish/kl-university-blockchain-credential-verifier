
const test = require('node:test');
const assert = require('node:assert/strict');
const { computeSHA256 } = require('../src/utils/crypto');
const { uploadToIPFS } = require('../src/config/pinata');

test('Crypto: computeSHA256 produces valid 64-char hex string', () => {
  const hash1 = computeSHA256(Buffer.from('Academic Credential Test 2026'));

  assert.equal(typeof hash1, 'string');
  assert.equal(hash1.length, 64);

  const hash2 = computeSHA256(Buffer.from('Academic Credential Test 2026'));
  assert.equal(hash1, hash2);

  const hash3 = computeSHA256(Buffer.from('Academic Credential Test 2027'));
  assert.notEqual(hash1, hash3);
});

test('Pinata IPFS: Missing JWT rejects upload without generating fake CID', async () => {
  const originalJwt = process.env.PINATA_JWT;

  try {
    delete process.env.PINATA_JWT;

    const buffer = Buffer.from('Diploma Content Sample');

    await assert.rejects(
      uploadToIPFS(buffer, 'diploma.pdf'),
      {
        message: 'PINATA_JWT is missing. Cannot upload certificate to IPFS.',
      }
    );
  } finally {
    if (originalJwt === undefined) {
      delete process.env.PINATA_JWT;
    } else {
      process.env.PINATA_JWT = originalJwt;
    }
  }
});

test('Pinata IPFS: Empty file is rejected', async () => {
  await assert.rejects(
    uploadToIPFS(Buffer.alloc(0), 'empty.pdf'),
    {
      message: 'Invalid or empty certificate file.',
    }
  );
});
