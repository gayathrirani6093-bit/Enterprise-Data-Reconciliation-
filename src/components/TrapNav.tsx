import React from 'react';
import { 
  Zap, 
  FileCode2, 
  CalendarClock, 
  GitFork, 
  Workflow,
  CheckCircle2, 
  AlertCircle,
  Layers
} from 'lucide-react';

interface TrapNavProps {
  activeTab: 'overview' | 'trap1' | 'trap2' | 'trap3' | 'trap4' | 'pipeline';
  onSelectTab: (tab: 'overview' | 'trap1' | 'trap2' | 'trap3' | 'trap4' | 'pipeline') => void;
  solvedTraps: Record<number, boolean>;
}

export const TrapNav: React.FC<TrapNavProps> = ({
  activeTab,
  onSelectTab,
  solvedTraps,
}) => {
  const tabs = [
    {
      id: 'overview',
      trapNum: 0,
      name: 'Overview',
      subtitle: 'Analysis & 4 Traps Map',
      icon: Layers,
      color: 'slate',
    },
    {
      id: 'trap1',
      trapNum: 1,
      name: 'Scale & Optimization',
      subtitle: '100K Rows & Vectorization',
      icon: Zap,
      color: 'amber',
    },
    {
      id: 'trap2',
      trapNum: 2,
      name: 'Unstructured Data',
      subtitle: 'Regex Log & JSON Extraction',
      icon: FileCode2,
      color: 'blue',
    },
    {
      id: 'trap3',
      trapNum: 3,
      name: 'Temporal Gap (Forex)',
      subtitle: '28% Silent Weekend Loss & ffill',
      icon: CalendarClock,
      color: 'rose',
    },
    {
      id: 'trap4',
      trapNum: 4,
      name: 'Version Control (SQL)',
      subtitle: 'SCD Customer History & Window Fn',
      icon: GitFork,
      color: 'purple',
    },
    {
      id: 'pipeline',
      trapNum: 0,
      name: 'Reconciliation Pipeline',
      subtitle: 'Full 100K Enterprise Runner',
      icon: Workflow,
      color: 'emerald',
    },
  ] as const;

  return (
    <div className="bg-slate-900/90 border-b border-slate-800 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex overflow-x-auto no-scrollbar gap-2 py-2.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const isSolved = tab.trapNum > 0 ? !!solvedTraps[tab.trapNum] : false;

          return (
            <button
              key={tab.id}
              id={`tab-btn-${tab.id}`}
              onClick={() => onSelectTab(tab.id as any)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-left transition-all shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-slate-800 border-blue-500/60 shadow-md shadow-blue-500/10'
                  : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700'
              }`}
            >
              <div
                className={`p-2 rounded-lg ${
                  isActive
                    ? 'bg-blue-600/30 text-blue-400 border border-blue-500/30'
                    : 'bg-slate-800 text-slate-400 border border-slate-700/50'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold tracking-tight truncate ${
                      isActive ? 'text-white' : 'text-slate-300'
                    }`}
                  >
                    {tab.trapNum > 0 ? `Trap ${tab.trapNum}: ${tab.name}` : tab.name}
                  </span>

                  {tab.trapNum > 0 && (
                    <span
                      title={isSolved ? 'Trap Solved' : 'Trap Pending'}
                      className="inline-flex items-center"
                    >
                      {isSolved ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
                      )}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 truncate">{tab.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
