import React, { useState } from 'react';
import { CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge, ApprovalTimeline } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';

export const PlanningWorkflowsPage: React.FC = () => {
  const { workflows, updateWorkflow, projects, scenarios, assets, currentUser, pushToast } = useAppStore();

  const planningWfs = workflows.filter((w) => w.group === 'Planning');
  const [selectedId, setSelectedId] = useState(planningWfs[0]?.id || '');
  const activeWf = planningWfs.find((w) => w.id === selectedId) || planningWfs[0];
  const linkedProject = projects.find((p) => p.id === activeWf?.projectId);

  const advanceStage = () => {
    if (!activeWf) return;
    const next = Math.min(activeWf.stages.length - 1, activeWf.stageIndex + 1);
    updateWorkflow(activeWf.id, {
      stageIndex: next,
      status: next === activeWf.stages.length - 1 ? 'Completed' : 'In Progress',
      history: [
        { timestamp: '2026-12-17 16:52', actor: currentUser.name, action: `Advanced to ${activeWf.stages[next]}` },
        ...activeWf.history,
      ],
    });
    pushToast({ type: 'success', title: `Stage Advanced: ${activeWf.stages[next]}` });
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Planning Workflows"
        subtitle="Manage New Network Rollout, Expansion Projects, and Site Selection workflows from Draft through Feasibility, Engineering Review, and Completion."
        badge="Planning Lifecycle"
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-4 space-y-3">
          {planningWfs.map((wf) => (
            <div
              key={wf.id}
              onClick={() => setSelectedId(wf.id)}
              className={`bg-white border rounded-md p-3.5 shadow-panel cursor-pointer text-xs ${
                activeWf?.id === wf.id ? 'border-[#74158C] ring-1 ring-[#74158C]/20' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#74158C]">{wf.id}</span>
                <StatusBadge status={wf.status} />
              </div>
              <div className="font-bold text-[#172033] text-[13px] mt-1">{wf.title}</div>
              <div className="text-slate-500 mt-1">
                {wf.category} • {wf.wilayat}, {wf.governorate}
              </div>
              <div className="mt-2 text-[11px] font-medium text-[#009CA6]">
                Stage: {wf.stages[wf.stageIndex]} ({wf.stageIndex + 1}/{wf.stages.length})
              </div>
            </div>
          ))}

          <div className="bg-white border border-slate-200 rounded-md p-3.5 shadow-panel text-xs space-y-2">
            <h3 className="font-bold text-[#172033]">Linked Planning Scenarios ({scenarios.length})</h3>
            {scenarios.slice(0, 3).map((s) => (
              <div key={s.id} className="p-2 bg-slate-50 border border-slate-200 rounded">
                <div className="font-semibold text-[#172033]">{s.name}</div>
                <div className="text-[11px] text-slate-500">{s.summaryMetric}</div>
              </div>
            ))}
          </div>
        </div>

        {activeWf && (
          <div className="xl:col-span-8 space-y-4">
            <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-[#74158C]">{activeWf.id}</span>
                  <h2 className="text-base font-bold text-[#172033]">{activeWf.title}</h2>
                  <p className="text-slate-500">
                    Assignee: {activeWf.assignee} • Project: {activeWf.projectId} • Target: {activeWf.dueDate}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateWorkflow(activeWf.id, { status: 'Returned' })}
                    className="px-3 py-1.5 border border-red-300 text-red-700 rounded font-semibold flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Return
                  </button>
                  <button
                    onClick={advanceStage}
                    className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded font-semibold flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Advance Stage <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <ApprovalTimeline
                stages={activeWf.stages}
                currentIndex={activeWf.stageIndex}
                returned={activeWf.status === 'Returned'}
              />

              <p className="p-3 bg-slate-50 border border-slate-200 rounded text-slate-700">
                {activeWf.description}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[380px]">
              <OmanGisMap
                assets={assets}
                customPolygons={
                  linkedProject
                    ? [
                        {
                          id: linkedProject.id,
                          label: `${linkedProject.id} Project Boundary`,
                          polygon: linkedProject.polygon,
                          color: '#74158C',
                          fillOpacity: 0.25,
                          dashed: true,
                        },
                      ]
                    : []
                }
                flyTo={{ center: activeWf.location, zoom: 13, key: activeWf.id }}
                showAllZoom={true}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
