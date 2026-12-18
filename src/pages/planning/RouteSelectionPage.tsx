import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Route, CheckCircle2, Save, Send } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap, CustomPolylineOverlay } from '../../components/map/OmanGisMap';

interface RouteOption {
  id: string;
  name: string;
  color: string;
  dashed?: boolean;
  lengthKm: number;
  ductReusePct: number;
  newTrenchKm: number;
  illustrativeCostOMR: number;
  feasibility: 'High' | 'Medium' | 'Low';
  corridorNote: string;
  path: [number, number][];
}

const ROUTE_OPTIONS: RouteOption[] = [
  {
    id: 'OPT-A',
    name: 'Option A — Direct Residential Road Alignment',
    color: '#2563EB',
    lengthKm: 2.15,
    ductReusePct: 28,
    newTrenchKm: 1.55,
    illustrativeCostOMR: 49600,
    feasibility: 'Medium',
    corridorNote: 'Requires 1.55 km new municipal asphalt trenching permit.',
    path: [
      [23.6312, 58.2045],
      [23.638, 58.195],
      [23.645, 58.184],
      [23.652, 58.172],
    ],
  },
  {
    id: 'OPT-B',
    name: 'Option B — Sultan Qaboos Utility Corridor (Preferred)',
    color: '#009CA6',
    lengthKm: 2.4,
    ductReusePct: 72,
    newTrenchKm: 0.67,
    illustrativeCostOMR: 34200,
    feasibility: 'High',
    corridorNote: 'Reuses existing COR-SEE-001 HDPE sub-ducts; lowest capex & fastest permit.',
    path: [
      [23.6312, 58.2045],
      [23.635, 58.202],
      [23.643, 58.189],
      [23.651, 58.174],
      [23.652, 58.172],
    ],
  },
  {
    id: 'OPT-C',
    name: 'Option C — Northern Coastal Bypass',
    color: '#D97706',
    dashed: true,
    lengthKm: 2.88,
    ductReusePct: 45,
    newTrenchKm: 1.58,
    illustrativeCostOMR: 54100,
    feasibility: 'Low',
    corridorNote: 'Crosses high water-table coastal soil near Al Hail beach edge.',
    path: [
      [23.6312, 58.2045],
      [23.641, 58.201],
      [23.649, 58.19],
      [23.655, 58.178],
      [23.652, 58.172],
    ],
  },
];

export const RouteSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const { assets, addScenario, addWorkflow, currentUser, pushToast } = useAppStore();

  const [selectedOptId, setSelectedOptId] = useState('OPT-B');
  const [drawCustom, setDrawCustom] = useState(false);
  const [customRoute, setCustomRoute] = useState<[number, number][] | null>(null);
  const [customLengthKm, setCustomLengthKm] = useState<number>(0);

  const selectedOpt = ROUTE_OPTIONS.find((r) => r.id === selectedOptId) || ROUTE_OPTIONS[1];

  const overlays: CustomPolylineOverlay[] = [
    ...ROUTE_OPTIONS.map((r) => ({
      id: r.id,
      label: `${r.name} (${r.lengthKm} km)`,
      path: r.path,
      color: r.color,
      weight: r.id === selectedOptId ? 5.5 : 3,
      dashed: r.dashed,
    })),
    ...(customRoute
      ? [
          {
            id: 'CUSTOM',
            label: `Custom Drawn Route (${customLengthKm} km)`,
            path: customRoute,
            color: '#AD008B',
            weight: 4.5,
          },
        ]
      : []),
  ];

  const handleSave = () => {
    addScenario({
      id: `SCN-RT-${Date.now().toString().slice(-3)}`,
      module: 'routes',
      name: `Route Selection: ${selectedOpt.name}`,
      governorate: 'Muscat',
      wilayat: 'Seeb',
      createdAt: '2026-12-17',
      createdBy: currentUser.name,
      status: 'Saved',
      summaryMetric: `${selectedOpt.lengthKm} km | ${selectedOpt.ductReusePct}% reuse | ~${selectedOpt.illustrativeCostOMR.toLocaleString()} OMR`,
      notes: selectedOpt.corridorNote,
      parameters: {
        option: selectedOpt.id,
        lengthKm: selectedOpt.lengthKm,
        reusePct: selectedOpt.ductReusePct,
      },
    });
    pushToast({ type: 'success', title: 'Preferred Route Saved', message: selectedOpt.name });
  };

  const handleSubmitApproval = () => {
    addWorkflow({
      id: `WF-2026-${Math.floor(400 + Math.random() * 500)}`,
      title: `Route Corridor Approval: ${selectedOpt.name}`,
      group: 'Engineering',
      category: 'Route Approval',
      status: 'Pending Review',
      priority: 'High',
      department: 'FTTH Network Engineering',
      assignee: 'Tariq Al-Lawati',
      requester: currentUser.name,
      dueDate: '2026-12-26',
      createdAt: '2026-12-17',
      projectId: 'PRJ-2026-024',
      assetId: 'FBR-SEE-0094-PLN',
      governorate: 'Muscat',
      wilayat: 'Seeb',
      location: [23.643, 58.189],
      stageIndex: 1,
      stages: ['Design Submitted', 'Technical Review', 'Validation', 'Final Approval', 'Controlled GIS Update'],
      description: `Preferred route ${selectedOpt.id} (${selectedOpt.lengthKm} km, ${selectedOpt.ductReusePct}% duct reuse) submitted for engineering route approval.`,
      comments: [],
      documents: [],
      history: [{ timestamp: '2026-12-17 16:25', actor: currentUser.name, action: 'Submitted route approval' }],
    });
    pushToast({ type: 'success', title: 'Route Submitted to Engineering Workflows' });
    navigate('/workflows/engineering');
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Route Selection Analysis"
        subtitle="Evaluate road-aligned and utility-corridor fiber route alternatives using existing duct reuse and illustrative construction estimates."
        badge="Corridor & Route Optimization"
        actions={
          <>
            <button
              onClick={() => setDrawCustom((d) => !d)}
              className={`px-3 py-1.5 rounded text-xs font-semibold border ${
                drawCustom ? 'bg-[#AD008B] text-white border-[#AD008B]' : 'bg-white border-slate-300 text-slate-700'
              }`}
            >
              {drawCustom ? 'Double-click map to finish route' : 'Draw Custom Route'}
            </button>
            <button
              onClick={handleSave}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold hover:bg-slate-50 flex items-center gap-1"
            >
              <Save className="w-3.5 h-3.5" /> Save Route
            </button>
            <button
              onClick={handleSubmitApproval}
              className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" /> Submit Route Approval
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-5 space-y-3">
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#172033] flex items-center gap-1.5">
                <Route className="w-4 h-4 text-[#009CA6]" /> Route Alternatives (FDH-SEE-024 → Al Khoud Ph7)
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Costs shown are illustrative planning assumptions (OMR) for comparative demonstration only.
            </p>

            {ROUTE_OPTIONS.map((r) => {
              const active = r.id === selectedOptId;
              return (
                <div
                  key={r.id}
                  onClick={() => setSelectedOptId(r.id)}
                  className={`p-3 rounded-md border cursor-pointer transition-colors ${
                    active ? 'border-[#74158C] bg-purple-50/40' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: r.color }} />
                      <span className="font-bold text-[#172033]">{r.name}</span>
                    </div>
                    <StatusBadge
                      status={r.feasibility === 'High' ? 'Operational' : r.feasibility === 'Medium' ? 'Pending QA' : 'Returned'}
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-2 mt-2.5 text-[11.5px]">
                    <div className="bg-white p-1.5 rounded border border-slate-200">
                      <span className="text-slate-400 block">Length</span>
                      <strong>{r.lengthKm} km</strong>
                    </div>
                    <div className="bg-white p-1.5 rounded border border-slate-200">
                      <span className="text-slate-400 block">Duct Reuse</span>
                      <strong className="text-[#009CA6]">{r.ductReusePct}%</strong>
                    </div>
                    <div className="bg-white p-1.5 rounded border border-slate-200">
                      <span className="text-slate-400 block">New Trench</span>
                      <strong>{r.newTrenchKm} km</strong>
                    </div>
                    <div className="bg-white p-1.5 rounded border border-slate-200">
                      <span className="text-slate-400 block">Est. Cost</span>
                      <strong>{(r.illustrativeCostOMR / 1000).toFixed(1)}k OMR</strong>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-2">{r.corridorNote}</p>
                </div>
              );
            })}
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-md p-3.5 text-xs text-emerald-900 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong>Preferred Route Selected ({selectedOpt.id}):</strong> {selectedOpt.name}. Saves{' '}
              <strong>~{((49600 - selectedOpt.illustrativeCostOMR) / 1000).toFixed(1)}k OMR</strong> vs direct
              trenching by leveraging existing Seeb utility corridor.
            </div>
          </div>
        </div>

        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[560px]">
          <OmanGisMap
            assets={assets.filter((a) => a.wilayat === 'Seeb' || a.assetType === 'Utility Corridor')}
            customPolylines={overlays}
            interactionMode={drawCustom ? 'draw-line' : 'pan'}
            flyTo={{ center: [23.642, 58.188], zoom: 14, key: 'route-sel' }}
            showAllZoom={true}
            onDrawComplete={(kind, coords, lenKm) => {
              if (kind === 'line') {
                setCustomRoute(coords);
                setCustomLengthKm(lenKm);
                setDrawCustom(false);
                pushToast({ type: 'success', title: `Custom Route Drawn (${lenKm} km)` });
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};
