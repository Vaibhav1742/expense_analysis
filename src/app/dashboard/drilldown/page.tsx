'use client';

import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { ProcessedExpense } from '@/lib/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getCategoryIcon } from '@/lib/iconMapping';

type DrillLevel = 'month' | 'category' | 'subCategory' | 'transactions';

interface DrillState {
  level: DrillLevel;
  selectedMonth?: string;
  selectedCategory?: string;
  selectedSubCategory?: string;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

export default function DrilldownPage() {
  const { data, darkMode } = useApp();
  const [drillState, setDrillState] = useState<DrillState>({ level: 'month' });

  if (!data) return null;

  // Group expenses by month
  const monthlyData = useMemo(() => {
    const monthMap = new Map<string, { total: number; count: number; expenses: ProcessedExpense[]; monthKey: string }>();
    
    data.expenses.forEach(expense => {
      if (!monthMap.has(expense.monthName)) {
        monthMap.set(expense.monthName, { total: 0, count: 0, expenses: [], monthKey: expense.month });
      }
      const monthData = monthMap.get(expense.monthName)!;
      monthData.total += expense.amount;
      monthData.count += 1;
      monthData.expenses.push(expense);
    });

    return Array.from(monthMap.entries())
      .map(([month, data]) => ({
        month,
        total: Math.round(data.total),
        count: data.count,
        expenses: data.expenses,
        monthKey: data.monthKey,
      }))
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey)); // Sort chronologically
  }, [data.expenses]);

  // Filter expenses based on drill state
  const filteredExpenses = useMemo(() => {
    let expenses = data.expenses;

    if (drillState.selectedMonth) {
      expenses = expenses.filter(e => e.monthName === drillState.selectedMonth);
    }

    if (drillState.selectedCategory) {
      expenses = expenses.filter(e => e.category === drillState.selectedCategory);
    }

    if (drillState.selectedSubCategory) {
      expenses = expenses.filter(e => e.subCategory === drillState.selectedSubCategory);
    }

    return expenses;
  }, [data.expenses, drillState]);

  // Category data for current filter
  const categoryData = useMemo(() => {
    const categoryMap = new Map<string, number>();
    filteredExpenses.forEach(expense => {
      categoryMap.set(expense.category, (categoryMap.get(expense.category) || 0) + expense.amount);
    });

    return Array.from(categoryMap.entries())
      .map(([category, amount]) => ({
        category,
        amount: Math.round(amount),
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredExpenses]);

  // Sub-category data for current filter
  const subCategoryData = useMemo(() => {
    const subCategoryMap = new Map<string, number>();
    filteredExpenses.forEach(expense => {
      subCategoryMap.set(expense.subCategory, (subCategoryMap.get(expense.subCategory) || 0) + expense.amount);
    });

    return Array.from(subCategoryMap.entries())
      .map(([subCategory, amount]) => ({
        subCategory,
        amount: Math.round(amount),
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredExpenses]);

  const handleMonthClick = (month: string) => {
    setDrillState({ level: 'category', selectedMonth: month });
  };

  const handleCategoryClick = (category: string) => {
    setDrillState({
      level: 'subCategory',
      selectedMonth: drillState.selectedMonth,
      selectedCategory: category,
    });
  };

  const handleSubCategoryClick = (subCategory: string) => {
    setDrillState({
      level: 'transactions',
      selectedMonth: drillState.selectedMonth,
      selectedCategory: drillState.selectedCategory,
      selectedSubCategory: subCategory,
    });
  };

  const resetToMonth = () => {
    setDrillState({ level: 'month' });
  };

  const resetToCategory = () => {
    setDrillState({
      level: 'category',
      selectedMonth: drillState.selectedMonth,
    });
  };

  const resetToSubCategory = () => {
    setDrillState({
      level: 'subCategory',
      selectedMonth: drillState.selectedMonth,
      selectedCategory: drillState.selectedCategory,
    });
  };

  const totalAmount = useMemo(() => 
    filteredExpenses.reduce((sum, e) => sum + e.amount, 0),
    [filteredExpenses]
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className={`text-4xl font-bold mb-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
          🔍 Drilldown Analysis
        </h1>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
          Interactive exploration: Click to drill deeper into your expenses
        </p>
      </div>

      {/* Breadcrumb */}
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-4 mb-6`}>
        <div className="flex items-center space-x-2 text-sm">
          <button
            onClick={resetToMonth}
            className={`font-medium ${
              drillState.level === 'month'
                ? darkMode ? 'text-blue-400' : 'text-blue-600'
                : darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            📅 All Months
          </button>

          {drillState.selectedMonth && (
            <>
              <span className={darkMode ? 'text-gray-600' : 'text-gray-400'}>→</span>
              <button
                onClick={resetToCategory}
                className={`font-medium ${
                  drillState.level === 'category'
                    ? darkMode ? 'text-blue-400' : 'text-blue-600'
                    : darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {drillState.selectedMonth}
              </button>
            </>
          )}

          {drillState.selectedCategory && (
            <>
              <span className={darkMode ? 'text-gray-600' : 'text-gray-400'}>→</span>
              <button
                onClick={resetToSubCategory}
                className={`font-medium ${
                  drillState.level === 'subCategory'
                    ? darkMode ? 'text-blue-400' : 'text-blue-600'
                    : darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {drillState.selectedCategory}
              </button>
            </>
          )}

          {drillState.selectedSubCategory && (
            <>
              <span className={darkMode ? 'text-gray-600' : 'text-gray-400'}>→</span>
              <span className={`font-medium ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                {drillState.selectedSubCategory}
              </span>
            </>
          )}
        </div>

        {/* Summary */}
        <div className="mt-3 flex items-center justify-between">
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {filteredExpenses.length} transactions
          </p>
          <p className={`text-xl font-bold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
            Total: ₹{totalAmount.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Month Level */}
      {drillState.level === 'month' && (
        <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
          <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
            Select a Month to Explore
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
              <XAxis 
                dataKey="month" 
                tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 12 }} />
              <Tooltip 
                formatter={(value: number) => `₹${value.toLocaleString()}`}
                contentStyle={{ 
                  backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                  border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
                  color: darkMode ? '#f3f4f6' : '#111827'
                }}
              />
              <Legend />
              <Bar 
                dataKey="total" 
                fill="#3b82f6" 
                name="Total Spend"
                cursor="pointer"
                onClick={(data) => handleMonthClick(data.month)}
              />
            </BarChart>
          </ResponsiveContainer>

          {/* Month Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            {monthlyData.map((month, index) => (
              <button
                key={month.month}
                onClick={() => handleMonthClick(month.month)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  darkMode
                    ? 'bg-gray-800 border-gray-700 hover:border-blue-500 hover:bg-gray-750'
                    : 'bg-white border-gray-200 hover:border-blue-500 hover:shadow-md'
                }`}
              >
                <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {month.month}
                </p>
                <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                  ₹{month.total.toLocaleString()}
                </p>
                <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                  {month.count} transactions
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Category Level */}
      {drillState.level === 'category' && (
        <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
          <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
            Categories in {drillState.selectedMonth}
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart */}
            <div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ category, amount }) => `${category}: ₹${amount.toLocaleString()}`}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]}
                        cursor="pointer"
                        onClick={() => handleCategoryClick(entry.category)}
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => `₹${value.toLocaleString()}`}
                    contentStyle={{ 
                      backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                      border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Category List */}
            <div className="space-y-2">
              {categoryData.map((cat, index) => {
                const Icon = getCategoryIcon(cat.category);
                return (
                  <button
                    key={cat.category}
                    onClick={() => handleCategoryClick(cat.category)}
                    className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                      darkMode
                        ? 'bg-gray-800 border-gray-700 hover:border-blue-500'
                        : 'bg-white border-gray-200 hover:border-blue-500 hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Icon className="w-5 h-5" style={{ color: COLORS[index % COLORS.length] }} />
                        <span className={`font-medium ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                          {cat.category}
                        </span>
                      </div>
                      <span className={`font-bold ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                        ₹{cat.amount.toLocaleString()}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Sub-Category Level */}
      {drillState.level === 'subCategory' && (
        <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
          <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
            Sub-Categories in {drillState.selectedCategory}
          </h2>

          {/* Grid of Sub-Category Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {subCategoryData.map((sub, index) => {
              const percentage = Math.round((sub.amount / totalAmount) * 100);
              const itemCount = filteredExpenses.filter(e => e.subCategory === sub.subCategory).length;
              const Icon = getCategoryIcon(sub.subCategory);
              
              return (
                <button
                  key={sub.subCategory}
                  onClick={() => handleSubCategoryClick(sub.subCategory)}
                  className={`p-5 rounded-xl border-2 text-left transition-all transform hover:scale-105 ${
                    darkMode
                      ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/20'
                      : 'bg-gradient-to-br from-white to-gray-50 border-gray-200 hover:border-green-500 hover:shadow-xl'
                  }`}
                >
                  {/* Icon & Title */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <p className={`text-xs font-medium mb-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                        {drillState.selectedCategory}
                      </p>
                      <h3 className={`text-sm font-bold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                        {sub.subCategory}
                      </h3>
                    </div>
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: COLORS[index % COLORS.length] + '20' }}
                    >
                      <Icon className="w-6 h-6" style={{ color: COLORS[index % COLORS.length] }} />
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="mb-3">
                    <p className={`text-2xl font-bold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                      ₹{sub.amount.toLocaleString()}
                    </p>
                    <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                      {percentage}% of category
                    </p>
                  </div>

                  {/* Stats Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                        {itemCount} transactions
                      </span>
                      <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                        Avg: ₹{Math.round(sub.amount / itemCount).toLocaleString()}
                      </span>
                    </div>
                    {/* Progress bar */}
                    <div className={`w-full h-2 rounded-full overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                      <div 
                        className="h-full rounded-full transition-all"
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: COLORS[index % COLORS.length]
                        }}
                      />
                    </div>
                  </div>

                  {/* Click indicator */}
                  <div className={`mt-3 pt-3 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} text-center`}>
                    <span className={`text-xs font-medium ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                      Click to see transactions →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Summary Stats */}
          <div className={`mt-6 p-4 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Sub-Categories</p>
                <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                  {subCategoryData.length}
                </p>
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total Spend</p>
                <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                  ₹{totalAmount.toLocaleString()}
                </p>
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Transactions</p>
                <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                  {filteredExpenses.length}
                </p>
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Average</p>
                <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                  ₹{Math.round(totalAmount / filteredExpenses.length).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Transactions Level */}
      {drillState.level === 'transactions' && (
        <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
          <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
            Transactions in {drillState.selectedSubCategory}
          </h2>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className={darkMode ? 'bg-gray-800' : 'bg-gray-50'}>
                <tr>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                    Date
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                    Description
                  </th>
                  <th className={`px-6 py-3 text-right text-xs font-medium uppercase ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                    Amount
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                    Payment Method
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                {filteredExpenses.map((expense, index) => (
                  <tr key={index} className={darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                      {expense.date}
                    </td>
                    <td className={`px-6 py-4 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {expense.description}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold text-right ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                      ₹{expense.amount.toLocaleString()}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {expense.paymentMethod}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
