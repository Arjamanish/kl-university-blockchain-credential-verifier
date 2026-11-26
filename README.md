# VeriTrust: AI-Integrated Blockchain Academic Credential Verification & Anti-Fraud System
### K L Deemed to be University (KLEF) • Capstone Project (Objectives O1–O5)

> A tamper-evident, decentralized academic degree verification platform combining **Ethereum Virtual Machine (EVM) Smart Contracts**, **SHA-256 cryptographic anchoring**, and **AI Document Forensics (Error Level Analysis & OCR consistency)**.

---

## 👥 Group Project Collaboration & Team Structure

| Team Member Name | Roll Number / ID | Assigned Capstone Role |
| :--- | :--- | :--- |
| **Collaborator 1** (Lead) | `KL-2022-XXXX` | Project Lead & EVM Smart Contract Architecture |
| **Collaborator 2** | `KL-2022-XXXX` | Full-Stack UI/UX Engineering (React 19 + Tailwind) |
| **Collaborator 3** | `KL-2022-XXXX` | Backend API & Microservices Orchestration (Node.js/Express) |
| **Collaborator 4** | `KL-2022-XXXX` | AI Forensics Microservice (Python FastAPI, ELA & OCR) |

---

## 🏗️ System Architecture

```
                                  ┌───────────────────────────────┐
                                  │   K L Deemed to be University │
                                  │    Institution Admin (O4)     │
                                  └───────────────┬───────────────┘
                                                  │ (Issue / Anchor)
                                                  ▼
┌───────────────────────────────┐        ┌───────────────────────────────┐
│   Graduate Mobile Wallet (O2) │◀───────┤   Express API Backend (5000)  │
│   (Scannable QR + IPFS Proof) │        └───────┬───────────────┬───────┘
└───────────────┬───────────────┘                │               │
                │ (QR Scan / URL)                │               │
                ▼                                ▼               ▼
┌───────────────────────────────┐        ┌──────────────┐ ┌──────────────┐
│   Employer Verifier (O3)      │───────▶│ Hardhat EVM  │ │  FastAPI AI  │
│   (Dual-Layer Consensus Scan) │        │ Ledger (8545)│ │Forensics:8000│
└───────────────────────────────┘        └──────────────┘ └──────────────┘
```

1. **Layer 1: Deterministic On-Chain Consensus**:
   - `AcademicCredential.sol` smart contract deployed on EVM.
   - Immutable record anchoring: Student ID, SHA-256 document fingerprint, graduation metadata, and cryptographic revocation status.
2. **Layer 2: AI Document Forensics**:
   - **Error Level Analysis (ELA)**: Detects JPEG resaving and localized canvas tampering.
   - **OCR Text Validation**: Cross-checks visual typography and names against on-chain records.
   - **Metadata & EXIF Scrutiny**: Flags editing software signatures (Photoshop, GIMP, Canva).

---

## 🚀 Quick Start for Group Collaborators

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ (v20+ recommended)
- [Python](https://www.python.org/) 3.10+ (for AI forensics)
- [Git](https://git-scm.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/<YOUR_ORGANIZATION_OR_USERNAME>/blockchain_project_capstone.git
cd blockchain_project_capstone
```

### 2. Install Dependencies
```bash
# Frontend
cd frontend && npm install && cd ..

# Backend
cd backend && npm install && cd ..

# Blockchain
cd blockchain && npm install && cd ..

# AI Service (Python virtual environment)
cd ai-service
python -m venv venv
.\venv\Scripts\activate      # Windows (or: source venv/bin/activate on Mac/Linux)
pip install -r requirements.txt
cd ..
```

### 3. Start All 4 Services
Open separate terminals for each service:

```bash
# Terminal 1: Hardhat Blockchain & Auto-Deployment
node blockchain/run-node.js

# Terminal 2: Python AI Forensics Engine
cd ai-service
.\venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000

# Terminal 3: Express Backend API Server
cd backend
node src/index.js

# Terminal 4: React 19 Frontend Web App (exposes on Wi-Fi for phone QR scanning)
cd frontend
npm run dev
```

---

## 📱 Portals & Endpoints

| Portal / Service | Local URL | Mobile Wi-Fi URL | Purpose |
| :--- | :--- | :--- | :--- |
| **Landing Page** | `http://localhost:5173` | `http://<YOUR_LAN_IP>:5173` | Capstone Overview & Live Test Bench |
| **Graduate Wallet (O2)** | `http://localhost:5173/student` | `http://<YOUR_LAN_IP>:5173/student` | Self-Sovereign Degrees & Phone QR Codes |
| **Employer Verifier (O3)** | `http://localhost:5173/verifier` | `http://<YOUR_LAN_IP>:5173/verifier` | Dual-Layer Consensus + AI Forensic Audit |
| **Institution Admin (O4)** | `http://localhost:5173/admin` | `http://<YOUR_LAN_IP>:5173/admin` | Issue Degrees & Cryptographic Revocation |
| **Backend API Health** | `http://localhost:5000/api/health` | `http://<YOUR_LAN_IP>:5000/api/health` | Live Microservice Telemetry Status |

---

## 📄 Test Certificates (Ready-to-Use)

The repository includes 4 pre-generated test certificates in [`sample_certificates/`](sample_certificates/):
1. **`valid_certificate.jpg`**: Authentic degree for Alex Morgan (`CRED-2026-8941`). Returns `VERIFIED`.
2. **`forged_certificate.jpg`**: Tampered degree with altered CGPA & compression anomalies. Returns `TAMPERED / HASH_MISMATCH`.
3. **`revoked_certificate_jordan.jpg`**: Revoked degree for Jordan Lee (`CRED-2025-4102`). Returns `REVOKED`.
4. **`fresh_unissued_certificate.jpg`**: Unissued degree for Priya Sharma. Test issuing your own certificate in the Admin Portal!

---

## 🌐 Production Cloud Deployment Guide

### A. Deploy Frontend to Vercel (Free)
1. Push your repository to GitHub.
2. Sign in to [Vercel](https://vercel.com/) and click **"Add New Project"**.
3. Import your repository:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. In Environment Variables:
   - `VITE_API_BASE_URL` = `https://your-backend.onrender.com/api`
5. Click **Deploy**.

### B. Deploy Backend & AI Service to Render / Railway
1. Sign in to [Render](https://render.com/).
2. **Backend**:
   - Create a **Web Service**, set Root Directory to `backend`.
   - Build Command: `npm install`
   - Start Command: `node src/index.js`
   - Environment Variables:
     - `HARDHAT_RPC_URL`: `https://polygon-amoy.infura.io/v3/<YOUR_KEY>` (or public RPC)
     - `CONTRACT_ADDRESS`: `<YOUR_TESTNET_CONTRACT_ADDRESS>`
     - `REGISTRAR_PRIVATE_KEY`: `<YOUR_DEPLOYER_PRIVATE_KEY>`
     - `AI_SERVICE_URL`: URL of your deployed AI service.
3. **AI Forensics**:
   - Create a **Web Service**, set Root Directory to `ai-service`.
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

### C. Deploy Smart Contract to Public Testnet (Polygon Amoy / Sepolia)
1. In `blockchain/hardhat.config.js`, configure your network:
   ```javascript
   networks: {
     amoy: {
       url: "https://rpc-amoy.polygon.technology/",
       accounts: [process.env.REGISTRAR_PRIVATE_KEY],
       chainId: 80002
     }
   }
   ```
2. Deploy to Amoy:
   ```bash
   cd blockchain
   npx hardhat run scripts/deploy.js --network amoy
   ```
3. Copy the deployed contract address into your backend `.env`.

---

## 🤝 GitHub Collaborator Onboarding Steps
1. Navigate to your repository on **GitHub.com**.
2. Go to **Settings** $\rightarrow$ **Collaborators** $\rightarrow$ **Add people**.
3. Type each group member's GitHub username or email and send the invite.
4. Each teammate accepts the invitation in their email/GitHub dashboard.
5. Create feature branches for each milestone:
   ```bash
   git checkout -b feature/credential-module
   git push origin feature/credential-module
   ```
6. Open **Pull Requests (PRs)** to merge into `main` after team review!
#   k l - u n i v e r s i t y - b l o c k c h a i n - c r e d e n t i a l - v e r i f i e r  
 