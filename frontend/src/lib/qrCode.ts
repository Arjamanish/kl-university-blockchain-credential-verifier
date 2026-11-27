// High-reliability QR Code Generator for VeriTrust Academic Credentials
// Generates official scannable QR Code image URLs with multi-device network support

export const DEFAULT_LAN_IP = '10.123.10.96';
export const DEFAULT_PORT = '5173';
export const PRODUCTION_URL = 'https://kl-university-blockchain-credential.vercel.app';

/**
 * Checks if the app is running on a deployed public cloud environment (e.g. Vercel)
 */
export function isHostedEnvironment(): boolean {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  return host !== 'localhost' && host !== '127.0.0.1' && !host.startsWith('192.168.') && !host.startsWith('10.');
}

/**
 * Generates full scannable verification URL
 * @param credentialId - Academic credential ID (e.g. CRED-2026-8941)
 * @param customHost - 'cloud' | 'wifi' | 'local' | custom IP host
 */
export function getVerificationUrl(credentialId: string, customHost?: string): string {
  let origin = PRODUCTION_URL;

  const hosted = isHostedEnvironment();
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : PRODUCTION_URL;

  if (customHost === 'cloud' || (!customHost && hosted)) {
    origin = hosted ? currentOrigin : PRODUCTION_URL;
  } else if (customHost === 'wifi') {
    origin = `http://${DEFAULT_LAN_IP}:${DEFAULT_PORT}`;
  } else if (customHost === 'local') {
    origin = `http://localhost:${DEFAULT_PORT}`;
  } else if (customHost && customHost.trim()) {
    origin = customHost.startsWith('http') ? customHost.trim() : `http://${customHost.trim()}`;
  } else if (!hosted) {
    origin = `http://${DEFAULT_LAN_IP}:${DEFAULT_PORT}`;
  }

  return `${origin}/verifier?id=${encodeURIComponent(credentialId.trim())}`;
}

export function getQrCodeImageUrl(credentialId: string, customHost?: string, size = 260): string {
  const targetUrl = getVerificationUrl(credentialId, customHost);
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=10&color=0b1326&bgcolor=ffffff&format=png&data=${encodeURIComponent(targetUrl)}`;
}

export function downloadQrCode(credentialId: string, studentName: string, customHost?: string) {
  const qrUrl = getQrCodeImageUrl(credentialId, customHost, 400);
  const a = document.createElement('a');
  a.href = qrUrl;
  a.download = `${studentName.replace(/\s+/g, '_')}_Verification_QR_${credentialId}.png`;
  a.target = '_blank';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
