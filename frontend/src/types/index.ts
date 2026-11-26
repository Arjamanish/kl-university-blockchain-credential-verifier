export type Role = 'ADMIN' | 'STUDENT' | 'EMPLOYER';

export type CredentialStatus = 'ACTIVE' | 'REVOKED';

export interface Credential {
  id: string; // e.g. "CRED-2026-9841"
  studentId: string; // e.g. "CS-2022-8491"
  studentName: string;
  studentEmail: string;
  degree: string;
  major: string;
  institution: string;
  cgpa: string;
  graduationYear: number;
  issueDate: string;
  certificateHash: string; // SHA-256
  ipfsCid: string; // IPFS CID
  blockchainTxHash: string;
  blockNumber: number;
  issuerAddress: string;
  status: CredentialStatus;
  revocationReason?: string;
  revokedAt?: string;
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface AIAnomalyIndicator {
  type: 'OCR_MISMATCH' | 'VISUAL_ANOMALY' | 'METADATA_TAMPERING' | 'SIGNATURE_INTEGRITY';
  title: string;
  details: string;
  confidence: number; // 0 to 100
  passed: boolean;
}

export interface AIForensicsReport {
  overallRisk: RiskLevel;
  riskScore: number; // 0 (clean) to 100 (high risk)
  ocrMatchScore: number; // 0 to 100
  extractedTextPreview: string;
  indicators: AIAnomalyIndicator[];
  metadataSummary: {
    pdfProducer?: string;
    creationDate?: string;
    modificationDate?: string;
    hasEditingArtifacts: boolean;
  };
}

export type VerificationVerdict = 
  | 'VERIFIED'
  | 'AI_SUSPICIOUS'
  | 'HASH_MISMATCH'
  | 'REVOKED'
  | 'NOT_FOUND';

export interface VerificationResult {
  verdict: VerificationVerdict;
  credential?: Credential;
  computedFileHash?: string;
  isHashMatch: boolean;
  isOnChain: boolean;
  isRevoked: boolean;
  aiReport?: AIForensicsReport;
  timestamp: string;
  verificationId: string;
}
