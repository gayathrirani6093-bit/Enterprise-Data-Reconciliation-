import React, { useState, useEffect } from 'react';
import { 
  GitFork, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  Database, 
  Play, 
  Code2 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CustomerHistoryRecord, SQLJoinResult } from '../types';
import { generateCustomerHistoryDatabase } from '../utils/sampleData';
import { generateRawLogs, extractTransactionsWithRegex, evaluateSQLCustomerJoin } from '../utils/engine';

interface Trap4VersionControlProps {
  onSolveTrap: (trapNum: number) => void;
  isSolved: boolean;
  onOpenAITutor: (query: string) => void;
}

export const Trap4VersionControl: React.FC<Trap4VersionControlProps> = ({
  onSolveTrap,
  isSolved,
  onOpenAITutor,
}) => {
  const [customerRecords, setCustomerRecords] = useState<CustomerHistoryRecord[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('USR-1001');
  const [sqlMode, setSqlMode] = useState<'naive' | 'window' | 'subquery'>('window');
  const [sqlStats, setSqlStats] = useState<SQLJoinResult | null>(null);

  useEffect(() => {
    const custs = generateCustomerHistoryDatabase();
    setCustomerRecords(custs);

    const { logs } = generateRawLogs(2000, 0.0);
    const { parsed } = extractTransactionsWithRegex(logs);
    const stats = evaluateSQLCustomerJoin(parsed, custs);
    setSqlStats(stats);
  }, []);

  const handleSelectMode = (mode: 'naive' | 'window' | 'subquery') => {
    setSqlMode(mode);
    if ((mode === 'window' || mode === 'subquery') && !isSolved) {
      onSolveTrap(4);
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
  };

  const selectedCustomerHistory = customerRecords.filter(c => c.userId === selectedUserId);

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-3xl space-y-2">
            <div className="flex items-center gap-2 text-purple-400 font-mono text-xs font-semibold uppercase tracking-wider">
              <GitFork className="w-4 h-4" />
              <span>Pedagogical Analysis Trap #4</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              The Version Control Trap (Advanced SQL Window Functions)
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              The corporate customer database is not a flat list; it is a <strong className="text-purple-300">historical audit log (SCD Type 2)</strong>.
              A single customer appears multiple times if their account tier, discount rate, or KYC status changed over the year.
              Restricted to basic SQL <code className="bg-slate-800 px-1.5 py-0.5 rounded text-red-300 font-mono">INNER JOIN</code>, each transaction will duplicate across every historical snapshot (Cartesian fanout), corrupting financial totals.
              Analysts must use <strong className="text-emerald-400 font-mono">ROW_NUMBER() OVER(PARTITION BY user_id ORDER BY updated_at DESC)</strong> to isolate the latest chronological snapshot.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => onOpenAITutor('Explain how SQL Window Functions (ROW_NUMBER OVER PARTITION BY) resolve Slowly Changing Dimensions in customer reconciliation.')}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Ask AI Tutor</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive SQL Query Strategy Selector */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              <span>SQL Resolution Engine & Join Strategy</span>
            </h3>
            <p className="text-xs text-slate-400">
              Select your join implementation to observe row counts and ledger accuracy.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-700">
            <button
              onClick={() => handleSelectMode('naive')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                sqlMode === 'naive'
                  ? 'bg-red-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ❌ Naive SQL Join (Fanout Explosion)
            </button>
            <button
              onClick={() => handleSelectMode('window')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                sqlMode === 'window'
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ✅ Window Function (ROW_NUMBER)
            </button>
            <button
              onClick={() => handleSelectMode('subquery')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                sqlMode === 'subquery'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ⚡ Correlated Subquery (MAX Date)
            </button>
          </div>
        </div>

        {/* Fanout warning if Naive */}
        {sqlMode === 'naive' && sqlStats && (
          <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/50 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-red-300 uppercase tracking-wider">
                Cartesian Fanout Defect: Dataset Inflated by {sqlStats.fanoutDuplicationRate}x!
              </h4>
              <p className="text-xs text-red-200/90 leading-relaxed">
                Because each customer has 3 historical version rows, every single transaction joined with all 3 versions.
                Total rows skyrocketed from <strong className="font-mono text-white">{sqlStats.totalTransactions.toLocaleString()}</strong> to <strong className="font-mono text-white">{sqlStats.naiveJoinedRows.toLocaleString()}</strong>, triple-counting revenue to <strong className="font-mono text-white">${sqlStats.duplicateRevenueUSD.toLocaleString()} USD</strong>!
              </p>
            </div>
          </div>
        )}

        {/* SQL Code Block View */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="bg-slate-800/80 px-4 py-2 text-xs font-bold text-slate-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono">
              <Code2 className="w-3.5 h-3.5 text-purple-400" />
              {sqlMode === 'naive' ? 'naive_merger_join.sql' : sqlMode === 'window' ? 'window_function_reconcile.sql' : 'correlated_subquery.sql'}
            </span>
            <span className="text-[11px] text-slate-400 font-mono">ANSI SQL Standard</span>
          </div>
          <div className="p-4 font-mono text-xs text-slate-300 overflow-x-auto leading-relaxed">
            {sqlMode === 'naive' && (
              <pre className="text-red-300">
{`-- ❌ NAIVE JOIN: Produces Cartesian Multiplier (Fanout)
SELECT 
    t.tx_id,
    t.date,
    t.amount,
    c.name AS customer_name,
    c.tier,
    c.discount_rate
FROM transactions t
INNER JOIN customer_history c
    ON t.user_id = c.user_id;
-- ⚠️ PROBLEM: A user with 3 historical status records produces 3 duplicate output rows!`}
              </pre>
            )}

            {sqlMode === 'window' && (
              <pre className="text-emerald-300">
{`-- ✅ ENTERPRISE WINDOW FUNCTION (ROW_NUMBER() OVER PARTITION)
WITH RankedCustomerSnapshots AS (
    SELECT 
        user_id,
        name,
        email,
        tier,
        status,
        country,
        discount_rate,
        updated_at,
        ROW_NUMBER() OVER (
            PARTITION BY user_id 
            ORDER BY updated_at DESC
        ) AS rank_order
    FROM customer_history
)
SELECT 
    t.tx_id,
    t.date,
    t.amount,
    c.name AS customer_name,
    c.tier,
    c.discount_rate
FROM transactions t
INNER JOIN RankedCustomerSnapshots c
    ON t.user_id = c.user_id
WHERE c.rank_order = 1; -- 🎯 Isolates strictly the latest chronological profile`}
              </pre>
            )}

            {sqlMode === 'subquery' && (
              <pre className="text-blue-300">
{`-- ⚡ CORRELATED SUBQUERY (MAX updated_at)
SELECT 
    t.tx_id,
    t.date,
    t.amount,
    c.name AS customer_name,
    c.tier,
    c.discount_rate
FROM transactions t
INNER JOIN customer_history c
    ON t.user_id = c.user_id
    AND c.updated_at = (
        SELECT MAX(c_sub.updated_at)
        FROM customer_history c_sub
        WHERE c_sub.user_id = t.user_id
    );`}
              </pre>
            )}
          </div>
        </div>

        {/* Execution Control */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <div className="text-xs font-mono text-slate-400">
            Selected Strategy: {sqlMode === 'naive' ? (
              <span className="text-red-400 font-bold">❌ Cartesian Fanout (3x Duplication)</span>
            ) : (
              <span className="text-emerald-400 font-bold">✅ Deduplicated (Rank #1 Latest Snapshot)</span>
            )}
          </div>
          <button
            id="execute-sql-btn"
            onClick={() => {
              if (sqlMode === 'window' || sqlMode === 'subquery') {
                onSolveTrap(4);
                confetti({
                  particleCount: 60,
                  spread: 60,
                  origin: { y: 0.6 },
                });
              }
            }}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              sqlMode === 'naive'
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-900/30'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{sqlMode === 'naive' ? 'Select Window Function Above to Solve' : 'Execute Window Query (Resolve Trap 4)'}</span>
          </button>
        </div>
      </div>

      {/* Customer Audit Trail Inspector */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-purple-400" />
              <span>Customer History Table (SCD Type 2 Timeline)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Inspect how each corporate account evolved over time with multiple status snapshots.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-mono">Select User:</span>
            <select
              id="customer-user-select"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-purple-300 rounded-lg px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-purple-500"
            >
              {Array.from(new Set(customerRecords.map(c => c.userId))).map(uid => (
                <option key={uid} value={uid}>
                  {uid} ({customerRecords.find(c => c.userId === uid)?.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Partition Records Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 text-[11px]">
              <tr>
                <th className="p-3">Record ID</th>
                <th className="p-3">User ID</th>
                <th className="p-3">Account Name</th>
                <th className="p-3">Updated Timestamp</th>
                <th className="p-3">Tier</th>
                <th className="p-3">Status</th>
                <th className="p-3">Discount</th>
                <th className="p-3 text-center">Window Rank</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {selectedCustomerHistory.map((rec, index) => {
                // Rank 1 is the latest
                const isLatest = index === selectedCustomerHistory.length - 1;
                const windowRank = selectedCustomerHistory.length - index;

                return (
                  <tr
                    key={rec.recordId}
                    className={`transition-all ${
                      isLatest
                        ? 'bg-emerald-950/20 text-slate-200 font-bold border-l-4 border-l-emerald-500'
                        : 'text-slate-400 hover:bg-slate-800/30'
                    }`}
                  >
                    <td className="p-3 text-purple-400">{rec.recordId}</td>
                    <td className="p-3 text-slate-300">{rec.userId}</td>
                    <td className="p-3 text-white font-sans">{rec.name}</td>
                    <td className="p-3 text-slate-400">{rec.updatedAt}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        rec.tier === 'ENTERPRISE' ? 'bg-purple-500/20 text-purple-300' :
                        rec.tier === 'PRO' ? 'bg-blue-500/20 text-blue-300' : 'bg-slate-700 text-slate-300'
                      }`}>
                        {rec.tier}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] ${
                        rec.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {rec.status}
                      </span>
                    </td>
                    <td className="p-3 text-emerald-400 font-bold">
                      {(rec.discountRate * 100).toFixed(0)}%
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
                        windowRank === 1
                          ? 'bg-emerald-500 text-slate-950 shadow-sm'
                          : 'bg-slate-800 text-slate-500'
                      }`}>
                        Rank #{windowRank} {windowRank === 1 ? '🎯 (Kept)' : '❌ (Filtered)'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
