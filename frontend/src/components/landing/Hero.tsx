import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield, Sparkles, ArrowRight, CheckCircle2, Lock, Cpu } from 'lucide-react';

export const Hero: React.FC = () => {
  return (
    <div className="relative pt-10 pb-16 text-center max-w-4xl mx-auto px-4">
      {/* Pill Badge */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#261642]/90 border border-[#FF4696]/30 mb-8 shadow-inner shadow-[#FF4696]/10"
      >
        <span className="w-2 h-2 rounded-full bg-[#FF4696] animate-ping" />
        <span className="w-2 h-2 rounded-full bg-[#FF4696] -ml-4" />
        <span className="text-xs font-mono font-medium tracking-wide text-[#fbf5ff]">
          CAPSTONE O1–O5 • IMMUTABLE LEDGER + AI FORENSICS
        </span>
      </motion.div>

      {/* Main Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.15] mb-6"
      >
        Verifiable Excellence.{' '}
        <span className="bg-gradient-to-r from-[#FF4696] via-[#ff85bb] to-[#c084fc] bg-clip-text text-transparent">
          Simplified.
        </span>
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="text-base sm:text-lg lg:text-xl text-[#cbb8dd] max-w-2xl mx-auto leading-relaxed mb-10"
      >
        Trusting every degree, certificate, and achievement through deterministic
        blockchain consensus, tamper-evident SHA-256 anchoring, and AI-assisted document forensics.
      </motion.p>

      {/* CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="flex flex-wrap items-center justify-center gap-4 mb-14"
      >
        <Link
          to="/verifier"
          className="group flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white font-bold text-sm hover:brightness-110 transition-all shadow-lg hover:shadow-[0_0_30px_rgba(255,70,150,0.45)] active:scale-95"
        >
          <Shield className="w-4 h-4" />
          <span>Launch Employer Verifier</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          to="/student"
          className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#261642] border border-[#FF4696]/30 text-[#fbf5ff] font-semibold text-sm hover:bg-[#3d1b4d] hover:border-[#FF4696]/60 transition-all active:scale-95"
        >
          <Sparkles className="w-4 h-4 text-[#FF4696]" />
          <span>Access Graduate Wallet</span>
        </Link>
      </motion.div>

      {/* Highlights Bar */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left"
      >
        <div className="glass-panel-subtle rounded-xl p-4 border border-[#FF4696]/15">
          <div className="flex items-center gap-2.5 mb-1.5">
            <Lock className="w-4 h-4 text-[#FF4696]" />
            <h3 className="font-semibold text-xs text-white uppercase tracking-wider font-mono">
              Deterministic Root
            </h3>
          </div>
          <p className="text-xs text-[#cbb8dd]">
            SHA-256 + Smart Contract state is the sole, incontrovertible authority on authenticity.
          </p>
        </div>

        <div className="glass-panel-subtle rounded-xl p-4 border border-[#FF4696]/15">
          <div className="flex items-center gap-2.5 mb-1.5">
            <Cpu className="w-4 h-4 text-[#c084fc]" />
            <h3 className="font-semibold text-xs text-white uppercase tracking-wider font-mono">
              AI Document Forensics
            </h3>
          </div>
          <p className="text-xs text-[#cbb8dd]">
            Error Level Analysis (ELA), OCR text consistency, and metadata forgery detection.
          </p>
        </div>

        <div className="glass-panel-subtle rounded-xl p-4 border border-[#FF4696]/15">
          <div className="flex items-center gap-2.5 mb-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <h3 className="font-semibold text-xs text-white uppercase tracking-wider font-mono">
              Tamper Revocation (O4)
            </h3>
          </div>
          <p className="text-xs text-[#cbb8dd]">
            Instantaneous cryptographic revocation mechanism with timestamp and institutional rationale.
          </p>
        </div>
      </motion.div>
    </div>
  );
};
