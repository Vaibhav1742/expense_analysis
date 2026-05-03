import { Expense, ProcessedExpense, KPI, MonthlyData, CategoryData } from './types';
import { format, parse, getDay } from 'date-fns';

// Process raw expenses with date enrichment (like Pandas)
export function processExpenses(expenses: Expense[]): ProcessedExpense[] {
  return expenses.map(expense => {
    // Try multiple date formats
    let date: Date;
    try {
      // Try "1-Jul-2025" format first
      date = parse(expense.date, 'd-MMM-yyyy', new Date());
      if (isNaN(date.getTime())) {
        // Fallback to "M/d/yyyy" format
        date = parse(expense.date, 'M/d/yyyy', new Date());
      }
    } catch {
      date = parse(expense.date, 'M/d/yyyy', new Date());
    }
    
    return {
      ...expense,
      dateStr: format(date, 'yyyy-MM-dd'), // Standardized date for filtering
      year: date.getFullYear(),
      month: format(date, 'yyyy-MM'),
      monthName: format(date, 'MMM-yyyy'),
      weekday: format(date, 'EEEE'),
      day: date.getDate(),
      isWeekend: getDay(date) === 0 || getDay(date) === 6,
    };
  });
}

// Calculate KPIs
export function calculateKPIs(expenses: Expense[]): KPI {
  const amounts = expenses.map(e => e.amount);
  
  return {
    totalSpend: round(amounts.reduce((sum, amt) => sum + amt, 0)),
    totalTransactions: expenses.length,
    averageTransaction: round(amounts.reduce((sum, amt) => sum + amt, 0) / amounts.length),
    medianTransaction: round(median(amounts)),
    maxExpense: round(Math.max(...amounts)),
    minExpense: round(Math.min(...amounts.filter(a => a > 0))),
  };
}

// Get monthly aggregated data
export function getMonthlyData(expenses: ProcessedExpense[]): MonthlyData[] {
  const monthlyMap = new Map<string, { total: number; count: number; amounts: number[] }>();
  
  expenses.forEach(expense => {
    const key = expense.month;
    if (!monthlyMap.has(key)) {
      monthlyMap.set(key, { total: 0, count: 0, amounts: [] });
    }
    const data = monthlyMap.get(key)!;
    data.total += expense.amount;
    data.count += 1;
    data.amounts.push(expense.amount);
  });
  
  return Array.from(monthlyMap.entries())
    .map(([month, data]) => ({
      month,
      monthName: expenses.find(e => e.month === month)?.monthName || month,
      total: round(data.total),
      transactions: data.count,
      average: round(data.total / data.count),
      max: round(Math.max(...data.amounts)),
    }))
    .sort((a, b) => {
      // Sort by YYYY-MM format for proper chronological order
      return a.month.localeCompare(b.month);
    });
}

// Get category breakdown
export function getCategoryData(expenses: Expense[]): CategoryData[] {
  const categoryMap = new Map<string, number>();
  
  expenses.forEach(expense => {
    const current = categoryMap.get(expense.category) || 0;
    categoryMap.set(expense.category, current + expense.amount);
  });
  
  const total = Array.from(categoryMap.values()).reduce((sum, amt) => sum + amt, 0);
  
  return Array.from(categoryMap.entries())
    .map(([category, amount]) => ({
      category,
      amount: round(amount),
      percentage: round((amount / total) * 100),
    }))
    .sort((a, b) => b.amount - a.amount);
}

// Utility functions
function round(num: number, decimals: number = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round(num * factor) / factor;
}

function median(numbers: number[]): number {
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 
    ? (sorted[mid - 1] + sorted[mid]) / 2 
    : sorted[mid];
}
