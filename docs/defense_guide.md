# Capstone Project Defense Guide
## AI-Integrated Blockchain-Based Secure Academic Credential Management and Verification System

### Project Objectives Addressed
This system fulfills the 5 college-prescribed objectives (O1–O5):

1. **O1 — Validate the problem and freeze the engineering contract.**
   - Solves the problem of credential tampering and slow verification times using an immutable ledger (Ethereum/Hardhat) combined with assistive AI forensics (Error Level Analysis, OCR validation, Metadata inspection).
   - *Deliverable:* Finalized architecture avoiding Docker, utilizing native tools, Hardhat EVM (Port 8545), Pinata IPFS, Python AI FastAPI (Port 8000), Express Backend (Port 5000), and React Frontend.

2. **O2 — Build Student Graduate Wallet (Verifiable Parchment & QR Code Sharing).**
   - The React frontend provides a responsive `StudentWallet` view that displays digital representations of the certificates and generates dynamic QR codes for easy sharing of verifiable credentials.

3. **O3 — Build Employer Verification (Instant On-Chain Verification + AI Document Forensics).**
   - Implemented via `EmployerVerifier` UI and an n8n webhook workflow.
   - Dual-layer verification:
     - **Layer 1:** Cryptographic SHA-256 hash matching against the Ethereum blockchain state.
     - **Layer 2:** Python-based AI document forensics (ELA, Metadata, OCR) that scores the likelihood of image or PDF tampering.

4. **O4 — Build Revocation & Institution Admin Portal.**
   - `AdminPortal` provides the institutional registrar with an interface to issue new credentials and immutably revoke them on-chain.
   - Smart contract `AcademicCredential.sol` natively handles the `revokeCredential` function, enforcing role-based access control so only the authorized registrar can revoke, leaving a transparent audit trail.

5. **O5 — Execute Negative / Adversarial Testing & Defense Documentation.**
   - Handled via Hardhat unit tests checking for unauthorized access, duplicate hashes, and altered document matching.
   - Fallback simulated mode built into the frontend ensures system reliability even if backend API or AI services drop offline.

### System Architecture
The system consists of 4 main components working in tandem without Docker:
1. **Blockchain:** Local Hardhat EVM (`chainId 31337`) anchoring credentials via the `AcademicCredential.sol` smart contract.
2. **Backend API:** Node.js Express server acting as the intermediary to Pinata IPFS and the blockchain provider (Ethers.js).
3. **AI Forensics Service:** Python FastAPI server implementing `compute_ela` (Error Level Analysis), OCR matching, and metadata parsing.
4. **Frontend:** React + Vite SPA using framer-motion and Tailwind CSS for a premium WebGL-backed aesthetic.

### How to Run Locally for Defense
1. **Blockchain:** `cd blockchain && npx hardhat node`
2. **Deploy (if needed):** `cd blockchain && npx hardhat run scripts/deploy.js --network localhost`
3. **AI Service:** `cd ai-service && .\venv\Scripts\python main.py`
4. **Backend:** `cd backend && npm start`
5. **Frontend:** `cd frontend && npm run dev`
6. **n8n Automation:** Execute your n8n local instance and load `n8n-workflows/employer-verification-workflow.json`.

### Notable Defense Points (Contributions)
- **Graceful Degradation:** The frontend seamlessly transitions between simulated mock states and the live backend API, providing a flawless presentation regardless of network conditions.
- **AI Triage Layer:** Rather than replacing the determinism of blockchain, the AI acts as an assistive forensics layer identifying visual and typographical anomalies in uploaded documents.
- **Smart Contract Efficiency:** Compiled with `viaIR: true` in Solidity `0.8.24` to gracefully handle the "Stack Too Deep" error while keeping the 10-parameter issuance function clean and expressive.
