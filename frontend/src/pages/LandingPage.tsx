import React from 'react';
import { ShaderBackground } from '../components/landing/ShaderBackground';
import { Hero } from '../components/landing/Hero';
import { PortalCards } from '../components/landing/PortalCards';
import { LiveShowcase } from '../components/landing/LiveShowcase';
import { ShieldCheck, Database, Cpu, CheckCircle2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const LandingPage: React.FC = () => {
  return (
    <div className="relative min-h-screen">
      {/* Dynamic WebGL Shader Background */}
      <ShaderBackground />

      <main className="relative z-10">
        {/* Hero Section */}
        <Hero />

        {/* 3 Core Animated Portals Cards */}
        <PortalCards />

        {/* Live Interactive Verification Demonstration */}
        <LiveShowcase />

        {/* How It Works Section */}
        <section className="relative z-10 py-16 px-4 max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3">
              How VeriTrust Guarantees Academic Integrity
            </h2>
            <p className="text-sm text-[#8293b5] max-w-xl mx-auto">
              A four-step cryptographic and cognitive pipeline from registrar signing to employer validation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Issuance & Hashing',
                desc: 'Institution signs student metadata, generates SHA-256 certificate digest, and commits to IPFS.',
                icon: Database,
              },
              {
                step: '02',
                title: 'On-Chain Anchoring',
                desc: 'Hardhat EVM smart contract immutably records credential ID, hash, and issuer address.',
                icon: ShieldCheck,
              },
              {
                step: '03',
                title: 'Graduate Sovereign Wallet',
                desc: 'Student receives non-custodial access to their credential with dynamic QR verification sharing.',
                icon: CheckCircle2,
              },
              {
                step: '04',
                title: 'Dual-Layer Verification',
                desc: 'Deterministic smart contract consensus checks hash match, while Python AI analyzes document forensics.',
                icon: Cpu,
              },
            ].map((st, i) => {
              const Icon = st.icon;
              return (
                <div key={i} className="glass-panel-subtle rounded-2xl p-6 border border-[#b6c7eb]/10 relative group">
                  <div className="font-mono text-3xl font-extrabold text-[#1a2b48] group-hover:text-[#e9c349]/20 transition-colors mb-3">
                    {st.step}
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="w-4 h-4 text-[#e9c349]" />
                    <h3 className="font-display font-semibold text-sm text-white">{st.title}</h3>
                  </div>
                  <p className="text-xs text-[#8293b5] leading-relaxed">{st.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Quick Start Callout */}
          <div className="mt-14 p-8 glass-panel rounded-3xl border border-[#e9c349]/30 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-display font-bold text-lg text-white mb-1">
                Ready to explore the credential system?
              </h3>
              <p className="text-xs sm:text-sm text-[#8293b5]">
                Switch between the Institution Registrar, Student Wallet, and Employer Verifier instantly.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/admin"
                className="px-4 py-2.5 rounded-xl bg-[#1a2b48] border border-[#b6c7eb]/20 text-xs font-semibold text-[#dae2fd] hover:bg-[#222a3d] transition-all"
              >
                Registrar Portal
              </Link>
              <Link
                to="/student"
                className="px-4 py-2.5 rounded-xl bg-[#1a2b48] border border-[#b6c7eb]/20 text-xs font-semibold text-[#e9c349] hover:bg-[#222a3d] transition-all"
              >
                Student Wallet
              </Link>
              <Link
                to="/verifier"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#e9c349] to-[#af8d11] text-xs font-bold text-[#0b1326] hover:brightness-110 transition-all flex items-center gap-1.5 shadow-md"
              >
                <span>Verifier Engine</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
