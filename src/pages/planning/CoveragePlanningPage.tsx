import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Save, Pentagon } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, KpiCard } from '../../components/ui/EnterpriseUI';
import { OmanGisMap, CustomPolygonOverlay } from '../../components/map/OmanGisMap';
import { GOVERNORATES, NATIONWIDE_TOTALS } from '../../data/omanGeography';

export const CoveragePlanningPage: React.FC = () => {
  const { assets, selectedGovernorate, addScenario, currentUser, pushToast } = useAppStore();

  const [drawProposed, setDrawProposed] = useState(false);
  const [proposedArea, setProposedArea] = useState<[number, number][]>([
    [23.658, 58.162],
    [23.658, 58.188],
    [23.641, 58.188],
    [23.641, 58.162],
  ]);
  const [proposedPremisesAdded, setProposedPremisesAdded] = useState(4200);
  const [showGaps, setShowGaps] = useState(true);

  const govStats = useMemo(() => {
    const list =
      selectedGovernorate === 'All'
        ? GOVERNORATES
        : GOVERNORATES.filter((g) => g.name === selectedGovernorate);
    return list.map((g) => ({
      name: g.name.replace('Ash Sharqiyah ', 'Sharq. ').replace('Al Batinah ', 'Batinah '),
      Passed: g.premisesPassed,
      Serviceable: g.serviceablePremises,
      Connected: g.connectedPremises,
      Gap: g.premisesPassed - g.serviceablePremises,
    }));
  }, [selectedGovernorate]);

  const serviceabilityPct = (
    (NATIONWIDE_TOTALS.serviceablePremises / NATIONWIDE_TOTALS.premisesPassed) *
    100
  ).toFixed(1);
  const projectedServiceable = NATIONWIDE_TOTALS.serviceablePremises + proposedPremisesAdded;

  const customPolygons: CustomPolygonOverlay[] = [
    {
      id: 'proposed-cov-1',
      label: `Proposed Coverage Expansion (+${proposedPremisesAdded.toLocaleString()} premises)`,
      polygon: proposedArea,
      color: '#74158C',
      fillOpacity: 0.25,
      dashed: true,
    },
  ];

  const handleSavePlan = () => {
    addScenario({
      id: `SCN-CV-${Date.now().toString().slice(-3)}`,
      module: 'coverage',
      name: `Coverage Expansion Plan (+${proposedPremisesAdded.toLocaleString()} premises)`,
      governorate: selectedGovernorate === 'All' ? 'Muscat' : selectedGovernorate,
      wilayat: 'Seeb',
      createdAt: '2026-12-17',
      createdBy: currentUser.name,
      status: 'Saved',
      summaryMetric: `Serviceable ${projectedServiceable.toLocaleString()} (${((projectedServiceable / NATIONWIDE_TOTALS.premisesPassed) * 100).toFixed(1)}%)`,
      notes: 'Closes priority coverage gap GAP-SEE-004.',
      parameters: { proposedPremisesAdded },
    });
    pushToast({ type: 'success', title: 'Coverage Plan Saved' });
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Coverage Planning"
        subtitle="Analyze existing FTTH service areas vs. coverage gaps, simulate proposed service polygons, and track premises conversion across Oman."
        badge="Coverage & Gap Analysis"
        actions={
          <>
            <button
              onClick={() => setDrawProposed((d) => !d)}
              className={`px-3 py-1.5 rounded text-xs font-semibold border flex items-center gap-1.5 ${
                drawProposed ? 'bg-[#AD008B] text-white border-[#AD008B]' : 'bg-white border-slate-300 text-slate-700'
              }`}
            >
              <Pentagon className="w-3.5 h-3.5" />
              {drawProposed ? 'Double-click map to set proposed area' : 'Draw Proposed Service Area'}
            </button>
            <button
              onClick={handleSavePlan}
              className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Save Coverage Plan
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard label="Premises Passed" value={NATIONWIDE_TOTALS.premisesPassed.toLocaleString()} sublabel="Nationwide footprint" accent="purple" />
        <KpiCard label="Serviceable Premises" value={NATIONWIDE_TOTALS.serviceablePremises.toLocaleString()} trend={`${serviceabilityPct}% coverage`} sublabel="Ready for drop activation" accent="teal" />
        <KpiCard label="Connected Premises" value={NATIONWIDE_TOTALS.connectedPremises.toLocaleString()} sublabel="76.1% take-up of serviceable" accent="blue" />
        <KpiCard
          label="Scenario Target Serviceable"
          value={projectedServiceable.toLocaleString()}
          trend={`+${proposedPremisesAdded.toLocaleString()} infill`}
          sublabel="Existing + Proposed Area"
          accent="magenta"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden flex flex-col h-[520px]">
          <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <span className="font-bold text-[#172033]">Existing vs Proposed Coverage Map</span>
              <span className="flex items-center gap-1 text-slate-600">
                <span className="w-2.5 h-2.5 bg-[#009CA6]/40 border border-[#009CA6] inline-block" /> Existing
              </span>
              <span className="flex items-center gap-1 text-slate-600">
                <span className="w-2.5 h-2.5 bg-[#74158C]/40 border border-dashed border-[#74158C] inline-block" /> Proposed
              </span>
              <label className="flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={showGaps} onChange={(e) => setShowGaps(e.target.checked)} className="accent-[#D97706]" />
                Show Gaps
              </label>
            </div>
          </div>
          <div className="flex-1">
            <OmanGisMap
              assets={assets.filter(
                (a) =>
                  a.assetType === 'Coverage Area' ||
                  (showGaps && a.assetType === 'Coverage Gap') ||
                  a.assetType === 'POP' ||
                  a.assetType === 'OLT'
              )}
              customPolygons={customPolygons}
              interactionMode={drawProposed ? 'draw-polygon' : 'pan'}
              flyTo={{ center: [23.625, 58.24], zoom: 11, key: 'cov-map' }}
              showAllZoom={true}
              onDrawComplete={(kind, coords, areaKm2) => {
                if (kind === 'polygon' && coords.length >= 3) {
                  setProposedArea(coords);
                  setProposedPremisesAdded(Math.max(400, Math.round(areaKm2 * 950)));
                  setDrawProposed(false);
                  pushToast({ type: 'success', title: 'Proposed Service Area Updated', message: `Estimated ${Math.round(areaKm2 * 950)} premises.` });
                }
              }}
            />
          </div>
        </div>

        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-md p-4 shadow-panel flex flex-col">
          <h2 className="text-sm font-bold text-[#172033] mb-1">Governorate Coverage Comparison</h2>
          <p className="text-xs text-slate-500 mb-3">Passed vs Serviceable vs Connected Premises</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={govStats} margin={{ top: 5, right: 10, left: 0, bottom: 25 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-22} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Passed" fill="#CBD5E1" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Serviceable" fill="#009CA6" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Connected" fill="#74158C" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-600">Current Unserviceable Gap (Passed − Serviceable)</span>
              <strong className="text-amber-700">
                {(NATIONWIDE_TOTALS.premisesPassed - NATIONWIDE_TOTALS.serviceablePremises).toLocaleString()} premises
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Proposed Infill Conversion</span>
              <strong className="text-[#74158C]">+{proposedPremisesAdded.toLocaleString()} premises</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
