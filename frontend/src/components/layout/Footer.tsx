import { ShieldCheck, Lock, Binary, FileCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="relative z-10 bg-[#150a24] border-t border-[#FF4696]/20 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#261642] border border-[#FF4696]/40 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#FF4696]" />
              </div>
              <span className="font-display font-bold text-lg text-white">VeriTrust System</span>
            </div>
            <p className="text-sm text-[#cbb8dd] max-w-md leading-relaxed">
              Two-Semester Capstone Project: AI-Integrated Blockchain-Based Secure Academic Credential Management and Verification System.
              Combines deterministic EVM smart contracts with deep visual and OCR forensics.
            </p>
            <div className="flex items-center gap-4 text-xs font-mono text-[#cbb8dd]">
              <span className="flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-[#FF4696]" /> SHA-256 Authority
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Binary className="w-3.5 h-3.5 text-[#c084fc]" /> Local Hardhat EVM
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <FileCheck className="w-3.5 h-3.5 text-emerald-400" /> Pinata IPFS
              </span>
            </div>
          </div>

          {/* College Objectives */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#fbf5ff] font-semibold mb-3">
              Project Modules
            </h4>
            <ul className="space-y-2 text-xs text-[#cbb8dd]">
              <li>
                <span className="text-[#FF4696] font-mono mr-1.5 font-semibold">O1</span> Problem Validation & Freeze
              </li>
              <li>
                <span className="text-[#FF4696] font-mono mr-1.5 font-semibold">O2</span> Student Graduate Wallet
              </li>
              <li>
                <span className="text-[#FF4696] font-mono mr-1.5 font-semibold">O3</span> Employer Verifier & Forensics
              </li>
              <li>
                <span className="text-[#FF4696] font-mono mr-1.5 font-semibold">O4</span> Revocation & Admin Registry
              </li>
              <li>
                <span className="text-[#FF4696] font-mono mr-1.5 font-semibold">O5</span> Negative Testing & Defense
              </li>
            </ul>
          </div>

          {/* Research Innovation */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#fbf5ff] font-semibold mb-3">
              Forensic AI Layer
            </h4>
            <ul className="space-y-2 text-xs text-[#cbb8dd]">
              <li>• Error Level Analysis (ELA)</li>
              <li>• Tesseract OCR Multi-Field Check</li>
              <li>• PDF Producer & EXIF Metadata Scrutiny</li>
              <li>• Spliced Signature Artifact Detection</li>
              <li>• n8n Orchestrated Pipeline</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[#2d1a4f] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#cbb8dd]">
          <p>© 2026 VeriTrust Capstone. Engineered with Hardhat, Pinata, n8n, and Python AI.</p>
          <div className="flex items-center gap-4">
            <span className="text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              All Local Nodes Healthy
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
