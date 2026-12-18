import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldCheck, FileText, GitCommit } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge, ApprovalTimeline } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';

export const EngineeringWorkflowsPage: React.FC = () => {
  const { workflows, updateWorkflow, assets, updateAsset, currentUser, pushToast } = useAppStore();

  const engWfs = workflows.filter((w) => w.group === 'Engineering');
  const [selectedId, setSelectedId] = useState(engWfs[0]?.id || '');
  const [compareMode, setCompareMode] = useState<'both' | 'existing' | 'proposed'>('both');
  const activeWf = engWfs.find((w) => w.id === selectedId) || engWfs[0];

  const displayAssets = assets.filter((a) => {
    if (compareMode === 'existing') return a.operationalStatus === 'Operational';
    if (compareMode === 'proposed') return a.operationalStatus === 'Planned' || a.id === activeWf?.assetId;
    return true;
  });

  const handleApproveAndUpdateGis = () => {
    if (!activeWf) return;
    const nextIdx = Math.min(activeWf.stages.length - 1, activeWf.stageIndex + 1);
    const isFinal = nextIdx === activeWf.stages.length - 1;
    updateWorkflow(activeWf.id, {
      stageIndex: nextIdx,
      status: isFinal ? 'Approved' : 'In Progress',
      history: [
        {
          timestamp: '2026-12-17 16:55',
          actor: currentUser.name,
          action: isFinal ? 'Final Approval & Controlled GIS Update Published' : `Approved stage: ${activeWf.stages[nextIdx]}`,
        },
        ...activeWf.history,
      ],
    });
    if (isFinal && activeWf.assetId) {
      updateAsset(activeWf.assetId, { verificationStatus: 'Verified', lifecycleStatus: 'Designed' });
    }
    pushToast({
      type: 'success',
      title: isFinal ? 'Controlled GIS Update Published' : 'Design Stage Approved',
      message: `${activeWf.id} -> ${activeWf.stages[nextIdx]}`,
    });
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Engineering Workflows"
        subtitle="Manage Design Approvals, Route Approvals, and GIS Change Management with topology validation and controlled enterprise GIS publication."
        badge="Design & Route Governance"
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-4 space-y-3">
          {engWfs.map((wf) => (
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
                {wf.category} • Asset: <span className="font-mono">{wf.assetId || wf.projectId}</span>
              </div>
            </div>
          ))}

          {activeWf && (
            <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel text-xs space-y-2.5">
              <h3 className="font-bold text-[#172033] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#009CA6]" /> Automated Design Validation
              </h3>
              <div className="p-2 bg-emerald-50 border border-emerald-200 rounded text-emerald-800">
                ✓ Optical splice loss budget within 28 dB GPON limit
              </div>
              <div className="p-2 bg-emerald-50 border border-emerald-200 rounded text-emerald-800">
                ✓ Road-corridor alignment & duct clash check passed
              </div>
              <div className="p-2 bg-amber-50 border border-amber-200 rounded text-amber-800">
                ! Linked field verification recommended for adjacent legacy NAPs
              </div>
            </div>
          )}
        </div>

        {activeWf && (
          <div className="xl:col-span-8 space-y-4">
            <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-[#74158C]">{activeWf.id} • Design v2.0</span>
                  <h2 className="text-base font-bold text-[#172033]">{activeWf.title}</h2>
                  <p className="text-slate-500">
                    Requester: {activeWf.requester} • Reviewer: {activeWf.assignee}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      updateWorkflow(activeWf.id, { status: 'Returned' });
                      pushToast({ type: 'warning', title: `${activeWf.id} Returned for Revision` });
                    }}
                    className="px-3 py-1.5 border border-red-300 text-red-700 rounded font-semibold flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Return for Revision
                  </button>
                  <button
                    onClick={handleApproveAndUpdateGis}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Advance
                  </button>
                </div>
              </div>

              <ApprovalTimeline
                stages={activeWf.stages}
                currentIndex={activeWf.stageIndex}
                returned={activeWf.status === 'Returned'}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                <span className="font-semibold text-[#172033]">Proposed vs Existing Network Map Comparison:</span>
                <div className="flex gap-1 bg-slate-100 p-0.5 rounded">
                  {(['both', 'existing', 'proposed'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setCompareMode(m)}
                      className={`px-2.5 py-1 rounded capitalize font-medium ${
                        compareMode === m ? 'bg-white text-[#74158C] shadow-sm font-semibold' : 'text-slate-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[340px]">
              <OmanGisMap
                assets={displayAssets}
                selectedAssetId={activeWf.assetId}
                flyTo={{ center: activeWf.location, zoom: 13, key: `${activeWf.id}-${compareMode}` }}
                showAllZoom={true}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-white border border-slate-200 rounded-md p-3.5 shadow-panel space-y-2">
                <h4 className="font-bold text-[#172033] flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#009CA6]" /> Design Artifacts
                </h4>
                {activeWf.documents.length === 0 ? (
                  <p className="text-slate-400">No attached design documents.</p>
                ) : (
                  activeWf.documents.map((d) => (
                    <div key={d} className="p-2 bg-slate-50 border border-slate-200 rounded font-medium">
                      {d}
                    </div>
                  ))
                )}
              </div>
              <div className="bg-white border border-slate-200 rounded-md p-3.5 shadow-panel space-y-2">
                <h4 className="font-bold text-[#172033] flex items-center gap-1.5">
                  <GitCommit className="w-3.5 h-3.5 text-[#74158C]" /> Approval Change History
                </h4>
                {activeWf.history.map((h, i) => (
                  <div key={i} className="p-2 bg-slate-50 border border-slate-200 rounded">
                    <div className="text-[11px] text-slate-500">
                      {h.actor} • {h.timestamp}
                    </div>
                    <div className="font-medium text-[#172033]">{h.action}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
