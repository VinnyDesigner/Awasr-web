import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, Save, Send } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, KpiCard, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { NATIONWIDE_TOTALS } from '../../data/omanGeography';

export const ExpansionPlanningPage: React.FC = () => {
  const navigate = useNavigate();
  const { projects, assets, addScenario, addWorkflow, currentUser, pushToast } = useAppStore();

  const [selectedProjId, setSelectedProjId] = useState(projects[0]?.id || 'PRJ-2026-024');
  const [phaseFilter, setPhaseFilter] = useState<'All' | 'Phase 1' | 'Phase 2' | 'Phase 3'>('All');

  const filteredProjects = projects.filter((p) => phaseFilter === 'All' || p.phase === phaseFilter);
  const selectedProj = projects.find((p) => p.id === selectedProjId) || projects[0];

  const totalProposedKm = projects.reduce((s, p) => s + p.proposedFiberKm, 0).toFixed(1);
  const totalEstPremises = projects.reduce((s, p) => s + p.estimatedPremises, 0);

  const handleSubmitExpansionWorkflow = () => {
    addWorkflow({
      id: `WF-2026-${Math.floor(500 + Math.random() * 400)}`,
      title: `Expansion Rollout Submission: ${selectedProj.name}`,
      group: 'Planning',
      category: 'Expansion Project',
      status: 'Pending Review',
      priority: 'High',
      department: 'Strategic Network Planning',
      assignee: 'Amina Al-Kindi',
      requester: currentUser.name,
      dueDate: selectedProj.targetDate,
      createdAt: '2026-12-17',
      projectId: selectedProj.id,
      governorate: selectedProj.governorate,
      wilayat: selectedProj.wilayat,
      location: selectedProj.center,
      stageIndex: 1,
      stages: ['Draft', 'Planning Assessment', 'Feasibility Review', 'Engineering Review', 'Approval', 'Implementation', 'Completion'],
      description: `Submitted ${selectedProj.id} (${selectedProj.proposedFiberKm} km fiber, ${selectedProj.estimatedPremises} premises).`,
      comments: [],
      documents: [],
      history: [{ timestamp: '2026-12-17 16:30', actor: currentUser.name, action: 'Submitted expansion plan' }],
    });
    pushToast({ type: 'success', title: 'Expansion Workflow Submitted', message: selectedProj.id });
    navigate('/workflows/planning');
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Network Expansion Planning"
        subtitle="Manage multi-phase FTTH expansion portfolio, proposed fiber routes, reuse assumptions, and rollout milestones."
        badge="Expansion Portfolio"
        actions={
          <>
            <button
              onClick={() => {
                addScenario({
                  id: `SCN-EX-${Date.now().toString().slice(-3)}`,
                  module: 'expansion',
                  name: `Expansion Plan: ${selectedProj.id}`,
                  governorate: selectedProj.governorate,
                  wilayat: selectedProj.wilayat,
                  createdAt: '2026-12-17',
                  createdBy: currentUser.name,
                  status: 'Saved',
                  summaryMetric: `${selectedProj.proposedFiberKm} km | ${selectedProj.estimatedPremises} premises`,
                  notes: `${selectedProj.phase} • ${selectedProj.infrastructureReusePct}% reuse`,
                  parameters: { projectId: selectedProj.id },
                });
                pushToast({ type: 'success', title: 'Expansion Plan Scenario Saved' });
              }}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Save Plan
            </button>
            <button
              onClick={handleSubmitExpansionWorkflow}
              className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Submit Expansion Workflow
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard label="Active Expansion Projects" value={NATIONWIDE_TOTALS.activeProjects} sublabel={`${projects.length} flagship programs detailed`} accent="purple" />
        <KpiCard label="Proposed Fiber (Flagship)" value={`${totalProposedKm} km`} sublabel="Planned feeder & distribution" accent="teal" />
        <KpiCard label="Est. New Premises" value={totalEstPremises.toLocaleString()} sublabel="Across 6 priority corridors" accent="blue" />
        <KpiCard label="Selected Project Reuse" value={`${selectedProj.infrastructureReusePct}%`} sublabel={`${selectedProj.id} duct reuse`} accent="magenta" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#74158C]" /> Expansion Portfolio
            </h2>
            <select
              value={phaseFilter}
              onChange={(e) => setPhaseFilter(e.target.value as typeof phaseFilter)}
              className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
            >
              <option value="All">All Phases</option>
              <option value="Phase 1">Phase 1</option>
              <option value="Phase 2">Phase 2</option>
              <option value="Phase 3">Phase 3</option>
            </select>
          </div>

          <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
            {filteredProjects.map((p) => (
              <div
                key={p.id}
                onClick={() => setSelectedProjId(p.id)}
                className={`p-3 rounded border cursor-pointer transition-colors text-xs ${
                  selectedProj.id === p.id ? 'border-[#74158C] bg-purple-50/40' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#74158C]">
                    {p.id} • {p.phase}
                  </span>
                  <StatusBadge status={p.status} />
                </div>
                <div className="font-bold text-[#172033] mt-1 text-[13px]">{p.name}</div>
                <div className="text-slate-500 mt-0.5">
                  {p.wilayat}, {p.governorate} • Lead: {p.leadEngineer}
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] bg-white p-2 rounded border border-slate-200">
                  <div>
                    <span className="text-slate-400 block">Fiber</span>
                    <strong>{p.proposedFiberKm} km</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Premises</span>
                    <strong>{p.estimatedPremises.toLocaleString()}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Reuse</span>
                    <strong className="text-[#009CA6]">{p.infrastructureReusePct}%</strong>
                  </div>
                </div>
                <div className="mt-2">
                  <div className="flex justify-between text-[10.5px] text-slate-500 mb-0.5">
                    <span>Milestone Progress</span>
                    <span>{p.progressPct}% (Target {p.targetDate})</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#74158C] rounded-full" style={{ width: `${p.progressPct}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[535px]">
          <OmanGisMap
            assets={assets}
            customPolygons={filteredProjects.map((p) => ({
              id: p.id,
              label: `${p.id}: ${p.name}`,
              polygon: p.polygon,
              color: p.id === selectedProj.id ? '#AD008B' : '#009CA6',
              fillOpacity: p.id === selectedProj.id ? 0.3 : 0.14,
              dashed: true,
            }))}
            flyTo={{ center: selectedProj.center, zoom: 12, key: selectedProj.id }}
            showAllZoom={true}
          />
        </div>
      </div>
    </div>
  );
};
