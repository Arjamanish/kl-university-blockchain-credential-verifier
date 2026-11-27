import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  FilePlus,
  Table,
  CheckCircle2,
  XCircle,
  AlertOctagon,
  Copy,
  Search,
  Upload,
  Binary,
  Wallet,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Credential } from '../types';
import { computeSHA256, truncateHash } from '../lib/crypto';
import confetti from 'canvas-confetti';

export const AdminPortal: React.FC = () => {
  const { credentials, issueCredential, revokeCredential } = useApp();
  const [activeTab, setActiveTab] = useState<'registry' | 'issue'>('registry');

  // Issue Form State
  const [formData, setFormData] = useState({
    studentName: '',
    studentId: '',
    studentEmail: '',
    degree: 'Bachelor of Technology',
    major: 'Computer Science & Engineering',
    institution: 'K L Deemed to be University (KLEF)',
    cgpa: '9.25',
    graduationYear: 2026,
    issueDate: new Date().toISOString().split('T')[0],
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [computedHash, setComputedHash] = useState<string>('');
  const [issuing, setIssuing] = useState(false);
  const [issueSuccess, setIssueSuccess] = useState<Credential | null>(null);

  // Revocation Modal State
  const [revokingCred, setRevokingCred] = useState<Credential | null>(null);
  const [revocationReason, setRevocationReason] = useState(
    'Academic Dishonesty: Retroactive audit identified examination fraud.'
  );
  const [revoking, setRevoking] = useState(false);

  // Details Modal State
  const [viewingCred, setViewingCred] = useState<Credential | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'REVOKED'>('ALL');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const hash = await computeSHA256(file);
      setComputedHash(hash);
    }
  };

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIssuing(true);

    try {
      // If no file was provided, generate a deterministic SHA-256 from the payload
      let hash = computedHash;
      if (!hash) {
        const payloadStr = JSON.stringify(formData);
        const enc = new TextEncoder();
        hash = await computeSHA256(enc.encode(payloadStr).buffer);
      }

      const randomCid = `Qm${Array.from({ length: 44 }, () =>
        '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'[
          Math.floor(Math.random() * 58)
        ]
      ).join('')}`;

      const created = await issueCredential({
        ...formData,
        certificateHash: hash,
        ipfsCid: randomCid,
      }, selectedFile || undefined);

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#e9c349', '#b6c7eb', '#34d399'],
      });

      setIssueSuccess(created);
      // Reset form
      setFormData({
        studentName: '',
        studentId: '',
        studentEmail: '',
        degree: 'Bachelor of Technology',
        major: 'Computer Science & Engineering',
        institution: 'K L Deemed to be University (KLEF)',
        cgpa: '9.25',
        graduationYear: 2026,
        issueDate: new Date().toISOString().split('T')[0],
      });
      setSelectedFile(null);
      setComputedHash('');
    } finally {
      setIssuing(false);
    }
  };

  const handleConfirmRevocation = async () => {
    if (!revokingCred) return;
    setRevoking(true);
    try {
      await revokeCredential(revokingCred.id, revocationReason);
      setRevokingCred(null);
    } finally {
      setRevoking(false);
    }
  };

  const filteredCredentials = credentials.filter(c => {
    const matchesSearch =
      c.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.degree.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'ALL' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = credentials.filter(c => c.status === 'ACTIVE').length;
  const revokedCount = credentials.filter(c => c.status === 'REVOKED').length;

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-[#b6c7eb]/15 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#1a2b48]/40 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#131b2e] border border-[#b6c7eb]/20 flex items-center justify-center text-[#b6c7eb] shadow-md">
              <Building2 className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Institution Registrar Authority
                </h1>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
                  EVM Authorized
                </span>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#FF4696]/20 text-[#FF4696] border border-[#FF4696]/40 font-bold">
                  NAAC A++ • Category-1
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#e7dbf5] mt-1">
                <strong className="text-white font-semibold">K L Deemed to be University</strong> (Koneru Lakshmaiah Education Foundation) • Office of Controller of Examinations
              </p>
              <p className="text-[11px] text-[#cbb8dd] mt-0.5 font-mono">
                Green Fields, Vaddeswaram, Guntur / Vijayawada, AP • Registry Contract:{' '}
                <span className="text-[#FF4696] font-semibold">0x5FC8d32690cc91D4c39d9d3abcBD16989F875707</span>
              </p>
            </div>
          </div>

          {/* Stat Badges */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full md:w-auto">
            <div className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10 text-center">
              <span className="text-[10px] sm:text-[11px] text-[#8293b5] block uppercase font-mono truncate">Anchored</span>
              <span className="font-display font-bold text-base sm:text-lg text-white">{credentials.length}</span>
            </div>
            <div className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/20 text-center">
              <span className="text-[10px] sm:text-[11px] text-emerald-400 block uppercase font-mono truncate">Active</span>
              <span className="font-display font-bold text-base sm:text-lg text-emerald-300">{activeCount}</span>
            </div>
            <div className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-rose-950/40 border border-rose-500/20 text-center">
              <span className="text-[10px] sm:text-[11px] text-rose-400 block uppercase font-mono truncate">Revoked</span>
              <span className="font-display font-bold text-base sm:text-lg text-rose-300">{revokedCount}</span>
            </div>
          </div>
        </div>

        {/* Tab Toggle Navigation */}
        <div className="flex flex-col sm:flex-row gap-2 mt-8 pt-6 border-t border-[#b6c7eb]/10">
          <button
            onClick={() => setActiveTab('registry')}
            className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all w-full sm:w-auto ${
              activeTab === 'registry'
                ? 'bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white shadow-md'
                : 'text-[#8293b5] hover:text-white hover:bg-[#131b2e]'
            }`}
          >
            <Table className="w-4 h-4" />
            <span>Credentials Registry ({credentials.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('issue')}
            className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all w-full sm:w-auto ${
              activeTab === 'issue'
                ? 'bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white shadow-md'
                : 'text-[#8293b5] hover:text-white hover:bg-[#131b2e]'
            }`}
          >
            <FilePlus className="w-4 h-4" />
            <span>Issue New Credential</span>
          </button>
        </div>
      </div>

      {/* TAB 1: REGISTRY TABLE */}
      {activeTab === 'registry' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel p-4 rounded-2xl border border-[#b6c7eb]/10">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-[#8293b5] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search graduate, credential ID, degree..."
                className="w-full bg-[#131b2e] border border-[#b6c7eb]/15 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-[#8293b5] focus:outline-none focus:border-[#e9c349] transition-colors"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-[#8293b5]">Filter:</span>
              {(['ALL', 'ACTIVE', 'REVOKED'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                    statusFilter === s
                      ? 'bg-[#1a2b48] text-[#e9c349] border border-[#e9c349]/30'
                      : 'bg-[#131b2e] text-[#8293b5] hover:text-white'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Credentials Table / Cards */}
          <div className="glass-panel rounded-2xl border border-[#b6c7eb]/15 overflow-hidden shadow-xl">
            {/* Desktop Full Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#131b2e] text-[#8293b5] font-mono uppercase tracking-wider border-b border-[#b6c7eb]/10">
                  <tr>
                    <th className="py-3.5 px-4 font-medium">Credential ID</th>
                    <th className="py-3.5 px-4 font-medium">Graduate Name</th>
                    <th className="py-3.5 px-4 font-medium">Degree & Major</th>
                    <th className="py-3.5 px-4 font-medium">CGPA</th>
                    <th className="py-3.5 px-4 font-medium">Issue Date</th>
                    <th className="py-3.5 px-4 font-medium">Status</th>
                    <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#171f33]">
                  {filteredCredentials.map(cred => {
                    const isRevoked = cred.status === 'REVOKED';
                    return (
                      <tr
                        key={cred.id}
                        className={`hover:bg-[#171f33]/50 transition-colors ${
                          isRevoked ? 'bg-rose-950/10' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-white">
                          <span className="flex items-center gap-1.5">
                            <Binary className="w-3.5 h-3.5 text-[#b6c7eb]" />
                            {cred.id}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-white">
                          <div>{cred.studentName}</div>
                          <div className="text-[10px] font-mono text-[#8293b5]">{cred.studentId}</div>
                        </td>
                        <td className="py-3.5 px-4 text-[#dae2fd]">
                          <div>{cred.degree}</div>
                          <div className="text-[10px] text-[#8293b5]">{cred.major}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-[#e9c349]">
                          {cred.cgpa}
                        </td>
                        <td className="py-3.5 px-4 text-[#8293b5] font-mono">
                          {cred.issueDate}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${
                              isRevoked
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            }`}
                          >
                            {isRevoked ? <XCircle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                            {cred.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setViewingCred(cred)}
                              className="px-2.5 py-1 rounded-lg bg-[#131b2e] text-[#dae2fd] hover:text-[#e9c349] hover:bg-[#1a2b48] border border-[#b6c7eb]/15 transition-all text-[11px]"
                            >
                              Proof
                            </button>
                            {!isRevoked && (
                              <button
                                onClick={() => setRevokingCred(cred)}
                                className="px-2.5 py-1 rounded-lg bg-rose-950/40 text-rose-300 hover:bg-rose-900/60 border border-rose-500/30 transition-all text-[11px] font-semibold"
                              >
                                Revoke (O4)
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View (for screen width < 768px) */}
            <div className="md:hidden divide-y divide-[#171f33]">
              {filteredCredentials.map(cred => {
                const isRevoked = cred.status === 'REVOKED';
                return (
                  <div key={cred.id} className="p-4 space-y-3 bg-[#0b1326]/40">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-white text-xs flex items-center gap-1.5">
                        <Binary className="w-3.5 h-3.5 text-[#FF4696]" />
                        {cred.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          isRevoked
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {isRevoked ? <XCircle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                        {cred.status}
                      </span>
                    </div>

                    <div>
                      <div className="font-semibold text-white text-sm">{cred.studentName}</div>
                      <div className="text-xs text-[#cbb8dd] mt-0.5">{cred.degree} • {cred.major}</div>
                      <div className="text-[10px] font-mono text-[#8293b5] mt-1 flex flex-wrap gap-2">
                        <span>ID: {cred.studentId}</span>
                        <span>•</span>
                        <span className="text-[#FF4696] font-bold">CGPA: {cred.cgpa}</span>
                        <span>•</span>
                        <span>Date: {cred.issueDate}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#171f33]">
                      <button
                        onClick={() => setViewingCred(cred)}
                        className="px-3 py-1.5 rounded-lg bg-[#1a2b48] text-[#dae2fd] hover:text-white border border-[#b6c7eb]/20 text-xs font-semibold"
                      >
                        Proof
                      </button>
                      {!isRevoked && (
                        <button
                          onClick={() => setRevokingCred(cred)}
                          className="px-3 py-1.5 rounded-lg bg-rose-950/40 text-rose-300 hover:bg-rose-900/60 border border-rose-500/30 text-xs font-semibold"
                        >
                          Revoke (O4)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ISSUE CREDENTIAL FORM */}
      {activeTab === 'issue' && (
        <div className="max-w-3xl mx-auto">
          {issueSuccess && (
            <div className="mb-6 glass-panel rounded-2xl p-6 border border-emerald-500/30 bg-emerald-950/20">
              <div className="flex items-start gap-4">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-display font-bold text-white text-base">
                    Credential Successfully Anchored on EVM!
                  </h4>
                  <p className="text-xs text-[#8293b5]">
                    Issued to <strong className="text-white">{issueSuccess.studentName}</strong> with Credential ID{' '}
                    <span className="font-mono text-[#e9c349] font-bold">{issueSuccess.id}</span>.
                  </p>
                  <p className="text-[11px] font-mono text-[#8293b5]">
                    Tx Hash: {truncateHash(issueSuccess.blockchainTxHash, 14, 10)} (Block #{issueSuccess.blockNumber})
                  </p>
                  <div className="pt-3 flex flex-wrap gap-2.5">
                    <button
                      onClick={() => {
                        setActiveTab('registry');
                        setStatusFilter('ALL');
                        setSearchQuery('');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-white text-xs font-bold hover:brightness-110 shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Table className="w-3.5 h-3.5" />
                      <span>View in Registry Table ➔</span>
                    </button>
                    <a
                      href="/wallet"
                      className="px-3.5 py-2 rounded-xl bg-[#261642] border border-[#FF4696]/40 text-xs font-semibold text-[#FF4696] hover:bg-[#3d1b4d] transition-all flex items-center gap-1.5"
                    >
                      <Wallet className="w-3.5 h-3.5" />
                      <span>Open in Student Wallet ➔</span>
                    </a>
                    <a
                      href={`/verifier?id=${issueSuccess.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/20 text-xs font-semibold text-[#e9c349] hover:bg-[#1a2b48] transition-all flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Verify Directly ↗</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleIssueSubmit} className="glass-panel rounded-3xl p-8 border border-[#b6c7eb]/15 shadow-2xl space-y-6">
            <div>
              <h3 className="font-display font-bold text-xl text-white">
                Issue Tamper-Evident Academic Credential
              </h3>
              <p className="text-xs text-[#8293b5] mt-1">
                Fulfills College Requirement O4. Metadata will be cryptographically hashed (SHA-256) and anchored directly into the Hardhat EVM smart contract.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#dae2fd] mb-1.5">
                  Graduate Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.studentName}
                  onChange={e => setFormData({ ...formData, studentName: e.target.value })}
                  placeholder="e.g. Maya Patel"
                  className="w-full bg-[#131b2e] border border-[#b6c7eb]/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#8293b5] focus:outline-none focus:border-[#e9c349]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#dae2fd] mb-1.5">
                  Student Roll / ID Number *
                </label>
                <input
                  type="text"
                  required
                  value={formData.studentId}
                  onChange={e => setFormData({ ...formData, studentId: e.target.value })}
                  placeholder="e.g. CS-2022-9012"
                  className="w-full bg-[#131b2e] border border-[#b6c7eb]/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#8293b5] focus:outline-none focus:border-[#e9c349]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#dae2fd] mb-1.5">
                  Student Institutional Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.studentEmail}
                  onChange={e => setFormData({ ...formData, studentEmail: e.target.value })}
                  placeholder="e.g. maya.patel@university.edu"
                  className="w-full bg-[#131b2e] border border-[#b6c7eb]/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#8293b5] focus:outline-none focus:border-[#e9c349]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#dae2fd] mb-1.5">
                  Degree Program *
                </label>
                <input
                  type="text"
                  required
                  value={formData.degree}
                  onChange={e => setFormData({ ...formData, degree: e.target.value })}
                  placeholder="e.g. Bachelor of Technology"
                  className="w-full bg-[#131b2e] border border-[#b6c7eb]/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#8293b5] focus:outline-none focus:border-[#e9c349]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#dae2fd] mb-1.5">
                  Major / Specialization *
                </label>
                <input
                  type="text"
                  required
                  value={formData.major}
                  onChange={e => setFormData({ ...formData, major: e.target.value })}
                  placeholder="e.g. Computer Science & AI"
                  className="w-full bg-[#131b2e] border border-[#b6c7eb]/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#8293b5] focus:outline-none focus:border-[#e9c349]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#dae2fd] mb-1.5">
                  Cumulative GPA (CGPA) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.cgpa}
                  onChange={e => setFormData({ ...formData, cgpa: e.target.value })}
                  placeholder="e.g. 9.65"
                  className="w-full bg-[#131b2e] border border-[#b6c7eb]/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#8293b5] focus:outline-none focus:border-[#e9c349]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#dae2fd] mb-1.5">
                  Graduation Year *
                </label>
                <input
                  type="number"
                  required
                  value={formData.graduationYear}
                  onChange={e => setFormData({ ...formData, graduationYear: parseInt(e.target.value) || 2026 })}
                  className="w-full bg-[#131b2e] border border-[#b6c7eb]/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#8293b5] focus:outline-none focus:border-[#e9c349]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#dae2fd] mb-1.5">
                  Issue Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.issueDate}
                  onChange={e => setFormData({ ...formData, issueDate: e.target.value })}
                  className="w-full bg-[#131b2e] border border-[#b6c7eb]/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#8293b5] focus:outline-none focus:border-[#e9c349]"
                />
              </div>
            </div>

            {/* Document / PDF Dropzone */}
            <div className="border-2 border-dashed border-[#b6c7eb]/20 rounded-2xl p-6 text-center bg-[#131b2e]/50 hover:border-[#e9c349]/50 transition-colors">
              <Upload className="w-8 h-8 text-[#8293b5] mx-auto mb-2" />
              <p className="text-xs font-medium text-white mb-1">
                Upload Certificate PDF or Parchment Scan (Optional)
              </p>
              <p className="text-[11px] text-[#8293b5] mb-3">
                Calculates cryptographic SHA-256 fingerprint client-side before on-chain commitment.
              </p>
              <input
                type="file"
                id="cert-file"
                className="hidden"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileChange}
              />
              <label
                htmlFor="cert-file"
                className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF4696] to-[#cf1c6b] text-xs font-bold text-white hover:brightness-110 active:scale-95 transition-all shadow-md"
              >
                Choose Document File
              </label>

              <div className="mt-3 text-center">
                <span className="text-[11px] text-[#8293b5]">Need a test certificate to issue? </span>
                <a
                  href="/sample_certificates/fresh_unissued_certificate.jpg"
                  download="fresh_unissued_certificate.jpg"
                  className="text-[11px] text-[#FF4696] hover:underline font-mono font-semibold"
                >
                  Download Sample Candidate Certificate (JPG)
                </a>
              </div>

              {selectedFile && (
                <div className="mt-4 p-3 rounded-xl bg-[#0b1326] border border-[#171f33] text-left">
                  <div className="text-xs font-semibold text-white truncate">
                    File: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </div>
                  <div className="text-[11px] font-mono text-[#e9c349] truncate mt-1">
                    Computed SHA-256: {computedHash}
                  </div>
                </div>
              )}
            </div>

            {/* Submit Action */}
            <div className="pt-2 flex items-center justify-between">
              <div className="text-[11px] font-mono text-[#8293b5]">
                Network: Hardhat Localhost (Chain ID: 31337)
              </div>
              <button
                type="submit"
                disabled={issuing}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#e9c349] to-[#af8d11] text-[#0b1326] font-bold text-xs hover:brightness-110 active:scale-95 transition-all shadow-lg disabled:opacity-50"
              >
                {issuing ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-[#0b1326] border-t-transparent animate-spin" />
                    <span>Anchoring to Blockchain...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Issue & Anchor On-Chain</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* REVOCATION MODAL (O4) */}
      <AnimatePresence>
        {revokingCred && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-rose-500/40 shadow-2xl relative max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center gap-3 text-rose-400 mb-4">
                <AlertOctagon className="w-6 h-6 shrink-0" />
                <h3 className="font-display font-bold text-lg text-white">
                  Execute Cryptographic Revocation (O4)
                </h3>
              </div>

              <p className="text-xs text-[#8293b5] leading-relaxed mb-4">
                You are about to revoke credential <strong className="text-white">{revokingCred.id}</strong> belonging to{' '}
                <strong className="text-white">{revokingCred.studentName}</strong>. This state change will be written
                immutably to the blockchain ledger and immediately flag all employer verification queries.
              </p>

              <div className="space-y-3 mb-6">
                <label className="block text-xs font-semibold text-[#dae2fd]">
                  Institutional Revocation Rationale *
                </label>
                <textarea
                  rows={3}
                  value={revocationReason}
                  onChange={e => setRevocationReason(e.target.value)}
                  className="w-full bg-[#131b2e] border border-rose-500/30 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
                />

                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  {[
                    'Academic Dishonesty / Plagiarism',
                    'Administrative Error in Credit Calculation',
                    'Disciplinary Board Sanction',
                  ].map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setRevocationReason(preset)}
                      className="px-2.5 py-1 rounded-md bg-[#131b2e] text-[#8293b5] hover:text-white border border-[#b6c7eb]/10"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#171f33]">
                <button
                  type="button"
                  onClick={() => setRevokingCred(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#8293b5] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRevocation}
                  disabled={revoking}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-rose-900/40"
                >
                  {revoking ? 'Committing Revocation...' : 'Confirm Revoke on Ledger'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VIEW PROOF MODAL */}
      <AnimatePresence>
        {viewingCred && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel rounded-3xl p-6 sm:p-8 max-w-xl w-full border border-[#b6c7eb]/20 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#1a2b48] text-[#e9c349] border border-[#e9c349]/30">
                    On-Chain Cryptographic Proof
                  </span>
                  <h3 className="font-display font-bold text-xl text-white mt-1">
                    {viewingCred.id}
                  </h3>
                  <p className="text-xs text-[#8293b5]">
                    {viewingCred.studentName} • {viewingCred.degree}
                  </p>
                </div>
                <button
                  onClick={() => setViewingCred(null)}
                  className="p-1 rounded-lg text-[#8293b5] hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10">
                  <div className="text-[11px] text-[#8293b5] font-mono">Certificate SHA-256 Digest</div>
                  <div className="font-mono text-white break-all flex items-center justify-between gap-2 mt-1">
                    <span>{viewingCred.certificateHash}</span>
                    <button
                      onClick={() => copyToClipboard(viewingCred.certificateHash, 'hash')}
                      className="p-1 text-[#8293b5] hover:text-[#e9c349]"
                      title="Copy SHA-256"
                    >
                      {copiedKey === 'hash' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10">
                  <div className="text-[11px] text-[#8293b5] font-mono">Pinata IPFS CID</div>
                  <div className="font-mono text-[#dae2fd] break-all flex items-center justify-between gap-2 mt-1">
                    <span>{viewingCred.ipfsCid}</span>
                    <button
                      onClick={() => copyToClipboard(viewingCred.ipfsCid, 'cid')}
                      className="p-1 text-[#8293b5] hover:text-[#e9c349]"
                      title="Copy IPFS CID"
                    >
                      {copiedKey === 'cid' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10">
                    <div className="text-[11px] text-[#8293b5] font-mono">Block Number</div>
                    <div className="font-mono text-emerald-400 font-bold mt-1">
                      #{viewingCred.blockNumber}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#131b2e] border border-[#b6c7eb]/10">
                    <div className="text-[11px] text-[#8293b5] font-mono">EVM Status</div>
                    <div className="font-mono font-bold mt-1 text-white">
                      {viewingCred.status}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setViewingCred(null)}
                  className="px-4 py-2 rounded-xl bg-[#1a2b48] text-xs font-semibold text-white hover:bg-[#222a3d]"
                >
                  Close Proof
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
