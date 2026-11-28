import React, { useState, useEffect } from 'react';
import { 
  Workflow, 
  Play, 
  CheckCircle2, 
  AlertOctagon, 
  Terminal, 
  FileSpreadsheet, 
  Download, 
  Sparkles, 
  TrendingUp, 
  Clock, 
  Layers, 
  ShieldAlert, 
  ShieldCheck 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PipelineExecutionReport, ReconciledTransaction, BenchmarkResult } from '../types';
import { executeFullReconciliationPipeline } from '../utils/engine';

interface PipelineDashboardProps {
  datasetSize: number;
  onOpenAuditReport: () => void;
  onOpenAITutor: (query: string) => void;
  sharedReport?: PipelineExecutionReport | null;
  onReportGenerated?: (report: PipelineExecutionReport) => void;
  onSolveAllTraps?: () => void;
  runTrigger?: number;
}

export const PipelineDashboard: React.FC<PipelineDashboardProps> = ({
  datasetSize,
  onOpenAuditReport,
  onOpenAITutor,
  sharedReport,
  onReportGenerated,
  onSolveAllTraps,
  runTrigger,
}) => {
  const [useForwardFill, setUseForwardFill] = useState(true);
  const [useWindowFunction, setUseWindowFunction] = useState(true);
  const [regexPattern, setRegexPattern] = useState('AUDIT_TX:\\s*(\\{.*?\\})');
  const [isExecuting, setIsExecuting] = useState(false);
  const [currentStage, setCurrentStage] = useState<number>(sharedReport ? 5 : 0);
  const [logs, setLogs] = useState<string[]>([]);
  const [report, setReport] = useState<PipelineExecutionReport | null>(sharedReport || null);
  const [sampleRows, setSampleRows] = useState<ReconciledTransaction[]>([]);
  const [benchmark, setBenchmark] = useState<BenchmarkResult | null>(null);

  useEffect(() => {
    if (runTrigger && runTrigger > 0) {
      handleRunFullPipeline();
    }
  }, [runTrigger]);

  useEffect(() => {
    if (sharedReport && !report) {
      setReport(sharedReport);
      setCurrentStage(5);
    }
  }, [sharedReport]);

  const addLog = (msg: string) => {
    const timestamp = new Date().toISOString().split('T')[1].slice(0, 12);
    setLogs((prev) => [...prev.slice(-40), `[${timestamp}] ${msg}`]);
  };

  const handleRunFullPipeline = () => {
    setIsExecuting(true);
    setCurrentStage(1);
    setLogs([]);
    setReport(null);

    addLog(`INIT: Booting Enterprise Data Reconciliation Engine (Target: ${datasetSize.toLocaleString()} rows)...`);

    setTimeout(() => {
      setCurrentStage(2);
      addLog(`STAGE 1/4: Ingesting messy logs & applying Regex pattern: ${regexPattern}`);
      addLog(`STAGE 1/4: Filtering corrupted HTTP 502 traces & bad checksums...`);

      setTimeout(() => {
        setCurrentStage(3);
        addLog(`STAGE 2/4: Applying Vectorized SIMD array conversions (C/SIMD memory buffer)...`);
        addLog(`STAGE 3/4: Temporal reconciliation strategy: ${useForwardFill ? 'FORWARD_FILL (ffill)' : 'NAIVE_INNER_JOIN'}`);
        if (!useForwardFill) {
          addLog(`⚠️ WARN: Naive Inner Join selected. 28.5% of Saturday/Sunday records will be dropped!`);
        }

        setTimeout(() => {
          setCurrentStage(4);
          addLog(`STAGE 4/4: Customer SCD version resolution: ${useWindowFunction ? 'ROW_NUMBER() OVER PARTITION BY' : 'NAIVE_CARTESIAN_JOIN'}`);
          if (!useWindowFunction) {
            addLog(`⚠️ WARN: Naive Join selected. Cartesian duplicate fanout active!`);
          }

          setTimeout(() => {
            const results = executeFullReconciliationPipeline(
              datasetSize,
              regexPattern,
              useForwardFill,
              useWindowFunction
            );

            setReport(results.report);
            setSampleRows(results.sampleReconciled);
            setBenchmark(results.benchmark);
            setIsExecuting(false);
            setCurrentStage(5);

            onReportGenerated?.(results.report);
            if (results.report.reconciliationStatus === 'PERFECT') {
              onSolveAllTraps?.();
            }

            addLog(`SUCCESS: Pipeline execution complete in ${results.report.processingTimeMs}ms.`);
            addLog(`AUDIT: Final Reconciled Amount: $${results.report.totalReconciledUSD.toLocaleString()} USD | Status: ${results.report.reconciliationStatus}`);

            if (results.report.reconciliationStatus === 'PERFECT') {
              confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
              });
            }
          }, 600);
        }, 500);
      }, 500);
    }, 400);
  };

  const handleExportCSV = () => {
    if (sampleRows.length === 0) return;
    const headers = ['TX_ID', 'Date', 'User_ID', 'Customer_Name', 'Tier', 'Status', 'Product_ID', 'Original_Amt', 'Currency', 'FX_Rate', 'Rate_Date_Used', 'Amount_USD', 'Discounted_USD'];
    const rows = sampleRows.map(r => [
      r.txId,
      r.date,
      r.userId,
      `"${r.customerName}"`,
      r.customerTier,
      r.customerStatus,
      r.productId,
      r.originalAmount,
      r.currency,
      r.exchangeRate,
      r.rateDateUsed,
      r.amountUSD,
      r.discountedAmountUSD
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `reconciled_merger_data_${datasetSize}_rows.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-3xl space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-semibold uppercase tracking-wider">
              <Workflow className="w-4 h-4" />
              <span>Full Corporate Merger Pipeline</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              End-to-End Enterprise Reconciliation Engine ({datasetSize.toLocaleString()} Rows)
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Test the full end-to-end pipeline across all 4 layers simultaneously:
              Vectorized SIMD scaling, Regex payload extraction, Temporal weekend forward-filling, and SQL SCD Window Function resolution.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => onOpenAITutor('How do the 4 traps interconnect in an enterprise corporate merger ETL pipeline?')}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Ask AI Tutor</span>
            </button>
            <button
              id="pipeline-run-btn"
              onClick={handleRunFullPipeline}
              disabled={isExecuting}
              className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              <Play className={`w-4 h-4 fill-current ${isExecuting ? 'animate-spin' : ''}`} />
              <span>{isExecuting ? 'Processing 100K Rows...' : 'Run Full Pipeline'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Configuration & Controls Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
          Pipeline Strategy Configurations
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Regex config */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <label className="text-xs font-semibold text-slate-300">
              Trap 2: Regex Parser Filter
            </label>
            <input
              type="text"
              value={regexPattern}
              onChange={(e) => setRegexPattern(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-emerald-400 font-mono text-xs focus:outline-none"
            />
            <p className="text-[11px] text-slate-500">Extracts JSON & drops corrupt traces</p>
          </div>

          {/* Temporal config */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <label className="text-xs font-semibold text-slate-300">
              Trap 3: Temporal Forex Join
            </label>
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => setUseForwardFill(true)}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                  useForwardFill ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'
                }`}
              >
                Forward-Fill (ffill)
              </button>
              <button
                onClick={() => setUseForwardFill(false)}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                  !useForwardFill ? 'bg-red-600 text-white' : 'bg-slate-900 text-slate-400'
                }`}
              >
                Naive Join (-28%)
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              {useForwardFill ? 'Rolls Friday quote into Sat/Sun' : 'Silently drops weekend logs'}
            </p>
          </div>

          {/* Customer SCD config */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <label className="text-xs font-semibold text-slate-300">
              Trap 4: Customer SCD Join
            </label>
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => setUseWindowFunction(true)}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                  useWindowFunction ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-400'
                }`}
              >
                ROW_NUMBER()
              </button>
              <button
                onClick={() => setUseWindowFunction(false)}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                  !useWindowFunction ? 'bg-red-600 text-white' : 'bg-slate-900 text-slate-400'
                }`}
              >
                Naive (Fanout 3x)
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              {useWindowFunction ? 'Isolates latest snapshot (Rank #1)' : 'Multiplies rows across versions'}
            </p>
          </div>
        </div>
      </div>

      {/* Real-time Stages Visualizer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            num: 1,
            title: '1. Ingestion & Regex',
            desc: 'Extract payload, drop errors',
            active: currentStage >= 2,
            done: currentStage > 2,
          },
          {
            num: 2,
            title: '2. Vectorized SIMD',
            desc: 'SIMD float conversions',
            active: currentStage >= 3,
            done: currentStage > 3,
          },
          {
            num: 3,
            title: '3. Temporal Forex Fill',
            desc: useForwardFill ? 'ffill weekend gap' : 'Naive join (drop)',
            active: currentStage >= 4,
            done: currentStage > 4,
          },
          {
            num: 4,
            title: '4. SCD Window Rank',
            desc: useWindowFunction ? 'ROW_NUMBER() Rank #1' : 'Cartesian fanout',
            active: currentStage >= 5,
            done: currentStage >= 5,
          },
        ].map((st) => (
          <div
            key={st.num}
            className={`p-4 rounded-xl border transition-all ${
              st.done
                ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                : st.active
                ? 'bg-blue-950/30 border-blue-500/60 text-blue-200 animate-pulse'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold font-mono">Stage {st.num}</span>
              {st.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <div className={`w-2 h-2 rounded-full ${st.active ? 'bg-blue-400' : 'bg-slate-700'}`} />
              )}
            </div>
            <h4 className="text-xs font-bold text-slate-200">{st.title}</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">{st.desc}</p>
          </div>
        ))}
      </div>

      {/* Results Telemetry & Terminal Console */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Telemetry Report */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Audit Telemetry</span>
            </h4>
            {report && (
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                report.reconciliationStatus === 'PERFECT'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-red-500/20 text-red-300 border border-red-500/40'
              }`}>
                {report.reconciliationStatus}
              </span>
            )}
          </div>

          {report ? (
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Total Raw Ingested:</span>
                <span className="font-mono font-bold text-white">{report.rawLogsIngested.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Corrupted Discarded:</span>
                <span className="font-mono font-bold text-red-400">{report.corruptLogsFiltered.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Weekend Transactions:</span>
                <span className="font-mono font-bold text-amber-300">{report.weekendTransactionsCount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Weekend Recovered (ffill):</span>
                <span className="font-mono font-bold text-emerald-400">{report.weekendTransactionsRecovered.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Execution Speed:</span>
                <span className="font-mono font-bold text-blue-400">{report.vectorizedSpeedup} ({report.processingTimeMs}ms)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Reconciled USD Total:</span>
                <span className="font-mono font-bold text-emerald-400">${report.totalReconciledUSD.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Ledger Discrepancy Variance:</span>
                <span className={`font-mono font-bold ${report.auditVarianceUSD === 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  ${report.auditVarianceUSD.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  onClick={onOpenAuditReport}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                  <span>View Audit Sheet</span>
                </button>
                <button
                  onClick={handleExportCSV}
                  className="py-2 px-3 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-500 text-xs">
              <Layers className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <span>Click "Run Full Pipeline" to generate execution telemetry</span>
            </div>
          )}
        </div>

        {/* Live Terminal Log Output */}
        <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col h-[360px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
            <span className="font-mono text-slate-300 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              Enterprise ETL Pipeline Terminal
            </span>
            <span className="text-slate-500 font-mono">stdout / SIMD worker</span>
          </div>

          <div className="flex-1 overflow-y-auto font-mono text-[11px] space-y-1.5 pt-3 text-slate-300">
            {logs.length === 0 ? (
              <p className="text-slate-600">Engine idle. Ready to ingest {datasetSize.toLocaleString()} records.</p>
            ) : (
              logs.map((line, idx) => (
                <div
                  key={idx}
                  className={`${
                    line.includes('⚠️') || line.includes('WARN')
                      ? 'text-amber-400'
                      : line.includes('SUCCESS') || line.includes('AUDIT')
                      ? 'text-emerald-400 font-bold'
                      : 'text-slate-300'
                  }`}
                >
                  {line}
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Reconciled Sample Records Table */}
      {sampleRows.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">
                Reconciled Ledger Snapshot (First {sampleRows.length} Rows)
              </h3>
              <p className="text-xs text-slate-400">
                Fully reconciled records after Regex extraction, Forex forward-filling, and SCD customer joining.
              </p>
            </div>
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>Export Full CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 text-[11px]">
                <tr>
                  <th className="p-2.5">TX ID</th>
                  <th className="p-2.5">Date</th>
                  <th className="p-2.5">Customer</th>
                  <th className="p-2.5">Tier</th>
                  <th className="p-2.5">Original Amt</th>
                  <th className="p-2.5">FX Rate</th>
                  <th className="p-2.5">Rate Used Date</th>
                  <th className="p-2.5 text-right">Reconciled USD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sampleRows.slice(0, 15).map((row) => (
                  <tr key={row.txId} className="hover:bg-slate-800/40 text-slate-300">
                    <td className="p-2.5 text-blue-400 font-bold">{row.txId}</td>
                    <td className="p-2.5 text-slate-400">{row.date}</td>
                    <td className="p-2.5 text-slate-200 font-sans font-medium">{row.customerName}</td>
                    <td className="p-2.5">
                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-purple-500/20 text-purple-300 font-bold">
                        {row.customerTier}
                      </span>
                    </td>
                    <td className="p-2.5 text-slate-300">
                      {row.currency} {row.originalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-2.5 text-amber-300">{row.exchangeRate.toFixed(4)}</td>
                    <td className="p-2.5">
                      <span className={`text-[11px] ${
                        row.wasForwardFilled ? 'text-emerald-400 font-bold' : 'text-slate-400'
                      }`}>
                        {row.rateDateUsed} {row.wasForwardFilled ? '(ffill)' : ''}
                      </span>
                    </td>
                    <td className="p-2.5 text-right font-bold text-emerald-400">
                      ${row.amountUSD.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
