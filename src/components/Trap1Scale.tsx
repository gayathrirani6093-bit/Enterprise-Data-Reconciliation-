import React, { useState } from 'react';
import { 
  Zap, 
  Clock, 
  Cpu, 
  HardDrive, 
  CheckCircle2, 
  AlertTriangle, 
  Play, 
  Code2, 
  TrendingUp, 
  Sparkles 
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Trap1ScaleProps {
  datasetSize: number;
  onSelectDatasetSize?: (size: number) => void;
  onSolveTrap: (trapNum: number) => void;
  isSolved: boolean;
  onOpenAITutor: (query: string) => void;
}

export const Trap1Scale: React.FC<Trap1ScaleProps> = ({
  datasetSize,
  onSelectDatasetSize,
  onSolveTrap,
  isSolved,
  onOpenAITutor,
}) => {
  const [isRunningBench, setIsRunningBench] = useState(false);
  const [benchCompleted, setBenchCompleted] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'naive' | 'vectorized'>('naive');

  // Simulated metrics based on dataset size
  const naiveTime = Math.round(datasetSize * 0.45 + 30); // in ms (simulated ~45s for 100k in real python)
  const vectorizedTime = Math.max(14, Math.round(datasetSize * 0.00028 + 12)); // in ms
  const speedup = Math.round(naiveTime / vectorizedTime);

  const naiveMemory = (datasetSize * 0.0018).toFixed(1);
  const vectorizedMemory = (datasetSize * 0.00035).toFixed(1);

  const handleRunBenchmark = () => {
    setIsRunningBench(true);
    setBenchCompleted(false);

    setTimeout(() => {
      setIsRunningBench(false);
      setBenchCompleted(true);
      if (!isSolved) {
        onSolveTrap(1);
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 },
        });
      }
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Analysis Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-3xl space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-semibold uppercase tracking-wider">
              <Zap className="w-4 h-4" />
              <span>Pedagogical Analysis Trap #1</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              The Scale and Optimization Trap (100,000 Rows)
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Most beginner projects contain fewer than 1,000 rows, allowing poorly optimized loops to run instantly.
              In this corporate merger dataset containing <strong className="text-amber-300 font-mono">100,000 rows</strong>,
              relying on standard Pandas <code className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300 font-mono">iterrows()</code> or Python loops will cause timeouts or take hours to run.
              Students must learn and apply <strong className="text-emerald-400">Vectorized SIMD Operations</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onSelectDatasetSize && (
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-700 text-xs">
                {[1000, 10000, 50000, 100000, 250000].map((size) => (
                  <button
                    key={size}
                    onClick={() => {
                      onSelectDatasetSize(size);
                      setBenchCompleted(false);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold transition-all cursor-pointer ${
                      datasetSize === size
                        ? 'bg-amber-500 text-slate-950 font-bold shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {size >= 1000 ? `${size / 1000}k` : size}
                  </button>
                ))}
              </div>
            )}
            <button
              id="trap1-ask-ai"
              onClick={() => onOpenAITutor('How does vectorization optimize Pandas processing over 100,000 rows in corporate reconciliation?')}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Ask AI Tutor</span>
            </button>
            <button
              id="trap1-run-bench-btn"
              onClick={handleRunBenchmark}
              disabled={isRunningBench}
              className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-bold shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              <Play className={`w-4 h-4 fill-current ${isRunningBench ? 'animate-spin' : ''}`} />
              <span>{isRunningBench ? 'Running Benchmark...' : 'Execute Scale Benchmark'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Benchmark Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Naive Approach Card */}
        <div className="bg-slate-900/90 border border-red-500/30 rounded-2xl p-5 shadow-lg relative">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-red-500/20 text-red-400 rounded-lg">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-white">Naive Row-by-Row Loop</h3>
                <p className="text-xs text-red-400 font-mono">for row in df.iterrows()</p>
              </div>
            </div>
            <span className="text-xs px-2 py-0.5 bg-red-500/10 text-red-300 border border-red-500/30 rounded-md font-semibold">
              O(N) Overhead
            </span>
          </div>

          <div className="py-4 space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Execution Time ({datasetSize.toLocaleString()} rows)</span>
                <span className="font-mono text-red-400 font-bold">
                  {benchCompleted ? `${(naiveTime / 1000).toFixed(2)}s` : 'Pending test'}
                </span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-red-500 transition-all duration-1000 ${
                    benchCompleted ? 'w-full' : 'w-0'
                  }`} 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
                <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                  <Clock className="w-3.5 h-3.5 text-red-400" />
                  <span>CPU Bottleneck</span>
                </div>
                <p className="font-mono text-slate-200 font-bold">Python Interpreter Boxed Types</p>
              </div>
              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
                <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                  <HardDrive className="w-3.5 h-3.5 text-red-400" />
                  <span>Memory Allocated</span>
                </div>
                <p className="font-mono text-slate-200 font-bold">~{naiveMemory} MB</p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Iterating row-by-row generates a new Python <code className="text-slate-200">pd.Series</code> for every single row, causing millions of object allocations and garbage collection thrashing.
            </p>
          </div>
        </div>

        {/* Vectorized Approach Card */}
        <div className="bg-slate-900/90 border border-emerald-500/40 rounded-2xl p-5 shadow-lg relative">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
                <CheckCircle2 className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-white">Vectorized SIMD Processing</h3>
                <p className="text-xs text-emerald-400 font-mono">df['amount_usd'] = df['amt'] * df['fx']</p>
              </div>
            </div>
            <span className="text-xs px-2 py-0.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-md font-semibold">
              C-Level Vectorized
            </span>
          </div>

          <div className="py-4 space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Execution Time ({datasetSize.toLocaleString()} rows)</span>
                <span className="font-mono text-emerald-400 font-bold">
                  {benchCompleted ? `${vectorizedTime} ms (${speedup}x Faster!)` : 'Pending test'}
                </span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-emerald-500 transition-all duration-500 ${
                    benchCompleted ? 'w-2' : 'w-0'
                  }`} 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
                <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                  <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                  <span>SIMD Instructions</span>
                </div>
                <p className="font-mono text-slate-200 font-bold">AVX-512 / Contiguous C</p>
              </div>
              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
                <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Throughput</span>
                </div>
                <p className="font-mono text-emerald-300 font-bold">~4.2M Rows/sec</p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Vectorized computations operate over contiguous C memory buffers with zero Python loop overhead, executing in milliseconds even at 100,000+ rows.
            </p>
          </div>
        </div>
      </div>

      {/* Code Architecture Comparison */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="bg-slate-800/80 px-6 py-3 border-b border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold text-slate-200">
              Implementation Code Comparison (Python / Pandas)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveCodeTab('naive')}
              className={`px-3 py-1 text-xs rounded-lg font-medium transition-all ${
                activeCodeTab === 'naive'
                  ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ❌ Naive (Iterrows Loop)
            </button>
            <button
              onClick={() => setActiveCodeTab('vectorized')}
              className={`px-3 py-1 text-xs rounded-lg font-medium transition-all ${
                activeCodeTab === 'vectorized'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ✅ Enterprise (Vectorized)
            </button>
          </div>
        </div>

        <div className="p-6 font-mono text-xs overflow-x-auto bg-slate-950 text-slate-300 leading-relaxed">
          {activeCodeTab === 'naive' ? (
            <pre className="text-red-300/90">
{`# ❌ Anti-pattern: Iterating 100,000 rows in Python will time out
import pandas as pd

def naive_reconciliation_calc(transactions_df, rates_df):
    reconciled_amounts = []
    
    # ⚠️ DISASTER: iterrows() unpacks every row into a Series object (~45 seconds)
    for index, row in transactions_df.iterrows():
        rate = rates_df.loc[rates_df['currency'] == row['currency'], 'rate'].values[0]
        reconciled_amounts.append(row['amount'] * rate)
        
    transactions_df['amount_usd'] = reconciled_amounts
    return transactions_df`}
            </pre>
          ) : (
            <pre className="text-emerald-300/90">
{`# ✅ Enterprise Vectorization: Runs in 18ms across 100,000 rows
import pandas as pd

def vectorized_reconciliation_calc(transactions_df, rates_df):
    # Merge using index or hash-join
    merged = transactions_df.merge(rates_df, on=['currency', 'date'], how='left')
    
    # C-Level SIMD Vectorized Column Multiplication
    merged['amount_usd'] = merged['amount'].to_numpy() * merged['exchange_rate'].to_numpy()
    
    # Vectorized discount application
    merged['discounted_amount'] = merged['amount_usd'] * (1 - merged['discount_rate'].to_numpy())
    return merged`}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
};
