import React, { useMemo, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Save, TrendingUp, Info } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, KpiCard } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { GOVERNORATES, NATIONWIDE_TOTALS } from '../../data/omanGeography';

export const DemandForecastingPage: React.FC = () => {
  const { assets, addScenario, currentUser, pushToast } = useAppStore();

  const [horizon, setHorizon] = useState<12 | 24 | 36>(24);
  const [scenario, setScenario] = useState<'Low' | 'Base' | 'High'>('Base');
  const [premisesGrowthPct, setPremisesGrowthPct] = useState(8.5);
  const [takeUpRatePct, setTakeUpRatePct] = useState(74);

  const multiplier = scenario === 'Low' ? 0.78 : scenario === 'Base' ? 1.0 : 1.24;

  const forecastSeries = useMemo(() => {
    const months = horizon === 12 ? 4 : horizon === 24 ? 6 : 9;
    const baseConnected = NATIONWIDE_TOTALS.connectedPremises;
    return Array.from({ length: months + 1 }).map((_, idx) => {
      const m = idx * (horizon / months);
      const yrFactor = m / 12;
      const low = Math.round(baseConnected * (1 + 0.05 * yrFactor));
      const base = Math.round(baseConnected * (1 + (premisesGrowthPct / 100) * yrFactor * (takeUpRatePct / 74)));
      const high = Math.round(baseConnected * (1 + (premisesGrowthPct / 100) * 1.32 * yrFactor));
      return {
        period: m === 0 ? 'Current' : `+${Math.round(m)}m`,
        Low: low,
        Base: base,
        High: high,
      };
    });
  }, [horizon, premisesGrowthPct, takeUpRatePct]);

  const projectedEnd = useMemo(() => {
    const last = forecastSeries[forecastSeries.length - 1];
    return scenario === 'Low' ? last.Low : scenario === 'Base' ? last.Base : last.High;
  }, [forecastSeries, scenario]);

  const hotspots = useMemo(
    () =>
      GOVERNORATES.slice(0, 6).map((g, i) => ({
        center: g.center,
        radius: 18000,
        intensity: Math.min(0.95, (0.45 + (6 - i) * 0.08) * multiplier),
        label: `${g.name} Projected Demand Hotspot: +${Math.round(g.connectedPremises * 0.14 * multiplier).toLocaleString()} subs`,
      })),
    [multiplier]
  );

  const handleSave = () => {
    addScenario({
      id: `SCN-DM-${Date.now().toString().slice(-3)}`,
      module: 'demand',
      name: `${horizon}M ${scenario} Demand Forecast`,
      governorate: 'All Governorates',
      wilayat: 'All',
      createdAt: '2026-12-17',
      createdBy: currentUser.name,
      status: 'Saved',
      summaryMetric: `Projected ${projectedEnd.toLocaleString()} subscribers (+${(projectedEnd - NATIONWIDE_TOTALS.connectedPremises).toLocaleString()})`,
      notes: 'Illustrative demonstration demand model.',
      parameters: { horizon, scenario, premisesGrowthPct, takeUpRatePct },
    });
    pushToast({ type: 'success', title: 'Demand Forecast Scenario Saved' });
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Demand Forecasting"
        subtitle="Model 12, 24, and 36-month illustrative FTTH subscriber demand across Oman governorates under Low, Base, and High growth scenarios."
        badge="Spatial Demand Analytics"
        actions={
          <button
            onClick={handleSave}
            className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> Save Forecast Scenario
          </button>
        }
      />

      <div className="bg-amber-50 border border-amber-200 rounded-md px-4 py-2 text-xs text-amber-900 flex items-center gap-2">
        <Info className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>Demonstration Estimate Notice:</strong> All demand curves, growth rates, and regional hotspots
          are synthetic illustrative projections for proposal demonstration purposes.
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard label="Baseline Connected" value={NATIONWIDE_TOTALS.connectedPremises.toLocaleString()} sublabel="Current active premises" accent="purple" />
        <KpiCard
          label={`Projected (+${horizon} Months)`}
          value={projectedEnd.toLocaleString()}
          trend={`+${(projectedEnd - NATIONWIDE_TOTALS.connectedPremises).toLocaleString()} net adds`}
          sublabel={`${scenario} growth scenario`}
          accent="teal"
          icon={<TrendingUp className="w-4 h-4" />}
        />
        <KpiCard label="Growth Assumption" value={`${premisesGrowthPct}% / yr`} sublabel="New residential & SME plots" accent="blue" />
        <KpiCard label="Target Take-Up Rate" value={`${takeUpRatePct}%`} sublabel="Serviceable conversion" accent="magenta" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3 text-xs">
            <h2 className="text-sm font-bold text-[#172033]">Forecasting Controls</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Forecast Horizon</label>
                <div className="flex gap-1">
                  {([12, 24, 36] as const).map((h) => (
                    <button
                      key={h}
                      onClick={() => setHorizon(h)}
                      className={`flex-1 py-1.5 rounded font-semibold border ${
                        horizon === h ? 'bg-[#74158C] text-white border-[#74158C]' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      {h}M
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Growth Scenario</label>
                <div className="flex gap-1">
                  {(['Low', 'Base', 'High'] as const).map((sc) => (
                    <button
                      key={sc}
                      onClick={() => setScenario(sc)}
                      className={`flex-1 py-1.5 rounded font-semibold border ${
                        scenario === sc ? 'bg-[#009CA6] text-white border-[#009CA6]' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      {sc}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <span>Annual Premises Growth Rate</span>
                <span>{premisesGrowthPct}%</span>
              </div>
              <input
                type="range"
                min={2}
                max={20}
                step={0.5}
                value={premisesGrowthPct}
                onChange={(e) => setPremisesGrowthPct(Number(e.target.value))}
                className="w-full accent-[#74158C]"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <span>Target Penetration / Take-Up</span>
                <span>{takeUpRatePct}%</span>
              </div>
              <input
                type="range"
                min={45}
                max={92}
                step={1}
                value={takeUpRatePct}
                onChange={(e) => setTakeUpRatePct(Number(e.target.value))}
                className="w-full accent-[#009CA6]"
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel">
            <h3 className="text-sm font-bold text-[#172033] mb-2">Scenario Comparison Trajectory</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastSeries}>
                  <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="High" stroke="#AD008B" fill="#AD008B" fillOpacity={0.1} />
                  <Area type="monotone" dataKey="Base" stroke="#74158C" fill="#74158C" fillOpacity={0.18} />
                  <Area type="monotone" dataKey="Low" stroke="#009CA6" fill="#009CA6" fillOpacity={0.1} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[535px]">
          <OmanGisMap
            assets={assets.filter((a) => a.assetType === 'POP' || a.assetType === 'Backbone Route')}
            showHeatCircles={hotspots}
            flyTo={{ center: [22.2, 57.3], zoom: 6, key: 'demand-heat' }}
          />
        </div>
      </div>
    </div>
  );
};
