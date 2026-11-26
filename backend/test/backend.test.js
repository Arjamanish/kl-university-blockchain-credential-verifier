const test = require('node:test');
const assert = require('node:assert/strict');
const { computeSHA256 } = require('../src/utils/crypto');
const { uploadToIPFS } = require('../src/config/pinata');

test('Crypto: computeSHA256 produces valid 64-char hex string', () => {
  const hash1 = computeSHA256(Buffer.from('Academic Credential Test 2026'));
  assert.equal(typeof hash1, 'string');
  assert.equal(hash1.length, 64);

  // Determinism check
  const hash2 = computeSHA256(Buffer.from('Academic Credential Test 2026'));
  assert.equal(hash1, hash2);

  // Altered data check (Avalanche effect)
  const hash3 = computeSHA256(Buffer.from('Academic Credential Test 2027'));
  assert.notEqual(hash1, hash3);
});

test('Pinata IPFS: Fallback generates valid Qm CID structure', async () => {
  const buffer = Buffer.from('Diploma Content Sample');
  const cid = await uploadToIPFS(buffer, 'diploma.pdf');
  assert.equal(typeof cid, 'string');
  assert.ok(cid.startsWith('Qm'));
  assert.equal(cid.length, 46);
});
