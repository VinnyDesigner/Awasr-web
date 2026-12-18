import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  KeyRound,
  AlertCircle,
  Clock,
  WifiOff,
  Loader2,
  HelpCircle,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';

export const FieldLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    loginSuccess,
    isOnline,
    setOnline,
    hasAuthorizedOfflineSession,
    sessionExpired,
    engineerName,
  } = useFieldStore();

  const [step, setStep] = useState<'sso' | 'mfa'>('sso');
  const [loading, setLoading] = useState(false);
  const [mfaCode, setMfaCode] = useState('482910');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  const handleSsoSignIn = async () => {
    setErrorMsg(null);
    if (!isOnline) {
      if (hasAuthorizedOfflineSession) {
        loginSuccess();
        navigate('/home');
      } else {
        setErrorMsg(
          'First-time authentication requires network connectivity. Connect to mobile data or Wi-Fi to sign in.'
        );
      }
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 650));
    setLoading(false);
    setStep('mfa');
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (mfaCode.trim().length < 6) {
      setErrorMsg('Invalid verification code. Enter the 6-digit MFA code.');
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    setLoading(false);
    loginSuccess();
    navigate('/home');
  };

  return (
    <div className="min-h-screen bg-[#E6ECF5] flex items-center justify-center sm:py-6">
      <div className="w-full sm:w-[390px] min-h-screen sm:min-h-[844px] bg-[#F5F7FB] sm:rounded-[38px] sm:border-[8px] sm:border-[#161C30] sm:shadow-2xl relative overflow-hidden flex flex-col justify-between p-6">
        {/* Subtle Oman wave backdrop */}
        <img
          src="/awasr-wave.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 w-full h-auto opacity-85 pointer-events-none select-none"
        />

        {/* Top Header */}
        <div className="relative z-10 pt-4 flex items-center justify-between">
          <img src="/awasr-logo.png" alt="AWASR" className="h-7 w-auto object-contain" />
          <button
            type="button"
            onClick={() => setOnline(!isOnline)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
              isOnline
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-amber-50 border-amber-300 text-amber-800'
            }`}
          >
            {isOnline ? 'Online' : 'Offline'}
          </button>
        </div>

        {/* Center Auth Card */}
        <div className="relative z-10 my-auto bg-white/92 backdrop-blur-xl border border-white rounded-3xl p-6 shadow-xl space-y-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#009CA6]">
              Connected Field Operations
            </span>
            <h1 className="text-[24px] font-extrabold text-[#172033] mt-0.5 leading-tight">
              AWASR Field GIS
            </h1>
            <p className="text-[13px] text-slate-600 mt-1">
              Welcome back. Sign in to access assigned Oman work orders and offline GIS packs.
            </p>
          </div>

          {sessionExpired && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <Clock className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Your field session expired due to inactivity. Re-verify to continue.</span>
            </div>
          )}

          {!isOnline && (
            <div className="p-3 rounded-xl bg-slate-900 text-amber-300 text-xs flex items-start gap-2">
              <WifiOff className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {hasAuthorizedOfflineSession
                  ? `Offline device detected. Authorized offline session found for ${engineerName}.`
                  : 'Device offline. First-time sign in is disabled without connectivity.'}
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {step === 'sso' ? (
            <div className="space-y-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleSsoSignIn()}
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-md disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" /> Authenticating...
                  </>
                ) : !isOnline && hasAuthorizedOfflineSession ? (
                  <>
                    <ShieldCheck className="w-5 h-5" /> Resume Offline Session
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5" /> Sign in with Enterprise SSO
                  </>
                )}
              </button>

              <p className="text-[11.5px] text-slate-500 text-center">
                Simulated Enterprise SSO + MFA • Production uses encrypted mobile credential vault.
              </p>
            </div>
          ) : (
            <form onSubmit={(e) => void handleMfaSubmit(e)} className="space-y-3.5">
              <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs text-[#74158C] flex items-center gap-2">
                <KeyRound className="w-4 h-4 shrink-0" />
                <span>SSO verified for {engineerName}. Enter 6-digit MFA code.</span>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                className="w-full min-h-[48px] px-3 py-2 text-center tracking-[0.35em] font-mono text-xl font-bold border border-slate-300 rounded-2xl"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('sso')}
                  className="min-h-[46px] px-4 rounded-2xl border border-slate-300 text-xs font-bold text-slate-700"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 min-h-[46px] rounded-2xl bg-[#009CA6] text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify MFA & Open'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer Support Link */}
        <div className="relative z-10 pb-2 flex items-center justify-between text-xs text-slate-700 font-semibold">
          <button
            type="button"
            onClick={() => setShowHelp((s) => !s)}
            className="flex items-center gap-1 bg-white/80 px-3 py-1.5 rounded-full"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#74158C]" /> Field Support
          </button>
          <span className="bg-white/80 px-3 py-1.5 rounded-full">Android / iOS / PWA</span>
        </div>

        {showHelp && (
          <div className="absolute inset-x-6 bottom-16 z-30 bg-white border border-slate-200 rounded-2xl p-4 shadow-xl text-xs text-slate-700">
            <strong>Support Note:</strong> Offline continuation is permitted only when an authorized local
            session exists. Toggle Online/Offline in the top corner to test offline login policy.
          </div>
        )}
      </div>
    </div>
  );
};
