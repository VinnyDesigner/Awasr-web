import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Send, Pentagon, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, KpiCard, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { GOVERNORATES, WILAYATS } from '../../data/omanGeography';
import { distanceMeters, getAssetCenter } from '../../services/arcgisAdapter';

export const NewAreaPlanningPage: React.FC = () => {
  const navigate = useNavigate();
  const { assets, addScenario, addWorkflow, scenarios, currentUser, pushToast } = useAppStore();

  const [projectName, setProjectName] = useState('Al Khoud Phase 7 West FTTH Extension');
  const [governorate, setGovernorate] = useState('Muscat');
  const [wilayat, setWilayat] = useState('Seeb');
  const [drawAoi, setDrawAoi] = useState(false);
  const [aoiPolygon, setAoiPolygon] = useState<[number, number][]>([
    [23.658, 58.162],
    [23.658, 58.192],
    [23.638, 58.192],
    [23.638, 58.162],
  ]);
  const [targetPremises, setTargetPremises] = useState(4200);
  const [takeUpPct, setTakeUpPct] = useState(68);
  const [splitterRatio, setSplitterRatio] = useState('1:16');
  const [showExistingInfra, setShowExistingInfra] = useState(true);

  const availableWilayats = useMemo(
    () => WILAYATS.filter((w) => w.governorate === governorate),
    [governorate]
  );

  const aoiCenter: [number, number] = useMemo(() => {
    const lat = aoiPolygon.reduce((s, p) => s + p[0], 0) / aoiPolygon.length;
    const lng = aoiPolygon.reduce((s, p) => s + p[1], 0) / aoiPolygon.length;
    return [lat, lng];
  }, [aoiPolygon]);

  const nearbyCore = useMemo(() => {
    return assets
      .filter((a) => a.assetType === 'POP' || a.assetType === 'OLT' || a.assetType === 'FDH')
      .map((a) => ({
        asset: a,
        distKm: Number((distanceMeters(aoiCenter, getAssetCenter(a)) / 1000).toFixed(2)),
      }))
      .sort((a, b) => a.distKm - b.distKm)
      .slice(0, 4);
  }, [assets, aoiCenter]);

  const proposedNaps = Math.ceil(targetPremises / 16);
  const proposedFdhs = Math.ceil(proposedNaps / 12);
  const estimatedFiberKm = Number((targetPremises * 0.0044).toFixed(1));

  const handleSaveScenario = () => {
    addScenario({
      id: `SCN-NA-${Date.now().toString().slice(-3)}`,
      module: 'new-area',
      name: projectName,
      governorate,
      wilayat,
      createdAt: '2026-12-17',
      createdBy: currentUser.name,
      status: 'Saved',
      summaryMetric: `${targetPremises.toLocaleString()} premises | ${estimatedFiberKm} km fiber`,
      notes: `Splitter ${splitterRatio}, ${takeUpPct}% target take-up, nearest node ${nearbyCore[0]?.asset.id}`,
      parameters: { targetPremises, takeUpPct, splitterRatio, proposedFdhs, proposedNaps },
    });
    pushToast({ type: 'success', title: 'New Area Scenario Saved', message: projectName });
  };

  const handleSubmitReview = () => {
    addWorkflow({
      id: `WF-2026-${Math.floor(300 + Math.random() * 600)}`,
      title: `New Area Rollout: ${projectName}`,
      group: 'Planning',
      category: 'New Network Rollout',
      status: 'Pending Review',
      priority: 'High',
      department: 'Strategic Network Planning',
      assignee: 'Amina Al-Kindi',
      requester: currentUser.name,
      dueDate: '2027-01-08',
      createdAt: '2026-12-17',
      projectId: 'PRJ-2026-024',
      governorate,
      wilayat,
      location: aoiCenter,
      stageIndex: 1,
      stages: ['Draft', 'Planning Assessment', 'Feasibility Review', 'Engineering Review', 'Approval', 'Implementation', 'Completion'],
      description: `Proposed new area rollout for ${targetPremises} premises in ${wilayat} using ${proposedFdhs} FDHs and ${proposedNaps} NAPs.`,
      comments: [],
      documents: [],
      history: [{ timestamp: '2026-12-17 16:20', actor: currentUser.name, action: 'Submitted new area scenario for planning review' }],
    });
    pushToast({ type: 'success', title: 'Submitted to Planning Workflows' });
    navigate('/workflows/planning');
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="New Area Planning"
        subtitle="Define rollout areas of interest, analyze premises density and nearby POP/OLT capacity, and generate illustrative FTTH layouts."
        badge="Green-Field / Infill Planning"
        actions={
          <>
            <button
              onClick={handleSaveScenario}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Save Scenario
            </button>
            <button
              onClick={handleSubmitReview}
              className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Submit for Review
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard label="Target Premises" value={targetPremises.toLocaleString()} sublabel={`${wilayat}, ${governorate}`} accent="purple" />
        <KpiCard label="Projected Connected" value={Math.round((targetPremises * takeUpPct) / 100).toLocaleString()} sublabel={`${takeUpPct}% take-up assumption`} accent="teal" />
        <KpiCard label="Proposed Access Nodes" value={`${proposedFdhs} FDH / ${proposedNaps} NAP`} sublabel={`Splitter ratio ${splitterRatio}`} accent="blue" />
        <KpiCard label="Est. Distribution Fiber" value={`${estimatedFiberKm} km`} sublabel="Illustrative planning model" accent="magenta" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3 text-xs">
            <h2 className="text-sm font-bold text-[#172033]">Project & Planning Assumptions</h2>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Project Name</label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Governorate</label>
                <select
                  value={governorate}
                  onChange={(e) => {
                    const g = e.target.value;
                    setGovernorate(g);
                    const govObj = GOVERNORATES.find((x) => x.name === g);
                    if (govObj) {
                      setWilayat(govObj.wilayats[0]);
                      setAoiPolygon([
                        [govObj.center[0] + 0.015, govObj.center[1] - 0.018],
                        [govObj.center[0] + 0.015, govObj.center[1] + 0.018],
                        [govObj.center[0] - 0.015, govObj.center[1] + 0.018],
                        [govObj.center[0] - 0.015, govObj.center[1] - 0.018],
                      ]);
                    }
                  }}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                >
                  {GOVERNORATES.map((g) => (
                    <option key={g.id} value={g.name}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Wilayat</label>
                <select
                  value={wilayat}
                  onChange={(e) => setWilayat(e.target.value)}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                >
                  {(availableWilayats.length ? availableWilayats.map((w) => w.name) : [wilayat]).map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Est. Premises</label>
                <input
                  type="number"
                  min={200}
                  max={25000}
                  step={100}
                  value={targetPremises}
                  onChange={(e) => setTargetPremises(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Take-up %</label>
                <input
                  type="number"
                  min={15}
                  max={95}
                  value={takeUpPct}
                  onChange={(e) => setTakeUpPct(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={showExistingInfra}
                  onChange={(e) => setShowExistingInfra(e.target.checked)}
                  className="accent-[#74158C]"
                />
                Overlay Existing POP / OLT / Fiber
              </label>
              <select
                value={splitterRatio}
                onChange={(e) => setSplitterRatio(e.target.value)}
                className="px-2 py-1 border border-slate-300 rounded bg-white"
              >
                <option value="1:8">1:8 Splitter</option>
                <option value="1:16">1:16 Splitter</option>
                <option value="1:32">1:32 Splitter</option>
              </select>
            </div>

            <button
              onClick={() => setDrawAoi((d) => !d)}
              className={`w-full py-2 rounded font-semibold flex items-center justify-center gap-1.5 border ${
                drawAoi
                  ? 'bg-[#AD008B] text-white border-[#AD008B]'
                  : 'bg-slate-50 border-slate-300 text-[#172033] hover:bg-slate-100'
              }`}
            >
              <Pentagon className="w-3.5 h-3.5" />
              {drawAoi ? 'Drawing AOI (Double-click map to finish)' : 'Redraw Area of Interest on Map'}
            </button>
          </div>

          {/* Nearby Existing POP/OLT Nodes */}
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-2 text-xs">
            <h3 className="font-bold text-[#172033]">Nearby Core & Aggregation Assets</h3>
            {nearbyCore.map(({ asset, distKm }) => (
              <div key={asset.id} className="p-2 border border-slate-200 rounded flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-[#74158C]">{asset.id}</span>
                  <div className="font-medium text-[#172033]">{asset.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-[#009CA6]">{distKm} km</div>
                  <div className="text-[10.5px] text-slate-500">
                    {asset.availableCapacity ?? '-'} {asset.capacityUnit} free
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Saved Scenarios */}
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-2 text-xs">
            <h3 className="font-bold text-[#172033]">Saved Planning Scenarios</h3>
            {scenarios
              .filter((s) => s.module === 'new-area')
              .map((s) => (
                <div key={s.id} className="p-2 bg-slate-50 border border-slate-200 rounded flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-[#172033]">{s.name}</div>
                    <div className="text-[11px] text-slate-500">{s.summaryMetric}</div>
                  </div>
                  <StatusBadge status={s.status} />
                </div>
              ))}
          </div>
        </div>

        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[600px] flex flex-col">
          <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
            <span className="font-bold text-[#172033]">Area of Interest & Proposed Layout Preview</span>
            <span className="text-emerald-700 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Nearest Feeder: {nearbyCore[0]?.asset.id} ({nearbyCore[0]?.distKm} km)
            </span>
          </div>
          <div className="flex-1">
            <OmanGisMap
              assets={showExistingInfra ? assets : []}
              interactionMode={drawAoi ? 'draw-polygon' : 'pan'}
              customPolygons={[
                {
                  id: 'new-area-aoi',
                  label: `${projectName} (AOI)`,
                  polygon: aoiPolygon,
                  color: '#AD008B',
                  fillOpacity: 0.22,
                  dashed: true,
                },
              ]}
              flyTo={{ center: aoiCenter, zoom: 13, key: governorate }}
              showAllZoom={true}
              onDrawComplete={(kind, coords) => {
                if (kind === 'polygon' && coords.length >= 3) {
                  setAoiPolygon(coords);
                  setDrawAoi(false);
                  pushToast({ type: 'success', title: 'Updated Planning AOI Polygon' });
                }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
