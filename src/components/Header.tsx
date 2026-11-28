import React from 'react';
import { 
  Database, 
  Sparkles, 
  Play, 
  RotateCcw, 
  FileSpreadsheet, 
  Cpu, 
  ShieldCheck, 
  AlertTriangle 
} from 'lucide-react';

interface HeaderProps {
  datasetSize: number;
  onSelectDatasetSize: (size: number) => void;
  onRunPipeline: () => void;
  onOpenAuditReport: () => void;
  onOpenAIAssistant: () => void;
  onReset: () => void;
  onNavigateOverview?: () => void;
  isProcessing: boolean;
  activeTrap: number;
  solvedTraps: Record<number, boolean>;
}

export const Header: React.FC<HeaderProps> = ({
  datasetSize,
  onSelectDatasetSize,
  onRunPipeline,
  onOpenAuditReport,
  onOpenAIAssistant,
  onReset,
  onNavigateOverview,
  isProcessing,
  solvedTraps,
}) => {
  const solvedCount = Object.values(solvedTraps).filter(Boolean).length;

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
        {/* Left Branding */}
        <div 
          onClick={onNavigateOverview}
          className={`flex items-center gap-3 ${onNavigateOverview ? 'cursor-pointer group' : ''}`}
        >
          <div className="p-2 bg-blue-600/20 border border-blue-500/30 rounded-xl text-blue-400 group-hover:scale-105 transition-transform">
            <Database className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white group-hover:text-blue-300 transition-colors">
                Enterprise Data Reconciliation
              </h1>
              <span className="px-2 py-0.5 text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/40 rounded-full">
                Merger Sim Lab
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Corporate Merger Capstone: Mastering the 4 Data Engineering Traps
            </p>
          </div>
        </div>

        {/* Center/Right Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Dataset Scale Selector */}
          <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/80 rounded-lg p-1 text-xs">
            <span className="text-slate-400 pl-2 font-medium flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              Scale:
            </span>
            {[1000, 10000, 50000, 100000].map((size) => (
              <button
                key={size}
                id={`scale-btn-${size}`}
                onClick={() => onSelectDatasetSize(size)}
                className={`px-2.5 py-1 rounded font-mono font-medium transition-all ${
                  datasetSize === size
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {size === 100000 ? '100K (Standard)' : `${size / 1000}K`}
              </button>
            ))}
          </div>

          {/* Solved Traps Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/80 border border-slate-700/80 rounded-lg text-xs">
            {solvedCount === 4 ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            )}
            <span className="text-slate-300 font-medium">
              Traps Solved:
            </span>
            <span className={`font-mono font-bold ${solvedCount === 4 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {solvedCount}/4
            </span>
          </div>

          {/* AI Architect Tutor */}
          <button
            id="ai-tutor-btn"
            onClick={onOpenAIAssistant}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-900/40 hover:bg-purple-800/60 border border-purple-500/40 text-purple-200 rounded-lg text-xs font-semibold transition-all shadow-sm cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>AI Architect Tutor</span>
          </button>

          {/* Audit Report */}
          <button
            id="audit-report-btn"
            onClick={onOpenAuditReport}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Audit Ledger</span>
          </button>

          {/* Run Full Pipeline Button */}
          <button
            id="run-full-pipeline-btn"
            onClick={onRunPipeline}
            disabled={isProcessing}
            className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold shadow-md shadow-blue-900/30 transition-all disabled:opacity-50 cursor-pointer"
          >
            <Play className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
            <span>{isProcessing ? 'Reconciling...' : 'Run Reconciliation'}</span>
          </button>

          {/* Reset */}
          <button
            id="reset-state-btn"
            onClick={onReset}
            title="Reset simulation"
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg border border-transparent hover:border-slate-700 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
