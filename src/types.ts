export interface RawLogEntry {
  id: string;
  rawText: string;
  isCorrupted: boolean;
  timestamp: string;
  node: string;
}

export interface ParsedTransaction {
  txId: string;
  date: string;
  userId: string;
  productId: string;
  amount: number;
  currency: 'USD' | 'EUR' | 'GBP' | 'JPY' | 'CAD' | 'AUD';
  rawIndex: number;
  dayOfWeek: string;
  isWeekend: boolean;
}

export interface ForexQuote {
  date: string;
  currency: string;
  rateToUSD: number;
  isMarketOpen: boolean; // false on Saturday/Sunday
  source: string;
}

export interface CustomerHistoryRecord {
  recordId: string;
  userId: string;
  name: string;
  email: string;
  tier: 'STANDARD' | 'PRO' | 'ENTERPRISE' | 'VIP';
  status: 'PROSPECT' | 'PENDING_KYC' | 'ACTIVE' | 'SUSPENDED' | 'CHURNED';
  country: string;
  discountRate: number;
  updatedAt: string; // ISO date string
  version: number;
}

export interface ReconciledTransaction {
  txId: string;
  date: string;
  userId: string;
  customerName: string;
  customerTier: string;
  customerStatus: string;
  customerCountry: string;
  productId: string;
  originalAmount: number;
  currency: string;
  exchangeRate: number;
  rateDateUsed: string;
  wasForwardFilled: boolean;
  amountUSD: number;
  discountedAmountUSD: number;
  isClean: boolean;
}

export interface TrapMetric {
  id: number;
  title: string;
  trapName: string;
  status: 'locked' | 'unresolved' | 'trapped' | 'resolved';
  naiveMetricLabel: string;
  naiveMetricValue: string;
  optimizedMetricLabel: string;
  optimizedMetricValue: string;
  conceptSummary: string;
}

export interface BenchmarkResult {
  rowCount: number;
  iterativeTimeMs: number;
  vectorizedTimeMs: number;
  speedupFactor: number;
  memoryIterativeMB: number;
  memoryVectorizedMB: number;
}

export interface TemporalJoinResult {
  totalRows: number;
  innerJoinRowsKept: number;
  innerJoinRowsDropped: number;
  innerJoinDropPercent: number;
  ffillRowsKept: number;
  innerJoinRevenueUSD: number;
  ffillRevenueUSD: number;
  lostRevenueUSD: number;
  weekendRows: number;
}

export interface SQLJoinResult {
  totalTransactions: number;
  naiveJoinedRows: number; // Fanout explosion
  windowFunctionRows: number; // Exactly matched 1:1
  fanoutDuplicationRate: number;
  duplicateRevenueUSD: number;
  correctRevenueUSD: number;
}

export interface PipelineExecutionReport {
  datasetSize: number;
  rawLogsIngested: number;
  corruptLogsFiltered: number;
  validTransactionsParsed: number;
  weekendTransactionsCount: number;
  weekendTransactionsRecovered: number;
  uniqueCustomersJoined: number;
  totalReconciledUSD: number;
  reconciliationStatus: 'PERFECT' | 'DISCREPANCY_DETECTED' | 'FAILED_AUDIT';
  processingTimeMs: number;
  vectorizedSpeedup: string;
  auditVarianceUSD: number;
}
