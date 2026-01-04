'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ProcessedExpense, KPI, MonthlyData, CategoryData } from '@/lib/types';

interface DashboardData {
  expenses: ProcessedExpense[];
  kpis: KPI;
  monthly: MonthlyData[];
  categories: CategoryData[];
}

interface FilterState {
  dateRange: { start: string | null; end: string | null };
  categories: string[];
  subCategories: string[];
  expenseTypes: string[];
  paymentMethods: string[];
  amountRange: { min: number; max: number };
  searchTerm: string;
}

interface AppContextType {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
  filters: FilterState;
  darkMode: boolean;
  lastUpdated: Date | null;
  setFilters: (filters: Partial<FilterState>) => void;
  toggleDarkMode: () => void;
  refreshData: () => Promise<void>;
  getFilteredExpenses: () => ProcessedExpense[];
}

const defaultFilters: FilterState = {
  dateRange: { start: null, end: null },
  categories: [],
  subCategories: [],
  expenseTypes: [],
  paymentMethods: [],
  amountRange: { min: 0, max: Infinity },
  searchTerm: '',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<FilterState>(defaultFilters);
  const [darkMode, setDarkMode] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Initialize dark mode from localStorage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedDarkMode);
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Fetch data on mount
  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/expenses');
      const result = await response.json();
      
      if (result.success) {
        setData(result.data);
        setLastUpdated(new Date());
      } else {
        setError(result.error || 'Failed to load data');
      }
    } catch (err) {
      setError('Network error: Unable to fetch data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const setFilters = (newFilters: Partial<FilterState>) => {
    setFiltersState(prev => ({ ...prev, ...newFilters }));
  };

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      const newValue = !prev;
      localStorage.setItem('darkMode', String(newValue));
      if (newValue) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return newValue;
    });
  };

  const getFilteredExpenses = (): ProcessedExpense[] => {
    if (!data) return [];

    return data.expenses.filter(expense => {
      // Date range filter (using standardized dateStr field)
      if (filters.dateRange.start && expense.dateStr < filters.dateRange.start) return false;
      if (filters.dateRange.end && expense.dateStr > filters.dateRange.end) return false;

      // Category filter
      if (filters.categories.length > 0 && !filters.categories.includes(expense.category)) return false;

      // Sub-category filter
      if (filters.subCategories.length > 0 && !filters.subCategories.includes(expense.subCategory)) return false;

      // Expense type filter
      if (filters.expenseTypes.length > 0 && !filters.expenseTypes.includes(expense.expenseType)) return false;

      // Payment method filter
      if (filters.paymentMethods.length > 0 && !filters.paymentMethods.includes(expense.paymentMethod)) return false;

      // Amount range filter
      if (expense.amount < filters.amountRange.min || expense.amount > filters.amountRange.max) return false;

      // Search term filter
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        return (
          expense.description.toLowerCase().includes(searchLower) ||
          expense.category.toLowerCase().includes(searchLower) ||
          expense.subCategory.toLowerCase().includes(searchLower)
        );
      }

      return true;
    });
  };

  return (
    <AppContext.Provider
      value={{
        data,
        loading,
        error,
        filters,
        darkMode,
        lastUpdated,
        setFilters,
        toggleDarkMode,
        refreshData: fetchData,
        getFilteredExpenses,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
