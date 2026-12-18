import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Map,
  Network,
  Compass,
  GitPullRequest,
  ClipboardCheck,
  ArrowRight,
  Activity,
  Server,
  Cable,
  Home as HomeIcon,
  CheckCircle2,
  Clock,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { GOVERNORATES, NATIONWIDE_TOTALS } from '../data/omanGeography';
import { OmanGisMap } from '../components/map/OmanGisMap';
import { KpiCard, StatusBadge } from '../components/ui/EnterpriseUI';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentUser,
    selectedGovernorate,
    setSelectedGovernorate,
    assets,
    projects,
    workflows,
    fieldAssignments,
    auditLogs,
    lastWorkspace,
    setSelectedAssetId,
  } = useAppStore();

  const activeGovData = useMemo(() => {
    if (selectedGovernorate === 'All') return null;
    return GOVERNORATES.find((g) => g.name === selectedGovernorate) || null;
  }, [selectedGovernorate]);

  const metrics = useMemo(() => {
    if (!activeGovData) return NATIONWIDE_TOTALS;
    return {
      totalFiberKm: activeGovData.totalFiberKm,
      backboneKm: activeGovData.backboneKm,
      accessFiberKm: activeGovData.accessFiberKm,
      pops: activeGovData.pops,
      olts: activeGovData.olts,
      fdhs: activeGovData.fdhs,
      naps: activeGovData.naps,
      premisesPassed: activeGovData.premisesPassed,
      serviceablePremises: activeGovData.serviceablePremises,
      connectedPremises: activeGovData.connectedPremises,
      activeProjects: activeGovData.activeProjects,
      openFieldAssignments: activeGovData.openFieldAssignments,
      completedFieldAssignments: activeGovData.completedFieldAssignments,
      dataQualityScore: activeGovData.dataQualityScore,
    };
  }, [activeGovData]);

  const pendingWorkflows = workflows.filter(
    (w) => w.status === 'Pending Review' || w.status === 'In Progress'
  );
  const recentGisChanges = auditLogs.filter((l) => l.category === 'GIS Edit').slice(0, 4);

  const mapFlyTo = useMemo(() => {
    if (!activeGovData) return { center: [21.95, 57.15] as [number, number], zoom: 6, key: 'all' };
    return { center: activeGovData.center, zoom: activeGovData.zoom, key: activeGovData.id };
  }, [activeGovData]);

  return (
    <div className="p-5 sm:p-6 max-w-[1600px] mx-auto space-y-5">
      {/* Modern Crystal Hero Operational Launchpad */}
      <div className="relative overflow-hidden bg-white/70 backdrop-blur-2xl border border-white/90 rounded-2xl p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_36px_-10px_rgba(15,23,42,0.09)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div
          className="absolute right-0 top-0 w-96 h-full opacity-40 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 85% 20%, rgba(0,156,166,0.14), transparent 55%), radial-gradient(circle at 55% 90%, rgba(173,0,139,0.1), transparent 55%)',
          }}
        />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-50 text-[#74158C] ring-1 ring-inset ring-purple-200">
              <Sparkles className="w-3 h-3" /> {currentUser.role}
            </span>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-[#009CA6] ring-1 ring-inset ring-teal-200">
              {selectedGovernorate === 'All' ? 'Nationwide (11 Governorates)' : `${selectedGovernorate} Governorate`}
            </span>
            <span className="text-[11px] text-slate-400">Demonstration Dataset</span>
          </div>
          <h1 className="text-[26px] sm:text-[28px] font-extrabold text-[#111827] mt-2 tracking-tight">
            Welcome back, {currentUser.name}
          </h1>
          <p className="text-[13.5px] text-slate-500 mt-1 max-w-2xl">
            Unified geospatial command center for Oman fiber infrastructure, expansion rollouts, pending
            engineering approvals, and field verification operations.
          </p>
        </div>

        {/* Modern Pill Primary Actions */}
        <div className="relative z-10 flex flex-wrap items-center gap-2">
          <button
            onClick={() => navigate('/gis/map')}
            className="px-4 py-2 bg-gradient-to-r from-[#74158C] to-[#AD008B] hover:opacity-95 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-sm shadow-[#74158C]/20 transition-all"
          >
            <Map className="w-3.5 h-3.5" /> Open GIS Workspace
          </button>
          <button
            onClick={() => navigate('/network/viewer')}
            className="px-4 py-2 bg-[#009CA6] hover:bg-[#008690] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Network className="w-3.5 h-3.5" /> Explore Network
          </button>
          <button
            onClick={() => navigate('/planning/new-area')}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-[#111827] border border-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <Compass className="w-3.5 h-3.5 text-[#74158C]" /> Network Planning
          </button>
          <button
            onClick={() => navigate('/workflows')}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-[#111827] border border-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <GitPullRequest className="w-3.5 h-3.5 text-[#AD008B]" /> Approvals ({pendingWorkflows.length})
          </button>
          <button
            onClick={() => navigate('/workflows/operations')}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-[#111827] border border-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <ClipboardCheck className="w-3.5 h-3.5 text-[#009CA6]" /> Field Ops
          </button>
        </div>
      </div>

      {/* KPI Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <KpiCard
          label="Total Fiber Network"
          value={`${metrics.totalFiberKm.toLocaleString()} km`}
          sublabel={`${metrics.backboneKm.toLocaleString()} km backbone • ${metrics.accessFiberKm.toLocaleString()} km access`}
          accent="purple"
          icon={<Cable className="w-4 h-4" />}
          onClick={() => navigate('/network/viewer')}
        />
        <KpiCard
          label="Premises Passed"
          value={metrics.premisesPassed.toLocaleString()}
          sublabel={`${metrics.serviceablePremises.toLocaleString()} serviceable`}
          accent="teal"
          icon={<HomeIcon className="w-4 h-4" />}
          onClick={() => navigate('/planning/coverage')}
        />
        <KpiCard
          label="Connected Premises"
          value={metrics.connectedPremises.toLocaleString()}
          trend={`${Math.round((metrics.connectedPremises / metrics.serviceablePremises) * 100)}% take-up`}
          sublabel="Active FTTH subscribers"
          accent="magenta"
          icon={<Activity className="w-4 h-4" />}
          onClick={() => navigate('/dashboards/executive')}
        />
        <KpiCard
          label="Active Access Nodes"
          value={`${metrics.pops} POPs`}
          sublabel={`${metrics.olts} OLTs • ${metrics.fdhs} FDHs • ${metrics.naps.toLocaleString()} NAPs`}
          accent="blue"
          icon={<Server className="w-4 h-4" />}
          onClick={() => navigate('/network/assets')}
        />
        <KpiCard
          label="Expansion & Field"
          value={`${metrics.activeProjects} Projects`}
          sublabel={`${metrics.openFieldAssignments} open / ${metrics.completedFieldAssignments} completed WO`}
          accent="amber"
          icon={<Clock className="w-4 h-4" />}
          onClick={() => navigate('/planning/expansion')}
        />
        <KpiCard
          label="GIS Data Quality"
          value={`${metrics.dataQualityScore}%`}
          trend="99.5%+ target accuracy"
          sublabel="Validated spatial & schema index"
          accent="green"
          icon={<CheckCircle2 className="w-4 h-4" />}
          onClick={() => navigate('/reports')}
        />
      </div>

      {/* Main Grid: Interactive Oman Overview Map + Governorate Coverage + Continue Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 card-fresh overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between">
            <div>
              <h2 className="text-[15.5px] font-bold text-[#111827]">
                Sultanate of Oman Telecommunications Overview
              </h2>
              <p className="text-[12px] text-slate-500">
                Click a governorate boundary or asset node to inspect regional FTTH coverage
              </p>
            </div>
            <button
              onClick={() => navigate('/gis/map')}
              className="text-xs font-semibold text-[#74158C] hover:text-[#AD008B] flex items-center gap-1 bg-purple-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              Launch Full Map <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-[410px]">
            <OmanGisMap
              assets={assets}
              flyTo={mapFlyTo}
              showGovernorateBoundaries={true}
              onSelectGovernorate={(gov) => setSelectedGovernorate(gov)}
              onSelectAsset={(asset) => {
                setSelectedAssetId(asset.id);
                navigate(`/gis/map?asset=${asset.id}`);
              }}
            />
          </div>
        </div>

        <div className="xl:col-span-5 flex flex-col gap-4">
          {/* Continue Recent Workspace */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#12172B]/90 via-[#1D274A]/88 to-[#4A1361]/85 backdrop-blur-xl border border-white/20 text-white rounded-2xl p-5 flex items-center justify-between gap-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_12px_32px_-8px_rgba(18,23,43,0.3)]">
            <div>
              <span className="text-[10.5px] uppercase tracking-wider text-[#00E5F2] font-bold">
                Continue Recent Workspace
              </span>
              <h3 className="text-[16px] font-bold mt-0.5">{lastWorkspace.title}</h3>
              <p className="text-[11.5px] text-slate-300">Last accessed {lastWorkspace.timestamp}</p>
            </div>
            <button
              onClick={() => navigate(lastWorkspace.route)}
              className="px-4 py-2 bg-[#009CA6] hover:bg-[#00b0bc] text-white text-xs font-semibold rounded-xl shrink-0 transition-colors shadow-sm"
            >
              Resume
            </button>
          </div>

          {/* Governorate Coverage */}
          <div className="card-fresh p-4.5 p-5 flex-1">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15.5px] font-bold text-[#111827]">
                Governorate Coverage Indicators
              </h2>
              {selectedGovernorate !== 'All' && (
                <button
                  onClick={() => setSelectedGovernorate('All')}
                  className="text-xs text-[#74158C] font-semibold hover:underline"
                >
                  Reset to All 11
                </button>
              )}
            </div>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {GOVERNORATES.map((gov) => {
                const covPct = Math.round((gov.serviceablePremises / gov.premisesPassed) * 100);
                const isSelected = selectedGovernorate === gov.name;
                return (
                  <button
                    key={gov.id}
                    onClick={() => setSelectedGovernorate(isSelected ? 'All' : gov.name)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-[#74158C] bg-purple-50/50 shadow-sm'
                        : 'border-slate-200/80 hover:bg-slate-50/80'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="font-semibold text-[#111827]">
                        {gov.name}{' '}
                        <span className="text-slate-400 font-normal">({gov.capital})</span>
                      </span>
                      <span className="font-mono text-xs font-bold text-[#009CA6] tabular-nums">
                        {gov.connectedPremises.toLocaleString()} connected • {covPct}%
                      </span>
                    </div>
                    <div className="mt-1.5 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#009CA6] via-[#74158C] to-[#AD008B] rounded-full transition-all duration-300"
                        style={{ width: `${covPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Operational Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Active Expansion Projects */}
        <div className="card-fresh p-4.5 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[14px] font-bold text-[#111827]">Active Expansion Projects</h3>
            <button
              onClick={() => navigate('/planning/expansion')}
              className="text-xs font-semibold text-[#74158C] hover:underline"
            >
              View all (24)
            </button>
          </div>
          <div className="space-y-2.5">
            {projects.slice(0, 3).map((p) => (
              <div
                key={p.id}
                onClick={() => navigate('/planning/expansion')}
                className="p-3 rounded-2xl bg-white/55 hover:bg-white/90 border border-white/80 hover:border-[#74158C]/35 cursor-pointer transition-all shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-[#74158C]">{p.id}</span>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-[12.5px] font-semibold text-[#111827] mt-1.5 truncate">{p.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {p.wilayat} • {p.estimatedPremises.toLocaleString()} premises • {p.progressPct}%
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Workflow Approvals */}
        <div className="card-fresh p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[14px] font-bold text-[#111827]">Pending Workflow Approvals</h3>
            <button
              onClick={() => navigate('/workflows')}
              className="text-xs font-semibold text-[#74158C] hover:underline"
            >
              Workflow Centre
            </button>
          </div>
          <div className="space-y-2.5">
            {pendingWorkflows.slice(0, 3).map((w) => (
              <div
                key={w.id}
                onClick={() =>
                  navigate(
                    w.group === 'Engineering'
                      ? '/workflows/engineering'
                      : w.group === 'Planning'
                      ? '/workflows/planning'
                      : '/workflows/operations'
                  )
                }
                className="p-3 rounded-2xl bg-white/55 hover:bg-white/90 border border-white/80 hover:border-[#74158C]/35 cursor-pointer transition-all shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-[#009CA6]">{w.id}</span>
                  <StatusBadge status={w.status} />
                </div>
                <p className="text-[12.5px] font-semibold text-[#111827] mt-1.5 truncate">{w.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {w.category} • Due {w.dueDate}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Field Activities */}
        <div className="card-fresh p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[14px] font-bold text-[#111827]">Recent Field Activities</h3>
            <button
              onClick={() => navigate('/workflows/operations')}
              className="text-xs font-semibold text-[#74158C] hover:underline"
            >
              Operations
            </button>
          </div>
          <div className="space-y-2.5">
            {fieldAssignments.slice(0, 3).map((fa) => (
              <div
                key={fa.id}
                onClick={() => navigate('/workflows/operations')}
                className="p-3 rounded-2xl bg-white/55 hover:bg-white/90 border border-white/80 hover:border-[#009CA6]/45 cursor-pointer transition-all shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-[#111827]">{fa.id}</span>
                  <StatusBadge status={fa.status} />
                </div>
                <p className="text-[12.5px] font-semibold text-[#111827] mt-1.5 truncate">{fa.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {fa.assignee} • {fa.mobileSyncStatus}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent GIS Changes */}
        <div className="card-fresh p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[14px] font-bold text-[#111827]">Recent GIS Changes</h3>
              <button
                onClick={() => navigate('/admin/monitoring')}
                className="text-xs font-semibold text-[#74158C] hover:underline"
              >
                Audit Logs
              </button>
            </div>
            <div className="space-y-2">
              {recentGisChanges.map((chg) => (
                <div key={chg.id} className="p-2.5 rounded-2xl bg-white/55 border border-white/80 text-[12px] shadow-sm">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-[#74158C]">{chg.actor}</span>
                    <span>{chg.timestamp.slice(5, 16)}</span>
                  </div>
                  <p className="text-[#111827] mt-0.5 line-clamp-2">{chg.message}</p>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={() => navigate('/preview-index')}
            className="w-full mt-3 py-2 px-3 bg-slate-100 hover:bg-slate-200/80 text-[#111827] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-[#74158C]" /> Browse All Workspaces
          </button>
        </div>
      </div>
    </div>
  );
};
