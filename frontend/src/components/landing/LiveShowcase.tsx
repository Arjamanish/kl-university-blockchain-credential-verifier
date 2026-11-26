import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, XCircle, CheckCircle2, ArrowRight, Binary, Cpu } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { VerificationResult } from '../../types';

export const LiveShowcase: React.FC = () => {
  const { runVerification } = useApp();
  const [selectedDemo, setSelectedDemo] = useState<'valid' | 'revoked' | 'tampered'>('valid');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);

  const handleRunDemo = async (type: 'valid' | 'revoked' | 'tampered') => {
    setSelectedDemo(type);
    setLoading(true);

    let query: { credentialId?: string; fileHash?: string } = {};

    if (type === 'valid') {
      query = { credentialId: 'CRED-2026-8941' };
    } else if (type === 'revoked') {
      query = { credentialId: 'CRED-2025-4102' };
    } else {
      query = { credentialId: 'CRED-2026-8941', fileHash: 'd3b07384d113edec49eaa6238ad5ff00' };
    }

    const res = await runVerification(query);
    setResult(res);
    setLoading(false);
  };

  React.useEffect(() => {
    handleRunDemo('valid');
  }, []);

  return (
    <section className="relative z-10 py-16 px-4 max-w-5xl mx-auto">
      <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-[#FF4696]/25 shadow-2xl relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#FF4696]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-8 border-b border-[#FF4696]/20">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#261642] border border-[#FF4696]/30 mb-3 text-xs font-mono text-[#FF4696]">
              <Binary className="w-3.5 h-3.5" />
              <span>LIVE TEST BENCH</span>
            </div>
            <h3 className="font-display text-2xl font-bold text-white tracking-tight">
              Instant Dual-Layer Verification Engine
            </h3>
            <p className="text-xs sm:text-sm text-[#cbb8dd] mt-1">
              Select a live scenario below to observe how deterministic blockchain consensus and AI forensics evaluate authenticity.
            </p>
          </div>

          <Link
            to="/verifier"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#261642] border border-[#FF4696]/40 text-xs font-semibold text-[#FF4696] hover:bg-[#3d1b4d] hover:border-[#FF4696] transition-all shrink-0 shadow-md"
          >
            <span>Open Full Verifier</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Demo Selector Tabs */}
        <div className="flex flex-wrap gap-2.5 my-6">
          <button
            onClick={() => handleRunDemo('valid')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedDemo === 'valid'
                ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'bg-[#261642] text-[#cbb8dd] hover:text-white hover:bg-[#3d1b4d]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Scenario 1: Authentic Degree</span>
          </button>

          <button
            onClick={() => handleRunDemo('revoked')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedDemo === 'revoked'
                ? 'bg-rose-950/70 text-rose-300 border border-rose-500/40 shadow-sm'
                : 'bg-[#261642] text-[#cbb8dd] hover:text-white hover:bg-[#3d1b4d]'
            }`}
          >
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
            <span>Scenario 2: Revoked Credential (O4)</span>
          </button>

          <button
            onClick={() => handleRunDemo('tampered')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedDemo === 'tampered'
                ? 'bg-amber-950/70 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'bg-[#261642] text-[#cbb8dd] hover:text-white hover:bg-[#3d1b4d]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>Scenario 3: Tampered Certificate & Splicing</span>
          </button>
        </div>

        {/* Live Result Display */}
        <div className="min-h-[220px] bg-[#150a24]/90 rounded-2xl p-6 border border-[#FF4696]/20 relative">
          {loading ? (
            <div className="h-44 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-[#FF4696] border-t-transparent animate-spin" />
              <p className="text-xs font-mono text-[#cbb8dd] animate-pulse">
                Consulting Hardhat EVM Contract & Running AI Forensics...
              </p>
            </div>
          ) : result ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={result.verificationId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-5"
              >
                {/* Result Header Badge */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#2d1a4f]">
                  <div className="flex items-center gap-3">
                    {result.verdict === 'VERIFIED' && (
                      <div className="w-9 h-9 rounded-xl bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5 text-emerald-400" />
                      </div>
                    )}
                    {result.verdict === 'REVOKED' && (
                      <div className="w-9 h-9 rounded-xl bg-rose-950/60 border border-rose-500/40 flex items-center justify-center">
                        <XCircle className="w-5 h-5 text-rose-400" />
                      </div>
                    )}
                    {result.verdict === 'HASH_MISMATCH' && (
                      <div className="w-9 h-9 rounded-xl bg-amber-950/60 border border-amber-500/40 flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5 text-amber-400" />
                      </div>
                    )}

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-base text-white">
                          {result.verdict === 'VERIFIED' && 'Tamper-Evident & Authenticated'}
                          {result.verdict === 'REVOKED' && 'Cryptographically Revoked on-Chain'}
                          {result.verdict === 'HASH_MISMATCH' && 'Integrity Failure: Document Tampered'}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                            result.verdict === 'VERIFIED'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : result.verdict === 'REVOKED'
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {result.verdict}
                        </span>
                      </div>
                      <p className="text-xs text-[#cbb8dd] font-mono">ID: {result.credential?.id}</p>
                    </div>
                  </div>

                  <div className="text-right text-[11px] font-mono text-[#cbb8dd]">
                    <div>Block #{result.credential?.blockNumber}</div>
                    <div className="text-emerald-400">Deterministic EVM Consensus</div>
                  </div>
                </div>

                {/* Candidate & Academic Details */}
                {result.credential && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-[#261642]/70 border border-[#FF4696]/15 text-xs">
                    <div>
                      <span className="text-[#cbb8dd] block text-[11px]">Graduate</span>
                      <span className="font-semibold text-white">{result.credential.studentName}</span>
                    </div>
                    <div>
                      <span className="text-[#cbb8dd] block text-[11px]">Degree</span>
                      <span className="font-medium text-[#fbf5ff]">{result.credential.degree}</span>
                    </div>
                    <div>
                      <span className="text-[#cbb8dd] block text-[11px]">Major</span>
                      <span className="font-medium text-[#fbf5ff]">{result.credential.major}</span>
                    </div>
                    <div>
                      <span className="text-[#cbb8dd] block text-[11px]">CGPA / Year</span>
                      <span className="font-mono text-[#FF4696] font-bold">
                        {result.credential.cgpa} / {result.credential.graduationYear}
                      </span>
                    </div>
                  </div>
                )}

                {/* Special Revocation Reason Box */}
                {result.verdict === 'REVOKED' && (
                  <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-300">
                    <span className="font-bold font-mono uppercase block mb-1">Revocation Notice:</span>
                    {result.credential?.revocationReason}
                  </div>
                )}

                {/* Forensic Report Preview */}
                {result.aiReport && (
                  <div className="p-4 rounded-xl bg-[#261642]/80 border border-[#FF4696]/20 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-semibold text-[#fbf5ff]">
                        <Cpu className="w-3.5 h-3.5 text-[#FF4696]" />
                        AI Document Forensics Verdict
                      </span>
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                          result.aiReport.overallRisk === 'LOW'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        Risk Level: {result.aiReport.overallRisk} ({result.aiReport.riskScore}% risk index)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {result.aiReport.indicators.slice(0, 2).map((ind, i) => (
                        <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-[#1E1033] border border-[#3d1b4d]">
                          {ind.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <span className="font-semibold text-white block text-[11px]">{ind.title}</span>
                            <span className="text-[#cbb8dd] text-[10px] leading-tight block">{ind.details}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          ) : null}
        </div>
      </div>
    </section>
  );
};
