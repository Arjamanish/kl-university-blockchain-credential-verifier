const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');
const path = require('path');

dotenv.config();

const credentialRoutes = require('./routes/credentialRoutes');
const verificationRoutes = require('./routes/verificationRoutes');
const { getBlockchainContract } = require('./config/blockchain');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/credentials', credentialRoutes);
app.use('/api/verification', verificationRoutes);

// Telemetry & Health endpoint
app.get('/api/health', async (req, res) => {
  let hardhatStatus = 'DISCONNECTED';
  let lastBlockNumber = 0;
  let contractStatus = 'UNINITIALIZED';

  try {
    const { provider, contract } = getBlockchainContract();
    lastBlockNumber = await provider.getBlockNumber();
    hardhatStatus = 'CONNECTED';
    try {
      const total = await contract.getTotalCredentials();
      contractStatus = `READY (Anchored: ${total})`;
    } catch {
      contractStatus = 'CONTRACT_NOT_DEPLOYED';
    }
  } catch {
    hardhatStatus = 'DISCONNECTED';
  }

  let aiEngineStatus = 'OFFLINE';
  try {
    const aiUrl = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';
    const resp = await axios.get(`${aiUrl}/health`, { timeout: 1500 });
    if (resp.status === 200) aiEngineStatus = 'ONLINE';
  } catch {
    aiEngineStatus = 'OFFLINE';
  }

  const pinataStatus = process.env.PINATA_JWT && process.env.PINATA_JWT.length > 10
    ? 'ACTIVE'
    : 'NOT_CONFIGURED';

  res.json({
    status: 'HEALTHY',
    service: 'Academic Credential Verifier API',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    telemetry: {
      hardhatStatus,
      lastBlockNumber,
      contractStatus,
      pinataStatus,
      aiEngineStatus,
    },
  });
});

// Root welcome route
app.get('/', (req, res) => {
  res.json({
    project: 'AI-Integrated Blockchain Academic Credential Verification System',
    capstoneObjectives: ['O1: Problem Validation', 'O2: Student Wallet', 'O3: Employer Verification', 'O4: Revocation & Admin Portal', 'O5: Testing & Defense'],
    apiDocs: {
      health: 'GET /api/health',
      credentials: 'GET /api/credentials',
      issue: 'POST /api/credentials/issue',
      revoke: 'POST /api/credentials/revoke/:id',
      verify: 'POST /api/verification/verify',
    },
  });
});

// Handle fatal process errors safely
process.on('uncaughtException', (err) => {
  console.error('[Backend Uncaught Exception]:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('[Backend Unhandled Rejection]:', reason);
  process.exit(1);
});

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` Academic Credential Backend API Server Running`);
  console.log(` URL: http://localhost:${PORT}`);
  console.log(` Mode: ${process.env.NODE_ENV || 'development'}`);
  console.log(` Hardhat RPC: ${process.env.HARDHAT_RPC_URL || 'http://127.0.0.1:8545'}`);
  console.log(`=======================================================`);
});
