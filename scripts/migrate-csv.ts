// Migration script: Fetch data from Google Sheets and import into Turso DB
// Run with: npx tsx scripts/migrate-csv.ts

import { config } from 'dotenv';
config({ path: '.env.local' });

import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { expenses } from '../src/lib/db/schema';

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

const db = drizzle(client);

async function migrate() {
  const sheetId = process.env.NEXT_PUBLIC_SHEET_ID;
  const gid = process.env.NEXT_PUBLIC_SHEET_GID;

  if (!sheetId || !gid) {
    console.error('Missing NEXT_PUBLIC_SHEET_ID or NEXT_PUBLIC_SHEET_GID in .env.local');
    process.exit(1);
  }

  // Step 1: Drop and recreate table to reset IDs from 1
  console.log('Dropping and recreating expenses table...');
  await client.execute('DROP TABLE IF EXISTS expenses');
  await client.execute(`
    CREATE TABLE expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      date TEXT NOT NULL,
      category TEXT NOT NULL,
      sub_category TEXT NOT NULL,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      expense_type TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      created_at TEXT DEFAULT (CURRENT_TIMESTAMP)
    )
  `);
  console.log('  ✓ Table recreated (IDs will start from 1)');

  // Step 2: Fetch from Google Sheets (public CSV export)
  const cacheBust = Date.now();
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}&t=${cacheBust}`;

  console.log('Fetching data from Google Sheets...');
  const response = await fetch(url);

  if (!response.ok) {
    console.error(`Failed to fetch sheet: ${response.status} ${response.statusText}`);
    process.exit(1);
  }

  const csvText = await response.text();
  const lines = csvText.split('\n');

  // Skip header row
  const dataLines = lines.slice(1).filter((line) => line.trim());
  console.log(`Found ${dataLines.length} rows to migrate...`);

  let successCount = 0;
  let errorCount = 0;

  // Process in batches of 50
  const batchSize = 50;

  for (let i = 0; i < dataLines.length; i += batchSize) {
    const batch = dataLines.slice(i, i + batchSize);
    const values = [];

    for (const line of batch) {
      const parsed = parseCSVLine(line);
      if (parsed.length < 8) {
        errorCount++;
        continue;
      }

      // Column order: Timestamp, Date, Amount, Expense Type, Category, Sub-Category, Payment Method, Description
      const timestamp = parsed[0]?.trim();
      const date = parsed[1]?.trim();
      const amount = parseFloat(parsed[2]?.trim());
      const expenseType = parsed[3]?.trim();
      const category = parsed[4]?.trim();
      const subCategory = parsed[5]?.trim();
      const paymentMethod = parsed[6]?.trim();
      const description = parsed[7]?.trim();

      if (!date || !amount || amount <= 0) {
        errorCount++;
        continue;
      }

      values.push({
        timestamp: timestamp || new Date().toLocaleString(),
        date,
        category: category || 'Uncategorized',
        subCategory: subCategory || 'Other',
        description: description || '',
        amount,
        expenseType: expenseType || 'Miscellaneous',
        paymentMethod: paymentMethod || 'Other',
      });
    }

    if (values.length > 0) {
      try {
        await db.insert(expenses).values(values);
        successCount += values.length;
      } catch (err) {
        console.error(`Error inserting batch starting at row ${i}:`, err);
        errorCount += values.length;
      }
    }

    if ((i + batchSize) % 100 === 0 || i + batchSize >= dataLines.length) {
      console.log(`Progress: ${Math.min(i + batchSize, dataLines.length)}/${dataLines.length}`);
    }
  }

  console.log(`\nMigration complete!`);
  console.log(`  ✓ Inserted: ${successCount}`);
  console.log(`  ✗ Errors: ${errorCount}`);
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.replace(/^"|"$/g, ''));
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.replace(/^"|"$/g, ''));
  return result;
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
