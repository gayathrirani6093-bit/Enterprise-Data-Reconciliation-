import React from 'react';
import { 
  Zap, 
  FileCode2, 
  CalendarClock, 
  GitFork, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  ShieldAlert, 
  Layers, 
  Play, 
  Workflow 
} from 'lucide-react';

interface TrapOverviewProps {
  onSelectTab: (tab: 'trap1' | 'trap2' | 'trap3' | 'trap4' | 'pipeline') => void;
  solvedTraps: Record<number, boolean>;
  onRunFullPipeline: () => void;
}

export const TrapOverview: React.FC<TrapOverviewProps> = ({
  onSelectTab,
  solvedTraps,
  onRunFullPipeline,
}) => {
  const traps = [
    {
      id: 1,
      tabKey: 'trap1' as const,
      title: 'The Scale and Optimization Trap',
      subtitle: '100,000 Rows & Vectorized SIMD Operations',
      icon: Zap,
      badgeColor: 'amber',
      problem: 'Most beginner projects have <1,000 rows. On 100,000 rows, standard Pandas iterrows() or Python loops cause execution timeouts taking minutes or hours.',
      solution: 'Apply C-level vectorized SIMD array transformations to complete in ~15ms (2,500x speedup).',
      metricNaive: '~45.2s (iterrows loop)',
      metricOpt: '18ms (Vectorized SIMD)',
    },
    {
      id: 2,
      tabKey: 'trap2' as const,
      title: 'The Unstructured Data Trap',
      subtitle: 'Server Logs & Corrupted Error Discarding',
      icon: FileCode2,
      badgeColor: 'blue',
      problem: 'Data is buried inside messy, unstructured server log strings with embedded JSON payloads alongside HTTP 502/segfault error traces.',
      solution: 'Learn Regular Expressions (Regex) to cleanly extract JSON attributes while safely filtering corrupted error dumps.',
      metricNaive: 'pd.read_csv() (Crashes)',
      metricOpt: 're.compile() (100% Extracted)',
    },
    {
      id: 3,
      tabKey: 'trap3' as const,
      title: 'The Temporal Reconciliation Trap',
      subtitle: 'Time-Series Forex & 28.5% Weekend Data Loss',
      icon: CalendarClock,
      badgeColor: 'rose',
      problem: 'Forex exchange rates are published Monday to Friday only. A standard INNER JOIN silently drops all Saturday & Sunday records (28.57% of data lost)!',
      solution: 'Recognize temporal gaps and apply forward-filling (ffill) to roll Friday rates into Saturday and Sunday.',
      metricNaive: '-28.5% Silent Row Purge',
      metricOpt: '100% Ledger Balance (ffill)',
    },
    {
      id: 4,
      tabKey: 'trap4' as const,
      title: 'The Version Control Trap',
      subtitle: 'Customer SCD History & SQL Window Functions',
      icon: GitFork,
      badgeColor: 'purple',
      problem: 'Customer database is an SCD Type 2 historical change log with multiple versions per user. Naive SQL JOIN produces Cartesian fanouts and 3x duplicate counts.',
      solution: 'Use Window Functions (ROW_NUMBER() OVER PARTITION BY user_id ORDER BY updated_at DESC) to isolate the latest status (Rank #1).',
      metricNaive: '3x Cartesian Fanout',
      metricOpt: '1:1 Deduplicated (Rank #1)',
    },
  ];

  const totalSolved = Object.values(solvedTraps).filter(Boolean).length;

  return (
    <div className="space-y-8">
      {/* Hero Pedagogical Analysis Callout */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-full text-xs font-semibold uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5" />
            <span>Capstone Curriculum & Simulation Workbench</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Pedagogical Analysis: Why the Enterprise Data Reconciliation Project is Difficult
          </h2>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            The Enterprise Data Reconciliation capstone intentionally simulates the chaotic environment of a real-world corporate merger. 
            The difficulty is compartmentalized into <strong className="text-white">four distinct technical traps</strong> that separate entry-level students from employable enterprise data analysts.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={onRunFullPipeline}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-900/40 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch 100,000-Row Pipeline</span>
            </button>

            <div className="flex items-center gap-2 px-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-xs font-medium text-slate-300">
              <span className="text-slate-400">Mastery Progress:</span>
              <span className={`font-mono font-bold ${totalSolved === 4 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {totalSolved} of 4 Traps Solved
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Traps Interactive Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {traps.map((trap) => {
          const Icon = trap.icon;
          const isSolved = !!solvedTraps[trap.id];

          return (
            <div
              key={trap.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 shadow-xl flex flex-col justify-between transition-all group"
            >
              <div className="space-y-4">
                {/* Card Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${
                      trap.badgeColor === 'amber' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                      trap.badgeColor === 'blue' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                      trap.badgeColor === 'rose' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                        Trap #{trap.id}
                      </span>
                      <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">
                        {trap.title}
                      </h3>
                    </div>
                  </div>

                  {isSolved ? (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Solved
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-medium text-slate-400 bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400" /> Pending
                    </span>
                  )}
                </div>

                <p className="text-xs font-mono text-slate-400">
                  {trap.subtitle}
                </p>

                {/* Problem vs Solution */}
                <div className="space-y-2.5 text-xs">
                  <div className="bg-red-950/20 border border-red-900/30 p-3 rounded-xl">
                    <span className="font-bold text-red-300 block mb-1">❌ The Trap (Failure Mode):</span>
                    <p className="text-red-200/80 leading-relaxed">{trap.problem}</p>
                  </div>
                  <div className="bg-emerald-950/20 border border-emerald-900/30 p-3 rounded-xl">
                    <span className="font-bold text-emerald-300 block mb-1">✅ Enterprise Remedy:</span>
                    <p className="text-emerald-200/80 leading-relaxed">{trap.solution}</p>
                  </div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">NAIVE APPROACH</span>
                    <span className="font-bold text-red-400">{trap.metricNaive}</span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">VECTOR / OPTIMIZED</span>
                    <span className="font-bold text-emerald-400">{trap.metricOpt}</span>
                  </div>
                </div>
              </div>

              {/* Click to Enter Trap Lab Button */}
              <button
                id={`enter-trap-${trap.id}-btn`}
                onClick={() => onSelectTab(trap.tabKey)}
                className="mt-5 w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Enter Trap {trap.id} Interactive Lab</span>
                <ArrowRight className="w-4 h-4 text-blue-400" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
