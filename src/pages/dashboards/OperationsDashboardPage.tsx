import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ClipboardCheck, CheckCircle2, Smartphone, ArrowUpRight } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, KpiCard, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { GOVERNORATES, NATIONWIDE_TOTALS } from '../../data/omanGeography';

const TEAM_WORKLOAD = [
  { team: 'Muscat North Crew A', Assigned: 16, Completed: 112 },
  { team: 'Batinah North Crew', Assigned: 10, Completed: 74 },
  { team: 'Dhofar Salalah Crew', Assigned: 8, Completed: 52 },
  { team: 'Interior Nizwa Crew', Assigned: 8, Completed: 44 },
  { team: 'Sharqiyah Sur Crew', Assigned: 6, Completed: 30 },
];

export const OperationsDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { fieldAssignments, assets } = useAppStore();

  const awaitingQa = fieldAssignments.filter((f) => f.status === 'Submitted for QA');
  const verifiedCount = assets.filter((a) => a.verificationStatus === 'Verified').length;
  const verifiedPct = Math.round((verifiedCount / assets.length) * 100);

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-5">
      <PageHeader
        title="Operations Dashboard"
        subtitle="Monitor field assignments, survey completion, mobile GIS synchronization, QA review backlog, and GIS data quality indicators."
        badge="Field Operations Intelligence"
        actions={
          <button
            onClick={() => navigate('/workflows/operations')}
            className="px-3.5 py-1.5 bg-[#009CA6] hover:bg-[#00828b] text-white rounded text-xs font-semibold flex items-center gap-1"
          >
            Open Field QA Queue <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Open Field Assignments"
          value={NATIONWIDE_TOTALS.openFieldAssignments}
          sublabel={`${awaitingQa.length} flagship submissions awaiting QA`}
          accent="amber"
          icon={<ClipboardCheck className="w-4 h-4" />}
          onClick={() => navigate('/workflows/operations')}
        />
        <KpiCard
          label="Completed Assignments"
          value={NATIONWIDE_TOTALS.completedFieldAssignments}
          trend="86.7% completion rate"
          sublabel="Verified & synced to GIS"
          accent="teal"
          icon={<CheckCircle2 className="w-4 h-4" />}
        />
        <KpiCard
          label="GIS Data Quality Score"
          value={`${NATIONWIDE_TOTALS.dataQualityScore}%`}
          sublabel={`${verifiedPct}% sample feature verification`}
          accent="green"
          onClick={() => navigate('/reports')}
        />
        <KpiCard
          label="Mobile GIS Sync Status"
          value="Online + Offline"
          sublabel={`${fieldAssignments.filter((f) => f.mobileSyncStatus === 'Offline Queued').length} offline-queued survey packs`}
          accent="purple"
          icon={<Smartphone className="w-4 h-4" />}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-md p-4 shadow-panel">
          <h2 className="text-sm font-bold text-[#172033] mb-1">Field Crew Workload & Regional Completion</h2>
          <p className="text-xs text-slate-500 mb-3">Open assignments vs completed verifications by regional team</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={TEAM_WORKLOAD}>
                <XAxis dataKey="team" tick={{ fontSize: 10.5 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Completed" fill="#009CA6" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Assigned" fill="#D97706" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[360px]">
          <OmanGisMap
            assets={assets}
            highlightAssetIds={fieldAssignments.map((f) => f.assetId)}
            flyTo={{ center: [23.635, 58.195], zoom: 12, key: 'ops-map' }}
            showAllZoom={true}
          />
        </div>
      </div>

      {/* Regional Completion + Submissions Awaiting QA */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel">
          <h3 className="text-sm font-bold text-[#172033] mb-3">Submissions Awaiting Office QA</h3>
          <div className="space-y-2.5 text-xs">
            {fieldAssignments.map((fa) => (
              <div
                key={fa.id}
                onClick={() => navigate('/workflows/operations')}
                className="p-3 border border-slate-200 rounded hover:border-[#009CA6] cursor-pointer flex items-center justify-between"
              >
                <div>
                  <span className="font-mono font-bold text-[#009CA6]">{fa.id}</span>
                  <div className="font-semibold text-[#172033] mt-0.5">{fa.title}</div>
                  <div className="text-slate-500">
                    {fa.assignee} • {fa.mobileSyncStatus} • Asset {fa.assetId}
                  </div>
                </div>
                <StatusBadge status={fa.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel">
          <h3 className="text-sm font-bold text-[#172033] mb-3">Governorate Field & Data Quality</h3>
          <div className="max-h-64 overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0">
                <tr>
                  <th className="px-3 py-2">Governorate</th>
                  <th className="px-3 py-2">Open WO</th>
                  <th className="px-3 py-2">Completed</th>
                  <th className="px-3 py-2">Quality Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {GOVERNORATES.map((g) => (
                  <tr key={g.id}>
                    <td className="px-3 py-2 font-semibold text-[#172033]">{g.name}</td>
                    <td className="px-3 py-2 font-mono text-amber-700">{g.openFieldAssignments}</td>
                    <td className="px-3 py-2 font-mono text-emerald-700">{g.completedFieldAssignments}</td>
                    <td className="px-3 py-2 font-mono font-bold">{g.dataQualityScore}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
