import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, Building2, Wallet, Cpu, Menu, X, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { systemStatus } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { path: '/', label: 'Overview', icon: null },
    { path: '/admin', label: 'Institution Admin', icon: Building2, tag: 'O4' },
    { path: '/student', label: 'Graduate Wallet', icon: Wallet, tag: 'O2' },
    { path: '/verifier', label: 'Employer Verifier', icon: ShieldCheck, tag: 'O3' },
    { path: '/audit', label: 'E2E Audit', icon: Zap, tag: 'O1–O5' },
  ];

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#1E1033]/90 backdrop-blur-xl border-b border-[#FF4696]/20 shadow-lg shadow-[#1E1033]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" onClick={closeMobileMenu} className="flex items-center gap-3 group">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#3d1b4d] to-[#261642] border border-[#FF4696]/40 flex items-center justify-center shadow-lg group-hover:border-[#FF4696] group-hover:shadow-[0_0_15px_rgba(255,70,150,0.4)] transition-all shrink-0">
            <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF4696]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-lg sm:text-xl tracking-tight text-white group-hover:text-[#ff85bb] transition-colors truncate">
                VeriTrust
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#FF4696]/20 text-[#FF4696] border border-[#FF4696]/40 font-semibold shrink-0">
                EVM + AI
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-[#cbb8dd] hidden sm:block truncate">K L University • Blockchain Credential System</p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1.5 bg-[#261642]/90 p-1.5 rounded-xl border border-[#FF4696]/20">
          {navLinks.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all ${isActive
                    ? 'bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white shadow-md font-semibold'
                    : 'text-[#e7dbf5] hover:text-white hover:bg-[#3d1b4d]/60'
                  }`}
              >
                {Icon && <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#cbb8dd]'}`} />}
                <span>{item.label}</span>
                {item.tag && (
                  <span className={`text-[9px] px-1 py-0.2 rounded font-mono ${isActive ? 'bg-black/25 text-white' : 'bg-[#1E1033] text-[#cbb8dd]'}`}>
                    {item.tag}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* System Telemetry Badges & Mobile Menu Button */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#261642] border border-[#FF4696]/20 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[#cbb8dd] font-mono text-[11px]">Hardhat EVM:</span>
            <span className="text-[#fbf5ff] font-mono text-[11px]">#{systemStatus.lastBlockNumber}</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#261642] border border-[#FF4696]/20 text-xs">
            <Cpu className="w-3.5 h-3.5 text-[#FF4696]" />
            <span className="text-[#cbb8dd] font-mono text-[11px]">AI Forensics:</span>
            <span className="text-emerald-400 font-mono text-[11px] font-medium">ONLINE</span>
          </div>

          {/* Mobile Hamburger Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
            className="md:hidden p-2 rounded-xl bg-[#261642] border border-[#FF4696]/30 text-[#e7dbf5] hover:text-white hover:border-[#FF4696] transition-all"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-[#FF4696]" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#1E1033]/98 border-b border-[#FF4696]/30 px-4 pt-3 pb-5 space-y-2.5 backdrop-blur-2xl shadow-2xl animate-in slide-in-from-top-2 duration-200">
          <div className="text-[10px] font-mono uppercase text-[#cbb8dd] px-2 mb-1 tracking-wider">
            Navigation Portals
          </div>
          {navLinks.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMobileMenu}
                className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-medium transition-all ${isActive
                    ? 'bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white shadow-md font-semibold'
                    : 'text-[#e7dbf5] hover:bg-[#261642] border border-transparent hover:border-[#FF4696]/20'
                  }`}
              >
                <div className="flex items-center gap-3">
                  {Icon && <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#FF4696]'}`} />}
                  <span>{item.label}</span>
                </div>
                {item.tag && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${isActive ? 'bg-black/30 text-white' : 'bg-[#261642] text-[#FF4696] border border-[#FF4696]/30'}`}>
                    {item.tag}
                  </span>
                )}
              </Link>
            );
          })}

          {/* Mobile Telemetry Status Pill */}
          <div className="pt-2 border-t border-[#FF4696]/20 flex items-center justify-between text-[11px] font-mono px-2 text-[#cbb8dd]">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Hardhat #{systemStatus.lastBlockNumber}
            </span>
            <span className="text-emerald-400 font-semibold">AI Forensics: ONLINE</span>
          </div>
        </div>
      )}
    </header>
  );
};
