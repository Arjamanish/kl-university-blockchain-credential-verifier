import type { Credential, VerificationResult } from '../types';

export function getApiBaseUrl(): string {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  const host = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
  return `http://${host}:5000/api`;
}

const API_BASE_URL = getApiBaseUrl();

export interface BackendHealthResponse {
  status: string;
  service: string;
  uptime: number;
  timestamp: string;
  telemetry: {
    hardhatStatus: 'CONNECTED' | 'DISCONNECTED';
    lastBlockNumber: number;
    contractStatus: string;
    pinataStatus: 'READY' | 'ACTIVE' | 'FALLBACK_MODE' | 'DISCONNECTED';
    aiEngineStatus: 'ONLINE' | 'OFFLINE';
  };
}

/**
 * Health check & telemetry poll
 */
export async function checkBackendHealth(): Promise<BackendHealthResponse | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(`${API_BASE_URL}/health`, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Fetch all on-chain credentials
 */
export async function fetchAllCredentialsApi(): Promise<Credential[] | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${API_BASE_URL}/credentials`, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) return null;
    const data = await res.json();
    return data.success && Array.isArray(data.credentials) ? data.credentials : null;
  } catch {
    return null;
  }
}

/**
 * Issue new credential via Backend API
 */
export async function issueCredentialApi(
  credData: {
    studentName: string;
    studentId: string;
    studentEmail?: string;
    degree: string;
    major: string;
    institution: string;
    cgpa: string;
    graduationYear: number;
    issueDate: string;
    certificateHash?: string;
    ipfsCid?: string;
  },
  file?: File
): Promise<Credential | null> {
  try {
    let res: Response;
    if (file) {
      const formData = new FormData();
      formData.append('file', file);
      Object.entries(credData).forEach(([key, val]) => {
        if (val !== undefined) formData.append(key, String(val));
      });
      res = await fetch(`${API_BASE_URL}/credentials/issue`, {
        method: 'POST',
        body: formData,
      });
    } else {
      res = await fetch(`${API_BASE_URL}/credentials/issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credData),
      });
    }

    if (!res.ok) return null;
    const data = await res.json();
    return data.credential || null;
  } catch {
    return null;
  }
}

/**
 * Revoke credential on-chain via Backend API (O4)
 */
export async function revokeCredentialApi(id: string, reason: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/credentials/revoke/${encodeURIComponent(id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return !!data.success;
  } catch {
    return false;
  }
}

/**
 * Run Dual-Layer Verification via Backend API (O3)
 */
export async function verifyCredentialApi(options: {
  credentialId?: string;
  fileHash?: string;
  file?: File;
}): Promise<VerificationResult | null> {
  try {
    let res: Response;
    if (options.file) {
      const formData = new FormData();
      formData.append('file', options.file);
      if (options.credentialId) formData.append('credentialId', options.credentialId);
      if (options.fileHash) formData.append('fileHash', options.fileHash);
      res = await fetch(`${API_BASE_URL}/verification/verify`, {
        method: 'POST',
        body: formData,
      });
    } else {
      res = await fetch(`${API_BASE_URL}/verification/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credentialId: options.credentialId,
          fileHash: options.fileHash,
        }),
      });
    }

    if (!res.ok) return null;
    const data = await res.json();
    return data;
  } catch {
    return null;
  }
}
