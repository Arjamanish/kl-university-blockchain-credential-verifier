const { ethers } = require('ethers');
const path = require('path');
const fs = require('fs');

// AcademicCredential ABI
const ABI = [
  "event CredentialIssued(string indexed id, string indexed certificateHash, string studentId, address indexed issuer, uint256 timestamp)",
  "event CredentialRevoked(string indexed id, string reason, address indexed revokedBy, uint256 timestamp)",
  "event RegistrarUpdated(address indexed registrar, bool isAuthorized)",
  "function owner() view returns (address)",
  "function isRegistrar(address) view returns (bool)",
  "function setRegistrar(address registrar, bool authorized)",
  "function issueCredential(string id, string studentId, string studentName, string degree, string major, string institution, string cgpa, string issueDate, string certificateHash, string ipfsCid)",
  "function revokeCredential(string id, string reason)",
  "function verifyCredential(string id, string testHash) view returns (bool exists, bool isRevoked, bool hashMatches, address issuer, uint256 issueTimestamp, string revocationReason)",
  "function getCredentialById(string id) view returns (tuple(string id, string studentId, string studentName, string degree, string major, string institution, string cgpa, string issueDate, string certificateHash, string ipfsCid, address issuer, uint256 blockTimestamp, uint8 status, string revocationReason, uint256 revokedTimestamp))",
  "function getCredentialByHash(string certificateHash) view returns (tuple(string id, string studentId, string studentName, string degree, string major, string institution, string cgpa, string issueDate, string certificateHash, string ipfsCid, address issuer, uint256 blockTimestamp, uint8 status, string revocationReason, uint256 revokedTimestamp))",
  "function getTotalCredentials() view returns (uint256)",
  "function getAllCredentialIds() view returns (string[])"
];

let provider = null;
let signer = null;
let contract = null;

function getBlockchainContract() {
  if (contract) return { provider, signer, contract };

  const rpcUrl = process.env.HARDHAT_RPC_URL || 'http://127.0.0.1:8545';
  const privateKey = process.env.REGISTRAR_PRIVATE_KEY || '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
  let contractAddress = process.env.CONTRACT_ADDRESS;

  // Try reading deployed address from blockchain deployments if available
  const deploymentPaths = [
    path.join(__dirname, '../../../blockchain/deployments/localhost.json'),
    path.join(__dirname, '../../../blockchain/deployments/hardhat.json'),
  ];
  for (const dp of deploymentPaths) {
    if (fs.existsSync(dp)) {
      try {
        const data = JSON.parse(fs.readFileSync(dp, 'utf8'));
        if (data.contractAddress) {
          contractAddress = data.contractAddress;
          break;
        }
      } catch {
        // Keep checking
      }
    }
  }

  provider = new ethers.JsonRpcProvider(rpcUrl);
  signer = new ethers.Wallet(privateKey, provider);
  contract = new ethers.Contract(contractAddress, ABI, signer);

  return { provider, signer, contract };
}

module.exports = {
  ABI,
  getBlockchainContract,
};
