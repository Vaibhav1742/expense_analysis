import { google } from 'googleapis';
import { Expense } from './types';

// Initialize Google Sheets API client
export async function getGoogleSheetsClient() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });

  const sheets = google.sheets({ version: 'v4', auth });
  return sheets;
}

// Fetch expense data from Google Sheets
export async function fetchExpenseData(): Promise<Expense[]> {
  try {
    const sheets = await getGoogleSheetsClient();
    const spreadsheetId = process.env.NEXT_PUBLIC_SHEET_ID;
    const range = 'A:H'; // Adjust based on your sheet structure

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const rows = response.data.values;
    
    if (!rows || rows.length === 0) {
      return [];
    }

    // Skip header row and map to Expense objects
    // Column order: Timestamp, Date, Amount, Expense Type, Category, Sub-Category, Payment Method, Description
    const expenses: Expense[] = rows.slice(1).map((row) => ({
      timestamp: row[0] || '',      // Timestamp (column A)
      date: row[1] || '',           // Date (column B)
      category: row[4] || '',       // Category (column E)
      subCategory: row[5] || '',    // Sub-Category (column F)
      description: row[7] || '',    // Description (column H)
      amount: parseFloat(row[2]) || 0,  // Amount (column C)
      expenseType: row[3] || '',    // Expense Type (column D)
      paymentMethod: row[6] || '',  // Payment Method (column G)
    }));

    return expenses.filter(expense => expense.date && expense.amount > 0);
  } catch (error) {
    console.error('Error fetching data from Google Sheets:', error);
    throw new Error('Failed to fetch expense data');
  }
}

// Alternative: Fetch using public CSV export (no authentication needed)
export async function fetchExpenseDataPublic(): Promise<Expense[]> {
  const sheetId = process.env.NEXT_PUBLIC_SHEET_ID;
  const gid = process.env.NEXT_PUBLIC_SHEET_GID;
  
  // Add timestamp to bust cache
  const timestamp = new Date().getTime();
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}&t=${timestamp}`;
  
  try {
    // Fetch with no-cache headers to prevent caching
    const response = await fetch(url, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });
    const csvText = await response.text();
    
    const lines = csvText.split('\n');
    const headers = lines[0].split(',');
    
    const expenses: Expense[] = lines.slice(1)
      .filter(line => line.trim())
      .map(line => {
        const values = parseCSVLine(line);
        // Column order: Timestamp, Date, Amount, Expense Type, Category, Sub-Category, Payment Method, Description
        return {
          timestamp: values[0]?.replace(/"/g, '') || '',      // Timestamp (column A)
          date: values[1]?.replace(/"/g, '') || '',           // Date (column B)
          category: values[4]?.replace(/"/g, '') || '',       // Category (column E)
          subCategory: values[5]?.replace(/"/g, '') || '',    // Sub-Category (column F)
          description: values[7]?.replace(/"/g, '') || '',    // Description (column H)
          amount: parseFloat(values[2]) || 0,                 // Amount (column C)
          expenseType: values[3]?.replace(/"/g, '') || '',    // Expense Type (column D)
          paymentMethod: values[6]?.replace(/"/g, '') || '',  // Payment Method (column G)
        };
      })
      .filter(expense => expense.date && expense.amount > 0);
    
    return expenses;
  } catch (error) {
    console.error('Error fetching public CSV:', error);
    throw new Error('Failed to fetch expense data from public sheet');
  }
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
