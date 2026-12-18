import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  HardDriveDownload,
  Play,
  Map,
  CheckSquare,
  FileSpreadsheet,
  Route,
  X,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';
import { FieldStatusPill } from '../components/MobileUI';
import { MobileOmanMap } from '../components/MobileOmanMap';
import { FieldWorkOrder } from '../contracts/sharedApiContract';

const STATUS_FILTERS = [
  'All',
  'Assigned',
  'In Progress',
  'Pending Sync',
  'Submitted',
  'Returned for Correction',
  'Completed',
] as const;

export const FieldTasksPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    workOrders,
    assets,
    startWorkOrder,
    saveWorkOrderProgress,
    pushToast,
  } = useFieldStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [activeWoId, setActiveWoId] = useState<string | null>(searchParams.get('open'));

  useEffect(() => {
    const q = searchParams.get('open');
    if (q) setActiveWoId(q);
  }, [searchParams]);

  const filtered = useMemo(() => {
    return workOrders.filter((w) => {
      if (statusFilter === 'Pending Sync' && w.syncStatus !== 'Pending Sync') return false;
      if (statusFilter !== 'All' && statusFilter !== 'Pending Sync' && w.businessStatus !== statusFilter)
        return false;
      if (priorityFilter !== 'All' && w.priority !== priorityFilter) return false;
      if (typeFilter !== 'All' && w.taskType !== typeFilter) return false;
      if (regionFilter !== 'All' && w.governorate !== regionFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          w.id.toLowerCase().includes(q) ||
          w.title.toLowerCase().includes(q) ||
          w.assetId.toLowerCase().includes(q) ||
          w.wilayat.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [workOrders, statusFilter, priorityFilter, typeFilter, regionFilter, search]);

  const activeWo: FieldWorkOrder | undefined = activeWoId
    ? workOrders.find((w) => w.id === activeWoId)
    : undefined;

  const openTaskWorkspace = (wo: FieldWorkOrder) => {
    if (wo.taskType === 'Field Survey' && wo.surveyId) {
      navigate(`/surveys/${wo.surveyId}`);
    } else if (wo.taskType === 'As-Built Collection') {
      navigate(`/capture/as-built?wo=${wo.id}&asset=${wo.assetId}`);
    } else {
      navigate(`/assets/${wo.assetId}`);
    }
  };

  return (
    <div className="p-3.5 pb-6 space-y-3">
      {/* Search + Compact Filter Selectors */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 space-y-2.5 shadow-sm">
        <div className="flex items-center gap-2 bg-slate-100 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search WO-2026-0148, NAP, Seeb..."
            className="flex-1 bg-transparent text-[13px] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-[11.5px]">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-semibold"
          >
            <option value="All">All Priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-semibold"
          >
            <option value="All">All Types</option>
            <option value="Infrastructure Verification">Verification</option>
            <option value="Field Survey">Survey</option>
            <option value="As-Built Collection">As-Built</option>
            <option value="Site Inspection">Inspection</option>
          </select>
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-semibold"
          >
            <option value="All">All Regions</option>
            <option value="Muscat">Muscat</option>
            <option value="Al Batinah North">Al Batinah</option>
            <option value="Dhofar">Dhofar</option>
          </select>
        </div>

        {/* Horizontal Scrollable Status Pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-[#74158C] text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Task Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center">
          <div className="text-sm font-bold text-[#172033]">No Assigned Tasks Match</div>
          <p className="text-xs text-slate-500 mt-1">Clear filters to view all active work orders.</p>
          <button
            onClick={() => {
              setStatusFilter('All');
              setPriorityFilter('All');
              setTypeFilter('All');
              setSearch('');
            }}
            className="mt-3 px-4 py-2 bg-[#74158C] text-white rounded-xl text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((wo) => (
            <div
              key={wo.id}
              onClick={() => setActiveWoId(wo.id)}
              className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm active:scale-[0.99] transition-transform cursor-pointer space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs font-extrabold text-[#74158C]">{wo.id}</span>
                  <FieldStatusPill status={wo.priority} />
                </div>
                <FieldStatusPill status={wo.businessStatus} />
              </div>

              <div className="text-[14.5px] font-bold text-[#172033] leading-snug">{wo.title}</div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-slate-500">
                <span>{wo.taskType}</span>
                <span className="font-mono font-semibold text-[#009CA6]">{wo.assetId}</span>
                <span className="flex items-center gap-0.5">
                  <MapPin className="w-3 h-3" /> {wo.wilayat}
                </span>
                <span className="flex items-center gap-0.5">
                  <Calendar className="w-3 h-3" /> {wo.dueDate}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 text-[11px]">
                <span
                  className={`flex items-center gap-1 font-semibold ${
                    wo.offlineAvailable ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  <HardDriveDownload className="w-3.5 h-3.5" />
                  {wo.offlineAvailable ? 'Offline Ready' : 'Online Only'}
                </span>
                <span className="font-bold text-slate-500">Sync: {wo.syncStatus}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL-HEIGHT TASK DETAIL BOTTOM SHEET */}
      {activeWo && (
        <div
          className="fixed sm:absolute inset-0 z-[720] bg-slate-900/55 flex items-end"
          onClick={() => setActiveWoId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full h-[90%] bg-white rounded-t-3xl flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-[#74158C]">{activeWo.id}</span>
                  <FieldStatusPill status={activeWo.businessStatus} />
                </div>
                <div className="text-[11px] text-slate-500">
                  Workflow {activeWo.workflowId} • Project {activeWo.projectId}
                </div>
              </div>
              <button
                onClick={() => setActiveWoId(null)}
                className="p-2 rounded-full bg-slate-100 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
              <h3 className="text-[17px] font-extrabold text-[#172033]">{activeWo.title}</h3>
              <p className="text-[13px] text-slate-600">{activeWo.description}</p>

              {activeWo.supervisorComments && (
                <div
                  className={`p-3 rounded-xl border flex items-start gap-2 ${
                    activeWo.businessStatus === 'Returned for Correction'
                      ? 'bg-rose-50 border-rose-200 text-rose-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Supervisor Note</div>
                    <p className="mt-0.5">{activeWo.supervisorComments}</p>
                  </div>
                </div>
              )}

              <div className="h-36 rounded-2xl overflow-hidden border border-slate-200">
                <MobileOmanMap
                  assets={assets}
                  selectedAssetId={activeWo.assetId}
                  center={activeWo.coordinates}
                  zoom={15}
                  compact={true}
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5">
                <div className="font-bold text-[#172033]">Required Activities</div>
                {activeWo.requiredActivities.map((act) => (
                  <div key={act} className="text-slate-700 flex items-start gap-1.5">
                    <span className="text-[#009CA6] font-bold">•</span> {act}
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5">
                <div className="font-bold text-[#172033]">Required Evidence</div>
                <div className="flex flex-wrap gap-1.5">
                  {activeWo.requiredEvidence.map((ev) => (
                    <span key={ev} className="px-2.5 py-1 rounded-full bg-white border border-slate-200 font-semibold">
                      {ev}
                    </span>
                  ))}
                </div>
              </div>

              {activeWo.supportingDocs.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-bold text-[#172033]">Supporting Documents</div>
                  {activeWo.supportingDocs.map((doc) => (
                    <div key={doc} className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-[#74158C]" /> {doc}
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                <div className="font-bold text-[#172033]">Workflow History</div>
                {activeWo.history.map((h, i) => (
                  <div key={i} className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10.5px] text-slate-400">
                      {h.actor} • {h.timestamp}
                    </div>
                    <div className="font-medium text-[#172033]">{h.action}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Sticky Sheet Actions */}
            <div className="p-3 pb-safe border-t border-slate-200 bg-white flex flex-wrap gap-2 shrink-0">
              <button
                onClick={() => {
                  setActiveWoId(null);
                  navigate(`/map?asset=${activeWo.assetId}`);
                }}
                className="min-h-[46px] px-3 rounded-xl border border-slate-300 text-xs font-bold flex items-center gap-1"
              >
                <Map className="w-4 h-4 text-[#009CA6]" /> Map
              </button>
              <button
                onClick={() => {
                  saveWorkOrderProgress(activeWo.id);
                  pushToast({ type: 'success', title: 'Task Progress Saved Locally' });
                }}
                className="min-h-[46px] px-3 rounded-xl border border-slate-300 text-xs font-bold"
              >
                Save Progress
              </button>
              {activeWo.businessStatus === 'Assigned' ? (
                <button
                  onClick={() => {
                    startWorkOrder(activeWo.id);
                    pushToast({
                      type: 'success',
                      title: `${activeWo.id} Started`,
                      message: 'Status transitioned from Assigned to In Progress.',
                    });
                  }}
                  className="flex-1 min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white text-sm font-bold flex items-center justify-center gap-1.5"
                >
                  <Play className="w-4 h-4" /> Start Task
                </button>
              ) : (
                <button
                  onClick={() => openTaskWorkspace(activeWo)}
                  className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#009CA6] text-white text-sm font-bold flex items-center justify-center gap-1.5"
                >
                  {activeWo.taskType === 'Field Survey' ? (
                    <FileSpreadsheet className="w-4 h-4" />
                  ) : activeWo.taskType === 'As-Built Collection' ? (
                    <Route className="w-4 h-4" />
                  ) : (
                    <CheckSquare className="w-4 h-4" />
                  )}
                  Continue Task
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
