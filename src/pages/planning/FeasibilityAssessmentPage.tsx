import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, AlertTriangle, Printer, Send } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';

const INITIAL_CHECKS = [
  { id: 'CHK-1', domain: 'Existing Infrastructure', item: 'Upstream POP/OLT port capacity confirmed sufficient', passed: true },
  { id: 'CHK-2', domain: 'Route Accessibility', item: 'Road-aligned trenching corridor identified along municipal streets', passed: true },
  { id: 'CHK-3', domain: 'Utility Corridor', item: 'Joint utility RoW availability verified in NSDI GIS layer', passed: true },
  { id: 'CHK-4', domain: 'Terrain & Hydrology', item: 'No severe wadi / rocky escarpment crossing obstacles flagged', passed: true },
  { id: 'CHK-5', domain: 'Data Completeness', item: 'All adjacent NAP/chamber geometries verified in field', passed: false },
  { id: 'CHK-6', domain: 'Field Survey Required', item: 'Physical site survey WO scheduled prior to final civil tender', passed: true },
];

export const FeasibilityAssessmentPage: React.FC = () => {
  const navigate = useNavigate();
  const { projects, assets, addWorkflow, currentUser, pushToast } = useAppStore();

  const [selectedProjId, setSelectedProjId] = useState(projects[0]?.id || 'PRJ-2026-024');
  const [checks, setChecks] = useState(INITIAL_CHECKS);
  const [observations, setObservations] = useState(
    'Proposed corridor reuses 64% of existing Seeb HDPE duct bank (DCT-SEE-0032). 3 adjacent unverified NAPs (NAP-SEE-0188/191/192) require field verification via SRV-2026-0068 prior to civil release.'
  );

  const project = projects.find((p) => p.id === selectedProjId) || projects[0];
  const passedCount = checks.filter((c) => c.passed).length;
  const feasibilityOutcome =
    passedCount === checks.length
      ? 'Feasible (Ready for Design)'
      : passedCount >= 4
      ? 'Conditionally Feasible (Field Survey Required)'
      : 'Requires Remediation';

  const handleSubmitEngineering = () => {
    addWorkflow({
      id: `WF-2026-${Math.floor(700 + Math.random() * 250)}`,
      title: `Feasibility Review: ${project.name}`,
      group: 'Engineering',
      category: 'Design Approval',
      status: 'Pending Review',
      priority: 'High',
      department: 'FTTH Network Engineering',
      assignee: 'Tariq Al-Lawati',
      requester: currentUser.name,
      dueDate: '2026-12-29',
      createdAt: '2026-12-17',
      projectId: project.id,
      governorate: project.governorate,
      wilayat: project.wilayat,
      location: project.center,
      stageIndex: 1,
      stages: ['Design Submitted', 'Technical Review', 'Validation', 'Final Approval', 'Controlled GIS Update'],
      description: `Feasibility score ${passedCount}/${checks.length} checks passed (${feasibilityOutcome}). ${observations}`,
      comments: [],
      documents: [`Feasibility_${project.id}.pdf`],
      history: [{ timestamp: '2026-12-17 16:40', actor: currentUser.name, action: 'Submitted feasibility assessment for engineering review' }],
    });
    pushToast({ type: 'success', title: 'Submitted for Engineering Review' });
    navigate('/workflows/engineering');
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Feasibility Assessment"
        subtitle="Evaluate infrastructure availability, route accessibility, terrain, data readiness, and field survey requirements."
        badge="Technical Feasibility"
        actions={
          <>
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Generate Assessment Report
            </button>
            <button
              onClick={handleSubmitEngineering}
              className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Submit for Engineering Review
            </button>
          </>
        }
      />

      <div className="bg-amber-50 border border-amber-200 rounded-md px-4 py-2 text-xs text-amber-900 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>Synthetic Data Disclaimer:</strong> Feasibility indicators are computed from synthetic GIS
          demonstration datasets and do not represent certified physical construction or civil engineering sign-off.
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-6 space-y-4">
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 block">
                  Select Proposed Project
                </label>
                <select
                  value={selectedProjId}
                  onChange={(e) => setSelectedProjId(e.target.value)}
                  className="mt-1 px-2.5 py-1.5 border border-slate-300 rounded font-semibold text-[#172033] bg-white"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} — {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-slate-400 block">Assessment Result</span>
                <div className="mt-1">
                  <StatusBadge status={passedCount === checks.length ? 'Approved' : 'Feasibility'} size="md" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <span className="text-slate-500 block">Infra Reuse</span>
                <strong className="text-sm text-[#009CA6]">{project.infrastructureReusePct}%</strong>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <span className="text-slate-500 block">Coverage Potential</span>
                <strong className="text-sm text-[#172033]">{project.estimatedPremises.toLocaleString()} prem</strong>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <span className="text-slate-500 block">Checks Passed</span>
                <strong className="text-sm text-[#74158C]">
                  {passedCount} / {checks.length}
                </strong>
              </div>
            </div>
          </div>

          {/* Checklist */}
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-2.5 text-xs">
            <h2 className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
              <ClipboardCheck className="w-4 h-4 text-[#009CA6]" /> Engineering Feasibility Checklist
            </h2>
            {checks.map((chk) => (
              <label
                key={chk.id}
                className="flex items-start gap-2.5 p-2.5 rounded border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={chk.passed}
                  onChange={() =>
                    setChecks((prev) =>
                      prev.map((x) => (x.id === chk.id ? { ...x, passed: !x.passed } : x))
                    )
                  }
                  className="mt-0.5 accent-[#74158C]"
                />
                <div className="flex-1">
                  <span className="font-semibold text-[#74158C]">{chk.domain}:</span>{' '}
                  <span className="text-[#172033]">{chk.item}</span>
                </div>
              </label>
            ))}

            <div className="pt-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Engineering Observations & Survey Requirements
              </label>
              <textarea
                rows={3}
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded text-xs"
              />
            </div>
          </div>
        </div>

        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[540px]">
          <OmanGisMap
            assets={assets}
            customPolygons={[
              {
                id: project.id,
                label: `${project.id}: ${feasibilityOutcome}`,
                polygon: project.polygon,
                color: '#74158C',
                fillOpacity: 0.25,
                dashed: true,
              },
            ]}
            flyTo={{ center: project.center, zoom: 13, key: project.id }}
            showAllZoom={true}
          />
        </div>
      </div>
    </div>
  );
};
