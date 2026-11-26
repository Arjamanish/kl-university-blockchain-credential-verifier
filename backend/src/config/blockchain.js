
const { ethers } = require('ethers');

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
  if (contract) {
    return { provider, signer, contract };
  }

  const rpcUrl = process.env.HARDHAT_RPC_URL;
  const privateKey = process.env.REGISTRAR_PRIVATE_KEY;
  const contractAddress = process.env.CONTRACT_ADDRESS;

  if (!rpcUrl) {
    throw new Error("HARDHAT_RPC_URL is missing from environment variables");
  }

  if (!privateKey) {
    throw new Error("REGISTRAR_PRIVATE_KEY is missing from environment variables");
  }

  if (!contractAddress || !ethers.isAddress(contractAddress)) {
    throw new Error("CONTRACT_ADDRESS is missing or invalid");
  }

  provider = new ethers.JsonRpcProvider(rpcUrl);
  signer = new ethers.Wallet(privateKey, provider);

  contract = new ethers.Contract(
    ethers.getAddress(contractAddress),
    ABI,
    signer
  );

  return { provider, signer, contract };
}

module.exports = {
  ABI,
  getBlockchainContract,
};
