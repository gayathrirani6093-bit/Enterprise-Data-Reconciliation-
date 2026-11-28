import React from 'react';
import { 
  X, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertTriangle, 
  Download, 
  Printer, 
  ShieldCheck, 
  DollarSign, 
  Building2 
} from 'lucide-react';
import { PipelineExecutionReport } from '../types';

interface AuditReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: PipelineExecutionReport | null;
  datasetSize: number;
}

export const AuditReportModal: React.FC<AuditReportModalProps> = ({
  isOpen,
  onClose,
  report,
  datasetSize,
}) => {
  if (!isOpen) return null;

  const isClean = report?.reconciliationStatus === 'PERFECT';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="bg-slate-800/90 px-6 py-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Corporate Merger Reconciliation Audit Certificate
              </h3>
              <p className="text-xs text-slate-400">
                Financial Ledger & GAAP Data Verification Report
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-300 text-xs">
          
          {/* Certificate Header Stamp */}
          <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
            isClean
              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
              : 'bg-amber-950/30 border-amber-500/40 text-amber-200'
          }`}>
            <div className="flex items-center gap-3">
              {isClean ? (
                <ShieldCheck className="w-10 h-10 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-10 h-10 text-amber-400 shrink-0" />
              )}
              <div>
                <h4 className="text-sm font-bold text-white">
                  {isClean
                    ? 'AUDIT STATUS: RECONCILIATION CERTIFIED 100% CLEAN'
                    : 'AUDIT STATUS: RECONCILIATION DISCREPANCY DETECTED'}
                </h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  {isClean
                    ? 'All 4 traps resolved. Zero variance in revenue ledger balance.'
                    : 'Discrepancy detected in forex forward-filling or SCD customer mapping.'}
                </p>
              </div>
            </div>

            <div className="text-right font-mono text-xs">
              <span className="text-slate-400 block text-[10px]">AUDIT REFERENCE</span>
              <span className="font-bold text-white">AUD-2024-MGR-{datasetSize}K</span>
            </div>
          </div>

          {/* Audit Metrics Table */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
              Reconciliation Ledger Breakdown
            </h4>
            <div className="border border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-800 font-mono">
              <div className="flex justify-between p-3 bg-slate-950 text-slate-400 text-[11px]">
                <span>Ledger Item</span>
                <span>Audit Value</span>
              </div>
              <div className="flex justify-between p-3 hover:bg-slate-800/30">
                <span className="text-slate-300 font-sans">Total Transaction Ingestion Target</span>
                <span className="font-bold text-white">{datasetSize.toLocaleString()} logs</span>
              </div>
              <div className="flex justify-between p-3 hover:bg-slate-800/30">
                <span className="text-slate-300 font-sans">Corrupt Error Ingress Filtered</span>
                <span className="font-bold text-red-400">
                  {report ? `${report.corruptLogsFiltered.toLocaleString()} discarded` : 'Pending'}
                </span>
              </div>
              <div className="flex justify-between p-3 hover:bg-slate-800/30">
                <span className="text-slate-300 font-sans">Weekend Forex Gaps Forward-Filled (ffill)</span>
                <span className="font-bold text-emerald-400">
                  {report ? `${report.weekendTransactionsRecovered.toLocaleString()} recovered` : 'Pending'}
                </span>
              </div>
              <div className="flex justify-between p-3 hover:bg-slate-800/30">
                <span className="text-slate-300 font-sans">Customer SCD Latest Profile Isolation</span>
                <span className="font-bold text-purple-300">
                  {report ? `${report.uniqueCustomersJoined} corporate accounts` : 'Pending'}
                </span>
              </div>
              <div className="flex justify-between p-3 hover:bg-slate-800/30 bg-slate-950">
                <span className="text-slate-200 font-sans font-bold">Total Reconciled Balance (USD)</span>
                <span className="font-bold text-emerald-400 text-sm">
                  {report ? `$${report.totalReconciledUSD.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD` : '$0.00 USD'}
                </span>
              </div>
              <div className="flex justify-between p-3 hover:bg-slate-800/30">
                <span className="text-slate-300 font-sans">Ledger Variance Discrepancy</span>
                <span className={`font-bold ${report && report.auditVarianceUSD === 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {report ? `$${report.auditVarianceUSD.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD` : '$0.00 USD'}
                </span>
              </div>
            </div>
          </div>

          {/* Trap Verification Checklist */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
              4 Pedagogical Traps Compliance Verification
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>1. Scale & Vectorization</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Vectorized SIMD memory operations prevent execution timeouts on 100k rows.
                </p>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>2. Unstructured Regex</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Regular expression extracts JSON payloads while safely discarding corrupt 502 traces.
                </p>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>3. Temporal Forward-Fill</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Forward-filling rolls Friday rate to Sat/Sun, preventing 28.5% silent data loss.
                </p>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>4. SQL Window Functions</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  ROW_NUMBER() OVER PARTITION BY isolates latest SCD customer status (Rank #1).
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-800/80 px-6 py-4 border-t border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-mono">
            <Building2 className="w-4 h-4 text-slate-400" />
            <span>Merger Data Integrity Authority</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
            >
              Close Ledger
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
