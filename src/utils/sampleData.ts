import { ForexQuote, CustomerHistoryRecord, RawLogEntry } from '../types';

export const BASE_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'] as const;

export const BASE_FOREX_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 1.09,
  GBP: 1.28,
  JPY: 0.0067,
  CAD: 0.74,
  AUD: 0.65,
};

export const SAMPLE_PRODUCTS = [
  { id: 'PRD-101', name: 'Enterprise Cloud License', basePrice: 4500 },
  { id: 'PRD-102', name: 'Database Replication Node', basePrice: 1200 },
  { id: 'PRD-103', name: 'Security Audit Suite', basePrice: 2800 },
  { id: 'PRD-104', name: 'API Gateway Ingress Pro', basePrice: 650 },
  { id: 'PRD-105', name: 'Dedicated Support Tier 3', basePrice: 3500 },
  { id: 'PRD-106', name: 'Analytics Pipeline Worker', basePrice: 950 },
];

export const SAMPLE_USERS = [
  'USR-1001', 'USR-1002', 'USR-1003', 'USR-1004', 'USR-1005',
  'USR-1006', 'USR-1007', 'USR-1008', 'USR-1009', 'USR-1010',
  'USR-1011', 'USR-1012', 'USR-1013', 'USR-1014', 'USR-1015'
];

export const SAMPLE_CUSTOMER_NAMES: Record<string, string> = {
  'USR-1001': 'Acme Corp Global',
  'USR-1002': 'Starlight Fintech',
  'USR-1003': 'Apex Logistics B.V.',
  'USR-1004': 'Vanguard BioTech',
  'USR-1005': 'Omni Retail Partners',
  'USR-1006': 'CyberShield Networks',
  'USR-1007': 'Nordic Data Systems',
  'USR-1008': 'Helios Energy Ltd',
  'USR-1009': 'Zephyr Aerospace',
  'USR-1010': 'Quantum Capital Labs',
  'USR-1011': 'BlueWave Maritime',
  'USR-1012': 'Terraform Infrastructure',
  'USR-1013': 'Prism Entertainment',
  'USR-1014': 'Solstice Genomics',
  'USR-1015': 'Astra Health Solutions'
};

// Generate historical customer database with multiple updates over time (SCD Type 2)
export function generateCustomerHistoryDatabase(): CustomerHistoryRecord[] {
  const records: CustomerHistoryRecord[] = [];
  let recordCounter = 1000;

  Object.entries(SAMPLE_CUSTOMER_NAMES).forEach(([userId, name]) => {
    // Version 1 (Early history - Jan 2024)
    records.push({
      recordId: `CUST-REC-${recordCounter++}`,
      userId,
      name,
      email: `billing@${name.toLowerCase().replace(/[^a-z]/g, '')}.com`,
      tier: 'STANDARD',
      status: 'PROSPECT',
      country: 'US',
      discountRate: 0.0,
      updatedAt: '2024-01-10T09:00:00Z',
      version: 1,
    });

    // Version 2 (Mid history - Feb 2024)
    records.push({
      recordId: `CUST-REC-${recordCounter++}`,
      userId,
      name,
      email: `finance@${name.toLowerCase().replace(/[^a-z]/g, '')}.com`,
      tier: 'PRO',
      status: 'ACTIVE',
      country: 'US',
      discountRate: 0.05,
      updatedAt: '2024-02-15T14:30:00Z',
      version: 2,
    });

    // Version 3 (Latest history - March 2024)
    records.push({
      recordId: `CUST-REC-${recordCounter++}`,
      userId,
      name,
      email: `enterprise-ap@${name.toLowerCase().replace(/[^a-z]/g, '')}.com`,
      tier: 'ENTERPRISE',
      status: 'ACTIVE',
      country: 'GB',
      discountRate: 0.15,
      updatedAt: '2024-03-20T18:15:00Z',
      version: 3,
    });
  });

  return records;
}

// Generate daily forex table with Monday-Friday quotes only (Weekend gaps!)
export function generateForexTable(startDateStr: string = '2024-03-01', daysCount: number = 31): ForexQuote[] {
  const quotes: ForexQuote[] = [];
  const start = new Date(startDateStr);

  for (let i = 0; i < daysCount; i++) {
    const curDate = new Date(start);
    curDate.setDate(start.getDate() + i);
    const dateIso = curDate.toISOString().split('T')[0];
    const dayOfWeek = curDate.getDay(); // 0 = Sunday, 6 = Saturday

    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // Financial markets close on Saturday & Sunday!
    if (!isWeekend) {
      // Fluctuate rates slightly per day
      const variation = Math.sin(i * 0.5) * 0.02;
      
      BASE_CURRENCIES.forEach(curr => {
        quotes.push({
          date: dateIso,
          currency: curr,
          rateToUSD: Number((BASE_FOREX_RATES[curr] * (1 + (curr === 'USD' ? 0 : variation))).toFixed(4)),
          isMarketOpen: true,
          source: 'ECB_FED_DAILY_SPOT',
        });
      });
    }
  }

  return quotes;
}

// Helper to check day of week
export function getDayName(dateStr: string): string {
  const d = new Date(dateStr);
  return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()] || 'Unknown';
}
