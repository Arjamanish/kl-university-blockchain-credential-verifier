// High-reliability QR Code Generator for VeriTrust Academic Credentials
// Generates official scannable QR Code image URLs with multi-device network support

export const DEFAULT_LAN_IP = '10.123.10.96';
export const DEFAULT_PORT = '5173';

export function getVerificationUrl(credentialId: string, customHost?: string): string {
  let origin = 'http://localhost:5173';

  if (customHost && customHost.trim()) {
    origin = customHost.startsWith('http') ? customHost.trim() : `http://${customHost.trim()}`;
  } else if (typeof window !== 'undefined' && window.location.origin) {
    // If running in browser and already on a network IP, preserve that exact origin
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      origin = window.location.origin;
    } else {
      // Default to Wi-Fi LAN IP so phones scanning the screen can immediately reach the PC!
      origin = `http://${DEFAULT_LAN_IP}:${DEFAULT_PORT}`;
    }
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

