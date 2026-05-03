// TypeScript interfaces for expense data

export interface Expense {
  id?: number;
  timestamp: string;
  date: string;
  category: string;
  subCategory: string;
  description: string;
  amount: number;
  expenseType: string; // Needs, Wants, Savings
  paymentMethod: string;
}

export interface ProcessedExpense extends Expense {
  dateStr: string; // Standardized yyyy-MM-dd format for filtering
  year: number;
  month: string;
  monthName: string;
  weekday: string;
  day: number;
  isWeekend: boolean;
}

export interface KPI {
  totalSpend: number;
  totalTransactions: number;
  averageTransaction: number;
  medianTransaction: number;
  maxExpense: number;
  minExpense: number;
}

export interface MonthlyData {
  month: string;
  monthName: string;
  total: number;
  transactions: number;
  average: number;
  max: number;
}

export interface CategoryData {
  category: string;
  amount: number;
  percentage?: number;
}

export interface SubCategoryData {
  category: string;
  subCategory: string;
  amount: number;
}
