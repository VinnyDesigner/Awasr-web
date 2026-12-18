import React, { useState } from 'react';
import { Database, Download, CheckCircle2, Play, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, KpiCard, StatusBadge } from '../../components/ui/EnterpriseUI';
import { exportToCSV } from '../../services/arcgisAdapter';

export const DataMigrationPage: React.FC = () => {
  const { migrationDatasets, updateMigrationDataset, pushToast } = useAppStore();
  const [selectedId, setSelectedId] = useState(migrationDatasets[1]?.id || migrationDatasets[0]?.id);

  const selected = migrationDatasets.find((m) => m.id === selectedId) || migrationDatasets[0];

  const totalSource = migrationDatasets.reduce((s, m) => s + m.sourceRecords, 0);
  const totalReconciled = migrationDatasets.reduce((s, m) => s + m.reconciledRecords, 0);
  const totalFailed = migrationDatasets.reduce((s, m) => s + m.failedRecords, 0);
  const demoBatchAccuracy = ((totalReconciled / totalSource) * 100).toFixed(2);

  const handleResolveException = (excId: string) => {
    const updatedExceptions = selected.exceptions.map((e) =>
      e.id === excId ? { ...e, resolved: true } : e
    );
    const unresolvedCount = updatedExceptions.filter((e) => !e.resolved).length;
    const newReconciled = Math.min(selected.sourceRecords, selected.reconciledRecords + 8);
    const newAccuracy = Number(((newReconciled / selected.sourceRecords) * 100).toFixed(2));
    updateMigrationDataset(selected.id, {
      exceptions: updatedExceptions,
      reconciledRecords: newReconciled,
      failedRecords: Math.max(0, selected.failedRecords - 8),
      accuracyPct: newAccuracy,
      status: unresolvedCount === 0 ? 'Reconciled' : 'Exception Review',
    });
    pushToast({ type: 'success', title: `Exception ${excId} Remediated`, message: `Batch accuracy updated to ${newAccuracy}%.` });
  };

  const handleRunBatch = () => {
    updateMigrationDataset(selected.id, {
      status: 'Reconciled',
      migratedRecords: selected.sourceRecords - 4,
      reconciledRecords: selected.sourceRecords - 4,
      failedRecords: 4,
      accuracyPct: Number((((selected.sourceRecords - 4) / selected.sourceRecords) * 100).toFixed(2)),
    });
    pushToast({ type: 'success', title: `Reconciliation Batch Executed for ${selected.id}` });
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Data Migration & Reconciliation"
        subtitle="Assess legacy CAD/Shapefile/Oracle Spatial datasets, cleanse and map schemas, run reconciliation batches, and resolve exceptions."
        badge="Enterprise Data Migration"
        actions={
          <button
            onClick={() => {
              exportToCSV(
                'awasr_migration_validation_report.csv',
                migrationDatasets.map((m) => ({
                  BatchID: m.id,
                  Dataset: m.name,
                  Format: m.sourceFormat,
                  TargetFeatureClass: m.targetFeatureClass,
                  SourceRecords: m.sourceRecords,
                  Migrated: m.migratedRecords,
                  Reconciled: m.reconciledRecords,
                  Failed: m.failedRecords,
                  AccuracyPct: m.accuracyPct,
                  Status: m.status,
                }))
              );
              pushToast({ type: 'success', title: 'Migration Validation Report Downloaded' });
            }}
            className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Download Migration Report
          </button>
        }
      />

      {/* Explicit RFP 99.5% Accuracy Banner */}
      <div className="bg-purple-50 border border-purple-200 rounded-md px-4 py-2.5 text-xs text-[#172033] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#74158C] shrink-0" />
          <span>
            <strong>Minimum Migration Accuracy Target: 99.5%</strong> — Synthetic demonstration
            batches below illustrate automated cleansing, schema mapping, and reconciliation workflows;
            production accuracy is measured during formal AWASR source data migration.
          </span>
        </div>
        <span className="font-mono font-bold text-[#74158C] shrink-0">Target: ≥ 99.50%</span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard label="Source Records" value={totalSource.toLocaleString()} sublabel={`${migrationDatasets.length} legacy datasets`} accent="purple" />
        <KpiCard label="Reconciled Records" value={totalReconciled.toLocaleString()} sublabel="Loaded to Utility Network GDB" accent="teal" />
        <KpiCard label="Exception Records" value={totalFailed} sublabel="Queued for cleansing review" accent="amber" />
        <KpiCard label="Demo Batch Accuracy" value={`${demoBatchAccuracy}%`} sublabel="Target minimum: 99.50%" accent="green" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-5 space-y-2.5">
          {migrationDatasets.map((ds) => (
            <div
              key={ds.id}
              onClick={() => setSelectedId(ds.id)}
              className={`bg-white border rounded-md p-3.5 shadow-panel cursor-pointer text-xs ${
                selected.id === ds.id ? 'border-[#74158C] ring-1 ring-[#74158C]/20' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#74158C]">
                  {ds.id} • {ds.sourceFormat}
                </span>
                <StatusBadge status={ds.status} />
              </div>
              <div className="font-bold text-[#172033] text-[13px] mt-1">{ds.name}</div>
              <div className="text-slate-500 mt-0.5">Target: {ds.targetFeatureClass}</div>
              <div className="mt-2 flex justify-between font-mono text-[11px]">
                <span>
                  {ds.reconciledRecords.toLocaleString()} / {ds.sourceRecords.toLocaleString()} reconciled
                </span>
                <span className={ds.accuracyPct >= 99.5 ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                  {ds.accuracyPct}%
                </span>
              </div>
            </div>
          ))}
        </div>

        {selected && (
          <div className="xl:col-span-7 bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-4 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <span className="font-mono font-bold text-[#009CA6]">{selected.id}</span>
                <h2 className="text-base font-bold text-[#172033]">{selected.name}</h2>
                <p className="text-slate-500">Target Feature Class: {selected.targetFeatureClass}</p>
              </div>
              <button
                onClick={handleRunBatch}
                className="px-3.5 py-1.5 bg-[#009CA6] hover:bg-[#00828b] text-white rounded font-semibold flex items-center gap-1"
              >
                <Play className="w-3.5 h-3.5" /> Run Reconciliation Batch
              </button>
            </div>

            <div>
              <h3 className="font-bold text-[#172033] mb-1.5 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-[#74158C]" /> Cleansing & Validation Rules Applied
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {selected.rulesApplied.map((r) => (
                  <span key={r} className="px-2.5 py-1 rounded bg-slate-100 border border-slate-200 text-slate-700">
                    ✓ {r}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-[#172033] mb-2">
                Exception Queue ({selected.exceptions.filter((e) => !e.resolved).length} unresolved)
              </h3>
              {selected.exceptions.length === 0 ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-emerald-800">
                  All records passed schema, CRS, and topology reconciliation checks.
                </div>
              ) : (
                <div className="space-y-2">
                  {selected.exceptions.map((exc) => (
                    <div
                      key={exc.id}
                      className={`p-3 rounded border flex items-center justify-between gap-2 ${
                        exc.resolved ? 'bg-slate-50 border-slate-200 opacity-65' : 'bg-amber-50/50 border-amber-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          <span className="font-mono font-bold text-[#172033]">{exc.recordRef}</span>
                          <StatusBadge status={exc.resolved ? 'Verified' : exc.severity} />
                        </div>
                        <p className="text-slate-700 mt-1">{exc.issue}</p>
                      </div>
                      {!exc.resolved && (
                        <button
                          onClick={() => handleResolveException(exc.id)}
                          className="px-2.5 py-1 bg-[#74158C] text-white rounded font-semibold shrink-0"
                        >
                          Cleanse & Resolve
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
