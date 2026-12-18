import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { ArrowUpRight, Calendar, FileBarChart2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, KpiCard, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { GOVERNORATES, NATIONWIDE_TOTALS } from '../../data/omanGeography';

const GROWTH_TREND = [
  { quarter: 'Q1 2025', Passed: 142000, Serviceable: 106000, Connected: 76400 },
  { quarter: 'Q2 2025', Passed: 151800, Serviceable: 114200, Connected: 84100 },
  { quarter: 'Q3 2025', Passed: 162400, Serviceable: 123500, Connected: 91800 },
  { quarter: 'Q4 2025', Passed: 171900, Serviceable: 131400, Connected: 98500 },
  { quarter: 'Q2 2026', Passed: 179600, Serviceable: 137800, Connected: 104100 },
  { quarter: 'Q4 2026', Passed: 186400, Serviceable: 142800, Connected: 108650 },
];

export const ExecutiveDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { selectedGovernorate, setSelectedGovernorate, assets, projects } = useAppStore();
  const [dateRange, setDateRange] = useState('FY 2026 (Jan–Dec)');

  const activeGov = GOVERNORATES.find((g) => g.name === selectedGovernorate);
  const stats = activeGov || NATIONWIDE_TOTALS;

  const regionalChartData = useMemo(
    () =>
      GOVERNORATES.slice(0, 7).map((g) => ({
        name: g.name.replace('Ash Sharqiyah ', 'Sharq. ').replace('Al Batinah ', 'Batinah '),
        fullName: g.name,
        Passed: g.premisesPassed,
        Serviceable: g.serviceablePremises,
        Connected: g.connectedPremises,
      })),
    []
  );

  const covPct = ((stats.serviceablePremises / stats.premisesPassed) * 100).toFixed(1);
  const takeUpPct = ((stats.connectedPremises / stats.serviceablePremises) * 100).toFixed(1);

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-5">
      <PageHeader
        title="Executive Dashboard"
        subtitle="Boardroom view of AWASR nationwide FTTH footprint, premises conversion, governorate performance, and expansion delivery."
        badge="Executive Intelligence"
        actions={
          <>
            <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs">
              <Calendar className="w-3.5 h-3.5 text-[#74158C]" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="bg-transparent focus:outline-none font-medium"
              >
                <option>FY 2026 (Jan–Dec)</option>
                <option>Q4 2026</option>
                <option>Last 24 Months</option>
              </select>
            </div>
            <button
              onClick={() => navigate('/dashboards/engineering')}
              className="px-3 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1"
            >
              Drill to Engineering <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/reports')}
              className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 rounded text-xs font-semibold flex items-center gap-1"
            >
              <FileBarChart2 className="w-3.5 h-3.5 text-[#009CA6]" /> Executive Report
            </button>
          </>
        }
      />

      {/* Balanced 4-KPI Strategic Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Total Fiber Network"
          value={`${stats.totalFiberKm.toLocaleString()} km`}
          sublabel={`${stats.backboneKm.toLocaleString()} km backbone • ${stats.accessFiberKm.toLocaleString()} km access`}
          accent="purple"
        />
        <KpiCard
          label="Premises Passed"
          value={stats.premisesPassed.toLocaleString()}
          trend={`${covPct}% serviceable`}
          sublabel={`${stats.serviceablePremises.toLocaleString()} ready for activation`}
          accent="teal"
        />
        <KpiCard
          label="Connected Premises"
          value={stats.connectedPremises.toLocaleString()}
          trend={`${takeUpPct}% take-up`}
          sublabel="Active fiber broadband customers"
          accent="magenta"
        />
        <KpiCard
          label="Expansion & Quality"
          value={`${stats.activeProjects} Active Projects`}
          trend={`${stats.dataQualityScore}% GIS quality`}
          sublabel={`${stats.pops} POPs • ${stats.olts} OLTs`}
          accent="blue"
        />
      </div>

      {/* Map + Growth Trend */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#172033]">Oman Coverage Footprint</h2>
              <p className="text-xs text-slate-500">Click any governorate polygon to filter metrics</p>
            </div>
            {selectedGovernorate !== 'All' && (
              <button
                onClick={() => setSelectedGovernorate('All')}
                className="text-xs text-[#74158C] font-semibold hover:underline"
              >
                All Oman
              </button>
            )}
          </div>
          <div className="h-[360px]">
            <OmanGisMap
              assets={assets.filter(
                (a) => a.assetType === 'Backbone Route' || a.assetType === 'POP' || a.assetType === 'Coverage Area'
              )}
              showGovernorateBoundaries={true}
              flyTo={
                activeGov
                  ? { center: activeGov.center, zoom: activeGov.zoom, key: activeGov.id }
                  : { center: [21.95, 57.15], zoom: 6, key: 'exec-all' }
              }
              onSelectGovernorate={(gov) => setSelectedGovernorate(gov)}
            />
          </div>
        </div>

        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-md p-4 shadow-panel flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#172033]">Network Rollout & Subscriber Growth Trend</h2>
            <p className="text-xs text-slate-500 mb-3">
              Quarterly progression across Passed, Serviceable, and Connected premises ({dateRange})
            </p>
          </div>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={GROWTH_TREND}>
                <XAxis dataKey="quarter" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="Passed" stroke="#64748B" fill="#CBD5E1" fillOpacity={0.35} />
                <Area type="monotone" dataKey="Serviceable" stroke="#009CA6" fill="#009CA6" fillOpacity={0.22} />
                <Area type="monotone" dataKey="Connected" stroke="#74158C" fill="#74158C" fillOpacity={0.25} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Regional Comparison + Project Portfolio Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-md p-4 shadow-panel">
          <h2 className="text-sm font-bold text-[#172033] mb-1">Governorate-Level Performance Comparison</h2>
          <p className="text-xs text-slate-500 mb-3">Click a bar or select governorate above to drill down</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionalChartData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Passed" fill="#CBD5E1" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Serviceable" fill="#009CA6" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Connected" fill="#74158C" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-md p-4 shadow-panel">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-[#172033]">Strategic Expansion Portfolio</h2>
            <button
              onClick={() => navigate('/planning/expansion')}
              className="text-xs font-semibold text-[#74158C] hover:underline"
            >
              Open Portfolio
            </button>
          </div>
          <div className="space-y-2.5">
            {projects.slice(0, 4).map((p) => (
              <div key={p.id} className="p-2.5 border border-slate-200 rounded text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#74158C]">{p.id}</span>
                  <StatusBadge status={p.status} />
                </div>
                <div className="font-semibold text-[#172033] mt-1 truncate">{p.name}</div>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#009CA6] rounded-full" style={{ width: `${p.progressPct}%` }} />
                  </div>
                  <span className="font-mono font-semibold text-slate-600">{p.progressPct}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
