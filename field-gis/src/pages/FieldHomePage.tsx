import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  Map,
  PlusSquare,
  FileSpreadsheet,
  RefreshCw,
  ArrowRight,
  HardDriveDownload,
  MapPin,
  AlertCircle,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';
import { FieldStatusPill } from '../components/MobileUI';
import { MobileOmanMap } from '../components/MobileOmanMap';

export const FieldHomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    engineerName,
    engineerId,
    operatingRegion,
    isOnline,
    syncQueue,
    workOrders,
    assets,
    offlinePacks,
    auditEvents,
    currentGps,
    runSynchronization,
    syncingNow,
  } = useFieldStore();

  const todayCount = workOrders.filter((w) => w.businessStatus !== 'Completed').length;
  const inProgressCount = workOrders.filter((w) => w.businessStatus === 'In Progress').length;
  const completedCount = workOrders.filter((w) => w.businessStatus === 'Completed').length;
  const highPriorityCount = workOrders.filter(
    (w) => (w.priority === 'High' || w.priority === 'Critical') && w.businessStatus !== 'Completed'
  ).length;

  const activeTask =
    workOrders.find((w) => w.businessStatus === 'In Progress') ||
    workOrders.find((w) => w.id === 'WO-2026-0148') ||
    workOrders[0];

  const downloadedPacks = offlinePacks.filter((p) => p.downloaded);
  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="p-3.5 pb-6 space-y-3.5">
      {/* Greeting & Region Header Card */}
      <div className="bg-gradient-to-br from-[#161C30] via-[#1E2745] to-[#3B1254] text-white rounded-2xl p-4 shadow-md">
        <div className="flex items-center justify-between text-[11px] text-slate-300">
          <span>{dateLabel}</span>
          <span className="font-semibold text-[#00E5F2]">{engineerId}</span>
        </div>
        <h2 className="text-[20px] font-extrabold mt-1 leading-tight">
          Hello, {engineerName}
        </h2>
        <div className="flex items-center justify-between mt-1.5 text-xs text-slate-200">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#00E5F2]" /> {operatingRegion}
          </span>
          <span className="font-bold text-amber-300">
            {syncQueue.length} pending sync
          </span>
        </div>

        {/* Compact Status Counters */}
        <div className="grid grid-cols-4 gap-2 mt-3.5 pt-3 border-t border-white/15 text-center">
          <button onClick={() => navigate('/tasks')} className="rounded-xl bg-white/10 py-2 px-1">
            <div className="text-lg font-extrabold tabular-nums">{todayCount}</div>
            <div className="text-[10px] text-slate-300">Assigned</div>
          </button>
          <button onClick={() => navigate('/tasks')} className="rounded-xl bg-white/10 py-2 px-1">
            <div className="text-lg font-extrabold text-[#00E5F2] tabular-nums">{inProgressCount}</div>
            <div className="text-[10px] text-slate-300">Active</div>
          </button>
          <button onClick={() => navigate('/tasks')} className="rounded-xl bg-white/10 py-2 px-1">
            <div className="text-lg font-extrabold text-emerald-300 tabular-nums">{completedCount}</div>
            <div className="text-[10px] text-slate-300">Done</div>
          </button>
          <button onClick={() => navigate('/tasks')} className="rounded-xl bg-white/10 py-2 px-1">
            <div className="text-lg font-extrabold text-amber-300 tabular-nums">{highPriorityCount}</div>
            <div className="text-[10px] text-slate-300">Priority</div>
          </button>
        </div>
      </div>

      {/* Continue Active Task */}
      {activeTask && (
        <div
          onClick={() => navigate(`/tasks?open=${activeTask.id}`)}
          className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm active:scale-[0.99] transition-transform cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#74158C]">
              Continue Active Task
            </span>
            <FieldStatusPill status={activeTask.businessStatus} />
          </div>
          <div className="font-bold text-[14.5px] text-[#172033] mt-1">{activeTask.title}</div>
          <div className="text-[12px] text-slate-500 mt-0.5">
            {activeTask.id} • Asset {activeTask.assetId} • Due {activeTask.dueDate}
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs font-bold text-[#009CA6]">
            <span>{activeTask.wilayat}, {activeTask.governorate}</span>
            <span className="flex items-center gap-1">
              Open Task <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      )}

      {/* Primary One-Handed Quick Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() => navigate('/tasks')}
          className="min-h-[52px] p-3 rounded-2xl bg-white border border-slate-200 flex items-center gap-2.5 text-left shadow-sm active:bg-slate-50"
        >
          <span className="w-9 h-9 rounded-xl bg-purple-50 text-[#74158C] flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5" />
          </span>
          <div>
            <div className="text-[13px] font-bold text-[#172033]">View My Tasks</div>
            <div className="text-[11px] text-slate-500">{todayCount} active orders</div>
          </div>
        </button>

        <button
          onClick={() => navigate('/map')}
          className="min-h-[52px] p-3 rounded-2xl bg-white border border-slate-200 flex items-center gap-2.5 text-left shadow-sm active:bg-slate-50"
        >
          <span className="w-9 h-9 rounded-xl bg-teal-50 text-[#009CA6] flex items-center justify-center shrink-0">
            <Map className="w-5 h-5" />
          </span>
          <div>
            <div className="text-[13px] font-bold text-[#172033]">Open Field Map</div>
            <div className="text-[11px] text-slate-500">Seeb GIS layers</div>
          </div>
        </button>

        <button
          onClick={() => navigate('/capture/asset')}
          className="min-h-[52px] p-3 rounded-2xl bg-white border border-slate-200 flex items-center gap-2.5 text-left shadow-sm active:bg-slate-50"
        >
          <span className="w-9 h-9 rounded-xl bg-pink-50 text-[#AD008B] flex items-center justify-center shrink-0">
            <PlusSquare className="w-5 h-5" />
          </span>
          <div>
            <div className="text-[13px] font-bold text-[#172033]">Capture Asset</div>
            <div className="text-[11px] text-slate-500">GPS-guided form</div>
          </div>
        </button>

        <button
          onClick={() => navigate('/surveys/SRV-2026-0068')}
          className="min-h-[52px] p-3 rounded-2xl bg-white border border-slate-200 flex items-center gap-2.5 text-left shadow-sm active:bg-slate-50"
        >
          <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </span>
          <div>
            <div className="text-[13px] font-bold text-[#172033]">Start Survey</div>
            <div className="text-[11px] text-slate-500">SRV-2026-0068</div>
          </div>
        </button>
      </div>

      {/* Synchronize Data Action Bar */}
      <button
        onClick={() => (syncQueue.length > 0 && isOnline ? void runSynchronization() : navigate('/sync'))}
        className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white font-bold text-[14px] flex items-center justify-between shadow-sm"
      >
        <span className="flex items-center gap-2">
          <RefreshCw className={`w-4 h-4 ${syncingNow ? 'animate-spin' : ''}`} />
          {syncingNow ? 'Synchronizing Field Queue...' : 'Synchronize Data'}
        </span>
        <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full">
          {syncQueue.length} pending
        </span>
      </button>

      {/* Compact Nearby Assigned Assets Map */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-3.5 py-2.5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-[13px] font-bold text-[#172033]">Nearby Assigned Assets (Seeb)</div>
            <div className="text-[11px] text-slate-500">Tap any asset or open full map</div>
          </div>
          <button
            onClick={() => navigate('/map')}
            className="text-xs font-bold text-[#74158C]"
          >
            Full Map
          </button>
        </div>
        <div className="h-44">
          <MobileOmanMap
            assets={assets}
            workOrders={workOrders}
            gpsPoint={
              currentGps.latitude && currentGps.longitude
                ? [currentGps.latitude, currentGps.longitude]
                : null
            }
            isOnline={isOnline}
            compact={true}
            zoom={13}
            onSelectAsset={(a) => navigate(`/assets/${a.id}`)}
          />
        </div>
      </div>

      {/* Offline Map Pack Availability */}
      <div
        onClick={() => navigate('/sync')}
        className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-teal-50 text-[#009CA6] flex items-center justify-center">
            <HardDriveDownload className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[13px] font-bold text-[#172033]">Offline Map Availability</div>
            <div className="text-[11.5px] text-slate-500">
              {downloadedPacks.length} area downloaded ({downloadedPacks[0]?.name || 'None'})
            </div>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-slate-400" />
      </div>

      {/* Recent Field Activity */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2">
        <div className="text-[13px] font-bold text-[#172033]">Recent Activity</div>
        {auditEvents.slice(0, 3).map((ev) => (
          <div key={ev.id} className="text-xs py-1.5 border-b border-slate-100 last:border-0">
            <div className="font-semibold text-[#172033]">{ev.action}</div>
            <div className="text-[11px] text-slate-500">{ev.timestamp}</div>
          </div>
        ))}
        <div className="pt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
          <AlertCircle className="w-3.5 h-3.5" /> Synthetic demonstration dataset
        </div>
      </div>
    </div>
  );
};
