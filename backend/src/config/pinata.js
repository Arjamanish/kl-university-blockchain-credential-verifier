
const axios = require('axios');
const FormData = require('form-data');

async function uploadToIPFS(fileBuffer, fileName = 'certificate.pdf') {
  if (!Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
    throw new Error('Invalid or empty certificate file.');
  }

  const jwt = process.env.PINATA_JWT;

  if (!jwt || !jwt.trim()) {
    throw new Error('PINATA_JWT is missing. Cannot upload certificate to IPFS.');
  }
  if (!Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
    throw new Error('Invalid or empty certificate file.');
  }

  try {
    const data = new FormData();

    data.append('file', fileBuffer, {
      filename: fileName,
      contentType: 'application/octet-stream',
    });

    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      data,
      {
        headers: {
          ...data.getHeaders(),
          Authorization: `Bearer ${jwt}`,
        },
        maxBodyLength: Infinity,
        timeout: 60000,
      }
    );

    const cid = response.data?.IpfsHash;

    if (!cid || typeof cid !== 'string') {
      throw new Error('Pinata did not return a valid IPFS CID.');
    }

    console.log('Certificate uploaded to Pinata:', cid);

    return cid;
  } catch (error) {
    console.error(
      'Pinata upload failed:',
      error.response?.data || error.message
    );

    throw new Error('Certificate IPFS upload failed. No fallback CID generated.');
  }
}

module.exports = {
  uploadToIPFS,
};
