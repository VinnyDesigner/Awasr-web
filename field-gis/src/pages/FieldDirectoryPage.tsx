import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FolderKanban,
  Home,
  Map as MapIcon,
  PlusCircle,
  RefreshCw,
  Route as RouteIcon,
  ShieldAlert,
  Smartphone,
  User,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';
import { GpsSimulatorMode } from '../services/deviceAdapters';

const MOBILE_SCREENS = [
  {
    code: 'M01',
    name: 'Enterprise SSO Login',
    route: '/login',
    icon: ShieldAlert,
    desc: 'AWASR SSO, MFA verification, error/expired & authorized offline continuation.',
  },
  {
    code: 'M02',
    name: 'Field Operations Home',
    route: '/home',
    icon: Home,
    desc: 'Daily launchpad, active work order, nearby Oman map, quick field actions.',
  },
  {
    code: 'M03',
    name: 'Assigned Tasks & Work Orders',
    route: '/tasks',
    icon: FolderKanban,
    desc: 'Searchable work orders, filters, detail drawer, Assigned → In Progress lifecycle.',
  },
  {
    code: 'M04',
    name: 'Mobile GIS Map Viewer',
    route: '/map',
    icon: MapIcon,
    desc: 'Full-viewport ArcGIS Oman map, GPS halo, clustering, asset bottom sheet.',
  },
  {
    code: 'M05',
    name: 'Asset Details & Verification',
    route: '/assets/NAP-SEE-0186',
    icon: CheckCircle2,
    desc: 'Existing vs captured GPS comparison, discrepancy reporting, QA submission.',
  },
  {
    code: 'M06',
    name: 'GPS Asset Capture (5-Step)',
    route: '/capture/asset',
    icon: PlusCircle,
    desc: 'Guided point/asset wizard with offline temporary local ID reconciliation.',
  },
  {
    code: 'M07',
    name: 'Field Survey & Inspection',
    route: '/surveys/SRV-2026-0068',
    icon: ClipboardCheck,
    desc: 'Conditional dynamic form, auto-save draft, returned-for-correction flow.',
  },
  {
    code: 'M08',
    name: 'As-Built Data Collection',
    route: '/capture/as-built',
    icon: RouteIcon,
    desc: 'Point/Line/Polygon geometry capture vs planned route comparison overlay.',
  },
  {
    code: 'M09',
    name: 'Geotagged Photo & Evidence',
    route: '/capture/evidence',
    icon: Camera,
    desc: 'Camera preview, file upload, explicit GPS source tags, batch staging.',
  },
  {
    code: 'M10',
    name: 'Offline Maps & Sync Centre',
    route: '/sync',
    icon: RefreshCw,
    desc: 'Downloadable Oman areas, sync queue, and local-vs-server conflict resolver.',
  },
];

const JOURNEYS = [
  { title: '1. Field Asset Verification', route: '/tasks', hint: 'Open WO-2026-0148 → Verify NAP-SEE-0186' },
  { title: '2. New Asset Capture', route: '/capture/asset', hint: '5-step GPS + temp local ID workflow' },
  { title: '3. Field Survey Inspection', route: '/surveys/SRV-2026-0068', hint: 'Conditional checklist + draft auto-save' },
  { title: '4. As-Built Network Collection', route: '/capture/as-built', hint: 'GPS track / tap route vs planned' },
  { title: '5. Offline Operations & Sync', route: '/sync', hint: 'Go offline, queue updates, reconnect & sync' },
  { title: '6. Returned Assignment Fix', route: '/tasks', hint: 'Filter "Returned for Correction" (WO-2026-0155)' },
  { title: '7. Synchronization Conflict', route: '/sync', hint: 'Open Conflicts tab → Resolve CNF-2026-011' },
];

export default function FieldDirectoryPage() {
  const navigate = useNavigate();
  const {
    isOnline,
    setOnline,
    gpsMode,
    setGpsMode,
    storageFullSim,
    setStorageFullSim,
    simulateSyncFailureNext,
    setSimulateSyncFailureNext,
    deviceFrameEnabled,
    setDeviceFrameEnabled,
  } = useFieldStore();

  return (
    <div className="p-4 space-y-4 pb-20">
      {/* Edge-State & Simulator Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-[#AD008B]" />
          <h2 className="text-[14.5px] font-bold text-[#172033]">
            Edge-State & Device Condition Simulator
          </h2>
        </div>
        <p className="text-[11.5px] text-slate-500">
          Toggle real-world field conditions to verify every mobile error, warning, and offline recovery state.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setOnline(!isOnline)}
            className={`min-h-[42px] px-3 py-2 rounded-xl text-[12px] font-bold border ${
              !isOnline
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            Network: {isOnline ? 'Online' : 'Offline Mode'}
          </button>

          <button
            type="button"
            onClick={() => setDeviceFrameEnabled(!deviceFrameEnabled)}
            className="min-h-[42px] px-3 py-2 rounded-xl text-[12px] font-bold border bg-slate-50 border-slate-200 text-[#172033] flex items-center justify-center gap-1.5"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#74158C]" />
            {deviceFrameEnabled ? '390×844 Frame ON' : 'Full Viewport'}
          </button>
        </div>

        <div>
          <label className="block text-[11.5px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-[#009CA6]" /> GNSS / GPS Condition
          </label>
          <select
            value={gpsMode}
            onChange={(e) => setGpsMode(e.target.value as GpsSimulatorMode)}
            className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-[12.5px] bg-white text-[#172033]"
          >
            <option value="device-or-sim">Device GPS (with Oman Fallback)</option>
            <option value="strong-sim">Simulated Strong GPS (±2.4 m)</option>
            <option value="poor-sim">Poor GPS Accuracy (±18.5 m Warning)</option>
            <option value="unavailable">GPS Signal Unavailable (Shielded)</option>
            <option value="denied">Location Permission Denied</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-3 pt-1 text-[12px] text-slate-700">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={storageFullSim}
              onChange={(e) => setStorageFullSim(e.target.checked)}
              className="rounded accent-[#D97706]"
            />
            Offline Storage Full
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={simulateSyncFailureNext}
              onChange={(e) => setSimulateSyncFailureNext(e.target.checked)}
              className="rounded accent-[#DC2626]"
            />
            Next Sync Partial Failure
          </label>
        </div>
      </div>

      {/* Screen Inventory M01-M10 */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2.5">
        <h2 className="text-[14.5px] font-bold text-[#172033]">
          Mobile Screen Navigation Index (M01–M10)
        </h2>
        <div className="space-y-2">
          {MOBILE_SCREENS.map((scr) => {
            const Icon = scr.icon;
            return (
              <button
                key={scr.code}
                type="button"
                onClick={() => navigate(scr.route)}
                className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-[#74158C] hover:bg-purple-50/30 transition-colors flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-[#74158C]/10 text-[#74158C] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold text-[#172033]">
                      {scr.code} — {scr.name}
                    </span>
                    <span className="text-[10.5px] font-mono text-slate-400">{scr.route}</span>
                  </div>
                  <p className="text-[11.5px] text-slate-500 mt-0.5">{scr.desc}</p>
                </div>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-[#009CA6] flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2.5">
              <User className="w-4 h-4 text-[#009CA6]" />
              <span className="text-[13px] font-bold text-[#172033]">
                Profile, Security & Audit Trail
              </span>
            </div>
            <span className="text-[10.5px] font-mono text-slate-400">/profile</span>
          </button>
        </div>
      </div>

      {/* End-to-End Field Journeys */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2.5">
        <h2 className="text-[14.5px] font-bold text-[#172033]">
          7 End-to-End Field Operations Journeys
        </h2>
        <div className="space-y-1.5">
          {JOURNEYS.map((j) => (
            <button
              key={j.title}
              type="button"
              onClick={() => navigate(j.route)}
              className="w-full text-left px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-colors"
            >
              <p className="text-[12.5px] font-bold text-[#74158C]">{j.title}</p>
              <p className="text-[11.5px] text-slate-600">{j.hint}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
