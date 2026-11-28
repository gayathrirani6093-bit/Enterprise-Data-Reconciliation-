import React, { useState, useEffect } from 'react';
import { 
  FileCode2, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Play, 
  Sparkles, 
  Check, 
  Search 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { RawLogEntry, ParsedTransaction } from '../types';
import { generateRawLogs, extractTransactionsWithRegex } from '../utils/engine';

interface Trap2UnstructuredProps {
  onSolveTrap: (trapNum: number) => void;
  isSolved: boolean;
  onOpenAITutor: (query: string) => void;
}

export const Trap2Unstructured: React.FC<Trap2UnstructuredProps> = ({
  onSolveTrap,
  isSolved,
  onOpenAITutor,
}) => {
  const [regexInput, setRegexInput] = useState('AUDIT_TX:\\s*(\\{.*?\\})');
  const [sampleLogs, setSampleLogs] = useState<RawLogEntry[]>([]);
  const [parsedResults, setParsedResults] = useState<ParsedTransaction[]>([]);
  const [corruptCount, setCorruptCount] = useState(0);
  const [failedCount, setFailedCount] = useState(0);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');

  // Initial sample log generation
  useEffect(() => {
    const { logs, corruptCount: cCount } = generateRawLogs(50, 0.2); // 50 sample logs with 20% corrupt for visual clarity
    setSampleLogs(logs);
    setCorruptCount(cCount);

    const { parsed, failedCount: fCount } = extractTransactionsWithRegex(logs, regexInput);
    setParsedResults(parsed);
    setFailedCount(fCount);
  }, []);

  const handleTestRegex = (pattern: string = regexInput) => {
    setIsEvaluating(true);
    setTimeout(() => {
      const { parsed, failedCount: fCount } = extractTransactionsWithRegex(sampleLogs, pattern);
      setParsedResults(parsed);
      setFailedCount(fCount);
      setIsEvaluating(false);

      const isBroken = pattern.includes('{.*}') && !pattern.includes('AUDIT_TX');
      if (parsed.length > 0 && fCount >= corruptCount && !isBroken) {
        if (!isSolved) {
          onSolveTrap(2);
          confetti({
            particleCount: 60,
            spread: 60,
            origin: { y: 0.6 },
          });
        }
      }
    }, 300);
  };

  const regexPresets = [
    {
      name: 'Standard JSON Capture',
      pattern: 'AUDIT_TX:\\s*(\\{.*?\\})',
      desc: 'Matches AUDIT_TX label and captures raw JSON payload object',
    },
    {
      name: 'Strict JSON Bracket Match',
      pattern: 'AUDIT_TX:\\s*(\\{[^\\n]+\\})',
      desc: 'Captures full unbroken bracketed JSON payload on single line',
    },
    {
      name: 'Broken Pattern (Fails on Corrupt)',
      pattern: '\\{.*\\}',
      desc: 'Naive greedy match that will accidentally capture corrupt traces',
    },
  ];

  const filteredLogs = sampleLogs.filter(l => 
    l.rawText.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-3xl space-y-2">
            <div className="flex items-center gap-2 text-blue-400 font-mono text-xs font-semibold uppercase tracking-wider">
              <FileCode2 className="w-4 h-4" />
              <span>Pedagogical Analysis Trap #2</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              The Unstructured Data Trap (Regex & Corrupt Logs)
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              In real enterprise mergers, data is not provided in neat CSV columns. Critical transaction attributes 
              (<code className="text-blue-300">Date</code>, <code className="text-blue-300">User ID</code>, <code className="text-blue-300">Product ID</code>, and <code className="text-blue-300">Amount</code>) 
              are buried inside messy, unstructured server log strings with corrupted network stack traces.
              Analysts cannot use standard <code className="bg-slate-800 px-1.5 py-0.5 rounded text-blue-300 font-mono">pd.read_csv()</code>—they must master <strong className="text-emerald-400">Regular Expressions (Regex)</strong> to parse JSON payloads while safely discarding corrupt errors.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => onOpenAITutor('Explain how to write robust Regex to extract JSON payloads from messy server logs in Python.')}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Ask AI Tutor</span>
            </button>
          </div>
        </div>
      </div>

      {/* Regex Editor and Preset Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-400" />
              <span>Regular Expression Parser Workbench</span>
            </h3>
            <p className="text-xs text-slate-400">
              Tune your Regex pattern to match valid AUDIT_TX JSON payloads and filter out corrupt HTTP 502/segfault traces.
            </p>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            {regexPresets.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setRegexInput(preset.pattern);
                  handleTestRegex(preset.pattern);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                  regexInput === preset.pattern
                    ? 'bg-blue-600/30 border-blue-500/60 text-blue-200'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {/* Regex Input Field */}
        <div className="flex flex-col sm:flex-row items-stretch gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 font-mono text-xs">
              re.compile(r'
            </div>
            <input
              type="text"
              id="regex-pattern-input"
              value={regexInput}
              onChange={(e) => setRegexInput(e.target.value)}
              placeholder="e.g. AUDIT_TX:\s*(\{.*?\})"
              className="w-full pl-28 pr-12 py-3 bg-slate-950 border border-slate-700 rounded-xl text-emerald-400 font-mono text-sm focus:outline-none focus:border-blue-500"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-500 font-mono text-xs">
              ')
            </div>
          </div>

          <button
            id="apply-regex-btn"
            onClick={() => handleTestRegex(regexInput)}
            disabled={isEvaluating}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isEvaluating ? 'Evaluating...' : 'Extract & Parse'}</span>
          </button>
        </div>

        {/* Real-time Extraction Telemetry */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="bg-slate-800/60 border border-slate-700/60 p-3 rounded-xl">
            <span className="text-xs text-slate-400">Total Raw Logs</span>
            <p className="text-lg font-mono font-bold text-white">{sampleLogs.length}</p>
          </div>
          <div className="bg-slate-800/60 border border-slate-700/60 p-3 rounded-xl">
            <span className="text-xs text-emerald-400">Successfully Extracted</span>
            <p className="text-lg font-mono font-bold text-emerald-400">{parsedResults.length}</p>
          </div>
          <div className="bg-slate-800/60 border border-slate-700/60 p-3 rounded-xl">
            <span className="text-xs text-red-400">Corrupted Discarded</span>
            <p className="text-lg font-mono font-bold text-red-400">{failedCount}</p>
          </div>
          <div className="bg-slate-800/60 border border-slate-700/60 p-3 rounded-xl">
            <span className="text-xs text-blue-400">Extraction Health</span>
            <p className="text-lg font-mono font-bold text-blue-400">
              {sampleLogs.length > 0
                ? `${Math.round((parsedResults.length / (sampleLogs.length - corruptCount)) * 100)}%`
                : '100%'}
            </p>
          </div>
        </div>
      </div>

      {/* Raw Logs vs Parsed Output Split Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left: Raw Logs Stream */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col h-[480px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-slate-800 text-slate-300 rounded-lg">
                <FileCode2 className="w-4 h-4" />
              </span>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Raw Legacy Server Ingress Stream
              </h4>
            </div>

            <div className="relative w-40">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-500" />
              <input
                type="text"
                placeholder="Search raw logs..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full pl-8 pr-2 py-1 bg-slate-950 border border-slate-700 rounded-lg text-[11px] text-slate-300 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto font-mono text-[11px] space-y-2 pt-3 pr-1">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className={`p-2.5 rounded-lg border leading-tight ${
                  log.isCorrupted
                    ? 'bg-red-950/30 border-red-800/40 text-red-300/90'
                    : 'bg-slate-950 border-slate-800/80 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1 text-[10px]">
                  <span className={log.isCorrupted ? 'text-red-400 font-bold' : 'text-slate-400'}>
                    {log.timestamp} [{log.node}]
                  </span>
                  {log.isCorrupted ? (
                    <span className="flex items-center gap-1 text-red-400 font-bold">
                      <XCircle className="w-3 h-3" /> Corrupt Trace
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Check className="w-3 h-3" /> Valid Payload
                    </span>
                  )}
                </div>
                <div className="break-all">{log.rawText}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Extracted Structured Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col h-[480px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
                <CheckCircle2 className="w-4 h-4" />
              </span>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Extracted Structured Attributes ({parsedResults.length} rows)
              </h4>
            </div>
            <span className="text-[11px] text-emerald-400 font-mono font-semibold">
              Schema: (Date, User, Product, Amount, FX)
            </span>
          </div>

          <div className="flex-1 overflow-y-auto pt-3">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950 text-slate-400 sticky top-0 border-b border-slate-800 text-[11px]">
                <tr>
                  <th className="p-2">TX ID</th>
                  <th className="p-2">Date</th>
                  <th className="p-2">User ID</th>
                  <th className="p-2">Product</th>
                  <th className="p-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {parsedResults.slice(0, 30).map((tx) => (
                  <tr key={tx.txId} className="hover:bg-slate-800/40 text-slate-300">
                    <td className="p-2 text-blue-400 font-bold">{tx.txId}</td>
                    <td className="p-2 text-slate-400">{tx.date}</td>
                    <td className="p-2 text-amber-300">{tx.userId}</td>
                    <td className="p-2 text-purple-300">{tx.productId}</td>
                    <td className="p-2 text-right font-bold text-emerald-400">
                      {tx.currency} {tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};
