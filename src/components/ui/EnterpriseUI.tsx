import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  X,
  ShieldAlert,
  FileText,
  Camera,
  History,
  GitBranch,
  MapPin,
  ArrowUpRight,
  FolderOpen,
} from 'lucide-react';
import { TelecomAsset } from '../../types/gis';

// ============================================================================
// STATUS BADGE (Modern Pill with Status Dot)
// ============================================================================
export const StatusBadge: React.FC<{
  status: string;
  size?: 'sm' | 'md';
}> = ({ status, size = 'sm' }) => {
  const s = status.toLowerCase();
  let cls = 'bg-slate-100/90 text-slate-700 ring-1 ring-inset ring-slate-200';
  let dot = 'bg-slate-400';

  if (
    s.includes('operational') ||
    s.includes('verified') ||
    s.includes('approved') ||
    s.includes('completed') ||
    s.includes('connected') ||
    s.includes('published') ||
    s.includes('in service') ||
    s.includes('synced') ||
    s.includes('reconciled') ||
    s.includes('active')
  ) {
    cls = 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20';
    dot = 'bg-emerald-500';
  } else if (
    s.includes('planned') ||
    s.includes('pending') ||
    s.includes('warning') ||
    s.includes('degraded') ||
    s.includes('in progress') ||
    s.includes('in field') ||
    s.includes('unverified') ||
    s.includes('feasibility') ||
    s.includes('exception')
  ) {
    cls = 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20';
    dot = 'bg-amber-500';
  } else if (
    s.includes('error') ||
    s.includes('returned') ||
    s.includes('conflict') ||
    s.includes('needs correction') ||
    s.includes('critical') ||
    s.includes('locked')
  ) {
    cls = 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20';
    dot = 'bg-rose-500';
  } else if (
    s.includes('designed') ||
    s.includes('proposed') ||
    s.includes('draft') ||
    s.includes('review')
  ) {
    cls = 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20';
    dot = 'bg-sky-500';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full ${
        size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } ${cls}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
};

// ============================================================================
// KPI CARD (Modern Sculpted Crystal Card with Ambient Glow & Icon Squircle)
// ============================================================================
export const KpiCard: React.FC<{
  label: string;
  value: string | number;
  sublabel?: string;
  trend?: string;
  accent?: 'purple' | 'teal' | 'magenta' | 'blue' | 'amber' | 'green';
  icon?: React.ReactNode;
  onClick?: () => void;
}> = ({ label, value, sublabel, trend, accent = 'purple', icon, onClick }) => {
  const cornerGlow = {
    purple: 'from-[#74158C]/15 via-[#AD008B]/5 to-transparent',
    teal: 'from-[#009CA6]/16 via-[#06B6D4]/5 to-transparent',
    magenta: 'from-[#AD008B]/15 via-[#EC4899]/5 to-transparent',
    blue: 'from-[#2563EB]/15 via-[#3B82F6]/5 to-transparent',
    amber: 'from-[#D97706]/15 via-[#F59E0B]/5 to-transparent',
    green: 'from-[#16A34A]/15 via-[#22C55E]/5 to-transparent',
  };

  const iconBox = {
    purple: 'bg-gradient-to-br from-[#74158C]/15 to-[#AD008B]/15 text-[#74158C] border-purple-200/70',
    teal: 'bg-gradient-to-br from-[#009CA6]/15 to-cyan-500/15 text-[#008690] border-teal-200/70',
    magenta: 'bg-gradient-to-br from-[#AD008B]/15 to-pink-500/15 text-[#AD008B] border-pink-200/70',
    blue: 'bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-600 border-blue-200/70',
    amber: 'bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-amber-600 border-amber-200/70',
    green: 'bg-gradient-to-br from-emerald-500/15 to-teal-500/15 text-emerald-600 border-emerald-200/70',
  };

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`relative overflow-hidden bg-gradient-to-br from-white/80 via-white/70 to-white/60 backdrop-blur-2xl border border-white/90 rounded-2xl p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_10px_28px_-10px_rgba(15,23,42,0.08)] transition-all duration-200 ${
        onClick
          ? 'cursor-pointer hover:-translate-y-1 hover:from-white/90 hover:to-white/75 hover:border-[#74158C]/30 hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_16px_36px_-10px_rgba(116,21,140,0.16)] group'
          : ''
      }`}
    >
      {/* Subtle Radial Corner Aura */}
      <div
        className={`absolute -top-6 -right-6 w-28 h-28 rounded-full bg-gradient-radial bg-gradient-to-bl ${cornerGlow[accent]} blur-md pointer-events-none`}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-[0.06em]">
          {label}
        </span>
        {icon && (
          <span
            className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105 ${iconBox[accent]}`}
          >
            {icon}
          </span>
        )}
      </div>

      <div className="relative z-10 mt-2.5 flex items-baseline justify-between gap-2 flex-wrap">
        <span className="text-[25px] sm:text-[27px] leading-none font-extrabold text-[#0F172A] tracking-tight tabular-nums">
          {value}
        </span>
        {trend && (
          <span className="text-[10.5px] font-bold text-emerald-700 bg-emerald-500/10 ring-1 ring-inset ring-emerald-500/20 px-2 py-0.5 rounded-full">
            {trend}
          </span>
        )}
      </div>

      {sublabel && (
        <div className="relative z-10 mt-2.5 pt-2 border-t border-slate-200/50 flex items-center justify-between gap-1.5">
          <p className="text-[11.5px] font-medium text-slate-500 truncate">{sublabel}</p>
          {onClick && (
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#74158C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// PAGE HEADER BAR
// ============================================================================
export const PageHeader: React.FC<{
  title: string;
  subtitle: string;
  badge?: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, badge, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 pb-1">
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="text-[24px] sm:text-[27px] font-extrabold text-[#111827] leading-tight tracking-tight">
          {title}
        </h1>
        {badge && (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/75 backdrop-blur-md text-[#74158C] border border-white/90 shadow-sm">
            {badge}
          </span>
        )}
      </div>
      <p className="text-[13.5px] text-slate-500 mt-1">{subtitle}</p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

// ============================================================================
// LOADING SKELETON / EMPTY STATE / PERMISSION DENIED
// ============================================================================
export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <div className="space-y-3 animate-pulse">
    <div className="h-6 bg-slate-200 rounded-lg w-1/3" />
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-12 bg-slate-100 border border-slate-200 rounded-xl" />
    ))}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center">
    <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
      <FolderOpen className="w-6 h-6 text-slate-400" strokeWidth={1.6} />
    </div>
    <h3 className="text-[15px] font-bold text-[#111827]">{title}</h3>
    <p className="text-[13px] text-slate-500 mt-1 max-w-md mx-auto">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const PermissionDeniedState: React.FC<{
  role: string;
  requiredRoles: string[];
  moduleName: string;
  onSwitchToAdmin?: () => void;
}> = ({ role, requiredRoles, moduleName, onSwitchToAdmin }) => (
  <div className="bg-white border border-rose-200 rounded-2xl p-8 max-w-2xl mx-auto my-8 text-center shadow-panel">
    <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-3">
      <ShieldAlert className="w-6 h-6 text-rose-600" />
    </div>
    <h2 className="text-lg font-bold text-[#111827]">Role Access Restricted (Simulated RBAC)</h2>
    <p className="text-sm text-slate-600 mt-1.5">
      Your active role <span className="font-semibold text-[#74158C]">{role}</span> does not have
      permission to access <span className="font-semibold">{moduleName}</span>.
    </p>
    <p className="text-xs text-slate-500 mt-2">Permitted roles: {requiredRoles.join(', ')}</p>
    {onSwitchToAdmin && (
      <button
        onClick={onSwitchToAdmin}
        className="mt-5 px-4 py-2 bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white text-sm font-semibold rounded-lg shadow-sm hover:opacity-95 transition-opacity"
      >
        Switch to GIS Administrator (Demo)
      </button>
    )}
  </div>
);

// ============================================================================
// CONFIRMATION DIALOG
// ============================================================================
export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, title, message, confirmLabel = 'Confirm', tone = 'primary', onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[1200] bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-elevated">
        <h3 className="text-[17px] font-bold text-[#111827]">{title}</h3>
        <p className="text-[13.5px] text-slate-600 mt-2">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-xs font-semibold text-white rounded-lg shadow-sm ${
              tone === 'danger' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#74158C] hover:bg-[#5f1173]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// APPROVAL TIMELINE
// ============================================================================
export const ApprovalTimeline: React.FC<{
  stages: string[];
  currentIndex: number;
  returned?: boolean;
}> = ({ stages, currentIndex, returned }) => (
  <div className="flex items-center gap-1.5 overflow-x-auto py-2">
    {stages.map((stage, idx) => {
      const done = idx < currentIndex;
      const active = idx === currentIndex;
      return (
        <React.Fragment key={stage}>
          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10.5px] font-bold border transition-colors ${
                done
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : active
                  ? returned
                    ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                    : 'bg-gradient-to-br from-[#74158C] to-[#AD008B] text-white border-transparent shadow-sm'
                  : 'bg-slate-100 text-slate-500 border-slate-300'
              }`}
            >
              {done ? '✓' : idx + 1}
            </div>
            <span
              className={`text-[12px] whitespace-nowrap ${
                active ? 'font-bold text-[#111827]' : done ? 'font-medium text-slate-700' : 'text-slate-400'
              }`}
            >
              {stage}
            </span>
          </div>
          {idx < stages.length - 1 && (
            <div className={`h-[2px] w-6 rounded-full shrink-0 ${done ? 'bg-emerald-500' : 'bg-slate-200'}`} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

// ============================================================================
// ASSET DETAIL PANEL
// ============================================================================
export const AssetDetailPanel: React.FC<{
  asset: TelecomAsset;
  allAssets: TelecomAsset[];
  onSelectAsset: (id: string) => void;
  onOpenTrace?: (id: string) => void;
  onOpenTopology?: (id: string) => void;
  onClose?: () => void;
}> = ({ asset, allAssets, onSelectAsset, onOpenTrace, onOpenTopology, onClose }) => {
  const [tab, setTab] = React.useState<'overview' | 'connected' | 'docs' | 'history'>('overview');
  const connected = asset.connectedAssetIds
    .map((cid) => allAssets.find((a) => a.id === cid))
    .filter(Boolean) as TelecomAsset[];

  const utilPct =
    asset.totalCapacity && asset.usedCapacity !== undefined
      ? Math.round((asset.usedCapacity / asset.totalCapacity) * 100)
      : null;

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-4 py-3.5 border-b border-slate-200/80 flex items-start justify-between gap-2 bg-gradient-to-r from-slate-50 to-purple-50/30">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-[#74158C] bg-purple-100/70 px-2 py-0.5 rounded-md">
              {asset.id}
            </span>
            <StatusBadge status={asset.operationalStatus} />
          </div>
          <h3 className="text-[15px] font-bold text-[#111827] mt-1.5 leading-snug">{asset.name}</h3>
          <p className="text-[12px] text-slate-500 mt-0.5">
            {asset.assetType} • {asset.wilayat}, {asset.governorate}
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200/70 text-slate-500 transition-colors"
            aria-label="Close asset panel"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Modern Pill Tabs */}
      <div className="flex border-b border-slate-200 px-3 py-2 gap-1.5 text-[12px] font-medium bg-white">
        {(['overview', 'connected', 'docs', 'history'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-2.5 py-1 rounded-lg capitalize transition-colors ${
              tab === t
                ? 'bg-[#74158C]/10 text-[#74158C] font-semibold'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
            }`}
          >
            {t === 'docs' ? `Docs (${asset.documents.length + asset.photographs.length})` : t}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[12.5px]">
        {tab === 'overview' && (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl">
                <span className="text-[11px] text-slate-500 block">Verification</span>
                <div className="mt-1">
                  <StatusBadge status={asset.verificationStatus} />
                </div>
              </div>
              <div className="p-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl">
                <span className="text-[11px] text-slate-500 block">Lifecycle</span>
                <span className="font-semibold text-[#111827] mt-1 block">{asset.lifecycleStatus}</span>
              </div>
            </div>

            {utilPct !== null && (
              <div className="p-3 border border-slate-200/80 rounded-xl bg-white">
                <div className="flex justify-between items-center text-[12px] mb-2">
                  <span className="font-medium text-slate-600">Capacity Utilization</span>
                  <span className="font-bold text-[#111827] tabular-nums">
                    {asset.usedCapacity} / {asset.totalCapacity} {asset.capacityUnit} ({utilPct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      utilPct > 85 ? 'bg-amber-500' : 'bg-gradient-to-r from-[#009CA6] to-[#74158C]'
                    }`}
                    style={{ width: `${Math.min(100, utilPct)}%` }}
                  />
                </div>
              </div>
            )}

            <dl className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
              {[
                ['Subtype', asset.subtype],
                ['Geometry', asset.geometryType],
                [
                  'Coordinates',
                  asset.point
                    ? `${asset.point[0].toFixed(4)}° N, ${asset.point[1].toFixed(4)}° E`
                    : asset.path
                    ? `${asset.path.length} vertices (${asset.lengthKm ?? '-'} km)`
                    : `${asset.polygon?.length ?? 0} polygon vertices`,
                ],
                ['Project ID', asset.associatedProjectId],
                ['Parent Asset', asset.parentAssetId || 'Root / Core'],
                ['Installed', asset.installationDate],
                ['Last Inspected', asset.lastInspectionDate],
                ['Data Source', asset.dataSource],
                ['Modified By', `${asset.modifiedBy} (${asset.lastModifiedDate})`],
              ].map(([k, v]) => (
                <div key={k} className="px-3 py-2 flex justify-between gap-2">
                  <dt className="text-slate-500 shrink-0">{k}</dt>
                  <dd className="text-right font-medium text-[#111827] truncate">{v}</dd>
                </div>
              ))}
            </dl>
          </>
        )}

        {tab === 'connected' && (
          <div className="space-y-2">
            <p className="text-[12px] text-slate-500">
              Directly connected network assets in the ArcGIS Utility Network model:
            </p>
            {connected.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No directly linked features in subset.</p>
            ) : (
              connected.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelectAsset(c.id)}
                  className="w-full text-left p-2.5 border border-slate-200 rounded-xl hover:border-[#74158C] hover:bg-purple-50/40 flex items-center justify-between transition-colors"
                >
                  <div>
                    <div className="font-mono text-[11px] font-bold text-[#74158C]">{c.id}</div>
                    <div className="text-[12.5px] font-semibold text-[#111827]">{c.name}</div>
                    <div className="text-[11px] text-slate-500">{c.assetType}</div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </button>
              ))
            )}
          </div>
        )}

        {tab === 'docs' && (
          <div className="space-y-3">
            <div>
              <h4 className="text-[11.5px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> Engineering Documents
              </h4>
              {asset.documents.length === 0 ? (
                <p className="text-xs text-slate-400">No attached documents.</p>
              ) : (
                <div className="space-y-1.5">
                  {asset.documents.map((doc) => (
                    <div key={doc.id} className="p-2.5 border border-slate-200 rounded-xl bg-slate-50 flex items-center justify-between">
                      <div className="min-w-0">
                        <p className="font-medium text-[#111827] truncate">{doc.title}</p>
                        <p className="text-[11px] text-slate-500">
                          {doc.type} • {doc.size} • {doc.uploadedAt}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h4 className="text-[11.5px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5" /> Geotagged Field Photos
              </h4>
              {asset.photographs.length === 0 ? (
                <p className="text-xs text-slate-400">No field photographs captured.</p>
              ) : (
                <div className="space-y-2">
                  {asset.photographs.map((ph) => (
                    <div key={ph.id} className="p-2.5 border border-slate-200 rounded-xl bg-slate-50">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                          {ph.tag}
                        </span>
                        <span className="text-[11px] text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {ph.gps}
                        </span>
                      </div>
                      <p className="mt-1.5 font-medium text-[#111827]">{ph.caption}</p>
                      <p className="text-[11px] text-slate-500">
                        Captured by {ph.capturedBy} on {ph.capturedAt}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div className="space-y-2">
            <h4 className="text-[11.5px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" /> Audit Change Trail
            </h4>
            {asset.changeHistory.length === 0 ? (
              <p className="text-xs text-slate-400">Initial migration baseline — no post-migration edits.</p>
            ) : (
              asset.changeHistory.map((c) => (
                <div key={c.id} className="p-2.5 border border-slate-200 rounded-xl bg-slate-50">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>{c.user}</span>
                    <span>{c.timestamp}</span>
                  </div>
                  <p className="font-medium text-[#111827] mt-0.5">{c.action}</p>
                  {c.field && (
                    <p className="text-[11px] text-slate-600 mt-0.5 font-mono">
                      {c.field}: {c.oldValue} → {c.newValue}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/80 flex items-center gap-2">
        {onOpenTrace && (
          <button
            onClick={() => onOpenTrace(asset.id)}
            className="flex-1 px-3 py-2 bg-gradient-to-r from-[#74158C] to-[#AD008B] hover:opacity-95 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-opacity"
          >
            <GitBranch className="w-3.5 h-3.5" />
            Network Trace
          </button>
        )}
        {onOpenTopology && (
          <button
            onClick={() => onOpenTopology(asset.id)}
            className="flex-1 px-3 py-2 bg-white hover:bg-slate-100 text-[#111827] border border-slate-300 rounded-lg text-xs font-semibold transition-colors"
          >
            View Topology
          </button>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// TOAST CONTAINER
// ============================================================================
export const ToastContainer: React.FC<{
  toasts: { id: string; type: 'success' | 'warning' | 'error' | 'info'; title: string; message?: string }[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[1500] space-y-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => {
        const Icon =
          t.type === 'success'
            ? CheckCircle2
            : t.type === 'warning'
            ? AlertTriangle
            : t.type === 'error'
            ? XCircle
            : Info;
        const border =
          t.type === 'success'
            ? 'border-l-emerald-600'
            : t.type === 'warning'
            ? 'border-l-amber-500'
            : t.type === 'error'
            ? 'border-l-rose-600'
            : 'border-l-blue-600';
        const iconColor =
          t.type === 'success'
            ? 'text-emerald-600'
            : t.type === 'warning'
            ? 'text-amber-600'
            : t.type === 'error'
            ? 'text-rose-600'
            : 'text-blue-600';

        return (
          <div
            key={t.id}
            className={`pointer-events-auto bg-white/95 backdrop-blur-md border border-slate-200 border-l-4 ${border} rounded-xl p-3.5 shadow-elevated flex items-start gap-2.5`}
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-bold text-[#111827]">{t.title}</p>
              {t.message && <p className="text-[12px] text-slate-600 mt-0.5">{t.message}</p>}
            </div>
            <button
              onClick={() => onDismiss(t.id)}
              className="text-slate-400 hover:text-slate-600 p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
