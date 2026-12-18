import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sliders, RefreshCw, Save, Send } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';

interface CandidateArea {
  id: string;
  name: string;
  governorate: string;
  wilayat: string;
  demandScore: number; // 0-100
  gapScore: number; // 0-100
  proximityScore: number; // 0-100
  capacityScore: number; // 0-100
  costEfficiencyScore: number; // 0-100 (higher = lower capex per premise)
  center: [number, number];
  polygon: [number, number][];
}

const CANDIDATES: CandidateArea[] = [
  {
    id: 'CAND-SEE-01',
    name: 'Seeb Al Khoud Phase 7 Infill',
    governorate: 'Muscat',
    wilayat: 'Seeb',
    demandScore: 95,
    gapScore: 88,
    proximityScore: 92,
    capacityScore: 84,
    costEfficiencyScore: 89,
    center: [23.648, 58.178],
    polygon: [
      [23.658, 58.162],
      [23.658, 58.192],
      [23.638, 58.192],
      [23.638, 58.162],
    ],
  },
  {
    id: 'CAND-SOH-02',
    name: 'Sohar Falaj Al Qabail Corridor',
    governorate: 'Al Batinah North',
    wilayat: 'Sohar',
    demandScore: 86,
    gapScore: 82,
    proximityScore: 85,
    capacityScore: 78,
    costEfficiencyScore: 81,
    center: [24.385, 56.695],
    polygon: [
      [24.415, 56.665],
      [24.415, 56.715],
      [24.365, 56.715],
      [24.365, 56.665],
    ],
  },
  {
    id: 'CAND-AMR-03',
    name: 'Al Amerat Heights Phase 5',
    governorate: 'Muscat',
    wilayat: 'Al Amerat',
    demandScore: 84,
    gapScore: 91,
    proximityScore: 68,
    capacityScore: 86,
    costEfficiencyScore: 64,
    center: [23.503, 58.508],
    polygon: [
      [23.514, 58.492],
      [23.514, 58.526],
      [23.492, 58.526],
      [23.492, 58.492],
    ],
  },
  {
    id: 'CAND-SLL-04',
    name: 'Salalah Awqad South Extension',
    governorate: 'Dhofar',
    wilayat: 'Salalah',
    demandScore: 81,
    gapScore: 79,
    proximityScore: 76,
    capacityScore: 74,
    costEfficiencyScore: 75,
    center: [17.005, 54.028],
    polygon: [
      [17.018, 54.002],
      [17.018, 54.055],
      [16.988, 54.055],
      [16.988, 54.002],
    ],
  },
  {
    id: 'CAND-BRK-05',
    name: 'Barka Al Naseem Coastal Infill',
    governorate: 'Al Batinah South',
    wilayat: 'Barka',
    demandScore: 77,
    gapScore: 74,
    proximityScore: 79,
    capacityScore: 82,
    costEfficiencyScore: 78,
    center: [23.685, 57.905],
    polygon: [
      [23.698, 57.888],
      [23.698, 57.925],
      [23.672, 57.925],
      [23.672, 57.888],
    ],
  },
];

export const BuildoutPrioritizationPage: React.FC = () => {
  const navigate = useNavigate();
  const { assets, addScenario, addWorkflow, currentUser, pushToast } = useAppStore();

  const [weights, setWeights] = useState({
    demand: 35,
    gap: 25,
    proximity: 20,
    capacity: 10,
    cost: 10,
  });
  const [selectedCandId, setSelectedCandId] = useState(CANDIDATES[0].id);

  const totalWeight = weights.demand + weights.gap + weights.proximity + weights.capacity + weights.cost || 1;

  const ranked = useMemo(() => {
    return CANDIDATES.map((c) => {
      const score =
        (c.demandScore * weights.demand +
          c.gapScore * weights.gap +
          c.proximityScore * weights.proximity +
          c.capacityScore * weights.capacity +
          c.costEfficiencyScore * weights.cost) /
        totalWeight;
      return {
        ...c,
        weightedScore: Number(score.toFixed(1)),
      };
    }).sort((a, b) => b.weightedScore - a.weightedScore);
  }, [weights, totalWeight]);

  const selectedCand = ranked.find((c) => c.id === selectedCandId) || ranked[0];

  const handleSaveScenario = () => {
    addScenario({
      id: `SCN-PR-${Date.now().toString().slice(-3)}`,
      module: 'prioritization',
      name: `Prioritization Matrix (Top: ${ranked[0].wilayat})`,
      governorate: 'All Governorates',
      wilayat: ranked[0].wilayat,
      createdAt: '2026-12-17',
      createdBy: currentUser.name,
      status: 'Saved',
      summaryMetric: `#1 ${ranked[0].name} (${ranked[0].weightedScore})`,
      notes: `Weights D:${weights.demand} G:${weights.gap} P:${weights.proximity} C:${weights.capacity} Cost:${weights.cost}`,
      parameters: weights,
    });
    pushToast({ type: 'success', title: 'Prioritization Scenario Saved' });
  };

  const handleSubmitPlanning = () => {
    addWorkflow({
      id: `WF-2026-${Math.floor(600 + Math.random() * 350)}`,
      title: `Prioritized Build-out: ${selectedCand.name}`,
      group: 'Planning',
      category: 'New Network Rollout',
      status: 'Pending Review',
      priority: 'High',
      department: 'Strategic Network Planning',
      assignee: 'Amina Al-Kindi',
      requester: currentUser.name,
      dueDate: '2027-01-15',
      createdAt: '2026-12-17',
      projectId: 'PRJ-2026-024',
      governorate: selectedCand.governorate,
      wilayat: selectedCand.wilayat,
      location: selectedCand.center,
      stageIndex: 0,
      stages: ['Draft', 'Planning Assessment', 'Feasibility Review', 'Engineering Review', 'Approval', 'Implementation', 'Completion'],
      description: `Submitted from Spatial Decision-Support Matrix with composite priority score ${selectedCand.weightedScore}/100.`,
      comments: [],
      documents: [],
      history: [{ timestamp: '2026-12-17 16:35', actor: currentUser.name, action: 'Submitted prioritized candidate area' }],
    });
    pushToast({ type: 'success', title: 'Candidate Submitted to Planning Workflows' });
    navigate('/workflows/planning');
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Build-out Prioritization"
        subtitle="Spatial multi-criteria decision-support workspace weighting demand, coverage gaps, infrastructure proximity, capacity, and illustrative cost."
        badge="Spatial MCDA Ranking"
        actions={
          <>
            <button
              onClick={handleSaveScenario}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Save Scenario
            </button>
            <button
              onClick={handleSubmitPlanning}
              className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Submit {selectedCand.id} for Planning
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* LEFT: Configurable Criteria Weights + Formula */}
        <div className="xl:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-[#74158C]" /> Prioritization Criteria Weights
              </h2>
              <button
                onClick={() => {
                  setWeights({ demand: 35, gap: 25, proximity: 20, capacity: 10, cost: 10 });
                  pushToast({ type: 'info', title: 'Weights Reset to Standard Baseline' });
                }}
                className="text-[#009CA6] font-semibold flex items-center gap-1 hover:underline"
              >
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            </div>

            {(
              [
                ['demand', 'Demand Potential'],
                ['gap', 'Coverage Gap Severity'],
                ['proximity', 'Existing Infra Proximity'],
                ['capacity', 'Available OLT/POP Capacity'],
                ['cost', 'Cost Efficiency (Illustrative)'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <div className="flex justify-between font-medium text-slate-700 mb-1">
                  <span>{label}</span>
                  <span className="font-mono font-bold text-[#74158C]">
                    {weights[key]} ({Math.round((weights[key] / totalWeight) * 100)}%)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  step={5}
                  value={weights[key]}
                  onChange={(e) => setWeights((w) => ({ ...w, [key]: Number(e.target.value) }))}
                  className="w-full accent-[#74158C]"
                />
              </div>
            ))}

            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded font-mono text-[11px] text-slate-600">
              Score = Σ(Criterion_i × Weight_i) / {totalWeight}
            </div>
          </div>

          {/* Score Breakdown for Selected Candidate */}
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#172033]">Score Breakdown: {selectedCand.name}</h3>
              <span className="text-base font-extrabold text-[#74158C]">{selectedCand.weightedScore}</span>
            </div>
            {[
              ['Demand Potential', selectedCand.demandScore, weights.demand],
              ['Coverage Gap', selectedCand.gapScore, weights.gap],
              ['Infra Proximity', selectedCand.proximityScore, weights.proximity],
              ['Available Capacity', selectedCand.capacityScore, weights.capacity],
              ['Cost Efficiency', selectedCand.costEfficiencyScore, weights.cost],
            ].map(([lbl, raw, wt]) => (
              <div key={String(lbl)} className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0">
                <span className="text-slate-600">{lbl}</span>
                <span className="font-mono">
                  {raw}/100 × {Math.round((Number(wt) / totalWeight) * 100)}% ={' '}
                  <strong>{((Number(raw) * Number(wt)) / totalWeight).toFixed(1)}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Priority Map + Ranked Table */}
        <div className="xl:col-span-8 space-y-4">
          <div className="bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[340px]">
            <OmanGisMap
              assets={assets.filter((a) => a.assetType === 'POP' || a.assetType === 'Backbone Route')}
              customPolygons={ranked.map((c, idx) => ({
                id: c.id,
                label: `#${idx + 1} ${c.name} (Score ${c.weightedScore})`,
                polygon: c.polygon,
                color: idx === 0 ? '#74158C' : idx === 1 ? '#009CA6' : '#D97706',
                fillOpacity: c.id === selectedCand.id ? 0.38 : 0.18,
              }))}
              flyTo={{ center: selectedCand.center, zoom: 11, key: selectedCand.id }}
              showAllZoom={true}
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-bold text-[#172033]">
              Ranked Candidate Expansion Areas
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-3 py-2">Rank</th>
                  <th className="px-3 py-2">Candidate Area</th>
                  <th className="px-3 py-2">Governorate</th>
                  <th className="px-3 py-2">Demand</th>
                  <th className="px-3 py-2">Gap</th>
                  <th className="px-3 py-2">Prox.</th>
                  <th className="px-3 py-2">Score</th>
                  <th className="px-3 py-2">Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ranked.map((c, idx) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedCandId(c.id)}
                    className={`cursor-pointer hover:bg-purple-50/40 ${
                      selectedCand.id === c.id ? 'bg-purple-50/70' : ''
                    }`}
                  >
                    <td className="px-3 py-2 font-bold text-[#74158C]">#{idx + 1}</td>
                    <td className="px-3 py-2 font-semibold text-[#172033]">{c.name}</td>
                    <td className="px-3 py-2 text-slate-600">{c.governorate}</td>
                    <td className="px-3 py-2 font-mono">{c.demandScore}</td>
                    <td className="px-3 py-2 font-mono">{c.gapScore}</td>
                    <td className="px-3 py-2 font-mono">{c.proximityScore}</td>
                    <td className="px-3 py-2 font-mono font-bold text-[#172033]">{c.weightedScore}</td>
                    <td className="px-3 py-2">
                      <StatusBadge status={idx < 2 ? 'Approved' : idx < 4 ? 'Pending QA' : 'Draft'} />
                    </td>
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
