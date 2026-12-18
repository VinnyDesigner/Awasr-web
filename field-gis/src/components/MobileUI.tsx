import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  X,
  WifiOff,
  Crosshair,
} from 'lucide-react';
import { GpsFix } from '../services/deviceAdapters';

export const FieldStatusPill: React.FC<{ status: string }> = ({ status }) => {
  const s = status.toLowerCase();
  let cls = 'bg-slate-100 text-slate-700 border-slate-200';
  let dot = 'bg-slate-400';

  if (
    s.includes('completed') ||
    s.includes('approved') ||
    s.includes('verified') ||
    s.includes('synced') ||
    s.includes('operational') ||
    s.includes('good')
  ) {
    cls = 'bg-emerald-50 text-emerald-800 border-emerald-200';
    dot = 'bg-emerald-500';
  } else if (
    s.includes('progress') ||
    s.includes('submitted') ||
    s.includes('qa') ||
    s.includes('assigned')
  ) {
    cls = 'bg-blue-50 text-blue-800 border-blue-200';
    dot = 'bg-blue-500';
  } else if (
    s.includes('pending') ||
    s.includes('unverified') ||
    s.includes('draft') ||
    s.includes('fair') ||
    s.includes('medium') ||
    s.includes('planned')
  ) {
    cls = 'bg-amber-50 text-amber-800 border-amber-200';
    dot = 'bg-amber-500';
  } else if (
    s.includes('returned') ||
    s.includes('failed') ||
    s.includes('correction') ||
    s.includes('critical') ||
    s.includes('high') ||
    s.includes('damaged') ||
    s.includes('repair')
  ) {
    cls = 'bg-rose-50 text-rose-800 border-rose-200';
    dot = 'bg-rose-500';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${cls}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
};

export const GpsStatusChip: React.FC<{
  gps: GpsFix;
  thresholdM: number;
  onRefresh?: () => void;
}> = ({ gps, thresholdM, onRefresh }) => {
  const isErr = gps.errorState === 'denied' || gps.errorState === 'unavailable';
  const isPoor = gps.errorState === 'poor-accuracy' || (gps.accuracyMeters !== null && gps.accuracyMeters > thresholdM);

  const cls = isErr
    ? 'bg-rose-50 border-rose-200 text-rose-800'
    : isPoor
    ? 'bg-amber-50 border-amber-200 text-amber-800'
    : 'bg-emerald-50 border-emerald-200 text-emerald-800';

  return (
    <div className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-xs ${cls}`}>
      <div className="flex items-center gap-2 min-w-0">
        <Crosshair className="w-4 h-4 shrink-0" />
        <div className="min-w-0">
          <div className="font-bold truncate">
            {isErr
              ? gps.errorState === 'denied'
                ? 'Location Permission Denied'
                : 'GPS Unavailable'
              : `${gps.source} • ±${gps.accuracyMeters}m`}
          </div>
          <div className="text-[11px] opacity-85 truncate">
            {gps.latitude !== null && gps.longitude !== null
              ? `${gps.latitude.toFixed(5)}° N, ${gps.longitude.toFixed(5)}° E`
              : gps.message}
          </div>
        </div>
      </div>
      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          className="px-2.5 py-1.5 rounded-lg bg-white/90 border border-current/20 font-bold text-[11px] shrink-0 min-h-[36px]"
        >
          Reacquire
        </button>
      )}
    </div>
  );
};

export const OfflineBanner: React.FC<{ pendingCount: number; onOpenSync: () => void }> = ({
  pendingCount,
  onOpenSync,
}) => (
  <div className="bg-[#161C30] text-amber-300 px-3.5 py-2 flex items-center justify-between gap-2 text-[11.5px] border-b border-amber-400/20">
    <div className="flex items-center gap-2 min-w-0">
      <WifiOff className="w-3.5 h-3.5 shrink-0 text-amber-400" />
      <span className="font-semibold truncate">
        Offline Mode • Saved locally ({pendingCount} pending sync)
      </span>
    </div>
    <button
      onClick={onOpenSync}
      className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-200 font-bold shrink-0"
    >
      Queue
    </button>
  </div>
);

export const MobileToastStack: React.FC<{
  toasts: { id: string; type: 'success' | 'warning' | 'error' | 'info'; title: string; message?: string }[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (!toasts.length) return null;
  return (
    <div className="absolute top-16 inset-x-3 z-[800] space-y-2 pointer-events-none">
      {toasts.map((t) => {
        const Icon =
          t.type === 'success'
            ? CheckCircle2
            : t.type === 'warning'
            ? AlertTriangle
            : t.type === 'error'
            ? XCircle
            : Info;
        const cls =
          t.type === 'success'
            ? 'border-emerald-300 bg-emerald-950/95 text-white'
            : t.type === 'warning'
            ? 'border-amber-300 bg-amber-950/95 text-white'
            : t.type === 'error'
            ? 'border-rose-300 bg-rose-950/95 text-white'
            : 'border-slate-600 bg-[#161C30]/95 text-white';

        return (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-2xl border px-3.5 py-2.5 shadow-xl backdrop-blur-md flex items-start gap-2.5 ${cls}`}
          >
            <Icon className="w-4 h-4 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold">{t.title}</div>
              {t.message && <div className="text-[11px] opacity-85 mt-0.5">{t.message}</div>}
            </div>
            <button onClick={() => onDismiss(t.id)} className="p-0.5 opacity-70">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
