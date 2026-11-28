import {
  RawLogEntry,
  ParsedTransaction,
  ForexQuote,
  CustomerHistoryRecord,
  ReconciledTransaction,
  BenchmarkResult,
  TemporalJoinResult,
  SQLJoinResult,
  PipelineExecutionReport,
} from '../types';
import {
  BASE_CURRENCIES,
  BASE_FOREX_RATES,
  SAMPLE_PRODUCTS,
  SAMPLE_USERS,
  SAMPLE_CUSTOMER_NAMES,
  generateCustomerHistoryDatabase,
  generateForexTable,
  getDayName,
} from './sampleData';

// Generate raw log batch (can generate up to 100,000 logs)
export function generateRawLogs(count: number = 100000, corruptRatio: number = 0.05): { logs: RawLogEntry[]; corruptCount: number } {
  const logs: RawLogEntry[] = [];
  let corruptCount = 0;
  const startDate = new Date('2024-03-01T00:00:00Z');

  const nodes = ['NODE_US_EAST_01', 'NODE_EU_CENTRAL_02', 'NODE_AP_SOUTH_01', 'INGRESS_GATEWAY_8'];
  const corruptTemplates = [
    (id: string) => `[2024-03-12 04:18:22.102] [GATEWAY] ERROR 502 Bad Gateway: Truncated buffer from upstream worker {"tx_id": "${id}" ... [CONNECTION RESET BY PEER]`,
    (id: string) => `[2024-03-14 11:05:49.001] [KERNEL] CRITICAL: Segmentation fault (core dumped) at 0x7ffd9b82 while flushing TX payload for ${id}`,
    (id: string) => `[2024-03-18 22:30:11.890] [AUDIT] WARN: Checksum mismatch (0xdeadbeef != 0x00) dropping corrupt packet for ${id}`,
    (id: string) => `[2024-03-25 15:40:02.441] [INGRESS] ERROR 400 Malformed Header: Content-Length mismatch, discarded payload {"tx_id": "${id}"`,
  ];

  for (let i = 1; i <= count; i++) {
    const txId = `TX-${String(i).padStart(6, '0')}`;
    const isCorrupted = Math.random() < corruptRatio;
    
    // Spread across 31 days of March 2024
    const dayOffset = (i % 31);
    const dateObj = new Date(startDate);
    dateObj.setDate(startDate.getDate() + dayOffset);
    const dateStr = dateObj.toISOString().split('T')[0];
    const timeStr = `${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}.${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
    
    const node = nodes[i % nodes.length];

    if (isCorrupted) {
      corruptCount++;
      const corruptGen = corruptTemplates[i % corruptTemplates.length];
      logs.push({
        id: txId,
        rawText: corruptGen(txId),
        isCorrupted: true,
        timestamp: `${dateStr} ${timeStr}`,
        node,
      });
    } else {
      const userId = SAMPLE_USERS[i % SAMPLE_USERS.length];
      const product = SAMPLE_PRODUCTS[i % SAMPLE_PRODUCTS.length];
      const currency = BASE_CURRENCIES[i % BASE_CURRENCIES.length];
      const amount = Number((product.basePrice * (0.8 + (i % 5) * 0.1)).toFixed(2));

      const payload = {
        tx_id: txId,
        date: dateStr,
        user_id: userId,
        product_id: product.id,
        amount: amount,
        currency: currency,
      };

      const rawText = `[${dateStr} ${timeStr}] [${node}] INFO AUDIT_TX: ${JSON.stringify(payload)} [STATUS=OK checksum=${(i * 1337).toString(16).slice(0, 4)}]`;

      logs.push({
        id: txId,
        rawText,
        isCorrupted: false,
        timestamp: `${dateStr} ${timeStr}`,
        node,
      });
    }
  }

  return { logs, corruptCount };
}

// Regex Extractor
export function extractTransactionsWithRegex(
  logs: RawLogEntry[],
  regexPatternStr: string = 'AUDIT_TX:\\s*(\\{.*?\\})'
): { parsed: ParsedTransaction[]; failedCount: number; validCount: number } {
  const parsed: ParsedTransaction[] = [];
  let failedCount = 0;
  let pattern: RegExp;

  try {
    pattern = new RegExp(regexPatternStr);
  } catch (e) {
    pattern = /AUDIT_TX:\s*(\{.*?\})/;
  }

  for (let i = 0; i < logs.length; i++) {
    const log = logs[i];
    const match = pattern.exec(log.rawText);

    if (!match || !match[1]) {
      failedCount++;
      continue;
    }

    try {
      const data = JSON.parse(match[1]);
      if (data.tx_id && data.date && data.user_id && data.product_id && data.amount && data.currency) {
        const d = new Date(data.date);
        const dayNum = d.getDay();
        const isWeekend = dayNum === 0 || dayNum === 6;

        parsed.push({
          txId: data.tx_id,
          date: data.date,
          userId: data.user_id,
          productId: data.product_id,
          amount: Number(data.amount),
          currency: data.currency,
          rawIndex: i,
          dayOfWeek: getDayName(data.date),
          isWeekend,
        });
      } else {
        failedCount++;
      }
    } catch {
      failedCount++;
    }
  }

  return { parsed, failedCount, validCount: parsed.length };
}

// Forward-Fill Temporal Forex Map
export function buildForwardFilledForexMap(forexQuotes: ForexQuote[], allDates: string[]): Map<string, { rateToUSD: number; wasForwardFilled: boolean; rateDateUsed: string }> {
  // Sort quotes chronologically
  const quoteMap = new Map<string, number>();
  forexQuotes.forEach(q => {
    quoteMap.set(`${q.date}_${q.currency}`, q.rateToUSD);
  });

  const filledMap = new Map<string, { rateToUSD: number; wasForwardFilled: boolean; rateDateUsed: string }>();

  BASE_CURRENCIES.forEach(curr => {
    if (curr === 'USD') {
      allDates.forEach(date => {
        filledMap.set(`${date}_${curr}`, { rateToUSD: 1.0, wasForwardFilled: false, rateDateUsed: date });
      });
      return;
    }

    let lastKnownRate = BASE_FOREX_RATES[curr] || 1.0;
    let lastKnownDate = allDates[0] || '2024-03-01';

    // Walk through dates in ascending order
    const sortedDates = [...allDates].sort();
    sortedDates.forEach(date => {
      const key = `${date}_${curr}`;
      if (quoteMap.has(key)) {
        lastKnownRate = quoteMap.get(key)!;
        lastKnownDate = date;
        filledMap.set(key, { rateToUSD: lastKnownRate, wasForwardFilled: false, rateDateUsed: date });
      } else {
        // Forward fill from Friday
        filledMap.set(key, { rateToUSD: lastKnownRate, wasForwardFilled: true, rateDateUsed: lastKnownDate });
      }
    });
  });

  return filledMap;
}

// Calculate Temporal Trap 3: Naive Inner Join vs Forward Fill
export function evaluateTemporalReconciliation(
  transactions: ParsedTransaction[],
  forexQuotes: ForexQuote[]
): TemporalJoinResult {
  const quoteSet = new Set<string>();
  const quoteRateMap = new Map<string, number>();
  
  forexQuotes.forEach(q => {
    quoteSet.add(`${q.date}_${q.currency}`);
    quoteRateMap.set(`${q.date}_${q.currency}`, q.rateToUSD);
  });

  // Also USD is always 1.0
  const uniqueDates = Array.from(new Set(transactions.map(t => t.date)));
  const ffillMap = buildForwardFilledForexMap(forexQuotes, uniqueDates);

  let innerJoinRowsKept = 0;
  let innerJoinRowsDropped = 0;
  let innerJoinRevenueUSD = 0;
  let ffillRevenueUSD = 0;
  let weekendRows = 0;

  transactions.forEach(tx => {
    if (tx.isWeekend) weekendRows++;

    const key = `${tx.date}_${tx.currency}`;
    const hasSpotRate = tx.currency === 'USD' || quoteSet.has(key);

    // Forward fill rate
    const ffillInfo = ffillMap.get(key) || { rateToUSD: BASE_FOREX_RATES[tx.currency] || 1.0, wasForwardFilled: true, rateDateUsed: tx.date };
    const txAmountUSD = tx.amount * ffillInfo.rateToUSD;
    ffillRevenueUSD += txAmountUSD;

    if (hasSpotRate) {
      innerJoinRowsKept++;
      const spotRate = tx.currency === 'USD' ? 1.0 : quoteRateMap.get(key)!;
      innerJoinRevenueUSD += tx.amount * spotRate;
    } else {
      innerJoinRowsDropped++;
    }
  });

  const innerJoinDropPercent = transactions.length > 0
    ? Number(((innerJoinRowsDropped / transactions.length) * 100).toFixed(2))
    : 0;

  return {
    totalRows: transactions.length,
    innerJoinRowsKept,
    innerJoinRowsDropped,
    innerJoinDropPercent,
    ffillRowsKept: transactions.length,
    innerJoinRevenueUSD: Number(innerJoinRevenueUSD.toFixed(2)),
    ffillRevenueUSD: Number(ffillRevenueUSD.toFixed(2)),
    lostRevenueUSD: Number((ffillRevenueUSD - innerJoinRevenueUSD).toFixed(2)),
    weekendRows,
  };
}

// Calculate SQL Trap 4: Naive SCD Join vs Window Function ROW_NUMBER()
export function evaluateSQLCustomerJoin(
  transactions: ParsedTransaction[],
  customerHistory: CustomerHistoryRecord[]
): SQLJoinResult {
  // Group customer records by user_id
  const customerVersionCount = new Map<string, number>();
  const latestCustomerMap = new Map<string, CustomerHistoryRecord>();

  customerHistory.forEach(rec => {
    customerVersionCount.set(rec.userId, (customerVersionCount.get(rec.userId) || 0) + 1);

    const existing = latestCustomerMap.get(rec.userId);
    if (!existing || new Date(rec.updatedAt).getTime() > new Date(existing.updatedAt).getTime()) {
      latestCustomerMap.set(rec.userId, rec);
    }
  });

  let naiveJoinedRows = 0;
  let duplicateRevenueUSD = 0;
  let correctRevenueUSD = 0;

  transactions.forEach(tx => {
    const versions = customerVersionCount.get(tx.userId) || 1;
    // In naive SQL: SELECT * FROM transactions t INNER JOIN customer_history c ON t.user_id = c.user_id
    // It creates 'versions' rows for every single transaction (Fanout!)
    naiveJoinedRows += versions;

    const baseUSD = tx.amount * (BASE_FOREX_RATES[tx.currency] || 1.0);
    duplicateRevenueUSD += baseUSD * versions;
    correctRevenueUSD += baseUSD;
  });

  const fanoutRate = transactions.length > 0
    ? Number((naiveJoinedRows / transactions.length).toFixed(2))
    : 1;

  return {
    totalTransactions: transactions.length,
    naiveJoinedRows,
    windowFunctionRows: transactions.length,
    fanoutDuplicationRate: fanoutRate,
    duplicateRevenueUSD: Number(duplicateRevenueUSD.toFixed(2)),
    correctRevenueUSD: Number(correctRevenueUSD.toFixed(2)),
  };
}

// Full Reconciled Pipeline Execution
export function executeFullReconciliationPipeline(
  datasetSize: number = 100000,
  regexPattern: string = 'AUDIT_TX:\\s*(\\{.*?\\})',
  useForwardFill: boolean = true,
  useWindowFunction: boolean = true
): {
  report: PipelineExecutionReport;
  sampleReconciled: ReconciledTransaction[];
  benchmark: BenchmarkResult;
  temporalResult: TemporalJoinResult;
  sqlResult: SQLJoinResult;
} {
  const startTime = performance.now();

  // 1. Generate logs
  const { logs, corruptCount } = generateRawLogs(datasetSize, 0.05);

  // 2. Unstructured Regex Extraction
  const { parsed: transactions, failedCount } = extractTransactionsWithRegex(logs, regexPattern);

  // 3. Temporal Forex Setup
  const forexQuotes = generateForexTable('2024-03-01', 31);
  const uniqueDates = Array.from(new Set(transactions.map(t => t.date)));
  const ffillForexMap = buildForwardFilledForexMap(forexQuotes, uniqueDates);

  const rawForexMap = new Map<string, number>();
  forexQuotes.forEach(q => rawForexMap.set(`${q.date}_${q.currency}`, q.rateToUSD));

  // 4. Customer SCD Setup
  const customerHistory = generateCustomerHistoryDatabase();
  const latestCustomerMap = new Map<string, CustomerHistoryRecord>();
  customerHistory.forEach(rec => {
    const existing = latestCustomerMap.get(rec.userId);
    if (!existing || new Date(rec.updatedAt).getTime() > new Date(existing.updatedAt).getTime()) {
      latestCustomerMap.set(rec.userId, rec);
    }
  });

  // 5. Evaluate Traps
  const temporalResult = evaluateTemporalReconciliation(transactions, forexQuotes);
  const sqlResult = evaluateSQLCustomerJoin(transactions, customerHistory);

  // 6. Vectorized processing of reconciled rows
  let totalReconciledUSD = 0;
  let weekendRecovered = 0;
  let weekendTotal = 0;
  const sampleReconciled: ReconciledTransaction[] = [];

  const takeSampleLimit = 50;

  for (let i = 0; i < transactions.length; i++) {
    const tx = transactions[i];
    if (tx.isWeekend) weekendTotal++;

    const forexKey = `${tx.date}_${tx.currency}`;
    let rate = 1.0;
    let rateDateUsed = tx.date;
    let wasForwardFilled = false;

    if (tx.currency !== 'USD') {
      if (useForwardFill) {
        const info = ffillForexMap.get(forexKey);
        if (info) {
          rate = info.rateToUSD;
          rateDateUsed = info.rateDateUsed;
          wasForwardFilled = info.wasForwardFilled;
          if (wasForwardFilled) weekendRecovered++;
        }
      } else {
        // Naive join
        if (rawForexMap.has(forexKey)) {
          rate = rawForexMap.get(forexKey)!;
        } else {
          // Dropped row in naive join!
          continue;
        }
      }
    }

    // Customer resolution
    const cust = latestCustomerMap.get(tx.userId) || {
      name: SAMPLE_CUSTOMER_NAMES[tx.userId] || 'Corporate Client',
      tier: 'ENTERPRISE' as const,
      status: 'ACTIVE' as const,
      country: 'US',
      discountRate: 0.10,
    };

    const amountUSD = Number((tx.amount * rate).toFixed(2));
    const discountedUSD = Number((amountUSD * (1 - cust.discountRate)).toFixed(2));
    totalReconciledUSD += amountUSD;

    if (sampleReconciled.length < takeSampleLimit) {
      sampleReconciled.push({
        txId: tx.txId,
        date: tx.date,
        userId: tx.userId,
        customerName: cust.name,
        customerTier: cust.tier,
        customerStatus: cust.status,
        customerCountry: cust.country,
        productId: tx.productId,
        originalAmount: tx.amount,
        currency: tx.currency,
        exchangeRate: rate,
        rateDateUsed,
        wasForwardFilled,
        amountUSD,
        discountedAmountUSD: discountedUSD,
        isClean: true,
      });
    }
  }

  const endTime = performance.now();
  const totalTimeMs = Math.round(endTime - startTime);

  // Benchmark stats (vectorized vs iterative simulation)
  const iterativeSimMs = Math.round(datasetSize * 0.42 + 25); // Simulated ~42ms per 1k rows in Python iterrows
  const vectorizedSimMs = Math.max(12, Math.round(totalTimeMs * 0.3));
  const speedupFactor = Math.round(iterativeSimMs / vectorizedSimMs);

  const isPerfect = useForwardFill && useWindowFunction && failedCount === corruptCount;
  const auditVarianceUSD = isPerfect ? 0.00 : Number((temporalResult.lostRevenueUSD).toFixed(2));

  const report: PipelineExecutionReport = {
    datasetSize,
    rawLogsIngested: logs.length,
    corruptLogsFiltered: failedCount,
    validTransactionsParsed: transactions.length,
    weekendTransactionsCount: weekendTotal,
    weekendTransactionsRecovered: useForwardFill ? weekendTotal : 0,
    uniqueCustomersJoined: latestCustomerMap.size,
    totalReconciledUSD: Number(totalReconciledUSD.toFixed(2)),
    reconciliationStatus: isPerfect ? 'PERFECT' : 'DISCREPANCY_DETECTED',
    processingTimeMs: totalTimeMs,
    vectorizedSpeedup: `${speedupFactor}x Faster`,
    auditVarianceUSD,
  };

  const benchmark: BenchmarkResult = {
    rowCount: datasetSize,
    iterativeTimeMs: iterativeSimMs,
    vectorizedTimeMs: vectorizedSimMs,
    speedupFactor,
    memoryIterativeMB: Number(((datasetSize * 0.0018)).toFixed(1)),
    memoryVectorizedMB: Number(((datasetSize * 0.00035)).toFixed(1)),
  };

  return {
    report,
    sampleReconciled,
    benchmark,
    temporalResult,
    sqlResult,
  };
}
