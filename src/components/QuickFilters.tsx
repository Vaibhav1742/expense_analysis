'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { Calendar, TrendingUp, Heart, Star, DollarSign, Filter } from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth, startOfYear } from 'date-fns';

interface QuickFilter {
  id: string;
  label: string;
  icon: React.ReactNode;
  action: () => void;
  active: boolean;
}

export default function QuickFilters() {
  const { filters, setFilters, data } = useApp();

  // Get today's date
  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');

  // Date range quick filters
  const applyLast7Days = () => {
    const start = format(subDays(today, 7), 'yyyy-MM-dd');
    setFilters({ dateRange: { start, end: todayStr } });
  };

  const applyLast30Days = () => {
    const start = format(subDays(today, 30), 'yyyy-MM-dd');
    setFilters({ dateRange: { start, end: todayStr } });
  };

  const applyThisMonth = () => {
    const start = format(startOfMonth(today), 'yyyy-MM-dd');
    const end = format(endOfMonth(today), 'yyyy-MM-dd');
    setFilters({ dateRange: { start, end } });
  };

  const applyLast3Months = () => {
    const start = format(subDays(today, 90), 'yyyy-MM-dd');
    setFilters({ dateRange: { start, end: todayStr } });
  };

  const applyThisYear = () => {
    const start = format(startOfYear(today), 'yyyy-MM-dd');
    setFilters({ dateRange: { start, end: todayStr } });
  };

  // Expense type filters
  const applyNeedsOnly = () => {
    setFilters({ expenseTypes: ['Needs (Essentials / Fixed Expenses)'] });
  };

  const applyWantsOnly = () => {
    setFilters({ expenseTypes: ['Wants (Lifestyle / Variable Expenses)'] });
  };

  const applySavingsOnly = () => {
    setFilters({ expenseTypes: ['Savings & Investments'] });
  };

  // Amount filters
  const applyHighValue = () => {
    setFilters({ amountRange: { min: 5000, max: Infinity } });
  };

  const applyLowValue = () => {
    setFilters({ amountRange: { min: 0, max: 1000 } });
  };

  // Top categories filter
  const applyTopCategories = () => {
    if (!data) return;
    
    // Calculate top 5 categories by total amount
    const categoryTotals = data.expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    const topCategories = Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([category]) => category);

    setFilters({ categories: topCategories });
  };

  // Clear all filters
  const clearAllFilters = () => {
    setFilters({
      dateRange: { start: null, end: null },
      categories: [],
      subCategories: [],
      expenseTypes: [],
      paymentMethods: [],
      amountRange: { min: 0, max: Infinity },
      searchTerm: '',
    });
  };

  // Check if any filters are active
  const hasActiveFilters = 
    filters.dateRange.start !== null ||
    filters.dateRange.end !== null ||
    filters.categories.length > 0 ||
    filters.subCategories.length > 0 ||
    filters.expenseTypes.length > 0 ||
    filters.paymentMethods.length > 0 ||
    filters.amountRange.min !== 0 ||
    filters.amountRange.max !== Infinity ||
    filters.searchTerm !== '';

  // Check individual filter states
  const isExpenseTypeActive = (type: string) => filters.expenseTypes.includes(type);
  const isAmountRangeActive = (min: number, max: number) => 
    filters.amountRange.min === min && filters.amountRange.max === max;

  const quickFilters: QuickFilter[] = [
    {
      id: 'last7days',
      label: 'Last 7 Days',
      icon: <Calendar className="w-3 h-3" />,
      action: applyLast7Days,
      active: false,
    },
    {
      id: 'last30days',
      label: 'Last 30 Days',
      icon: <Calendar className="w-3 h-3" />,
      action: applyLast30Days,
      active: false,
    },
    {
      id: 'thisMonth',
      label: 'This Month',
      icon: <Calendar className="w-3 h-3" />,
      action: applyThisMonth,
      active: false,
    },
    {
      id: 'last3months',
      label: 'Last 3 Months',
      icon: <Calendar className="w-3 h-3" />,
      action: applyLast3Months,
      active: false,
    },
    {
      id: 'thisYear',
      label: 'This Year',
      icon: <Calendar className="w-3 h-3" />,
      action: applyThisYear,
      active: false,
    },
    {
      id: 'needs',
      label: 'Needs Only',
      icon: <Heart className="w-3 h-3" />,
      action: applyNeedsOnly,
      active: isExpenseTypeActive('Needs (Essentials / Fixed Expenses)'),
    },
    {
      id: 'wants',
      label: 'Wants Only',
      icon: <Star className="w-3 h-3" />,
      action: applyWantsOnly,
      active: isExpenseTypeActive('Wants (Lifestyle / Variable Expenses)'),
    },
    {
      id: 'savings',
      label: 'Savings Only',
      icon: <TrendingUp className="w-3 h-3" />,
      action: applySavingsOnly,
      active: isExpenseTypeActive('Savings & Investments'),
    },
    {
      id: 'highValue',
      label: '> ₹5,000',
      icon: <DollarSign className="w-3 h-3" />,
      action: applyHighValue,
      active: isAmountRangeActive(5000, Infinity),
    },
    {
      id: 'lowValue',
      label: '< ₹1,000',
      icon: <DollarSign className="w-3 h-3" />,
      action: applyLowValue,
      active: isAmountRangeActive(0, 1000),
    },
    {
      id: 'topCategories',
      label: 'Top 5 Categories',
      icon: <Filter className="w-3 h-3" />,
      action: applyTopCategories,
      active: false,
    },
  ];

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <Filter className="w-4 h-4" />
          Quick Filters
        </h3>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {quickFilters.map((filter) => (
          <button
            key={filter.id}
            onClick={filter.action}
            className={`
              inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium
              transition-all duration-200
              ${filter.active
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }
            `}
          >
            {filter.icon}
            {filter.label}
          </button>
        ))}
      </div>

      {hasActiveFilters && (
        <div className="mt-3 text-xs text-gray-600 dark:text-gray-400">
          <span className="font-medium">Active filters:</span>
          {filters.dateRange.start && (
            <span className="ml-2 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 rounded">
              {filters.dateRange.start} to {filters.dateRange.end || 'now'}
            </span>
          )}
          {filters.expenseTypes.length > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 rounded">
              {filters.expenseTypes.length} expense type(s)
            </span>
          )}
          {filters.categories.length > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-green-100 dark:bg-green-900/30 rounded">
              {filters.categories.length} category(ies)
            </span>
          )}
          {(filters.amountRange.min !== 0 || filters.amountRange.max !== Infinity) && (
            <span className="ml-2 px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 rounded">
              ₹{filters.amountRange.min} - {filters.amountRange.max === Infinity ? '∞' : `₹${filters.amountRange.max}`}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
