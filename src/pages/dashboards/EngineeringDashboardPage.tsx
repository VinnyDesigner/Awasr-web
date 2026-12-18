import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, KpiCard, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { GOVERNORATES, NATIONWIDE_TOTALS } from '../../data/omanGeography';

export const EngineeringDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { assets, projects, workflows, scenarios } = useAppStore();

  const totalProposedFiberKm = useMemo(
    () => Number(projects.reduce((s, p) => s + p.proposedFiberKm, 0).toFixed(1)),
    [projects]
  );

  const constrainedAssets = useMemo(
    () =>
      assets.filter(
        (a) =>
          a.totalCapacity &&
          a.usedCapacity !== undefined &&
          a.usedCapacity / a.totalCapacity >= 0.8
      ),
    [assets]
  );

  const engWorkflows = workflows.filter((w) => w.group === 'Engineering');

  const regionalEngData = GOVERNORATES.slice(0, 6).map((g) => ({
    name: g.name.replace('Ash Sharqiyah ', 'Sharq. ').replace('Al Batinah ', 'Batinah '),
    ExistingKm: g.totalFiberKm,
    GapPremisesK: Math.round((g.premisesPassed - g.serviceablePremises) / 100) / 10,
  }));

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-5">
      <PageHeader
        title="Engineering Dashboard"
        subtitle="Track existing vs. planned fiber length, coverage gaps, port capacity utilization, and design approval velocity."
        badge="Engineering Analytics"
        actions={
          <>
            <button
              onClick={() => navigate('/planning/capacity')}
              className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 rounded text-xs font-semibold flex items-center gap-1"
            >
              Capacity Planning <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/planning/routes')}
              className="px-3 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1"
            >
              Route Selection <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Existing Fiber Length"
          value={`${NATIONWIDE_TOTALS.totalFiberKm.toLocaleString()} km`}
          sublabel={`${NATIONWIDE_TOTALS.backboneKm} km backbone • ${NATIONWIDE_TOTALS.accessFiberKm} km access`}
          accent="purple"
          onClick={() => navigate('/network/viewer')}
        />
        <KpiCard
          label="Proposed Expansion Fiber"
          value={`${totalProposedFiberKm} km`}
          sublabel={`Across ${projects.length} flagship programs`}
          accent="teal"
          onClick={() => navigate('/planning/expansion')}
        />
        <KpiCard
          label="Constrained Nodes (>=80%)"
          value={constrainedAssets.length}
          sublabel="OLT / FDH / NAP upgrade candidates"
          accent="amber"
          onClick={() => navigate('/planning/capacity')}
        />
        <KpiCard
          label="Design Approvals & Scenarios"
          value={`${engWorkflows.length} Active / ${scenarios.length} Saved`}
          sublabel="Engineering review queue"
          accent="blue"
          onClick={() => navigate('/workflows/engineering')}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-md p-4 shadow-panel">
          <h2 className="text-sm font-bold text-[#172033] mb-1">
            Regional Fiber Footprint (km) vs. Coverage Gap (k premises)
          </h2>
          <p className="text-xs text-slate-500 mb-3">Drill down into Planning screens to close coverage gaps</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionalEngData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="ExistingKm" name="Existing Fiber (km)" fill="#74158C" radius={[2, 2, 0, 0]} />
                <Bar dataKey="GapPremisesK" name="Coverage Gap (k premises)" fill="#D97706" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[360px]">
          <OmanGisMap
            assets={assets.filter(
              (a) =>
                a.operationalStatus === 'Planned' ||
                a.assetType === 'Coverage Gap' ||
                a.assetType === 'POP' ||
                a.assetType === 'OLT'
            )}
            highlightAssetIds={constrainedAssets.map((a) => a.id)}
            flyTo={{ center: [23.62, 58.28], zoom: 10, key: 'eng-dash' }}
            showAllZoom={true}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Capacity-Constrained Assets */}
        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#172033]">Capacity-Constrained Assets</h3>
            <button
              onClick={() => navigate('/planning/capacity')}
              className="text-xs font-semibold text-[#74158C] hover:underline"
            >
              Full Capacity View
            </button>
          </div>
          <div className="space-y-2 text-xs">
            {constrainedAssets.map((a) => {
              const pct = Math.round(((a.usedCapacity || 0) / (a.totalCapacity || 1)) * 100);
              return (
                <div key={a.id} className="p-2.5 border border-slate-200 rounded flex items-center justify-between">
                  <div>
                    <span className="font-mono font-bold text-[#74158C]">{a.id}</span>
                    <div className="font-medium text-[#172033]">{a.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-amber-700">{pct}% utilized</div>
                    <div className="text-[11px] text-slate-500">
                      {a.usedCapacity}/{a.totalCapacity} {a.capacityUnit}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Design Approval Status */}
        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#172033]">Design & Route Approval Queue</h3>
            <button
              onClick={() => navigate('/workflows/engineering')}
              className="text-xs font-semibold text-[#74158C] hover:underline"
            >
              Engineering Workflows
            </button>
          </div>
          <div className="space-y-2 text-xs">
            {engWorkflows.map((w) => (
              <div key={w.id} className="p-2.5 border border-slate-200 rounded flex items-center justify-between">
                <div className="min-w-0 pr-2">
                  <span className="font-mono font-bold text-[#009CA6]">{w.id}</span>
                  <div className="font-medium text-[#172033] truncate">{w.title}</div>
                </div>
                <StatusBadge status={w.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
