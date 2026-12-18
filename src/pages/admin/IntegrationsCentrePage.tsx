import React, { useState } from 'react';
import { RefreshCw, PlugZap, CheckCircle2, AlertTriangle, Plus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge } from '../../components/ui/EnterpriseUI';

const GROUPS = ['All', 'OSS', 'BSS', 'Enterprise', 'External'] as const;

export const IntegrationsCentrePage: React.FC = () => {
  const { integrations, updateIntegration, addAuditLog, pushToast, currentUser } = useAppStore();

  const [groupFilter, setGroupFilter] = useState<(typeof GROUPS)[number]>('All');
  const [selectedId, setSelectedId] = useState(integrations[0]?.id || 'INT-OSS-01');
  const [newSrc, setNewSrc] = useState('');
  const [newTgt, setNewTgt] = useState('');

  const filtered = integrations.filter((i) => groupFilter === 'All' || i.group === groupFilter);
  const selected = integrations.find((i) => i.id === selectedId) || filtered[0] || integrations[0];

  const handleTestConnection = () => {
    addAuditLog({
      severity: 'INFO',
      category: 'Integration',
      actor: currentUser.name,
      message: `Tested simulated REST/Web Service handshake for ${selected.name} (200 OK)`,
      target: selected.id,
      latencyMs: 145,
    });
    pushToast({
      type: 'success',
      title: 'Mock Connection Test Passed (200 OK)',
      message: `${selected.endpoint} responded in 145 ms.`,
    });
  };

  const handleExecuteSync = () => {
    const added = Math.floor(12 + Math.random() * 64);
    updateIntegration(selected.id, {
      status: 'Connected',
      errorCount: 0,
      lastError: undefined,
      lastSync: '2026-12-17 17:02',
      recordsSynced: selected.recordsSynced + added,
    });
    addAuditLog({
      severity: 'INFO',
      category: 'Integration',
      actor: currentUser.name,
      message: `Executed demonstration sync for ${selected.name}: +${added} records reconciled`,
      target: selected.id,
      latencyMs: 380,
    });
    pushToast({
      type: 'success',
      title: 'Synchronization Completed (Simulated)',
      message: `${selected.name} synced +${added} records with 0 errors.`,
    });
  };

  const handleAddMapping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSrc.trim() || !newTgt.trim()) return;
    updateIntegration(selected.id, {
      mappings: [
        ...selected.mappings,
        { sourceField: newSrc.trim(), targetField: newTgt.trim(), transform: 'Direct Map' },
      ],
    });
    setNewSrc('');
    setNewTgt('');
    pushToast({ type: 'success', title: 'Field Mapping Added' });
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Enterprise Integration Centre"
        subtitle="Configure and monitor simulated OSS, BSS, Enterprise ERP/EDMS, and External Government NSDI / Satellite API adapters."
        badge="Open APIs & Integrations"
      />

      {/* Group Filter */}
      <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 rounded-md p-2 shadow-panel">
        {GROUPS.map((g) => (
          <button
            key={g}
            onClick={() => setGroupFilter(g)}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
              groupFilter === g ? 'bg-[#74158C] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {g === 'All' ? 'All Systems' : `${g} Systems`}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Integration Catalogue */}
        <div className="xl:col-span-5 space-y-2.5">
          {filtered.map((sys) => (
            <div
              key={sys.id}
              onClick={() => setSelectedId(sys.id)}
              className={`bg-white border rounded-md p-3.5 shadow-panel cursor-pointer text-xs ${
                selected.id === sys.id ? 'border-[#74158C] ring-1 ring-[#74158C]/20' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#74158C]">
                  {sys.group} • {sys.protocol}
                </span>
                <StatusBadge status={sys.status} />
              </div>
              <div className="font-bold text-[#172033] text-[13px] mt-1">{sys.name}</div>
              <div className="text-slate-500 mt-1 flex justify-between">
                <span>{sys.mode}</span>
                <span>{sys.recordsSynced.toLocaleString()} records • Last: {sys.lastSync.slice(11)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Selected Integration Configuration & Mapping */}
        {selected && (
          <div className="xl:col-span-7 bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-4 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#009CA6]">{selected.id}</span>
                  <StatusBadge status={selected.status} />
                </div>
                <h2 className="text-base font-bold text-[#172033] mt-1">{selected.name}</h2>
                <p className="text-slate-500">
                  {selected.category} • {selected.protocol} ({selected.mode})
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleTestConnection}
                  className="px-3 py-1.5 border border-slate-300 rounded font-semibold hover:bg-slate-50 flex items-center gap-1"
                >
                  <PlugZap className="w-3.5 h-3.5 text-[#009CA6]" /> Test Connection
                </button>
                <button
                  onClick={handleExecuteSync}
                  className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded font-semibold flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {selected.errorCount > 0 ? 'Retry Failed Sync' : 'Execute Sync'}
                </button>
              </div>
            </div>

            {selected.lastError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-red-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Last Execution Error ({selected.errorCount} failed):</strong> {selected.lastError}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mock Endpoint URL (No Credentials)</label>
                <input
                  type="text"
                  value={selected.endpoint}
                  onChange={(e) => updateIntegration(selected.id, { endpoint: e.target.value })}
                  className="w-full px-2.5 py-1.5 font-mono text-[11.5px] border border-slate-300 rounded bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">API Security Mode</label>
                <div className="px-2.5 py-1.5 border border-slate-200 rounded bg-slate-50 flex items-center gap-1.5 text-emerald-700 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" /> OAuth 2.0 Client Credentials + mTLS (Simulated)
                </div>
              </div>
            </div>

            {/* Field Mappings */}
            <div className="space-y-2">
              <h3 className="font-bold text-[#172033]">Source-to-GIS Data Mapping</h3>
              <div className="border border-slate-200 rounded overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="px-3 py-2">External Payload Field</th>
                      <th className="px-3 py-2">GIS Target Attribute</th>
                      <th className="px-3 py-2">Transform Rule</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selected.mappings.map((m, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-mono text-[#74158C]">{m.sourceField}</td>
                        <td className="px-3 py-2 font-mono font-semibold text-[#172033]">{m.targetField}</td>
                        <td className="px-3 py-2 text-slate-600">{m.transform}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form onSubmit={handleAddMapping} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newSrc}
                  onChange={(e) => setNewSrc(e.target.value)}
                  placeholder="Source JSON field..."
                  className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded font-mono"
                />
                <input
                  type="text"
                  value={newTgt}
                  onChange={(e) => setNewTgt(e.target.value)}
                  placeholder="GIS target field..."
                  className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded font-mono"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
