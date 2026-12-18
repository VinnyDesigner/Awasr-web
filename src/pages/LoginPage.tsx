import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  KeyRound,
  AlertCircle,
  Clock,
  ArrowRight,
  Eye,
  EyeOff,
  HelpCircle,
  ChevronDown,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAppStore } from '../store/useAppStore';
import { RoleName } from '../types/gis';

const ROLES: { role: RoleName; desc: string }[] = [
  { role: 'GIS Administrator', desc: 'Full platform, geodatabase, security & integration controls' },
  { role: 'GIS Engineer', desc: 'Spatial editing, version reconcile, topology & design reviews' },
  { role: 'Network Planner', desc: 'Coverage, demand, capacity, route selection & prioritization' },
  { role: 'Operations Manager', desc: 'Field assignments, mobile QA approvals & ops dashboards' },
  { role: 'Field Engineer', desc: 'Mobile survey verification & geotagged field capture' },
  { role: 'Executive User', desc: 'Nationwide executive dashboards, KPIs & reports' },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginAsRole, sessionExpired } = useAppStore();

  const [authTab, setAuthTab] = useState<'sso' | 'credentials'>('sso');
  const [selectedRole, setSelectedRole] = useState<RoleName>('GIS Administrator');
  const [email, setEmail] = useState('tariq.allawati@awasr.om');
  const [password, setPassword] = useState('••••••••••••');
  const [showPass, setShowPass] = useState(false);
  const [step, setStep] = useState<'form' | 'mfa'>('form');
  const [mfaCode, setMfaCode] = useState('482910');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (authTab === 'credentials' && !email.trim()) {
      setErrorMsg('Please enter your corporate AWASR email address.');
      return;
    }
    setStep('mfa');
  };

  const handleMfaVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (mfaCode.trim().length < 6) {
      setErrorMsg('Enter a valid 6-digit verification code to proceed.');
      return;
    }
    loginAsRole(selectedRole);
    navigate('/home');
  };

  return (
    <div className="min-h-screen lg:h-screen relative overflow-hidden flex flex-col justify-between bg-[#F4F7FD] text-[#0F172A] select-none">
      {/* LUMINOUS FULL-CANVAS CRYSTAL ATMOSPHERE */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 15% 15%, rgba(0, 156, 166, 0.08) 0%, transparent 65%), radial-gradient(ellipse 60% 50% at 88% 12%, rgba(173, 0, 139, 0.07) 0%, transparent 62%), linear-gradient(180deg, #FFFFFF 0%, #F7FAFF 60%, #F3F6FC 100%)',
        }}
      />

      {/* SILK CRYSTAL WAVE SHAPE (FULL UNCLIPPED TRANSPARENT PNG) */}
      <img
        src="/awasr-wave.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-[38vh] w-full h-auto pointer-events-none select-none"
      />

      {/* TOP BAR */}
      <header className="relative z-10 px-6 sm:px-12 lg:px-16 pt-5 flex items-center justify-between shrink-0">
        <BrandLogo variant="light-bg" />
        <span className="hidden sm:inline-flex items-center gap-2 text-xs font-semibold text-[#74158C] bg-white/65 backdrop-blur-xl border border-white/90 px-3.5 py-1.5 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_14px_-4px_rgba(15,23,42,0.08)]">
          <span className="w-2 h-2 rounded-full bg-[#009CA6]" />
          Sultanate of Oman • Enterprise GIS
        </span>
      </header>

      {/* CENTERED SPLIT COMPOSITION */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 sm:px-12 lg:px-16 py-4">
        <div className="w-full max-w-[1140px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* LEFT HERO + CRYSTAL FLOATING PILLS */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-col items-start sm:items-end max-w-md sm:ml-20 space-y-2">
              <div className="px-3.5 py-1.5 rounded-full bg-white/55 backdrop-blur-xl border border-white/80 text-[11.5px] font-semibold text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_12px_-4px_rgba(15,23,42,0.06)]">
                Nationwide FTTH & Transport Intelligence
              </div>
              <div className="px-3.5 py-1.5 rounded-full bg-white/65 backdrop-blur-xl border border-white/85 text-[11.5px] font-semibold text-slate-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_12px_-4px_rgba(15,23,42,0.06)]">
                4,280 km fiber • 186,400 premises passed across Oman
              </div>
              <div className="px-4 py-1.5 rounded-full bg-white/75 backdrop-blur-xl border border-white/90 text-[12px] font-semibold text-[#74158C] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_16px_-4px_rgba(116,21,140,0.12)]">
                ArcGIS Enterprise & Utility Network workspace ready
              </div>
              <div className="px-4 py-2 rounded-full bg-white/85 backdrop-blur-2xl border border-white text-[12px] font-bold text-[#0F172A] shadow-[inset_0_1px_0_rgba(255,255,255,1),0_8px_22px_-6px_rgba(15,23,42,0.12)]">
                Verify your identity via Enterprise SSO to continue.
              </div>
            </div>

            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.26em] text-slate-700 block mb-1.5">
                TELECOMMUNICATIONS NETWORK INTELLIGENCE
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.06] bg-gradient-to-r from-[#008A93] via-[#74158C] to-[#AD008B] bg-clip-text text-transparent">
                AWASR Enterprise GIS
              </h1>
              <p className="mt-3 text-[15px] font-medium text-slate-700 max-w-lg leading-relaxed">
                Unified geospatial platform for nationwide fiber mapping, FTTH network planning, field mobile
                operations, and utility network analytics across all 11 Governorates.
              </p>
            </div>
          </div>

          {/* RIGHT SCULPTED CRYSTAL GLASS AUTH CARD */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-[410px] bg-white/60 backdrop-blur-2xl border border-white/85 rounded-3xl p-7 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(255,255,255,0.45),0_28px_64px_-16px_rgba(116,21,140,0.22),0_6px_18px_-4px_rgba(15,23,42,0.08)]">
              <h2 className="text-[21px] font-extrabold text-[#0F172A] tracking-tight">
                Sign in to AWASR GIS
              </h2>

              {/* Underline Tabs */}
              <div className="flex items-center gap-6 border-b border-slate-300/60 mt-4 mb-5 text-[13.5px]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('sso');
                    setStep('form');
                    setErrorMsg(null);
                  }}
                  className={`pb-2.5 font-semibold border-b-2 transition-colors ${
                    authTab === 'sso'
                      ? 'border-[#74158C] text-[#0F172A]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Enterprise SSO
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('credentials');
                    setStep('form');
                    setErrorMsg(null);
                  }}
                  className={`pb-2.5 font-semibold border-b-2 transition-colors ${
                    authTab === 'credentials'
                      ? 'border-[#74158C] text-[#0F172A]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Directory Login
                </button>
              </div>

              {sessionExpired && (
                <div className="mb-4 p-3 rounded-2xl bg-amber-50/90 backdrop-blur-md border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                  <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Your session expired due to inactivity. Please sign in again.</span>
                </div>
              )}

              {errorMsg && (
                <div className="mb-4 p-3 rounded-2xl bg-rose-50/90 backdrop-blur-md border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {step === 'form' ? (
                <form onSubmit={handleContinue} className="space-y-4">
                  <div>
                    <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
                      Access Role Persona
                    </label>
                    <div className="relative">
                      <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value as RoleName)}
                        className="w-full appearance-none cursor-pointer pl-4 pr-10 py-2.5 text-[13.5px] font-medium text-[#0F172A] bg-white/75 backdrop-blur-md border border-white/90 rounded-2xl shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] focus:outline-none focus:bg-white/95 focus:border-[#74158C]/60 focus:ring-2 focus:ring-[#74158C]/15 transition-all"
                      >
                        {ROLES.map((r) => (
                          <option key={r.role} value={r.role}>
                            {r.role}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-600 pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
                    </div>
                    <p className="text-[11.5px] font-medium text-slate-600 mt-1.5">
                      {ROLES.find((r) => r.role === selectedRole)?.desc}
                    </p>
                  </div>

                  {authTab === 'credentials' && (
                    <>
                      <div>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Corporate Email (e.g., name@awasr.om)"
                          className="w-full px-3.5 py-2.5 text-[13.5px] text-[#0F172A] bg-white/75 backdrop-blur-md border border-white/90 rounded-2xl shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] focus:outline-none focus:bg-white/95 focus:border-[#74158C]/60 focus:ring-2 focus:ring-[#74158C]/15 transition-all"
                        />
                      </div>
                      <div className="relative">
                        <input
                          type={showPass ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Password"
                          className="w-full pl-3.5 pr-10 py-2.5 text-[13.5px] text-[#0F172A] bg-white/75 backdrop-blur-md border border-white/90 rounded-2xl shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] focus:outline-none focus:bg-white/95 focus:border-[#74158C]/60 focus:ring-2 focus:ring-[#74158C]/15 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((s) => !s)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                          aria-label="Toggle password visibility"
                        >
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 px-4 bg-gradient-to-r from-[#009CA6] via-[#74158C] to-[#AD008B] hover:opacity-95 text-white font-semibold text-sm rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#74158C]/25"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {authTab === 'sso' ? 'Sign in with Enterprise SSO' : 'Sign In'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleMfaVerify} className="space-y-4">
                  <div className="p-3 rounded-2xl bg-white/75 backdrop-blur-md border border-purple-200/80 text-xs text-[#74158C] flex items-center gap-2">
                    <KeyRound className="w-4 h-4 shrink-0" />
                    <span>
                      SSO verified for <strong>{selectedRole}</strong>. Enter 6-digit MFA code.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      One-Time Verification Code (Simulated)
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      className="w-full px-3 py-2.5 text-center tracking-[0.35em] font-mono text-lg font-bold text-[#0F172A] bg-white/80 border border-white rounded-2xl focus:outline-none focus:bg-white focus:border-[#74158C]"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStep('form')}
                      className="px-4 py-2.5 bg-white/70 border border-white rounded-2xl text-xs font-semibold text-slate-700 hover:bg-white"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 px-4 bg-gradient-to-r from-[#009CA6] to-[#74158C] hover:opacity-95 text-white font-semibold text-sm rounded-2xl transition-opacity shadow-md"
                    >
                      Verify MFA & Enter
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-5 pt-4 border-t border-slate-300/50 flex items-center justify-between text-xs text-slate-700">
                <button
                  type="button"
                  onClick={() => setShowHelp((s) => !s)}
                  className="flex items-center gap-1 hover:text-[#74158C] font-semibold"
                >
                  <HelpCircle className="w-3.5 h-3.5" /> Help & Support
                </button>
                <span className="font-semibold text-slate-600">AWASR Oman</span>
              </div>

              {showHelp && (
                <div className="mt-3 p-3 rounded-2xl bg-white/75 backdrop-blur-md border border-white text-[11.5px] text-slate-700">
                  Demonstration Mode: Select any role persona above to explore role-based access across the
                  AWASR Enterprise GIS platform.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* CLEAN FLOATING CRYSTAL FOOTER */}
      <footer className="relative z-10 px-6 sm:px-12 lg:px-16 pb-5 text-[11.5px] text-slate-800 font-semibold flex items-center justify-between shrink-0">
        <span className="bg-white/65 backdrop-blur-xl px-3.5 py-1.5 rounded-full border border-white/85 shadow-sm">
          AWASR Enterprise GIS • Telecommunications Network Intelligence Platform
        </span>
        <span className="hidden sm:inline bg-white/65 backdrop-blur-xl px-3.5 py-1.5 rounded-full border border-white/85 shadow-sm">
          Synthetic Demonstration Environment
        </span>
      </footer>
    </div>
  );
};
