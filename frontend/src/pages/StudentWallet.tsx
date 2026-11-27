import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  QrCode,
  ExternalLink,
  ShieldCheck,
  Award,
  Copy,
  CheckCircle2,
  Hash,
  XCircle,
  Download,
  Smartphone,
  Laptop,
  Wifi,
  Globe,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Credential } from '../types';
import { getVerificationUrl, getQrCodeImageUrl, downloadQrCode, DEFAULT_LAN_IP, isHostedEnvironment } from '../lib/qrCode';

export const StudentWallet: React.FC = () => {
  const { credentials } = useApp();
  const [selectedStudent, setSelectedStudent] = useState<string>('Alex Morgan');
  const [activeShareCred, setActiveShareCred] = useState<Credential | null>(null);
  const [activeProofCred, setActiveProofCred] = useState<Credential | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const isHosted = isHostedEnvironment();
  const [qrNetworkMode, setQrNetworkMode] = useState<'cloud' | 'wifi' | 'local'>(
    isHosted ? 'cloud' : 'wifi'
  );
  const [customIp, setCustomIp] = useState<string>(DEFAULT_LAN_IP);
  const [showIpEdit, setShowIpEdit] = useState(false);

  // Filter credentials for selected student or show all
  const studentCredentials = credentials.filter(
    c => selectedStudent === 'ALL' || c.studentName === selectedStudent
  );

  const studentProfiles = Array.from(new Set(credentials.map(c => c.studentName))) as string[];

  const getTargetHost = () => {
    if (qrNetworkMode === 'cloud') return 'cloud';
    if (qrNetworkMode === 'wifi') return `${customIp.trim() || DEFAULT_LAN_IP}:5173`;
    return 'localhost:5173';
  };

  const handleCopyVerificationLink = (credId: string) => {
    const url = getVerificationUrl(credId, getTargetHost());
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Wallet Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-[#b6c7eb]/15 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#af8d11]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1a2b48] to-[#131b2e] border border-[#e9c349]/40 flex items-center justify-center text-[#e9c349] shadow-lg">
              <Wallet className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Student Graduate Wallet
                </h1>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#e9c349]/20 text-[#e9c349] border border-[#e9c349]/30 font-bold">
                  Module O2
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#8293b5] mt-1">
                Self-sovereign cryptographic storage for academic degrees and verifiable credentials.
              </p>
            </div>
          </div>

          {/* Student Switcher Filter */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <span className="text-xs text-[#8293b5] shrink-0">Active Graduate:</span>
            <select
              value={selectedStudent}
              onChange={e => setSelectedStudent(e.target.value)}
              className="bg-[#131b2e] border border-[#b6c7eb]/20 text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#e9c349]"
            >
              {studentProfiles.map(name => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
              <option value="ALL">All Graduates (Overview)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Credential Parchment Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {studentCredentials.map((cred, idx) => {
          const isRevoked = cred.status === 'REVOKED';
          return (
            <motion.div
              key={cred.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="relative rounded-3xl p-8 sm:p-10 border transition-all duration-300 overflow-hidden shadow-2xl group flex flex-col justify-between"
              style={{
                background: 'linear-gradient(135deg, rgba(23, 31, 51, 0.9) 0%, rgba(11, 19, 38, 0.95) 100%)',
                borderColor: isRevoked ? 'rgba(239, 68, 68, 0.4)' : 'rgba(233, 195, 73, 0.3)',
              }}
            >
              {/* Gold watermark seal in background */}
              <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none transform rotate-12">
                <Award className="w-64 h-64 text-[#e9c349]" />
              </div>

              {/* Card Top / Seal & Status */}
              <div className="relative z-10 flex items-start justify-between gap-4 mb-6 border-b border-[#b6c7eb]/10 pb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-[#e9c349]">
                      {cred.institution}
                    </span>
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                    {cred.degree}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#b6c7eb] font-medium">{cred.major}</p>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold ${
                      isRevoked
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}
                  >
                    {isRevoked ? <XCircle className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                    {cred.status}
                  </span>
                  <span className="text-[10px] font-mono text-[#8293b5]">ID: {cred.id}</span>
                </div>
              </div>

              {/* Student & Academic Metrics */}
              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
                <div className="p-3 rounded-xl bg-[#131b2e]/60 border border-[#b6c7eb]/10">
                  <span className="text-[10px] font-mono text-[#8293b5] block">Graduate Name</span>
                  <span className="text-xs font-bold text-white block mt-0.5">{cred.studentName}</span>
                  <span className="text-[10px] font-mono text-[#8293b5]">{cred.studentId}</span>
                </div>

                <div className="p-3 rounded-xl bg-[#131b2e]/60 border border-[#b6c7eb]/10">
                  <span className="text-[10px] font-mono text-[#8293b5] block">Cumulative GPA</span>
                  <span className="text-base font-mono font-bold text-[#e9c349] block mt-0.5">
                    {cred.cgpa} / 10.0
                  </span>
                  <span className="text-[10px] text-emerald-400">First Class with Distinction</span>
                </div>

                <div className="p-3 rounded-xl bg-[#131b2e]/60 border border-[#b6c7eb]/10 col-span-2 sm:col-span-1">
                  <span className="text-[10px] font-mono text-[#8293b5] block">Conferral Date</span>
                  <span className="text-xs font-medium text-[#dae2fd] block mt-0.5">{cred.issueDate}</span>
                  <span className="text-[10px] font-mono text-[#8293b5]">Class of {cred.graduationYear}</span>
                </div>
              </div>

              {/* Revocation Banner if applicable */}
              {isRevoked && (
                <div className="relative z-10 mb-6 p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-300">
                  <span className="font-bold font-mono uppercase block text-[10px] text-rose-400">
                    Cryptographic Revocation Recorded:
                  </span>
                  {cred.revocationReason} ({cred.revokedAt})
                </div>
              )}

              {/* Card Bottom Actions */}
              <div className="relative z-10 pt-5 border-t border-[#b6c7eb]/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveProofCred(cred)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1a2b48] border border-[#b6c7eb]/15 text-xs text-[#dae2fd] hover:text-[#e9c349] hover:bg-[#222a3d] transition-all font-semibold"
                  >
                    <Hash className="w-3.5 h-3.5 text-[#e9c349]" />
                    <span>Blockchain Proof</span>
                  </button>
                </div>

                <button
                  onClick={() => setActiveShareCred(cred)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#e9c349] to-[#af8d11] text-[#0b1326] text-xs font-bold hover:brightness-110 active:scale-95 transition-all shadow-md"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Share QR Code (O2)</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* SHARE QR CODE MODAL (O2) */}
      <AnimatePresence>
        {activeShareCred && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#e9c349]/30 shadow-2xl text-center space-y-6 relative max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setActiveShareCred(null)}
                className="absolute top-4 right-4 text-[#8293b5] hover:text-white p-1 text-sm"
              >
                ✕
              </button>

              <div>
                <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded bg-[#FF4696]/20 text-[#FF4696] font-bold border border-[#FF4696]/30">
                  Instant Sovereign Verification (O2)
                </span>
                <h3 className="font-display font-bold text-xl text-white mt-2">
                  {activeShareCred.studentName}
                </h3>
                <p className="text-xs text-[#cbb8dd]">
                  {activeShareCred.degree} • ID: <span className="font-mono text-[#FF4696] font-semibold">{activeShareCred.id}</span>
                </p>
              </div>

              {/* Network Scan Mode Switch (Global Cloud vs Wi-Fi vs Localhost) */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 p-1 bg-[#1a0c2e] rounded-xl border border-[#FF4696]/20">
                <button
                  type="button"
                  onClick={() => setQrNetworkMode('cloud')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    qrNetworkMode === 'cloud'
                      ? 'bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white shadow-md'
                      : 'text-[#cbb8dd] hover:text-white'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Live Cloud (Vercel)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQrNetworkMode('wifi')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    qrNetworkMode === 'wifi'
                      ? 'bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white shadow-md'
                      : 'text-[#cbb8dd] hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Phone Scan (Wi-Fi)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQrNetworkMode('local')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    qrNetworkMode === 'local'
                      ? 'bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white shadow-md'
                      : 'text-[#cbb8dd] hover:text-white'
                  }`}
                >
                  <Laptop className="w-3.5 h-3.5" />
                  <span>PC Localhost</span>
                </button>
              </div>

              {/* Real Dynamic Scannable QR Code Display */}
              <div className="p-4 rounded-2xl bg-white mx-auto w-64 h-64 flex flex-col items-center justify-center shadow-lg relative">
                <img
                  src={getQrCodeImageUrl(activeShareCred.id, getTargetHost(), 240)}
                  alt={`On-Chain QR Code for ${activeShareCred.id}`}
                  className="w-52 h-52 object-contain rounded-lg"
                  loading="eager"
                />
                <div className="text-[9px] font-mono text-[#1E1033] font-bold mt-1 tracking-wider uppercase">
                  {qrNetworkMode === 'cloud'
                    ? `LIVE CLOUD: ${typeof window !== 'undefined' ? window.location.host : 'VERCEL'}`
                    : qrNetworkMode === 'wifi'
                    ? `MOBILE WI-FI: ${customIp}:5173`
                    : 'LOCALHOST:5173'}
                </div>
              </div>

              {/* Network Guidance Card */}
              <div className="p-2.5 rounded-xl bg-[#261642] border border-[#FF4696]/20 text-left space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-[#FF4696] font-bold flex items-center gap-1">
                    <Wifi className="w-3 h-3" />
                    Target Verification Endpoint:
                  </span>
                  {qrNetworkMode === 'wifi' && (
                    <button
                      type="button"
                      onClick={() => setShowIpEdit(!showIpEdit)}
                      className="text-[10px] text-[#ff85bb] hover:underline font-mono"
                    >
                      {showIpEdit ? 'Hide Config' : 'Change Wi-Fi IP'}
                    </button>
                  )}
                </div>

                {qrNetworkMode === 'wifi' && showIpEdit && (
                  <div className="pt-1 pb-1">
                    <label className="text-[10px] text-[#cbb8dd] block mb-1">
                      Host PC IPv4 Address:
                    </label>
                    <input
                      type="text"
                      value={customIp}
                      onChange={e => setCustomIp(e.target.value)}
                      placeholder="10.123.10.96"
                      className="w-full bg-[#1E1033] border border-[#FF4696]/40 rounded-lg px-2.5 py-1 text-xs text-white font-mono focus:outline-none focus:border-[#FF4696]"
                    />
                  </div>
                )}

                {/* Target Verification URL Link */}
                <div className="bg-[#1E1033] p-2 rounded-lg border border-[#FF4696]/20">
                  <span className="text-[10px] text-[#cbb8dd] block mb-0.5">Clickable Verification URL:</span>
                  <a
                    href={getVerificationUrl(activeShareCred.id, getTargetHost())}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-mono text-[#FF4696] hover:underline break-all inline-flex items-center gap-1 font-semibold"
                  >
                    <span>{getVerificationUrl(activeShareCred.id, getTargetHost())}</span>
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  </a>
                </div>

                <p className="text-[10px] text-[#cbb8dd]">
                  {qrNetworkMode === 'cloud'
                    ? '✓ Global Cloud QR: Works on ANY smartphone camera anywhere in the world on mobile data or Wi-Fi!'
                    : qrNetworkMode === 'wifi'
                    ? `✓ Local Wi-Fi Mode: Mobile phones on the same Wi-Fi will open http://${customIp}:5173 directly.`
                    : '💡 PC Localhost Mode: Click the link above or button below to test directly on this computer.'}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleCopyVerificationLink(activeShareCred.id)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#261642] border border-[#FF4696]/30 text-xs font-semibold text-[#FF4696] hover:bg-[#3d1b4d] transition-all"
                  >
                    {copiedLink ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => downloadQrCode(activeShareCred.id, activeShareCred.studentName, getTargetHost())}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#261642] border border-[#FF4696]/30 text-xs font-semibold text-[#dae2fd] hover:text-white hover:bg-[#3d1b4d] transition-all"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FF4696]" />
                    <span>Download QR</span>
                  </button>
                </div>

                <a
                  href={getVerificationUrl(activeShareCred.id, getTargetHost())}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-xs font-bold text-white hover:brightness-110 transition-all shadow-md"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Directly in Verifier Engine (New Tab)</span>
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* BLOCKCHAIN PROOF MODAL */}
      <AnimatePresence>
        {activeProofCred && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-[#b6c7eb]/20 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setActiveProofCred(null)}
                className="absolute top-4 right-4 text-[#8293b5] hover:text-white p-1 text-sm"
              >
                ✕
              </button>

              <div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#1a2b48] text-[#b6c7eb] border border-[#b6c7eb]/30">
                  Deterministic Consensus Record
                </span>
                <h3 className="font-display font-bold text-xl text-white mt-1">
                  Cryptographic Provenance
                </h3>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10">
                  <span className="text-[10px] font-mono text-[#8293b5] block">SHA-256 Authenticity Hash</span>
                  <span className="font-mono text-xs text-[#e9c349] break-all block mt-1">
                    {activeProofCred.certificateHash}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10">
                  <span className="text-[10px] font-mono text-[#8293b5] block">EVM Transaction Hash</span>
                  <span className="font-mono text-xs text-white break-all block mt-1">
                    {activeProofCred.blockchainTxHash}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10">
                  <span className="text-[10px] font-mono text-[#8293b5] block">Pinata IPFS CID</span>
                  <span className="font-mono text-xs text-[#dae2fd] break-all block mt-1">
                    {activeProofCred.ipfsCid}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[11px] font-mono">
                  <div className="p-2.5 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10">
                    <span className="text-[#8293b5] block">Block Height:</span>
                    <span className="text-emerald-400 font-bold mt-0.5 block">#{activeProofCred.blockNumber}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10">
                    <span className="text-[#8293b5] block">Consensus State:</span>
                    <span className="text-white font-bold mt-0.5 block">{activeProofCred.status}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setActiveProofCred(null)}
                  className="px-4 py-2 rounded-xl bg-[#1a2b48] text-xs font-semibold text-white hover:bg-[#222a3d]"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
