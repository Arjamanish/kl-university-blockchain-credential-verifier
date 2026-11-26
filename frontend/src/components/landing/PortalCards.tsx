import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Building2, Wallet, ShieldCheck, ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';

export const PortalCards: React.FC = () => {
  const cards = [
    {
      id: 'admin',
      title: 'Institution Admin Portal',
      tag: 'MODULE O4 • REGISTRAR AUTHORITY',
      badgeColor: 'text-[#fbf5ff] bg-[#3d1b4d] border-[#FF4696]/30',
      icon: Building2,
      iconColor: 'text-[#c084fc]',
      route: '/admin',
      description:
        'Manage and issue secure digital credentials to your students and alumni with absolute cryptographic certainty and on-chain immutability.',
      features: [
        'Tamper-evident degree issuance',
        'Automatic client-side SHA-256 generation',
        'Pinata IPFS content addressing',
        'Cryptographic revocation registry (O4)',
      ],
      buttonText: 'Access Registrar Portal',
      buttonClass: 'group-hover:text-[#FF4696]',
    },
    {
      id: 'student',
      title: 'Student Graduate Wallet',
      tag: 'MODULE O2 • SOVEREIGN CREDENTIALS',
      badgeColor: 'text-[#FF4696] bg-[#FF4696]/15 border-[#FF4696]/40',
      icon: Wallet,
      iconColor: 'text-[#FF4696]',
      route: '/student',
      description:
        'Store, inspect, and share your verified achievements with employers worldwide through instant QR codes and verifiable proofs.',
      features: [
        'Dark parchment credential cards with seals',
        'Dynamic QR code generation for employers',
        'Direct verifiable link sharing',
        'Block explorer & IPFS CID inspection',
      ],
      buttonText: 'Open Graduate Wallet',
      buttonClass: 'group-hover:text-[#FF4696]',
    },
    {
      id: 'verifier',
      title: 'Employer Verifier Portal',
      tag: 'MODULE O3 • DUAL-LAYER AUDIT',
      badgeColor: 'text-emerald-300 bg-emerald-950/40 border-emerald-500/30',
      icon: ShieldCheck,
      iconColor: 'text-emerald-400',
      route: '/verifier',
      description:
        'Instant, trusted multi-factor verification of candidate credentials combining deterministic blockchain checks with AI forensics.',
      features: [
        'Dual-mode: QR / Credential ID or PDF drop',
        'Cryptographic SHA-256 vs. blockchain hash check',
        'AI Forensics: ELA, OCR & metadata inspection',
        'Comprehensive Multi-Factor Verification Report',
      ],
      buttonText: 'Launch Verification Engine',
      buttonClass: 'group-hover:text-[#FF4696]',
    },
  ];

  return (
    <section className="relative z-10 py-12 px-4 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3 tracking-tight">
          Three Purpose-Built Sovereign Portals
        </h2>
        <p className="text-sm sm:text-base text-[#cbb8dd] max-w-xl mx-auto">
          Every stakeholder has a dedicated interface engineered to support their specific role in the credential lifecycle.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.15 }}
            >
              <Link
                to={card.route}
                className="group relative h-full flex flex-col glass-panel rounded-2xl p-7 sm:p-8 glass-card-hover border border-[#FF4696]/20 overflow-hidden"
              >
                {/* Background decorative corner glow */}
                <div className="absolute -top-16 -right-16 w-36 h-36 bg-[#3d1b4d] rounded-full blur-3xl group-hover:bg-[#FF4696]/20 transition-all duration-500 pointer-events-none" />

                {/* Header Icon + Tag */}
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div className="w-14 h-14 rounded-xl bg-[#261642] border border-[#FF4696]/30 flex items-center justify-center group-hover:border-[#FF4696] group-hover:bg-[#3d1b4d] transition-all shadow-md">
                    <Icon className={`w-7 h-7 ${card.iconColor} group-hover:scale-110 transition-transform`} />
                  </div>
                  <span className={`text-[10px] font-mono uppercase font-semibold px-2.5 py-1 rounded-md border ${card.badgeColor}`}>
                    {card.tag}
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className="font-display text-xl font-bold text-white group-hover:text-[#ff85bb] transition-colors mb-3">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#cbb8dd] leading-relaxed mb-6">
                  {card.description}
                </p>

                {/* Features List */}
                <div className="space-y-2.5 mb-8 border-t border-[#FF4696]/15 pt-5">
                  {card.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-center gap-2 text-xs text-[#e7dbf5]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#FF4696] shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                {/* Bottom Action CTA */}
                <div className="mt-auto pt-4 border-t border-[#FF4696]/15 flex items-center justify-between">
                  <span className={`text-xs font-semibold text-[#fbf5ff] flex items-center gap-1.5 transition-colors ${card.buttonClass}`}>
                    {card.buttonText}
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#261642] border border-[#FF4696]/25 flex items-center justify-center group-hover:border-[#FF4696] transition-colors">
                    <ArrowRight className="w-4 h-4 text-[#cbb8dd] group-hover:text-[#FF4696] transition-colors" />
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
