import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not set');
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Route: AI Tutor / Diagnostic Assistant for Data Reconciliation
  app.post('/api/ai/analyze', async (req, res) => {
    try {
      const { trapId, userQuery, contextData } = req.body;
      
      const prompt = `You are a Lead Enterprise Data Architect and Instructor for the "Enterprise Data Reconciliation Capstone" simulating a corporate merger.
The project focuses on 4 foundational data traps:
1. Scale & Optimization (100,000 rows, Vectorized operations vs slow iterrows/loops)
2. Unstructured Data (Regex extraction of JSON payloads from corrupt server logs)
3. Temporal Reconciliation (Time-series forex weekend market close gaps, 28% silent row drop on naive inner join, forward-filling ffill)
4. Version Control (Customer historical SCD change log, SQL Window Functions ROW_NUMBER() OVER PARTITION BY)

Context given:
Trap ID: ${trapId || 'General'}
User question/code: ${userQuery || 'Explain this trap and best practices.'}
Current pipeline context: ${JSON.stringify(contextData || {})}

Provide a sharp, pedagogical, highly practical explanation with code snippets (Python/Pandas or SQL) and explain why naive approaches fail in corporate mergers. Keep it clear, structured, and helpful.`;

      let responseText = '';
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim() !== '') {
        try {
          const ai = getAIClient();
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
          });
          responseText = response.text || '';
        } catch (apiErr) {
          console.warn('Gemini API call failed, falling back to comprehensive architectural response:', apiErr);
        }
      }

      if (!responseText) {
        // High quality fallback heuristic responses
        if (trapId === 1) {
          responseText = `### 🚀 Trap 1: Scale & Optimization (100,000 Rows)\n\n**The Problem:**\nWhen working on small datasets (<1,000 rows), \`df.iterrows()\` or Python \`for\` loops take 0.05 seconds. But on **100,000 rows**, Python's interpreter overhead and boxed object creation causes execution time to explode from ~15ms to **30–60+ seconds**!\n\n**The Solution (Vectorization):**\n\`\`\`python\n# ❌ Slow iterrows (~45.2s on 100k rows)\nrates = []\nfor idx, row in df.iterrows():\n    rates.append(row['amount'] * row['exchange_rate'])\ndf['amount_usd'] = rates\n\n# ✅ Vectorized in C/SIMD (~18ms on 100k rows - 2,500x faster!)\ndf['amount_usd'] = df['amount'] * df['exchange_rate']\n\`\`\`\nVectorized operations operate on contiguous memory buffers in C via SIMD instructions.`;
        } else if (trapId === 2) {
          responseText = `### 🧩 Trap 2: Unstructured Data & Corrupt Logs\n\n**The Problem:**\nLegacy merger transaction dumps mix corrupted system stack traces (\`ERROR 500\`, truncated packets) with structured JSON payloads inside unstructured text.\n\n**The Solution (Regex Capture):**\n\`\`\`python\nimport re\nimport json\n\nlog_pattern = re.compile(r'AUDIT_TX:\\s*(\\{.*?\\})')\n\ndef parse_log_line(raw_line):\n    match = log_pattern.search(raw_line)\n    if not match:\n        return None # Filter out corrupted system errors\n    try:\n        return json.loads(match.group(1))\n    except json.JSONDecodeError:\n        return None\n\`\`\``;
        } else if (trapId === 3) {
          responseText = `### ⏳ Trap 3: The Temporal Reconciliation Gap (Forex Weekends)\n\n**The Problem:**\nFX forex markets trade Monday to Friday. Saturday & Sunday have no spot prices. If you perform a standard \`INNER JOIN\` or \`pd.merge(on=['date', 'currency'])\`, **2 out of every 7 days (28.57%)** of transactions will have no match and get silently purged from your ledger, deleting millions of dollars in revenue!\n\n**The Solution (Forward-Fill):**\n\`\`\`python\n# Expand calendar to include all dates, then forward-fill Friday's rate\nforex_daily = forex_df.set_index('date').resample('D').ffill().reset_index()\n# Or in Pandas:\nmerged = pd.merge(transactions, forex_df, on=['date', 'currency'], how='left')\nmerged['exchange_rate'] = merged.groupby('currency')['exchange_rate'].ffill()\n\`\`\``;
        } else if (trapId === 4) {
          responseText = `### 🗃️ Trap 4: Version Control & SCD Type 2 Logs\n\n**The Problem:**\nCustomer data isn't a flat table—it's a historical audit log. A user may have 3 records (e.g. Bronze -> Silver -> Gold tiers). A standard \`JOIN\` multiplies transactions across all historical versions (Cartesian fanout), corrupting counts and totals.\n\n**The Solution (SQL Window Functions):**\n\`\`\`sql\nWITH RankedCustomers AS (\n  SELECT *,\n         ROW_NUMBER() OVER (\n           PARTITION BY user_id \n           ORDER BY updated_at DESC\n         ) as row_num\n  FROM customer_history\n)\nSELECT t.*, c.tier, c.status, c.country\nFROM transactions t\nINNER JOIN RankedCustomers c\n  ON t.user_id = c.user_id\nWHERE c.row_num = 1;\n\`\`\``;
        } else {
          responseText = `### 🏢 Enterprise Data Reconciliation Overview\n\nIn real-world corporate mergers, data reconciliation is difficult because data is not clean, markets close on weekends, customers change status over time, and 100k+ rows overwhelm naive code.\n\nKey pillars to achieve 100% audit balance:\n1. **Vectorize** all transformations.\n2. **Regex Filter** unstructured log payloads.\n3. **Forward-fill (ffill)** temporal gaps.\n4. **Window Function Partition** SCD customer tables.`;
        }
      }

      res.json({ analysis: responseText });
    } catch (err: any) {
      console.error('AI Analysis error:', err);
      res.status(500).json({ error: err.message || 'Failed to process AI request' });
    }
  });

  // Vite middleware in dev mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Enterprise Data Reconciliation Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
