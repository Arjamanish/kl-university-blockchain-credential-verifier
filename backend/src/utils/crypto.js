const crypto = require('crypto');

/**
 * Computes SHA-256 hash of a buffer or string
 * @param {Buffer | string} data
 * @returns {string} 64-character lowercase hexadecimal hash
 */
function computeSHA256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

module.exports = {
  computeSHA256,
};
