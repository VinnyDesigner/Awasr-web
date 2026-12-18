import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Download, Printer, ShieldAlert, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, KpiCard, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { GOVERNORATES, NATIONWIDE_TOTALS } from '../../data/omanGeography';
import { exportToCSV, getAssetCenter } from '../../services/arcgisAdapter';

const REPORT_CATALOGUE = [
  { id: 'RPT-COV', name: 'FTTH Coverage & Premises Report', category: 'Coverage' },
  { id: 'RPT-INV', name: 'Nationwide Network Asset Inventory Report', category: 'Inventory' },
  { id: 'RPT-EXP', name: 'Expansion Project Progress Report', category: 'Expansion' },
  { id: 'RPT-CAP', name: 'OLT / FDH / NAP Capacity Report', category: 'Capacity' },
  { id: 'RPT-SRV', name: 'Field Survey Completion Report', category: 'Operations' },
  { id: 'RPT-VER', name: 'Infrastructure Verification Audit Report', category: 'Verification' },
  { id: 'RPT-DQ', name: 'GIS Data Quality & Topology Validation Report', category: 'Data Quality' },
  { id: 'RPT-MIG', name: 'Data Migration Reconciliation Summary', category: 'Migration' },
];

export const ReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const { assets, projects, migrationDatasets, setSelectedAssetId, pushToast } = useAppStore();

  const [selectedReportId, setSelectedReportId] = useState('RPT-DQ');
  const [regionFilter, setRegionFilter] = useState('All');
  const [includeMap, setIncludeMap] = useState(true);

  const selectedReport = REPORT_CATALOGUE.find((r) => r.id === selectedReportId) || REPORT_CATALOGUE[0];

  const dataQualityIssues = useMemo(() => {
    return assets
      .filter((a) => a.verificationStatus !== 'Verified' || a.assetType === 'Handhole')
      .map((a) => ({
        assetId: a.id,
        name: a.name,
        wilayat: a.wilayat,
        governorate: a.governorate,
        rule:
          a.verificationStatus === 'Needs Correction'
            ? 'Geometry Coordinate Drift (> 3m)'
            : a.verificationStatus === 'Unverified'
            ? 'Missing Field GNSS Verification'
            : 'Pending QA Sign-off',
        severity: a.verificationStatus === 'Needs Correction' ? 'High' : 'Medium',
        status: a.verificationStatus,
      }));
  }, [assets]);

  const handleExportCSV = () => {
    if (selectedReportId === 'RPT-COV') {
      exportToCSV(
        'awasr_coverage_report.csv',
        GOVERNORATES.map((g) => ({
          Governorate: g.name,
          TotalFiberKm: g.totalFiberKm,
          PremisesPassed: g.premisesPassed,
          ServiceablePremises: g.serviceablePremises,
          ConnectedPremises: g.connectedPremises,
          DataQualityPct: g.dataQualityScore,
        }))
      );
    } else if (selectedReportId === 'RPT-EXP') {
      exportToCSV(
        'awasr_expansion_report.csv',
        projects.map((p) => ({
          ProjectID: p.id,
          Name: p.name,
          Governorate: p.governorate,
          Phase: p.phase,
          Status: p.status,
          ProgressPct: p.progressPct,
          ProposedKm: p.proposedFiberKm,
        }))
      );
    } else if (selectedReportId === 'RPT-MIG') {
      exportToCSV(
        'awasr_migration_validation_report.csv',
        migrationDatasets.map((m) => ({
          Batch: m.id,
          Name: m.name,
          SourceRecords: m.sourceRecords,
          Reconciled: m.reconciledRecords,
          Failed: m.failedRecords,
          AccuracyPct: m.accuracyPct,
        }))
      );
    } else {
      exportToCSV(
        `awasr_${selectedReportId.toLowerCase()}.csv`,
        assets.map((a) => ({
          AssetID: a.id,
          Name: a.name,
          Type: a.assetType,
          Governorate: a.governorate,
          Wilayat: a.wilayat,
          Status: a.operationalStatus,
          Verification: a.verificationStatus,
        }))
      );
    }
    pushToast({ type: 'success', title: 'Report Exported (CSV)', message: selectedReport.name });
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Reports & GIS Data Quality"
        subtitle="Generate enterprise GIS reports with embedded maps, export CSV/PDF deliverables, and resolve attribute, geometry, and connectivity quality exceptions."
        badge="Reporting & Data Quality"
        actions={
          <>
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button
              onClick={() => {
                pushToast({ type: 'info', title: 'Opening Printable PDF Report View' });
                setTimeout(() => window.print(), 150);
              }}
              className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Export PDF (Print)
            </button>
          </>
        }
      />

      {/* GIS Data Quality KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <KpiCard label="Overall Quality Score" value={`${NATIONWIDE_TOTALS.dataQualityScore}%`} sublabel="Composite GIS health index" accent="green" />
        <KpiCard label="Attribute Completeness" value="99.1%" sublabel="Mandatory schema fields" accent="teal" />
        <KpiCard label="Geometry Validation" value="98.6%" sublabel="Zero self-intersections" accent="purple" />
        <KpiCard label="Duplicate Records" value="0.04%" sublabel="3 candidate overlaps flagged" accent="blue" />
        <KpiCard label="Connectivity Validity" value="97.8%" sublabel="Utility Network rule checks" accent="amber" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* LEFT: Report Catalogue */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3">
          <h2 className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-[#74158C]" /> Enterprise Report Catalogue
          </h2>
          <div className="space-y-1.5">
            {REPORT_CATALOGUE.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedReportId(r.id)}
                className={`w-full text-left p-2.5 rounded border text-xs transition-colors ${
                  selectedReportId === r.id
                    ? 'border-[#74158C] bg-purple-50/50'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#74158C]">{r.id}</span>
                  <span className="text-[10.5px] text-slate-500">{r.category}</span>
                </div>
                <div className="font-semibold text-[#172033] mt-0.5">{r.name}</div>
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
            <label className="block font-semibold text-slate-700">Geographic Scope</label>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
            >
              <option value="All">Nationwide (All 11 Governorates)</option>
              {GOVERNORATES.map((g) => (
                <option key={g.id} value={g.name}>
                  {g.name}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={includeMap}
                onChange={(e) => setIncludeMap(e.target.checked)}
                className="accent-[#74158C]"
              />
              Include Geographic Map in Report Preview
            </label>
          </div>
        </div>

        {/* RIGHT: Report Preview & Data Quality Exceptions */}
        <div className="xl:col-span-8 space-y-4">
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div>
                <span className="font-mono text-xs font-bold text-[#009CA6]">{selectedReport.id}</span>
                <h3 className="text-base font-bold text-[#172033]">{selectedReport.name}</h3>
                <p className="text-xs text-slate-500">
                  Scope: {regionFilter === 'All' ? 'Sultanate of Oman' : regionFilter} • Synthetic Demo Output
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Ready for Export
              </span>
            </div>

            {includeMap && (
              <div className="h-56 border border-slate-200 rounded overflow-hidden">
                <OmanGisMap
                  assets={assets.filter((a) => regionFilter === 'All' || a.governorate === regionFilter)}
                  highlightAssetIds={dataQualityIssues.map((d) => d.assetId)}
                  showAllZoom={regionFilter !== 'All'}
                  showLegend={false}
                />
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Governorate</th>
                    <th className="px-3 py-2">Fiber (km)</th>
                    <th className="px-3 py-2">POPs / OLTs</th>
                    <th className="px-3 py-2">Passed</th>
                    <th className="px-3 py-2">Connected</th>
                    <th className="px-3 py-2">Quality</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {GOVERNORATES.filter((g) => regionFilter === 'All' || g.name === regionFilter)
                    .slice(0, 6)
                    .map((g) => (
                      <tr key={g.id}>
                        <td className="px-3 py-2 font-semibold text-[#172033]">{g.name}</td>
                        <td className="px-3 py-2 font-mono">{g.totalFiberKm}</td>
                        <td className="px-3 py-2 font-mono">
                          {g.pops} / {g.olts}
                        </td>
                        <td className="px-3 py-2 font-mono">{g.premisesPassed.toLocaleString()}</td>
                        <td className="px-3 py-2 font-mono">{g.connectedPremises.toLocaleString()}</td>
                        <td className="px-3 py-2 font-mono font-bold text-emerald-700">{g.dataQualityScore}%</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Data Quality Issue Details with Navigate to Asset */}
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-2.5">
            <h3 className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-600" /> GIS Data Quality Exception Details ({dataQualityIssues.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Asset ID</th>
                    <th className="px-3 py-2">Location</th>
                    <th className="px-3 py-2">Validation Finding</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2 text-right">Navigate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dataQualityIssues.map((iss) => (
                    <tr key={iss.assetId} className="hover:bg-purple-50/30">
                      <td className="px-3 py-2 font-mono font-bold text-[#74158C]">{iss.assetId}</td>
                      <td className="px-3 py-2 text-slate-600">
                        {iss.wilayat}, {iss.governorate}
                      </td>
                      <td className="px-3 py-2 text-[#172033]">{iss.rule}</td>
                      <td className="px-3 py-2">
                        <StatusBadge status={iss.status} />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          onClick={() => {
                            setSelectedAssetId(iss.assetId);
                            navigate(`/gis/map?asset=${iss.assetId}`);
                          }}
                          className="text-[#009CA6] font-semibold hover:underline inline-flex items-center gap-0.5"
                        >
                          Open in Map <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
