import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Compass, Layers } from 'lucide-react';
import { PageHeader } from '../components/ui/EnterpriseUI';
import { SCREEN_INVENTORY, END_TO_END_JOURNEYS } from '../data/rfpTraceability';

export const PreviewIndexPage: React.FC = () => {
  const navigate = useNavigate();
  const [moduleFilter, setModuleFilter] = useState('All');

  const modules = ['All', ...Array.from(new Set(SCREEN_INVENTORY.map((s) => s.module)))];
  const filtered = SCREEN_INVENTORY.filter((s) => moduleFilter === 'All' || s.module === moduleFilter);

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-5">
      <PageHeader
        title="Platform Module Directory & Workflows"
        subtitle="Direct navigation across all 30 enterprise GIS workspaces and 8 end-to-end operational workflows."
        badge="30 Workspaces Active"
      />

      {/* End-to-End User Journeys A-H */}
      <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3">
        <h2 className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-[#009CA6]" /> End-to-End Operational Workflows
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {END_TO_END_JOURNEYS.map((j) => (
            <button
              key={j.id}
              onClick={() => navigate(j.startRoute)}
              className="text-left p-3 rounded border border-slate-200 hover:border-[#74158C] hover:bg-purple-50/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#74158C]">Flow {j.id}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <div className="font-bold text-[13px] text-[#172033] mt-0.5">{j.title}</div>
              <div className="text-[11px] text-slate-500 mt-1">{j.steps.join(' → ')}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Screen Filter */}
      <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 rounded-md p-2 shadow-panel">
        {modules.map((m) => (
          <button
            key={m}
            onClick={() => setModuleFilter(m)}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
              moduleFilter === m ? 'bg-[#74158C] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Screen Inventory Table */}
      <div className="bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <span className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#74158C]" /> Complete Platform Workspaces ({filtered.length})
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-3 py-2.5">Workspace Name</th>
                <th className="px-3 py-2.5">Module</th>
                <th className="px-3 py-2.5">Route</th>
                <th className="px-3 py-2.5">Domain</th>
                <th className="px-3 py-2.5">Functional Capability</th>
                <th className="px-3 py-2.5 text-right">Launch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.route} className="hover:bg-purple-50/30">
                  <td className="px-3 py-2 font-semibold text-[#172033]">{s.name}</td>
                  <td className="px-3 py-2 text-slate-600">{s.module}</td>
                  <td className="px-3 py-2 font-mono text-[11px] text-[#009CA6]">{s.route}</td>
                  <td className="px-3 py-2 text-slate-600">{s.rfpRef}</td>
                  <td className="px-3 py-2 text-slate-600 max-w-md">{s.summary}</td>
                  <td className="px-3 py-2 text-right">
                    <button
                      onClick={() => navigate(s.route)}
                      className="px-2.5 py-1 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-[11px] font-semibold"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
