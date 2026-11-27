import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Upload,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Binary,
  Cpu,
  RefreshCw,
  Printer,
  Info,
  QrCode,
  Camera,
  Scan,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { VerificationResult } from '../types';
import { computeSHA256, truncateHash } from '../lib/crypto';

function extractCleanId(val: string): string {
  if (!val) return '';
  const trimmed = val.trim();
  // Match ?id= parameter
  const match = trimmed.match(/[?&]id=([^&#\s]+)/);
  if (match && match[1]) return decodeURIComponent(match[1]).trim().toUpperCase();
  // Match standard CRED-XXXX-XXXX
  const credMatch = trimmed.match(/(CRED-\d{4}-\d{4})/i);
  if (credMatch && credMatch[1]) {
    return credMatch[1].toUpperCase();
  }
  return trimmed;
}

export const EmployerVerifier: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { runVerification } = useApp();

  const [inputMode, setInputMode] = useState<'id' | 'file' | 'qr'>('id');
  const [credentialId, setCredentialId] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [computedHash, setComputedHash] = useState<string>('');
  const [verifying, setVerifying] = useState(false);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [result, setResult] = useState<VerificationResult | null>(null);

  // Camera QR Scanner State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [qrDecoding, setQrDecoding] = useState(false);

  const startCamera = async () => {
    setCameraError(null);
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch {
      setCameraError('Camera access unavailable or denied. You can select a QR image below or enter ID directly.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  // Continuous QR scan loop for camera if BarcodeDetector is available
  useEffect(() => {
    let animId: number;
    let isScanning = true;

    if (isCameraActive && 'BarcodeDetector' in window) {
      try {
        const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
        const checkFrame = async () => {
          if (!isScanning || !videoRef.current || videoRef.current.readyState < 2) {
            animId = requestAnimationFrame(checkFrame);
            return;
          }
          try {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes.length > 0 && barcodes[0].rawValue) {
              const clean = extractCleanId(barcodes[0].rawValue);
              stopCamera();
              setCredentialId(clean);
              setInputMode('id');
              handleVerify({ credentialId: clean });
              return;
            }
          } catch {
            // Frame skip
          }
          animId = requestAnimationFrame(checkFrame);
        };
        animId = requestAnimationFrame(checkFrame);
      } catch {
        // BarcodeDetector initialization fallback
      }
    }

    return () => {
      isScanning = false;
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isCameraActive]);

  const handleQrImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setQrDecoding(true);
    try {
      if ('BarcodeDetector' in window) {
        try {
          const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
          const bitmap = await createImageBitmap(file);
          const barcodes = await detector.detect(bitmap);
          if (barcodes.length > 0 && barcodes[0].rawValue) {
            const clean = extractCleanId(barcodes[0].rawValue);
            setCredentialId(clean);
            setInputMode('id');
            handleVerify({ credentialId: clean });
            setQrDecoding(false);
            return;
          }
        } catch {
          // Fallback to API
        }
      }

      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('https://api.qrserver.com/v1/read-qr-code/', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      const qrText = data?.[0]?.symbol?.[0]?.data;
      if (qrText) {
        const clean = extractCleanId(qrText);
        setCredentialId(clean);
        setInputMode('id');
        handleVerify({ credentialId: clean });
      } else {
        alert('Could not decode QR code from image. Please ensure the QR is clear or enter the ID manually.');
      }
    } catch {
      alert('Failed to read QR image. Please try pasting the Credential ID.');
    } finally {
      setQrDecoding(false);
    }
  };

  // Auto-verify if ?id= query parameter is present (from Student Wallet QR link)
  useEffect(() => {
    const idFromUrl = searchParams.get('id');
    if (idFromUrl) {
      const clean = extractCleanId(idFromUrl);
      setCredentialId(clean);
      setInputMode('id');
      handleVerify({ credentialId: clean });
    }
  }, [searchParams]);

  const handleFileDrop = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const hash = await computeSHA256(file);
      setComputedHash(hash);
    }
  };

  const handleVerify = async (customParams?: { credentialId?: string; fileHash?: string; file?: File }) => {
    setVerifying(true);
    setActiveStep(1);
    setResult(null);

    // Simulate stepping through the verification pipeline
    setTimeout(() => setActiveStep(2), 350);
    setTimeout(() => setActiveStep(3), 700);
    setTimeout(() => setActiveStep(4), 1050);

    const targetCredId = customParams?.credentialId
      ? extractCleanId(customParams.credentialId)
      : (credentialId.trim() ? extractCleanId(credentialId) : undefined);

    try {
      const res = await runVerification(
        customParams
          ? { ...customParams, credentialId: targetCredId }
          : {
              credentialId: targetCredId,
              fileHash: inputMode === 'file' ? computedHash : undefined,
              file: selectedFile || undefined,
            }
      );
      setResult(res);
    } finally {
      setVerifying(false);
      setActiveStep(0);
    }
  };

  const steps = [
    { title: 'Document Ingestion', desc: 'Computing SHA-256 fingerprint' },
    { title: 'Blockchain Consensus', desc: 'Querying Hardhat EVM contract state' },
    { title: 'Revocation Audit (O4)', desc: 'Checking on-chain revocation registry' },
    { title: 'AI Forensic Scan', desc: 'Running ELA & OCR text validation' },
  ];

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-[#b6c7eb]/15 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-900/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-md">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Employer Verifier Portal
                </h1>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                  Module O3
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#8293b5] mt-1">
                Zero-trust dual-layer credential verification: deterministic EVM blockchain + AI forensics.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10 text-xs font-mono">
              <span className="text-[#8293b5]">Authority Model: </span>
              <span className="text-[#e9c349] font-bold">SHA-256 + Smart Contract</span>
            </div>
          </div>
        </div>
      </div>

      {/* Input Verification Controls Box */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-[#b6c7eb]/15 shadow-xl space-y-6">
        {/* Mode Selector */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#b6c7eb]/10 pb-5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto">
            <button
              onClick={() => { setInputMode('id'); stopCamera(); }}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                inputMode === 'id'
                  ? 'bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white shadow-md'
                  : 'text-[#8293b5] hover:text-white hover:bg-[#131b2e]'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Verify by ID / QR Link</span>
            </button>

            <button
              onClick={() => { setInputMode('qr'); startCamera(); }}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                inputMode === 'qr'
                  ? 'bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white shadow-md'
                  : 'text-[#8293b5] hover:text-white hover:bg-[#131b2e]'
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>Scan QR Code (Camera / Image)</span>
            </button>

            <button
              onClick={() => { setInputMode('file'); stopCamera(); }}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                inputMode === 'file'
                  ? 'bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white shadow-md'
                  : 'text-[#8293b5] hover:text-white hover:bg-[#131b2e]'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Verify by Document (PDF/JPG)</span>
            </button>
          </div>

          {/* Preset test samples for instant testing */}
          <div className="flex flex-wrap items-center gap-2 text-xs w-full lg:w-auto">
            <span className="text-[#8293b5] text-[11px] hidden sm:inline">Try Preset:</span>
            <button
              onClick={() => {
                stopCamera();
                setCredentialId('CRED-2026-8941');
                setInputMode('id');
                handleVerify({ credentialId: 'CRED-2026-8941' });
              }}
              className="px-2.5 py-1 rounded-lg bg-[#131b2e] text-emerald-400 hover:bg-emerald-950/40 border border-emerald-500/20 text-[11px] font-mono"
            >
              Valid Credential
            </button>
            <button
              onClick={() => {
                stopCamera();
                setCredentialId('CRED-2025-4102');
                setInputMode('id');
                handleVerify({ credentialId: 'CRED-2025-4102' });
              }}
              className="px-2.5 py-1 rounded-lg bg-[#131b2e] text-rose-400 hover:bg-rose-950/40 border border-rose-500/20 text-[11px] font-mono"
            >
              Revoked (O4)
            </button>
            <button
              onClick={() => {
                stopCamera();
                setInputMode('file');
                setComputedHash('00000badhashmodifieddocumentfake1234567890abcdef');
                handleVerify({
                  credentialId: 'CRED-2026-8941',
                  fileHash: '00000badhashmodifieddocumentfake1234567890abcdef',
                });
              }}
              className="px-2.5 py-1 rounded-lg bg-[#131b2e] text-amber-400 hover:bg-amber-950/40 border border-amber-500/20 text-[11px] font-mono"
            >
              Tampered / Mismatch
            </button>
          </div>
        </div>

        {/* Input Forms */}
        {inputMode === 'id' && (
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-[#8293b5] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={credentialId}
                onChange={e => setCredentialId(extractCleanId(e.target.value))}
                placeholder="Enter Credential ID or paste QR link (e.g. CRED-2026-8941 or https://...)"
                className="w-full bg-[#131b2e] border border-[#b6c7eb]/20 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-[#8293b5] focus:outline-none focus:border-[#e9c349]"
                onKeyDown={e => {
                  if (e.key === 'Enter' && credentialId.trim()) handleVerify();
                }}
              />
            </div>
            <button
              onClick={() => handleVerify()}
              disabled={verifying || !credentialId.trim()}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#e9c349] to-[#af8d11] text-[#0b1326] font-bold text-xs hover:brightness-110 active:scale-95 transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Verify On-Chain</span>
            </button>
          </div>
        )}

        {inputMode === 'qr' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* Option A: Live Camera Scanner */}
              <div className="p-6 rounded-2xl bg-[#131b2e]/60 border border-[#b6c7eb]/15 flex flex-col items-center justify-between space-y-4 text-center">
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-white flex items-center justify-center gap-2">
                    <Camera className="w-4 h-4 text-[#FF4696]" />
                    <span>Live Device Camera Scan</span>
                  </h4>
                  <p className="text-xs text-[#8293b5]">
                    Point your smartphone camera or laptop webcam at any VeriTrust QR code.
                  </p>
                </div>

                <div className="w-full max-w-xs h-56 bg-black rounded-2xl overflow-hidden relative border-2 border-[#FF4696]/40 flex items-center justify-center shadow-inner">
                  {isCameraActive ? (
                    <>
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                      />
                      {/* Animated Laser Scanning Beam */}
                      <motion.div
                        className="absolute left-0 right-0 h-0.5 bg-[#FF4696] shadow-[0_0_12px_#FF4696]"
                        animate={{ top: ['10%', '90%', '10%'] }}
                        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                      />
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/60 text-[10px] font-mono text-[#FF4696] animate-pulse">
                        SCANNING...
                      </div>
                    </>
                  ) : (
                    <div className="p-4 text-center space-y-2">
                      <Scan className="w-12 h-12 text-[#8293b5] mx-auto opacity-40" />
                      <p className="text-xs text-[#8293b5]">Camera is currently inactive</p>
                    </div>
                  )}
                </div>

                {cameraError && (
                  <p className="text-xs text-rose-400 bg-rose-950/40 p-2 rounded-lg border border-rose-500/20">
                    {cameraError}
                  </p>
                )}

                <div className="flex gap-2 w-full max-w-xs">
                  {isCameraActive ? (
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="w-full py-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-xs font-semibold text-rose-300 hover:bg-rose-500/30 transition-all"
                    >
                      Stop Camera
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={startCamera}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white text-xs font-bold hover:brightness-110 shadow-md transition-all flex items-center justify-center gap-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Start Camera Scanner</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Option B: Upload QR Image */}
              <div className="p-6 rounded-2xl bg-[#131b2e]/60 border border-[#b6c7eb]/15 flex flex-col items-center justify-between space-y-4 text-center">
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-white flex items-center justify-center gap-2">
                    <Upload className="w-4 h-4 text-[#e9c349]" />
                    <span>Upload QR Image / Screenshot</span>
                  </h4>
                  <p className="text-xs text-[#8293b5]">
                    Drop or select a downloaded QR code image to decode and verify automatically.
                  </p>
                </div>

                <div className="w-full max-w-xs h-56 border-2 border-dashed border-[#b6c7eb]/20 rounded-2xl flex flex-col items-center justify-center p-4 hover:border-[#e9c349]/50 transition-colors bg-[#0b1326]/40">
                  <QrCode className="w-12 h-12 text-[#8293b5] mb-2" />
                  <span className="text-xs text-white font-medium mb-1">
                    {qrDecoding ? 'Decoding QR Code...' : 'Select QR Code PNG / JPG'}
                  </span>
                  <p className="text-[10px] text-[#8293b5] mb-3">Downloaded from Student Wallet</p>

                  <input
                    type="file"
                    id="qr-image-upload"
                    className="hidden"
                    accept="image/*"
                    onChange={handleQrImageUpload}
                    disabled={qrDecoding}
                  />
                  <label
                    htmlFor="qr-image-upload"
                    className="cursor-pointer px-4 py-2 rounded-xl bg-[#261642] border border-[#FF4696]/40 text-xs font-semibold text-[#FF4696] hover:bg-[#3d1b4d] transition-all"
                  >
                    {qrDecoding ? 'Processing...' : 'Browse Image File'}
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCredentialId('CRED-2026-8941');
                    setInputMode('id');
                    handleVerify({ credentialId: 'CRED-2026-8941' });
                  }}
                  className="text-xs font-mono text-[#e9c349] hover:underline"
                >
                  Or simulate scan: Alex Morgan (CRED-2026-8941) ↗
                </button>
              </div>
            </div>
          </div>
        )}

        {inputMode === 'file' && (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-[#b6c7eb]/20 rounded-2xl p-8 text-center bg-[#131b2e]/40 hover:border-[#e9c349]/50 transition-colors">
              <Upload className="w-10 h-10 text-[#8293b5] mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-white mb-1">
                Drop Candidate Academic Document (PDF / Image)
              </h4>
              <p className="text-xs text-[#8293b5] max-w-md mx-auto mb-4">
                The document will be hashed client-side with SHA-256. The hash will be checked against the Hardhat blockchain, and the visual contents will be analyzed for tampering artifacts.
              </p>

              <input
                type="file"
                id="verifier-file"
                className="hidden"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileDrop}
              />
              <label
                htmlFor="verifier-file"
                className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white text-xs font-bold hover:brightness-110 active:scale-95 transition-all shadow-md"
              >
                <Upload className="w-4 h-4" />
                Select Candidate File
              </label>

              {/* Ready-to-Test PDF & JPG Certificate Downloads */}
              <div className="mt-5 pt-4 border-t border-[#b6c7eb]/15 flex flex-wrap items-center justify-center gap-2">
                <span className="text-[11px] text-[#8293b5] font-semibold w-full text-center">
                  Click to download official test certificate files:
                </span>
                <a
                  href="/sample_certificates/valid_certificate_alex_morgan.pdf"
                  download="valid_certificate_alex_morgan.pdf"
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 border border-emerald-500/40 text-[11px] font-mono flex items-center gap-1 transition-all"
                >
                  <span>✓ Official PDF (Alex)</span>
                </a>
                <a
                  href="/sample_certificates/valid_certificate.jpg"
                  download="valid_certificate_alex_morgan.jpg"
                  className="px-2.5 py-1.5 rounded-lg bg-[#131b2e] hover:bg-[#1a2b48] text-emerald-400 border border-emerald-500/30 text-[11px] font-mono flex items-center gap-1 transition-all"
                >
                  <span>✓ JPG (Alex)</span>
                </a>
                <a
                  href="/sample_certificates/forged_certificate_tampered.pdf"
                  download="forged_certificate_tampered.pdf"
                  className="px-2.5 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 text-rose-300 border border-rose-500/40 text-[11px] font-mono flex items-center gap-1 transition-all"
                >
                  <span>⚠ Tampered PDF (Alex)</span>
                </a>
                <a
                  href="/sample_certificates/revoked_certificate_jordan.pdf"
                  download="revoked_certificate_jordan.pdf"
                  className="px-2.5 py-1.5 rounded-lg bg-amber-950/40 hover:bg-amber-900/50 text-amber-300 border border-amber-500/40 text-[11px] font-mono flex items-center gap-1 transition-all"
                >
                  <span>✕ Revoked PDF (Jordan)</span>
                </a>
                <a
                  href="/sample_certificates/fresh_unissued_certificate_priya.pdf"
                  download="fresh_unissued_certificate_priya.pdf"
                  className="px-2.5 py-1.5 rounded-lg bg-[#261642] hover:bg-[#3d1b4d] text-[#FF4696] border border-[#FF4696]/40 text-[11px] font-mono flex items-center gap-1 transition-all"
                >
                  <span>+ Fresh PDF (Priya)</span>
                </a>
              </div>

              {selectedFile && (
                <div className="mt-4 p-4 rounded-xl bg-[#0b1326] border border-[#171f33] text-left max-w-xl mx-auto space-y-1">
                  <div className="text-xs font-semibold text-white">
                    Candidate File: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </div>
                  <div className="text-[11px] font-mono text-[#e9c349] break-all">
                    Computed SHA-256: {computedHash}
                  </div>
                </div>
              )}
            </div>

            {/* Optional Claimed Credential ID for direct cross-match */}
            <div className="p-4 rounded-2xl bg-[#0b1326]/70 border border-[#b6c7eb]/15 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8293b5] font-medium">Claimed Credential ID (Optional):</span>
                {credentialId && (
                  <button
                    type="button"
                    onClick={() => setCredentialId('')}
                    className="text-[11px] text-[#8293b5] hover:text-white"
                  >
                    Clear ID
                  </button>
                )}
              </div>
              <input
                type="text"
                value={credentialId}
                onChange={e => setCredentialId(extractCleanId(e.target.value))}
                placeholder="e.g. CRED-2026-8941 (Leave blank to check purely by document hash)"
                className="w-full bg-[#131b2e] border border-[#b6c7eb]/20 rounded-xl px-4 py-2.5 text-xs text-white placeholder-[#8293b5] focus:outline-none focus:border-[#e9c349]"
              />
              <p className="text-[11px] text-[#8293b5]">
                {credentialId
                  ? `Comparing uploaded file directly against on-chain record for ${credentialId}. If the hash does not match, a Hash Mismatch + Forensic Tampering alert will trigger.`
                  : 'Without a Credential ID, the document will be looked up globally on-chain by its computed SHA-256 hash.'}
              </p>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => handleVerify()}
                disabled={verifying || !computedHash}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#e9c349] to-[#af8d11] text-[#0b1326] font-bold text-xs hover:brightness-110 active:scale-95 transition-all shadow-md disabled:opacity-50 flex items-center gap-2"
              >
                <Cpu className="w-4 h-4" />
                <span>Run Dual-Layer Verification</span>
              </button>
            </div>
          </div>
        )}

        {/* Live Stepper Execution Indicator */}
        {verifying && (
          <div className="p-6 rounded-2xl bg-[#0b1326] border border-[#b6c7eb]/15 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-[#8293b5]">
              <span className="flex items-center gap-2 text-white">
                <RefreshCw className="w-4 h-4 text-[#e9c349] animate-spin" />
                Executing Verification Pipeline...
              </span>
              <span>Step {activeStep} of 4</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {steps.map((st, idx) => {
                const isCurrent = activeStep === idx + 1;
                const isDone = activeStep > idx + 1;
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border text-xs transition-all ${
                      isDone
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                        : isCurrent
                        ? 'bg-[#1a2b48] border-[#e9c349] text-white shadow-md'
                        : 'bg-[#131b2e]/50 border-[#171f33] text-[#8293b5]'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5 mb-1">
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <span className="w-3.5 h-3.5 rounded-full border border-current flex items-center justify-center text-[9px]">
                          {idx + 1}
                        </span>
                      )}
                      <span>{st.title}</span>
                    </div>
                    <p className="text-[10px] opacity-80">{st.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* MULTI-FACTOR VERIFICATION REPORT */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          {/* Main Verdict Card */}
          <div
            className={`rounded-3xl p-8 border shadow-2xl relative overflow-hidden ${
              result.verdict === 'VERIFIED'
                ? 'bg-gradient-to-br from-emerald-950/60 to-[#0b1326] border-emerald-500/40'
                : result.verdict === 'REVOKED'
                ? 'bg-gradient-to-br from-rose-950/60 to-[#0b1326] border-rose-500/40'
                : result.verdict === 'HASH_MISMATCH'
                ? 'bg-gradient-to-br from-amber-950/60 to-[#0b1326] border-amber-500/40'
                : 'bg-[#131b2e] border-[#b6c7eb]/20'
            }`}
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-[#b6c7eb]/10">
              <div className="flex items-center gap-4">
                <div
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl ${
                    result.verdict === 'VERIFIED'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                      : result.verdict === 'REVOKED'
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                  }`}
                >
                  {result.verdict === 'VERIFIED' && <ShieldCheck className="w-10 h-10" />}
                  {result.verdict === 'REVOKED' && <XCircle className="w-10 h-10" />}
                  {result.verdict === 'HASH_MISMATCH' && <AlertTriangle className="w-10 h-10" />}
                  {result.verdict === 'NOT_FOUND' && <Info className="w-10 h-10 text-[#8293b5]" />}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight break-words">
                      {result.verdict === 'VERIFIED' && 'Verified: Authentic & Tamper-Evident'}
                      {result.verdict === 'REVOKED' && 'Alert: Credential Revoked by Registrar'}
                      {result.verdict === 'HASH_MISMATCH' && 'Tampering Detected: Hash Mismatch'}
                      {result.verdict === 'NOT_FOUND' && 'Record Not Found in Blockchain Registry'}
                    </h2>
                    <span
                      className={`text-xs font-mono uppercase font-bold px-3 py-1 rounded-full shrink-0 ${
                        result.verdict === 'VERIFIED'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : result.verdict === 'REVOKED'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {result.verdict}
                    </span>
                  </div>

                  <p className="text-xs text-[#8293b5] mt-1 font-mono break-all">
                    Audit ID: {result.verificationId} • Timestamp: {new Date(result.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => window.print()}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/20 text-xs font-semibold text-white hover:bg-[#1a2b48] transition-all w-full sm:w-auto"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Audit</span>
                </button>
              </div>
            </div>

            {/* Revocation Warning Box */}
            {result.verdict === 'REVOKED' && (
              <div className="mt-6 p-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
                <div className="flex items-center gap-2 font-bold font-mono uppercase text-rose-300 mb-1">
                  <XCircle className="w-4 h-4" />
                  Institutional Revocation Notice (Module O4)
                </div>
                <p className="leading-relaxed">
                  Reason: <strong>{result.credential?.revocationReason}</strong>
                </p>
                <p className="text-[11px] font-mono text-rose-400 mt-1">
                  Revocation Timestamp: {result.credential?.revokedAt}
                </p>
              </div>
            )}

            {/* Candidate & Degree Info */}
            {result.credential && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 p-5 rounded-2xl bg-[#0b1326]/70 border border-[#b6c7eb]/10 text-xs">
                <div>
                  <span className="text-[11px] text-[#8293b5] block">Candidate Full Name</span>
                  <span className="font-bold text-white text-sm block mt-0.5">
                    {result.credential.studentName}
                  </span>
                  <span className="text-[10px] font-mono text-[#8293b5]">{result.credential.studentId}</span>
                </div>
                <div>
                  <span className="text-[11px] text-[#8293b5] block">Degree & Major</span>
                  <span className="font-semibold text-white block mt-0.5">{result.credential.degree}</span>
                  <span className="text-[10px] text-[#dae2fd]">{result.credential.major}</span>
                </div>
                <div>
                  <span className="text-[11px] text-[#8293b5] block">Issuing Authority</span>
                  <span className="font-semibold text-white block mt-0.5">{result.credential.institution}</span>
                  <span className="text-[10px] font-mono text-emerald-400">Accredited Registrar</span>
                </div>
                <div>
                  <span className="text-[11px] text-[#8293b5] block">CGPA / Graduation</span>
                  <span className="font-mono text-base font-bold text-[#e9c349] block mt-0.5">
                    {result.credential.cgpa} / 10.0
                  </span>
                  <span className="text-[10px] text-[#8293b5]">Conferred: {result.credential.issueDate}</span>
                </div>
              </div>
            )}
          </div>

          {/* DUAL-LAYER BREAKDOWN GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* LAYER 1: DETERMINISTIC BLOCKCHAIN AUTHORITY */}
            <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-[#b6c7eb]/15 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#b6c7eb]/10">
                <div className="flex items-center gap-2">
                  <Binary className="w-5 h-5 text-[#e9c349]" />
                  <h3 className="font-display font-bold text-base text-white">
                    Layer 1: Deterministic Blockchain Consensus
                  </h3>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                  Authority: Absolute
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10 space-y-1">
                  <span className="text-[10px] font-mono text-[#8293b5] block">Registered On-Chain SHA-256 Digest</span>
                  <span className="font-mono text-xs text-[#e9c349] break-all block">
                    {result.credential?.certificateHash || 'N/A'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10 space-y-1">
                  <span className="text-[10px] font-mono text-[#8293b5] block">Evaluated Document Hash</span>
                  <span className="font-mono text-xs text-white break-all block">
                    {result.computedFileHash || result.credential?.certificateHash}
                  </span>
                  <div className="text-[11px] pt-1">
                    {result.isHashMatch ? (
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 100% Cryptographic Match (Tamper-Free)
                      </span>
                    ) : (
                      <span className="text-amber-400 font-semibold flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> Hash Mismatch (Document Altered)
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[11px] font-mono">
                  <div className="p-3 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10">
                    <span className="text-[#8293b5] block">Block Height:</span>
                    <span className="text-emerald-400 font-bold mt-0.5 block">
                      #{result.credential?.blockNumber}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10">
                    <span className="text-[#8293b5] block">Smart Contract:</span>
                    <span className="text-[#dae2fd] truncate block mt-0.5">
                      {truncateHash(result.credential?.issuerAddress || '', 8, 6)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* LAYER 2: AI DOCUMENT FORENSICS (RESEARCH CONTRIBUTION) */}
            <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-[#b6c7eb]/15 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#b6c7eb]/10">
                <div className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-[#b6c7eb]" />
                  <h3 className="font-display font-bold text-base text-white">
                    Layer 2: AI Document Forensics Report
                  </h3>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#1a2b48] text-[#b6c7eb] font-bold border border-[#b6c7eb]/30">
                  Assistive Forensics
                </span>
              </div>

              {result.aiReport ? (
                <div className="space-y-3 text-xs">
                  {/* Risk Score Meter */}
                  <div className="p-3 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-[#8293b5] block uppercase">
                        Forensic Risk Index
                      </span>
                      <span className="font-display font-bold text-base text-white">
                        {result.aiReport.riskScore} / 100
                      </span>
                    </div>
                    <span
                      className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full ${
                        result.aiReport.overallRisk === 'LOW'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {result.aiReport.overallRisk} RISK
                    </span>
                  </div>

                  {/* Forensic Indicators List */}
                  <div className="space-y-2">
                    {result.aiReport.indicators.map((ind, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl bg-[#0b1326] border border-[#171f33] flex items-start gap-2.5"
                      >
                        {ind.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-white text-xs">{ind.title}</span>
                            <span className="text-[10px] font-mono text-[#8293b5]">
                              {ind.confidence}% confidence
                            </span>
                          </div>
                          <p className="text-[11px] text-[#8293b5] mt-0.5 leading-snug">{ind.details}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* PDF Metadata Summary */}
                  <div className="p-2.5 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10 text-[11px] font-mono text-[#8293b5]">
                    <div>Producer: <span className="text-white">{result.aiReport.metadataSummary.pdfProducer}</span></div>
                    <div>Editing Artifacts: <span className={result.aiReport.metadataSummary.hasEditingArtifacts ? 'text-amber-400 font-bold' : 'text-emerald-400'}>{result.aiReport.metadataSummary.hasEditingArtifacts ? 'Detected (Possible Tampering)' : 'None (Pure File)'}</span></div>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-xs text-[#8293b5]">
                  AI Forensics evaluated in pass-through mode for this on-chain ID lookup.
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
