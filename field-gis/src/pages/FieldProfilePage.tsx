import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  Lock,
  LogOut,
  MapPin,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sun,
  UserCheck,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';

export default function FieldProfilePage() {
  const navigate = useNavigate();
  const {
    engineerName,
    engineerId,
    operatingRegion,
    role,
    gpsAccuracyThresholdM,
    setGpsAccuracyThresholdM,
    autoSyncOnReconnect,
    setAutoSyncOnReconnect,
    outdoorHighContrast,
    setOutdoorHighContrast,
    auditEvents,
    logout,
    resetAllDemoData,
    pushToast,
  } = useFieldStore();

  const handleReset = async () => {
    await resetAllDemoData();
    pushToast({
      type: 'success',
      title: 'Demonstration Data Reset',
      message: 'Offline IndexedDB store and field datasets restored to initial baseline.',
    });
  };

  return (
    <div className="p-4 space-y-4 pb-20">
      {/* Engineer Identity Card */}
      <div className="bg-gradient-to-br from-[#161C30] via-[#261B47] to-[#74158C] text-white rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center">
            <UserCheck className="w-6 h-6 text-[#00D4E0]" />
          </div>
          <div>
            <h2 className="text-[16px] font-bold leading-tight">{engineerName}</h2>
            <p className="text-[12px] text-white/75">
              {role} • ID: {engineerId}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-[11.5px]">
          <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#00D4E0]" /> {operatingRegion}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Enterprise SSO & MFA Verified (Demo)
          </span>
        </div>
      </div>

      {/* Field Settings */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[#74158C]" />
          <h3 className="text-[14.5px] font-bold text-[#172033]">Field Application Settings</h3>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-semibold text-[#172033]">GPS Accuracy Threshold</span>
            <span className="font-bold text-[#74158C]">±{gpsAccuracyThresholdM} m</span>
          </div>
          <input
            type="range"
            min={2}
            max={20}
            step={1}
            value={gpsAccuracyThresholdM}
            onChange={(e) => setGpsAccuracyThresholdM(Number(e.target.value))}
            className="w-full accent-[#74158C]"
          />
          <p className="text-[11px] text-slate-500">
            Captures exceeding this horizontal error trigger an accuracy warning. Note: consumer
            device GPS is never automatically promoted to survey-grade accuracy.
          </p>
        </div>

        <label className="flex items-center justify-between gap-3 py-2 border-t border-slate-100 cursor-pointer">
          <div>
            <p className="text-[13px] font-semibold text-[#172033] flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-[#009CA6]" /> Auto-sync when reconnected
            </p>
            <p className="text-[11px] text-slate-500">
              Automatically upload queued offline records once cellular/Wi-Fi returns
            </p>
          </div>
          <input
            type="checkbox"
            checked={autoSyncOnReconnect}
            onChange={(e) => setAutoSyncOnReconnect(e.target.checked)}
            className="w-5 h-5 rounded accent-[#009CA6]"
          />
        </label>

        <label className="flex items-center justify-between gap-3 py-2 border-t border-slate-100 cursor-pointer">
          <div>
            <p className="text-[13px] font-semibold text-[#172033] flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-600" /> Sunlight High-Contrast Mode
            </p>
            <p className="text-[11px] text-slate-500">
              Boosts borders and text legibility for bright outdoor Oman field work
            </p>
          </div>
          <input
            type="checkbox"
            checked={outdoorHighContrast}
            onChange={(e) => setOutdoorHighContrast(e.target.checked)}
            className="w-5 h-5 rounded accent-[#74158C]"
          />
        </label>
      </div>

      {/* Security & Offline Architecture Notice (Requirement 20 compliance) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#009CA6]" />
          <h3 className="text-[14px] font-bold text-[#172033]">
            Mobile Security & Data Protection
          </h3>
        </div>
        <p className="text-[12px] text-slate-600 leading-relaxed">
          This web/PWA demonstration stores offline records in browser IndexedDB without hardware
          keychain encryption. In production Capacitor iOS/Android deployments, offline records,
          credentials, and geotagged attachments require approved native encrypted storage
          (SQLCipher + iOS Keychain / Android Keystore) and mutual TLS 1.3 API transport.
        </p>
      </div>

      {/* Local Field Audit Trail */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2.5">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#74158C]" />
          <h3 className="text-[14px] font-bold text-[#172033]">Recent Device Audit Events</h3>
        </div>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {auditEvents.slice(0, 8).map((ev) => (
            <div
              key={ev.id}
              className="text-[11.5px] p-2 rounded-xl bg-slate-50 border border-slate-100"
            >
              <p className="font-semibold text-[#172033]">{ev.action}</p>
              <p className="text-slate-500">
                {ev.actor} • {ev.timestamp}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Session & Demo Reset Controls */}
      <div className="grid grid-cols-1 gap-2.5">
        <button
          type="button"
          onClick={handleReset}
          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-[#172033] text-[13.5px] font-semibold flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4 text-[#009CA6]" /> Reset Demonstration Offline Data
        </button>
        <button
          type="button"
          onClick={() => {
            logout(true);
            navigate('/login');
          }}
          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[13.5px] font-semibold"
        >
          Simulate Session Expiry
        </button>
        <button
          type="button"
          onClick={() => {
            logout(false);
            navigate('/login');
          }}
          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[13.5px] font-bold flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" /> Sign Out Securely
        </button>
      </div>
    </div>
  );
}
