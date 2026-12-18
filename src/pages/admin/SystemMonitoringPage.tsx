import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Download, RotateCcw, Server, Gauge } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge, ConfirmDialog } from '../../components/ui/EnterpriseUI';
import { exportToCSV } from '../../services/arcgisAdapter';

const API_ACTIVITY = [
  { hour: '06:00', Requests: 420 },
  { hour: '08:00', Requests: 1280 },
  { hour: '10:00', Requests: 2140 },
  { hour: '12:00', Requests: 1860 },
  { hour: '14:00', Requests: 2390 },
  { hour: '16:00', Requests: 1920 },
];

export const SystemMonitoringPage: React.FC = () => {
  const { auditLogs, resetDemoData, pushToast } = useAppStore();

  const [severityFilter, setSeverityFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((l) => {
      if (severityFilter !== 'All' && l.severity !== severityFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          l.actor.toLowerCase().includes(q) ||
          l.message.toLowerCase().includes(q) ||
          (l.target || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [auditLogs, severityFilter, search]);

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="System Monitoring & Audit Logs"
        subtitle="Simulated platform service health, performance benchmark indicators, API telemetry, and searchable security/GIS audit logs."
        badge="Platform Telemetry & Audit"
        actions={
          <>
            <button
              onClick={() => {
                exportToCSV('awasr_audit_logs.csv', filteredLogs);
                pushToast({ type: 'success', title: 'Audit Records Exported (CSV)' });
              }}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export Audit Logs
            </button>
            <button
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-semibold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Demonstration Data
            </button>
          </>
        }
      />

      {/* Service Health + RFP Performance Targets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-[#74158C]" /> Performance Targets vs. Simulated Telemetry
            </h2>
            <span className="text-[11px] text-slate-400">Simulated Demonstration Values</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { metric: 'Map Rendering', target: '< 3.0 seconds', simVal: '1.14 s (Sim)', pct: 38 },
              { metric: 'Search Results', target: '< 2.0 seconds', simVal: '0.42 s (Sim)', pct: 21 },
              { metric: 'Data Updates', target: '< 5.0 seconds', simVal: '1.68 s (Sim)', pct: 34 },
            ].map((p) => (
              <div key={p.metric} className="p-3 rounded border border-slate-200 bg-slate-50">
                <div className="font-semibold text-[#172033]">{p.metric}</div>
                <div className="text-lg font-extrabold text-[#009CA6] mt-1">{p.simVal}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Target SLA: {p.target}</div>
                <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${p.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
            {[
              ['Web GIS Portal', 'Healthy (Sim)'],
              ['ArcGIS UN Service', 'Standby / Demo'],
              ['Integration Bus', 'Connected'],
              ['Enterprise Geodatabase', 'Healthy (Sim)'],
            ].map(([svc, st]) => (
              <div key={svc} className="p-2.5 border border-slate-200 rounded flex items-center justify-between">
                <span className="font-medium text-[#172033] flex items-center gap-1">
                  <Server className="w-3 h-3 text-[#74158C]" /> {svc}
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500" title={st} />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-md p-4 shadow-panel">
          <h2 className="text-sm font-bold text-[#172033] flex items-center gap-1.5 mb-2">
            <Activity className="w-4 h-4 text-[#009CA6]" /> Simulated API Activity (Requests / Hour)
          </h2>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={API_ACTIVITY}>
                <XAxis dataKey="hour" tick={{ fontSize: 10.5 }} />
                <YAxis tick={{ fontSize: 10.5 }} />
                <Tooltip />
                <Bar dataKey="Requests" fill="#74158C" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#172033]">
            Unified System, Security, GIS & Workflow Audit Logs ({filteredLogs.length})
          </h2>
          <div className="flex flex-wrap gap-2 text-xs">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search actor, message, target..."
              className="px-2.5 py-1 border border-slate-300 rounded bg-white w-56"
            />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-2.5 py-1 border border-slate-300 rounded bg-white"
            >
              <option value="All">All Severities</option>
              <option value="INFO">INFO</option>
              <option value="WARNING">WARNING</option>
              <option value="ERROR">ERROR</option>
              <option value="SECURITY">SECURITY</option>
            </select>
          </div>
        </div>
        <div className="max-h-96 overflow-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0">
              <tr>
                <th className="px-3 py-2">Timestamp</th>
                <th className="px-3 py-2">Severity</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">Actor</th>
                <th className="px-3 py-2">Event Details</th>
                <th className="px-3 py-2">Target</th>
                <th className="px-3 py-2 text-right">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="px-3 py-2">
                    <StatusBadge
                      status={
                        log.severity === 'ERROR'
                          ? 'Error'
                          : log.severity === 'WARNING'
                          ? 'Warning'
                          : 'Verified'
                      }
                    />
                  </td>
                  <td className="px-3 py-2 font-medium text-[#74158C]">{log.category}</td>
                  <td className="px-3 py-2 font-semibold text-[#172033]">{log.actor}</td>
                  <td className="px-3 py-2 text-slate-700">{log.message}</td>
                  <td className="px-3 py-2 font-mono text-[11px] text-slate-500">{log.target || '—'}</td>
                  <td className="px-3 py-2 font-mono text-right text-slate-500">
                    {log.latencyMs ? `${log.latencyMs} ms` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset All Demonstration Data?"
        message="This will restore all synthetic GIS assets, editing versions, planning scenarios, workflows, field assignments, and integration statuses to their original baseline."
        confirmLabel="Reset Demo State"
        tone="danger"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
          pushToast({
            type: 'success',
            title: 'Demonstration Dataset Reset',
            message: 'All 30 screens restored to baseline synthetic data.',
          });
        }}
      />
    </div>
  );
};
