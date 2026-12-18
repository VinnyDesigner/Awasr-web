import React, { useMemo, useState } from 'react';
import {
  Plus,
  LayoutList,
  Kanban,
  CheckCircle2,
  RotateCcw,
  MessageSquare,
  FileText,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge, ApprovalTimeline } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { WorkflowCategory, WorkflowGroup, WorkflowItem } from '../../types/gis';

const STATUS_TABS = ['All', 'My Tasks', 'Pending Review', 'In Progress', 'Returned', 'Completed'] as const;

export const WorkflowCentrePage: React.FC = () => {
  const { workflows, updateWorkflow, addWorkflow, assets, currentUser, pushToast } = useAppStore();

  const [tab, setTab] = useState<(typeof STATUS_TABS)[number]>('All');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [selectedId, setSelectedId] = useState(workflows[0]?.id || 'WF-2026-0148');
  const [commentText, setCommentText] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<WorkflowCategory>('Design Approval');

  const filtered = useMemo(() => {
    return workflows.filter((w) => {
      if (tab === 'All') return true;
      if (tab === 'My Tasks') return w.assignee === currentUser.name;
      return w.status === tab;
    });
  }, [workflows, tab, currentUser.name]);

  const selected = workflows.find((w) => w.id === selectedId) || filtered[0] || workflows[0];

  const handleAction = (wf: WorkflowItem, action: 'approve' | 'return') => {
    if (action === 'approve') {
      const nextStage = Math.min(wf.stages.length - 1, wf.stageIndex + 1);
      const completed = nextStage === wf.stages.length - 1;
      updateWorkflow(wf.id, {
        stageIndex: nextStage,
        status: completed ? 'Completed' : 'Approved',
        history: [
          { timestamp: '2026-12-17 16:45', actor: currentUser.name, action: 'Approved and advanced stage' },
          ...wf.history,
        ],
      });
      pushToast({ type: 'success', title: `${wf.id} Approved` });
    } else {
      updateWorkflow(wf.id, {
        status: 'Returned',
        stageIndex: Math.max(0, wf.stageIndex - 1),
        history: [
          { timestamp: '2026-12-17 16:45', actor: currentUser.name, action: 'Returned for correction' },
          ...wf.history,
        ],
      });
      pushToast({ type: 'warning', title: `${wf.id} Returned for Correction` });
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !selected) return;
    updateWorkflow(selected.id, {
      comments: [
        ...selected.comments,
        {
          id: `CMT-${Date.now()}`,
          author: currentUser.name,
          role: currentUser.role,
          text: commentText.trim(),
          timestamp: '2026-12-17 16:48',
        },
      ],
    });
    setCommentText('');
  };

  const handleCreateWorkflow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const group: WorkflowGroup =
      newCategory === 'New Network Rollout' || newCategory === 'Expansion Project' || newCategory === 'Site Selection'
        ? 'Planning'
        : newCategory === 'Site Inspection' || newCategory === 'Infrastructure Verification' || newCategory === 'Survey Management'
        ? 'Operations'
        : 'Engineering';
    const id = `WF-2026-${Math.floor(800 + Math.random() * 190)}`;
    addWorkflow({
      id,
      title: newTitle.trim(),
      group,
      category: newCategory,
      status: 'Pending Review',
      priority: 'Medium',
      department: `${group} Department`,
      assignee: currentUser.name,
      requester: currentUser.name,
      dueDate: '2026-12-30',
      createdAt: '2026-12-17',
      projectId: 'PRJ-2026-024',
      governorate: 'Muscat',
      wilayat: 'Seeb',
      location: [23.635, 58.198],
      stageIndex: 0,
      stages: ['Initiated', 'Technical Review', 'QA Validation', 'Approved', 'Closed'],
      description: 'Created via Workflow Management Centre.',
      comments: [],
      documents: [],
      history: [{ timestamp: '2026-12-17 16:50', actor: currentUser.name, action: 'Workflow created' }],
    });
    setSelectedId(id);
    setNewTitle('');
    setShowCreate(false);
    pushToast({ type: 'success', title: `Workflow ${id} Created` });
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Workflow Management Centre"
        subtitle="Unified cross-department task and approval engine spanning all Planning, Engineering, and Operations workflow types."
        badge="Enterprise Workflow Hub"
        actions={
          <>
            <div className="flex bg-white border border-slate-300 rounded p-0.5 text-xs">
              <button
                onClick={() => setViewMode('list')}
                className={`px-2.5 py-1 rounded flex items-center gap-1 font-medium ${
                  viewMode === 'list' ? 'bg-[#74158C] text-white' : 'text-slate-600'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" /> List
              </button>
              <button
                onClick={() => setViewMode('kanban')}
                className={`px-2.5 py-1 rounded flex items-center gap-1 font-medium ${
                  viewMode === 'kanban' ? 'bg-[#74158C] text-white' : 'text-slate-600'
                }`}
              >
                <Kanban className="w-3.5 h-3.5" /> Kanban
              </button>
            </div>
            <button
              onClick={() => setShowCreate(true)}
              className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Create Workflow
            </button>
          </>
        }
      />

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 rounded-md p-2 shadow-panel">
        {STATUS_TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
              tab === t ? 'bg-[#74158C] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {(['Pending Review', 'In Progress', 'Returned', 'Approved'] as const).map((col) => {
            const colItems = workflows.filter((w) =>
              col === 'Approved' ? w.status === 'Approved' || w.status === 'Completed' : w.status === col
            );
            return (
              <div key={col} className="bg-white border border-slate-200 rounded-md p-3 shadow-panel space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#172033]">{col}</span>
                  <span className="text-xs font-mono font-bold text-[#74158C]">{colItems.length}</span>
                </div>
                {colItems.map((w) => (
                  <div
                    key={w.id}
                    onClick={() => {
                      setSelectedId(w.id);
                      setViewMode('list');
                    }}
                    className="p-2.5 rounded border border-slate-200 hover:border-[#74158C] cursor-pointer text-xs space-y-1 bg-slate-50/50"
                  >
                    <div className="flex justify-between">
                      <span className="font-mono font-bold text-[#009CA6]">{w.id}</span>
                      <StatusBadge status={w.priority} />
                    </div>
                    <div className="font-semibold text-[#172033]">{w.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {w.assignee} • Due {w.dueDate}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Workflow List */}
          <div className="xl:col-span-5 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden">
            <div className="divide-y divide-slate-100 max-h-[620px] overflow-y-auto">
              {filtered.map((w) => (
                <div
                  key={w.id}
                  onClick={() => setSelectedId(w.id)}
                  className={`p-3.5 cursor-pointer transition-colors text-xs ${
                    selected?.id === w.id ? 'bg-purple-50/60 border-l-4 border-l-[#74158C]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#74158C]">
                      {w.id} • {w.category}
                    </span>
                    <StatusBadge status={w.status} />
                  </div>
                  <div className="font-bold text-[#172033] mt-1 text-[13px]">{w.title}</div>
                  <div className="text-[11.5px] text-slate-500 mt-1 flex justify-between">
                    <span>Assignee: {w.assignee}</span>
                    <span>Due: {w.dueDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Workflow Detail + Timeline + Map */}
          {selected && (
            <div className="xl:col-span-7 bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-4 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#74158C]">{selected.id}</span>
                    <StatusBadge status={selected.status} />
                    <StatusBadge status={selected.priority} />
                  </div>
                  <h2 className="text-base font-bold text-[#172033] mt-1">{selected.title}</h2>
                  <p className="text-slate-500">
                    {selected.department} • Project {selected.projectId} • {selected.wilayat}, {selected.governorate}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAction(selected, 'return')}
                    className="px-3 py-1.5 border border-red-300 text-red-700 hover:bg-red-50 rounded font-semibold flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Return
                  </button>
                  <button
                    onClick={() => handleAction(selected, 'approve')}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Advance
                  </button>
                </div>
              </div>

              <ApprovalTimeline
                stages={selected.stages}
                currentIndex={selected.stageIndex}
                returned={selected.status === 'Returned'}
              />

              <p className="text-[12.5px] text-slate-700 bg-slate-50 p-3 rounded border border-slate-200">
                {selected.description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="h-44 border border-slate-200 rounded overflow-hidden">
                  <OmanGisMap
                    assets={assets}
                    selectedAssetId={selected.assetId}
                    flyTo={{ center: selected.location, zoom: 13, key: selected.id }}
                    showAllZoom={true}
                    showLegend={false}
                  />
                </div>
                <div className="space-y-2">
                  <div className="font-bold text-[#172033] flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-[#009CA6]" /> Supporting Documents
                  </div>
                  {selected.documents.length === 0 ? (
                    <p className="text-slate-400">No attached documents.</p>
                  ) : (
                    selected.documents.map((d) => (
                      <div key={d} className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded font-medium">
                        {d}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Comments & History */}
              <div className="border-t border-slate-200 pt-3 space-y-2">
                <div className="font-bold text-[#172033] flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[#74158C]" /> Review Comments ({selected.comments.length})
                </div>
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {selected.comments.map((c) => (
                    <div key={c.id} className="p-2 bg-slate-50 border border-slate-200 rounded">
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <strong className="text-[#172033]">
                          {c.author} ({c.role})
                        </strong>
                        <span>{c.timestamp}</span>
                      </div>
                      <p className="mt-0.5 text-slate-700">{c.text}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleAddComment} className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add review comment..."
                    className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                  <button type="submit" className="px-3 py-1.5 bg-[#74158C] text-white rounded font-semibold">
                    Post
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-[1200] bg-slate-900/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateWorkflow}
            className="bg-white border border-slate-200 rounded-md max-w-md w-full p-5 shadow-elevated space-y-4 text-xs"
          >
            <h3 className="text-base font-bold text-[#172033]">Create New GIS Workflow</h3>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Workflow Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Sohar FDH-014 Capacity Upgrade Review"
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Workflow Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as WorkflowCategory)}
                className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
              >
                <option>New Network Rollout</option>
                <option>Expansion Project</option>
                <option>Site Selection</option>
                <option>Design Approval</option>
                <option>Route Approval</option>
                <option>Change Management</option>
                <option>Site Inspection</option>
                <option>Infrastructure Verification</option>
                <option>Survey Management</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-3 py-1.5 border border-slate-300 rounded"
              >
                Cancel
              </button>
              <button type="submit" className="px-3.5 py-1.5 bg-[#74158C] text-white rounded font-semibold">
                Create Workflow
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
