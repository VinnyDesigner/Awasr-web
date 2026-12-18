import React, { useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Save, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, KpiCard, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { getAssetCenter } from '../../services/arcgisAdapter';

export const CapacityForecastingPage: React.FC = () => {
  const { assets, addScenario, currentUser, pushToast } = useAppStore();

  const [assetLayerFilter, setAssetLayerFilter] = useState<'ALL' | 'OLT' | 'FDH' | 'NAP'>('ALL');
  const [thresholdPct, setThresholdPct] = useState(80);
  const [annualLoadGrowthPct, setAnnualLoadGrowthPct] = useState(11);

  const portAssets = useMemo(() => {
    return assets
      .filter(
        (a) =>
          (a.assetType === 'OLT' || a.assetType === 'FDH' || a.assetType === 'NAP') &&
          a.totalCapacity !== undefined &&
          a.usedCapacity !== undefined &&
          (assetLayerFilter === 'ALL' || a.assetType === assetLayerFilter)
      )
      .map((a) => {
        const total = a.totalCapacity!;
        const used = a.usedCapacity!;
        const avail = total - used;
        const utilPct = Number(((used / total) * 100).toFixed(1));
        const proj12mUsed = Math.min(total, Math.round(used * (1 + annualLoadGrowthPct / 100)));
        const proj12mPct = Number(((proj12mUsed / total) * 100).toFixed(1));
        return {
          ...a,
          total,
          used,
          avail,
          utilPct,
          proj12mPct,
        };
      })
      .sort((a, b) => b.utilPct - a.utilPct);
  }, [assets, assetLayerFilter, annualLoadGrowthPct]);

  const totals = useMemo(() => {
    const totalPorts = portAssets.reduce((s, a) => s + a.total, 0);
    const usedPorts = portAssets.reduce((s, a) => s + a.used, 0);
    const availPorts = totalPorts - usedPorts;
    const utilPct = totalPorts ? Number(((usedPorts / totalPorts) * 100).toFixed(1)) : 0;
    const constrained = portAssets.filter((a) => a.utilPct >= thresholdPct);
    return { totalPorts, usedPorts, availPorts, utilPct, constrained };
  }, [portAssets, thresholdPct]);

  const trendData = useMemo(() => {
    const base = totals.utilPct;
    return [
      { quarter: 'Q1 2026', Utilization: Math.max(40, Number((base - 9.2).toFixed(1))) },
      { quarter: 'Q2 2026', Utilization: Math.max(45, Number((base - 6.1).toFixed(1))) },
      { quarter: 'Q3 2026', Utilization: Math.max(50, Number((base - 2.8).toFixed(1))) },
      { quarter: 'Q4 2026 (Now)', Utilization: base },
      { quarter: 'Q2 2027 (Proj)', Utilization: Math.min(99, Number((base + annualLoadGrowthPct * 0.48).toFixed(1))) },
      { quarter: 'Q4 2027 (Proj)', Utilization: Math.min(100, Number((base + annualLoadGrowthPct * 0.92).toFixed(1))) },
    ];
  }, [totals.utilPct, annualLoadGrowthPct]);

  const handleSave = () => {
    addScenario({
      id: `SCN-CP-${Date.now().toString().slice(-3)}`,
      module: 'capacity',
      name: `Capacity Assessment (${assetLayerFilter}, ${thresholdPct}% Threshold)`,
      governorate: 'All Governorates',
      wilayat: 'All',
      createdAt: '2026-12-17',
      createdBy: currentUser.name,
      status: 'Saved',
      summaryMetric: `${totals.usedPorts}/${totals.totalPorts} ports (${totals.utilPct}%) | ${totals.constrained.length} constrained`,
      notes: `Projected +${annualLoadGrowthPct}% annual port growth.`,
      parameters: { thresholdPct, annualLoadGrowthPct, constrainedCount: totals.constrained.length },
    });
    pushToast({ type: 'success', title: 'Capacity Assessment Saved' });
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Capacity Forecasting"
        subtitle="Monitor OLT, FDH, and NAP port occupancy, identify threshold-constrained assets, and project upgrade requirements."
        badge="Port & Chassis Capacity"
        actions={
          <button
            onClick={handleSave}
            className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> Save Capacity Assessment
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard label="Total Sampled Ports" value={totals.totalPorts.toLocaleString()} sublabel={`${portAssets.length} active OLT/FDH/NAP nodes`} accent="purple" />
        <KpiCard label="Occupied Ports" value={totals.usedPorts.toLocaleString()} trend={`${totals.utilPct}% utilized`} sublabel="Active optical ports" accent="teal" />
        <KpiCard label="Available Ports" value={totals.availPorts.toLocaleString()} sublabel="Total − Occupied (exact)" accent="blue" />
        <KpiCard
          label={`Constrained (>= ${thresholdPct}%)`}
          value={totals.constrained.length}
          sublabel="Assets requiring splitter/card upgrade"
          accent="amber"
          icon={<AlertTriangle className="w-4 h-4" />}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-6 space-y-4">
          {/* Controls + Utilization Chart */}
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1">
                {(['ALL', 'OLT', 'FDH', 'NAP'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setAssetLayerFilter(t)}
                    className={`px-2.5 py-1 rounded font-semibold border ${
                      assetLayerFilter === t ? 'bg-[#74158C] text-white border-[#74158C]' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5">
                  <span className="text-slate-600 font-medium">Threshold:</span>
                  <input
                    type="number"
                    min={50}
                    max={95}
                    value={thresholdPct}
                    onChange={(e) => setThresholdPct(Number(e.target.value))}
                    className="w-14 px-1.5 py-0.5 border border-slate-300 rounded font-mono"
                  />
                  %
                </label>
                <label className="flex items-center gap-1.5">
                  <span className="text-slate-600 font-medium">Growth:</span>
                  <input
                    type="number"
                    min={2}
                    max={25}
                    value={annualLoadGrowthPct}
                    onChange={(e) => setAnnualLoadGrowthPct(Number(e.target.value))}
                    className="w-14 px-1.5 py-0.5 border border-slate-300 rounded font-mono"
                  />
                  %/yr
                </label>
              </div>
            </div>

            <div className="h-56 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <XAxis dataKey="quarter" tick={{ fontSize: 10.5 }} />
                  <YAxis domain={[30, 100]} tick={{ fontSize: 10.5 }} unit="%" />
                  <Tooltip />
                  <ReferenceLine y={thresholdPct} stroke="#D97706" strokeDasharray="4 4" label="Threshold" />
                  <Line type="monotone" dataKey="Utilization" stroke="#74158C" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Constrained Assets Table */}
          <div className="bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-bold text-[#172033]">
              Port Utilization & Upgrade Queue
            </div>
            <div className="max-h-64 overflow-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0">
                  <tr>
                    <th className="px-3 py-2">Asset ID</th>
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2">Used / Total</th>
                    <th className="px-3 py-2">Avail</th>
                    <th className="px-3 py-2">Util %</th>
                    <th className="px-3 py-2">+12m Proj</th>
                    <th className="px-3 py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {portAssets.map((a) => (
                    <tr key={a.id} className={a.utilPct >= thresholdPct ? 'bg-amber-50/40' : ''}>
                      <td className="px-3 py-2 font-mono font-bold text-[#74158C]">{a.id}</td>
                      <td className="px-3 py-2">{a.assetType}</td>
                      <td className="px-3 py-2 font-mono">
                        {a.used} / {a.total}
                      </td>
                      <td className="px-3 py-2 font-mono">{a.avail}</td>
                      <td className="px-3 py-2 font-bold">{a.utilPct}%</td>
                      <td className="px-3 py-2 font-mono">{a.proj12mPct}%</td>
                      <td className="px-3 py-2">
                        <StatusBadge
                          status={a.utilPct >= thresholdPct ? 'Needs Correction' : 'Operational'}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[560px]">
          <OmanGisMap
            assets={portAssets}
            showHeatCircles={portAssets.map((a) => ({
              center: getAssetCenter(a),
              radius: 1400,
              intensity: a.utilPct / 100,
              label: `${a.id}: ${a.utilPct}% (${a.used}/${a.total} ports)`,
            }))}
            flyTo={{ center: [23.625, 58.24], zoom: 11, key: 'cap-map' }}
            showAllZoom={true}
          />
        </div>
      </div>
    </div>
  );
};
