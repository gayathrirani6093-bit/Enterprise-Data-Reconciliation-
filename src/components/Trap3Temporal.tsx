import React, { useState, useEffect } from 'react';
import { 
  CalendarClock, 
  AlertOctagon, 
  CheckCircle2, 
  Sparkles, 
  DollarSign, 
  Calendar, 
  TrendingDown 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ParsedTransaction, ForexQuote, TemporalJoinResult } from '../types';
import { generateRawLogs, extractTransactionsWithRegex, evaluateTemporalReconciliation } from '../utils/engine';
import { BASE_FOREX_RATES, generateForexTable } from '../utils/sampleData';

interface Trap3TemporalProps {
  onSolveTrap: (trapNum: number) => void;
  isSolved: boolean;
  onOpenAITutor: (query: string) => void;
}

export const Trap3Temporal: React.FC<Trap3TemporalProps> = ({
  onSolveTrap,
  isSolved,
  onOpenAITutor,
}) => {
  const [useForwardFill, setUseForwardFill] = useState(false);
  const [transactions, setTransactions] = useState<ParsedTransaction[]>([]);
  const [forexQuotes, setForexQuotes] = useState<ForexQuote[]>([]);
  const [temporalStats, setTemporalStats] = useState<TemporalJoinResult | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(2); // Default to March 2 (Saturday) to highlight the trap!

  useEffect(() => {
    // Generate ~5000 transactions across March 2024 to show accurate 28.57% weekend ratios
    const { logs } = generateRawLogs(5000, 0.0);
    const { parsed } = extractTransactionsWithRegex(logs);
    const quotes = generateForexTable('2024-03-01', 31);

    setTransactions(parsed);
    setForexQuotes(quotes);

    const stats = evaluateTemporalReconciliation(parsed, quotes);
    setTemporalStats(stats);
  }, []);

  const handleToggleFfill = (enabled: boolean) => {
    setUseForwardFill(enabled);
    if (enabled && !isSolved) {
      onSolveTrap(3);
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
  };

  // Calendar dates for March 2024 (1 to 31)
  const marchDates = Array.from({ length: 31 }, (_, i) => {
    const day = i + 1;
    const dateStr = `2024-03-${String(day).padStart(2, '0')}`;
    const d = new Date(`${dateStr}T00:00:00Z`);
    const dayOfWeek = d.getDay(); // 0 = Sun, 6 = Sat
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dayOfWeek];
    return { day, dateStr, isWeekend, dayName };
  });

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-3xl space-y-2">
            <div className="flex items-center gap-2 text-rose-400 font-mono text-xs font-semibold uppercase tracking-wider">
              <CalendarClock className="w-4 h-4" />
              <span>Pedagogical Analysis Trap #3</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              The Temporal Reconciliation Trap (28.5% Silent Weekend Loss)
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Financial forex market exchange rates are published daily on weekdays, but <strong className="text-rose-400">markets close on weekends</strong>.
              Saturday and Sunday transaction logs have no matching daily spot rate.
              A standard SQL or Pandas <code className="bg-slate-800 px-1.5 py-0.5 rounded text-rose-300 font-mono">INNER JOIN</code> will <strong className="text-rose-400">silently delete roughly 28%</strong> of the dataset (2 out of every 7 days)!
              To pass corporate audit, analysts must recognize the temporal gap and apply <strong className="text-emerald-400">Forward-Filling (ffill)</strong> to roll Friday's closing spot rate into the weekend.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => onOpenAITutor('Why does a standard INNER JOIN drop 28% of transactions on forex time-series data, and how does ffill solve it?')}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Ask AI Tutor</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Switch & High-Impact Metric Cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-rose-400" />
              <span>Temporal Join Strategy Selector</span>
            </h3>
            <p className="text-xs text-slate-400">
              Toggle between the dangerous standard Inner Join and the GAAP-compliant Forward-Fill method.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-700">
            <button
              id="temporal-inner-join-btn"
              onClick={() => handleToggleFfill(false)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                !useForwardFill
                  ? 'bg-red-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ❌ Naive Inner Join (Silent Drop)
            </button>
            <button
              id="temporal-ffill-btn"
              onClick={() => handleToggleFfill(true)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                useForwardFill
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ✅ Forward-Fill (ffill Friday Rate)
            </button>
          </div>
        </div>

        {/* Big Alert Banner if Naive Join is active */}
        {!useForwardFill && temporalStats && (
          <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/50 flex items-start gap-3">
            <AlertOctagon className="w-5 h-5 text-red-400 shrink-0 mt-0.5 animate-bounce" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-red-300 uppercase tracking-wider">
                Critical Audit Failure: 28.57% Silent Data Purge Active
              </h4>
              <p className="text-xs text-red-200/90 leading-relaxed">
                A standard INNER JOIN deleted <strong className="font-mono text-white">{temporalStats.innerJoinRowsDropped.toLocaleString()}</strong> weekend transactions ({temporalStats.innerJoinDropPercent}% of your entire database)!
                This wiped out <strong className="font-mono text-white">${temporalStats.lostRevenueUSD.toLocaleString()} USD</strong> in corporate ledger revenue without throwing a single error.
              </p>
            </div>
          </div>
        )}

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-xl">
            <span className="text-xs text-slate-400">Total Transactions Ingested</span>
            <p className="text-xl font-mono font-bold text-white mt-1">
              {temporalStats?.totalRows.toLocaleString() || '0'}
            </p>
            <span className="text-[11px] text-slate-500">March 1 – March 31, 2024</span>
          </div>

          <div className={`p-4 rounded-xl border ${
            useForwardFill ? 'bg-emerald-950/20 border-emerald-500/40' : 'bg-red-950/20 border-red-500/40'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300">Reconciled Ledger Rows</span>
              {useForwardFill ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-400" />
              )}
            </div>
            <p className={`text-xl font-mono font-bold mt-1 ${
              useForwardFill ? 'text-emerald-400' : 'text-red-400'
            }`}>
              {useForwardFill
                ? temporalStats?.totalRows.toLocaleString()
                : temporalStats?.innerJoinRowsKept.toLocaleString()}
            </p>
            <span className="text-[11px] text-slate-400">
              {useForwardFill ? '100% Data Integrity' : `-${temporalStats?.innerJoinRowsDropped.toLocaleString()} rows dropped`}
            </span>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-xl">
            <span className="text-xs text-slate-400">Reconciled Revenue (USD)</span>
            <p className="text-xl font-mono font-bold text-emerald-400 mt-1 flex items-center">
              <DollarSign className="w-4 h-4" />
              {useForwardFill
                ? temporalStats?.ffillRevenueUSD.toLocaleString(undefined, { minimumFractionDigits: 2 })
                : temporalStats?.innerJoinRevenueUSD.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
            <span className="text-[11px] text-slate-500">
              {useForwardFill ? 'Audited & Balanced' : 'Unbalanced shortfall'}
            </span>
          </div>

          <div className={`p-4 rounded-xl border ${
            useForwardFill ? 'bg-slate-800/60 border-slate-700/60' : 'bg-red-950/30 border-red-500/50'
          }`}>
            <span className="text-xs text-slate-300">Audit Discrepancy Variance</span>
            <p className={`text-xl font-mono font-bold mt-1 ${
              useForwardFill ? 'text-emerald-400' : 'text-red-400'
            }`}>
              {useForwardFill ? '$0.00 USD' : `-$${temporalStats?.lostRevenueUSD.toLocaleString()} USD`}
            </p>
            <span className="text-[11px] text-slate-400">
              {useForwardFill ? 'Zero discrepancy (Passed)' : 'Audit failure (Rejected)'}
            </span>
          </div>
        </div>
      </div>

      {/* Calendar Timeline Visualizer */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">
              March 2024 Forex Market Calendar & Temporal Gap Analysis
            </h3>
            <p className="text-xs text-slate-400">
              Notice how Saturday & Sunday have no spot price, requiring Friday forward-fill rate propagation.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Weekday (Market Open)
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Weekend (Market Closed)
            </span>
          </div>
        </div>

        {/* 7-day grid */}
        <div className="grid grid-cols-7 gap-2 pt-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="text-center font-bold text-xs text-slate-400 py-1 font-mono">
              {d}
            </div>
          ))}

          {/* Padding for March 1, 2024 which was Friday (dayOfWeek=5) */}
          <div className="opacity-0"></div>
          <div className="opacity-0"></div>
          <div className="opacity-0"></div>
          <div className="opacity-0"></div>
          <div className="opacity-0"></div>

          {marchDates.map((item) => {
            const isSelected = selectedDay === item.day;
            return (
              <button
                key={item.day}
                onClick={() => setSelectedDay(item.day)}
                className={`p-2.5 rounded-xl border text-left text-xs font-mono transition-all cursor-pointer ${
                  isSelected ? 'ring-2 ring-blue-400 border-blue-400 scale-[1.02]' : ''
                } ${
                  item.isWeekend
                    ? useForwardFill
                      ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-950/40'
                      : 'bg-red-950/30 border-red-500/40 text-red-300 hover:bg-red-950/50'
                    : 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700/80'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`font-bold ${isSelected ? 'text-blue-300' : ''}`}>{item.day}</span>
                  <span className="text-[10px] text-slate-400">{item.dayName}</span>
                </div>

                {item.isWeekend ? (
                  useForwardFill ? (
                    <div className="text-[10px] text-emerald-400 font-semibold mt-1">
                      <span>EUR: 1.0910</span>
                      <div className="text-[9px] text-emerald-300/80 bg-emerald-500/10 px-1 py-0.5 rounded mt-0.5">
                        ffill (Fri Rate)
                      </div>
                    </div>
                  ) : (
                    <div className="text-[10px] text-red-400 font-semibold mt-1">
                      <span>No Spot Quote</span>
                      <div className="text-[9px] text-red-300/80 bg-red-500/10 px-1 py-0.5 rounded mt-0.5">
                        INNER JOIN Drops!
                      </div>
                    </div>
                  )
                ) : (
                  <div className="text-[10px] text-slate-300 font-semibold mt-1">
                    <span>EUR: {(BASE_FOREX_RATES.EUR + (item.day % 3) * 0.002).toFixed(4)}</span>
                    <div className="text-[9px] text-slate-400 mt-0.5">Spot Active</div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Day Inspector Panel */}
        {(() => {
          const sel = marchDates.find(d => d.day === selectedDay) || marchDates[1];
          const eurRate = (BASE_FOREX_RATES.EUR + (sel.day % 3) * 0.002).toFixed(4);
          return (
            <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  <span className="text-xs font-bold text-white">
                    Inspecting Date: 2024-03-{String(sel.day).padStart(2, '0')} ({sel.dayName})
                  </span>
                  {sel.isWeekend ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                      WEEKEND - GLOBAL FX CLOSED
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      WEEKDAY - GLOBAL FX OPEN
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">
                  {sel.isWeekend ? (
                    useForwardFill ? (
                      <span className="text-emerald-300">
                        ✅ <strong>Forward-fill (ffill) active:</strong> Propagating Friday spot rates (EUR: 1.0910, GBP: 1.2740, JPY: 0.0067). All transaction logs on this date are 100% preserved.
                      </span>
                    ) : (
                      <span className="text-red-300">
                        ❌ <strong>INNER JOIN Failure:</strong> No exchange rate exists in the forex table for this weekend date. All transactions recorded on this date are silently deleted!
                      </span>
                    )
                  ) : (
                    <span className="text-slate-300">
                      Official published spot rates active (EUR: {eurRate}, GBP: 1.2740, JPY: 0.0067). Clean join.
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleToggleFfill(!useForwardFill)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    useForwardFill 
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white' 
                      : 'bg-red-600 hover:bg-red-500 text-white'
                  }`}
                >
                  {useForwardFill ? 'Switch to Naive Inner Join' : 'Apply Forward-Fill (ffill)'}
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
