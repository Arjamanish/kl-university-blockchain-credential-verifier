
const { getBlockchainContract } = require('../config/blockchain');
const { uploadToIPFS } = require('../config/pinata');
const { computeSHA256 } = require('../utils/crypto');

/**
 * Format raw Solidity struct to JSON
 */
function formatCredential(raw) {
  return {
    id: raw.id,
    studentId: raw.studentId,
    studentName: raw.studentName,
    degree: raw.degree,
    major: raw.major,
    institution: raw.institution,
    cgpa: raw.cgpa,
    issueDate: raw.issueDate,
    certificateHash: raw.certificateHash,
    ipfsCid: raw.ipfsCid,
    issuerAddress: raw.issuer,
    blockTimestamp: Number(raw.blockTimestamp),
    status: Number(raw.status) === 0 ? 'ACTIVE' : 'REVOKED',
    revocationReason: raw.revocationReason || null,
    revokedTimestamp: Number(raw.revokedTimestamp) || null,
  };
}

/**
 * Issue new academic credential on-chain (O1/O4)
 */
async function issueCredential(req, res) {
  try {
    const {
      studentName,
      studentId,
      studentEmail,
      degree,
      major,
      institution,
      cgpa,
      graduationYear,
      issueDate,
    } = req.body;

    if (!studentName || !studentId || !degree) {
      return res.status(400).json({
        error: 'Missing required student/degree fields',
      });
    }

    let certificateHash;
    let ipfsCid;

    if (req.file) {
      // Calculate SHA-256 from the actual certificate file
      certificateHash = computeSHA256(req.file.buffer);

      // Upload the original certificate to Pinata
      ipfsCid = await uploadToIPFS(
        req.file.buffer,
        req.file.originalname
      );
    } else {
      // Create a JSON record when no certificate file is provided
      const payloadStr = JSON.stringify({
        studentName,
        studentId,
        studentEmail,
        degree,
        major,
        institution: institution || 'K L Deemed to be University (KLEF)',
        cgpa,
        graduationYear,
        issueDate: issueDate || new Date().toISOString().split('T')[0],
      });

      const payloadBuffer = Buffer.from(payloadStr);

      certificateHash = computeSHA256(payloadBuffer);

      // Upload the actual JSON record to Pinata
      ipfsCid = await uploadToIPFS(
        payloadBuffer,
        `${studentId}-record.json`
      );
    }

    // Generate a unique credential ID
    const credId = `CRED-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const finalInstitution =
      institution || 'K L Deemed to be University (KLEF)';

    const finalIssueDate =
      issueDate || new Date().toISOString().split('T')[0];

    // Connect to Polygon Amoy smart contract
    const { contract } = getBlockchainContract();

    console.log(
      `[Backend] Anchoring credential ${credId} to blockchain...`
    );

    const tx = await contract.issueCredential(
      credId,
      studentId,
      studentName,
      degree,
      major || 'Computer Science',
      finalInstitution,
      cgpa || '9.0',
      finalIssueDate,
      certificateHash,
      ipfsCid
    );

    const receipt = await tx.wait();

    console.log(
      `[Backend] Mined in block #${receipt.blockNumber} (tx: ${receipt.hash})`
    );

    return res.status(201).json({
      success: true,
      credential: {
        id: credId,
        studentId,
        studentName,
        studentEmail,
        degree,
        major,
        institution: finalInstitution,
        cgpa,
        graduationYear,
        issueDate: finalIssueDate,
        certificateHash,
        ipfsCid,
        blockchainTxHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        issuerAddress: receipt.from,
        status: 'ACTIVE',
      },
    });
  } catch (error) {
    console.error('Error issuing credential:', error);

    return res.status(500).json({
      error: error.message || 'Failed to issue credential on-chain',
    });
  }
}

/**
 * Revoke credential on-chain (O4)
 */
async function revokeCredential(req, res) {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!id || !reason) {
      return res.status(400).json({
        error: 'Credential ID and revocation reason are required',
      });
    }

    const { contract } = getBlockchainContract();

    console.log(
      `[Backend] Revoking credential ${id} on-chain with reason: ${reason}`
    );

    const tx = await contract.revokeCredential(id, reason);
    const receipt = await tx.wait();

    return res.status(200).json({
      success: true,
      id,
      reason,
      blockchainTxHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      status: 'REVOKED',
    });
  } catch (error) {
    console.error('Error revoking credential:', error);

    return res.status(500).json({
      error: error.message || 'Failed to revoke credential on-chain',
    });
  }
}

/**
 * Fetch credential by ID
 */
async function getCredentialById(req, res) {
  try {
    const { id } = req.params;
    const { contract } = getBlockchainContract();

    const raw = await contract.getCredentialById(id);

    return res.json({
      success: true,
      credential: formatCredential(raw),
    });
  } catch (error) {
    return res.status(404).json({
      error: `Credential not found: ${error.message}`,
    });
  }
}

/**
 * Fetch credential by SHA-256 hash
 */
async function getCredentialByHash(req, res) {
  try {
    const { hash } = req.params;
    const { contract } = getBlockchainContract();

    const raw = await contract.getCredentialByHash(hash);

    return res.json({
      success: true,
      credential: formatCredential(raw),
    });
  } catch (error) {
    return res.status(404).json({
      error: `No credential anchored with hash ${req.params.hash}`,
    });
  }
}

/**
 * List all credentials currently anchored in registry
 */
async function getAllCredentials(req, res) {
  try {
    const { contract } = getBlockchainContract();

    const ids = await contract.getAllCredentialIds();

    const list = await Promise.all(
      ids.map(async (id) => {
        try {
          const raw = await contract.getCredentialById(id);
          return formatCredential(raw);
        } catch {
          return null;
        }
      })
    );

    return res.json({
      success: true,
      credentials: list.filter(Boolean),
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message || 'Failed to fetch credentials',
    });
  }
}

module.exports = {
  issueCredential,
  revokeCredential,
  getCredentialById,
  getCredentialByHash,
  getAllCredentials,
};
