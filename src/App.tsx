import React, { useState } from 'react';
import { Header } from './components/Header';
import { TrapNav } from './components/TrapNav';
import { TrapOverview } from './components/TrapOverview';
import { Trap1Scale } from './components/Trap1Scale';
import { Trap2Unstructured } from './components/Trap2Unstructured';
import { Trap3Temporal } from './components/Trap3Temporal';
import { Trap4VersionControl } from './components/Trap4VersionControl';
import { PipelineDashboard } from './components/PipelineDashboard';
import { AuditReportModal } from './components/AuditReportModal';
import { AIAssistantModal } from './components/AIAssistantModal';
import { executeFullReconciliationPipeline } from './utils/engine';
import { PipelineExecutionReport } from './types';
import confetti from 'canvas-confetti';

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'trap1' | 'trap2' | 'trap3' | 'trap4' | 'pipeline'>('overview');
  const [datasetSize, setDatasetSize] = useState<number>(100000);
  const [solvedTraps, setSolvedTraps] = useState<Record<number, boolean>>({
    1: false,
    2: false,
    3: false,
    4: false,
  });

  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [isAITutorOpen, setIsAITutorOpen] = useState(false);
  const [aiTutorQuery, setAiTutorQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [pipelineReport, setPipelineReport] = useState<PipelineExecutionReport | null>(null);
  const [pipelineRunTrigger, setPipelineRunTrigger] = useState<number>(0);

  const handleSolveTrap = (trapNum: number) => {
    setSolvedTraps((prev) => ({
      ...prev,
      [trapNum]: true,
    }));
  };

  const handleOpenAITutor = (query: string = '') => {
    setAiTutorQuery(query);
    setIsAITutorOpen(true);
  };

  const handleReset = () => {
    setSolvedTraps({
      1: false,
      2: false,
      3: false,
      4: false,
    });
    setPipelineReport(null);
    setActiveTab('overview');
  };

  const handleRunFullPipeline = () => {
    setActiveTab('pipeline');
    setPipelineRunTrigger((prev) => prev + 1);
  };

  const activeTrapNum = activeTab === 'trap1' ? 1 : activeTab === 'trap2' ? 2 : activeTab === 'trap3' ? 3 : activeTab === 'trap4' ? 4 : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Navigation */}
      <Header
        datasetSize={datasetSize}
        onSelectDatasetSize={setDatasetSize}
        onRunPipeline={handleRunFullPipeline}
        onOpenAuditReport={() => setIsAuditModalOpen(true)}
        onOpenAIAssistant={() => handleOpenAITutor()}
        onReset={handleReset}
        onNavigateOverview={() => setActiveTab('overview')}
        isProcessing={isProcessing}
        activeTrap={activeTrapNum}
        solvedTraps={solvedTraps}
      />

      {/* Trap Navigator */}
      <TrapNav
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        solvedTraps={solvedTraps}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab !== 'overview' && (
          <div className="mb-6 flex items-center justify-between">
            <button
              onClick={() => setActiveTab('overview')}
              className="text-xs text-slate-400 hover:text-blue-400 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              ← Back to Pedagogical Analysis Overview
            </button>
            <span className="text-xs font-mono text-slate-500">
              Active Dataset: {datasetSize.toLocaleString()} rows
            </span>
          </div>
        )}

        {activeTab === 'overview' && (
          <TrapOverview
            onSelectTab={(tab) => setActiveTab(tab)}
            solvedTraps={solvedTraps}
            onRunFullPipeline={handleRunFullPipeline}
          />
        )}

        {activeTab === 'trap1' && (
          <Trap1Scale
            datasetSize={datasetSize}
            onSelectDatasetSize={setDatasetSize}
            onSolveTrap={handleSolveTrap}
            isSolved={!!solvedTraps[1]}
            onOpenAITutor={handleOpenAITutor}
          />
        )}

        {activeTab === 'trap2' && (
          <Trap2Unstructured
            onSolveTrap={handleSolveTrap}
            isSolved={!!solvedTraps[2]}
            onOpenAITutor={handleOpenAITutor}
          />
        )}

        {activeTab === 'trap3' && (
          <Trap3Temporal
            onSolveTrap={handleSolveTrap}
            isSolved={!!solvedTraps[3]}
            onOpenAITutor={handleOpenAITutor}
          />
        )}

        {activeTab === 'trap4' && (
          <Trap4VersionControl
            onSolveTrap={handleSolveTrap}
            isSolved={!!solvedTraps[4]}
            onOpenAITutor={handleOpenAITutor}
          />
        )}

        {activeTab === 'pipeline' && (
          <PipelineDashboard
            datasetSize={datasetSize}
            onOpenAuditReport={() => setIsAuditModalOpen(true)}
            onOpenAITutor={handleOpenAITutor}
            sharedReport={pipelineReport}
            onReportGenerated={setPipelineReport}
            onSolveAllTraps={() => setSolvedTraps({ 1: true, 2: true, 3: true, 4: true })}
            runTrigger={pipelineRunTrigger}
          />
        )}
      </main>

      {/* Modals */}
      <AuditReportModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        report={pipelineReport}
        datasetSize={datasetSize}
      />

      <AIAssistantModal
        isOpen={isAITutorOpen}
        onClose={() => setIsAITutorOpen(false)}
        initialQuery={aiTutorQuery}
        activeTrap={activeTrapNum || 1}
      />

      {/* Footer */}
      <footer className="bg-slate-900/60 border-t border-slate-800/80 py-6 mt-12 text-xs text-slate-500 text-center">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            Enterprise Data Reconciliation Simulator • Simulating Real-World Corporate Mergers
          </p>
          <div className="flex items-center gap-4 text-slate-400 font-mono text-[11px]">
            <span>100K Vectorized SIMD</span>
            <span>•</span>
            <span>Regex Filter</span>
            <span>•</span>
            <span>Forex ffill</span>
            <span>•</span>
            <span>SQL Window Rank #1</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
