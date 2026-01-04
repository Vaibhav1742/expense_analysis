'use client';

import { useMemo, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { getExpenseTypeIcon, getPaymentMethodIcon } from '@/lib/iconMapping';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

export default function InsightsPage() {
  const { data, darkMode } = useApp();
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  if (!data) return null;

  // Get all unique months in chronological order
  const allMonths = useMemo(() => {
    const months = Array.from(new Set(data.expenses.map(e => e.monthName)));
    return months.sort((a, b) => {
      const monthA = data.expenses.find(e => e.monthName === a)?.month || '';
      const monthB = data.expenses.find(e => e.monthName === b)?.month || '';
      return monthA.localeCompare(monthB);
    });
  }, [data.expenses]);

  // Filter expenses by selected month
  const filteredExpenses = useMemo(() => {
    if (selectedMonth === 'all') return data.expenses;
    return data.expenses.filter(e => e.monthName === selectedMonth);
  }, [data.expenses, selectedMonth]);

  // Weekday analysis
  const weekdayData = useMemo(() => {
    const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const weekdayMap = new Map(weekdays.map(day => [day, { total: 0, count: 0 }]));

    filteredExpenses.forEach(expense => {
      const dayData = weekdayMap.get(expense.weekday)!;
      dayData.total += expense.amount;
      dayData.count += 1;
    });

    return weekdays.map(day => {
      const dayData = weekdayMap.get(day)!;
      return {
        day,
        total: Math.round(dayData.total),
        count: dayData.count,
        average: Math.round(dayData.total / dayData.count || 0),
      };
    });
  }, [filteredExpenses]);

  // Weekend vs Weekday
  const weekendComparison = useMemo(() => {
    let weekdayTotal = 0, weekdayCount = 0;
    let weekendTotal = 0, weekendCount = 0;

    filteredExpenses.forEach(expense => {
      if (expense.isWeekend) {
        weekendTotal += expense.amount;
        weekendCount += 1;
      } else {
        weekdayTotal += expense.amount;
        weekdayCount += 1;
      }
    });

    return [
      { type: 'Weekday', total: Math.round(weekdayTotal), count: weekdayCount, average: Math.round(weekdayTotal / weekdayCount || 0) },
      { type: 'Weekend', total: Math.round(weekendTotal), count: weekendCount, average: Math.round(weekendTotal / weekendCount || 0) },
    ];
  }, [filteredExpenses]);

  // Payment method analysis
  const paymentMethodData = useMemo(() => {
    const methodMap = new Map<string, number>();

    filteredExpenses.forEach(expense => {
      methodMap.set(expense.paymentMethod, (methodMap.get(expense.paymentMethod) || 0) + expense.amount);
    });

    return Array.from(methodMap.entries())
      .map(([method, amount]) => ({
        method,
        amount: Math.round(amount),
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredExpenses]);

  // Expense type (Needs vs Wants vs Savings)
  const expenseTypeData = useMemo(() => {
    const typeMap = new Map<string, number>();

    filteredExpenses.forEach(expense => {
      typeMap.set(expense.expenseType, (typeMap.get(expense.expenseType) || 0) + expense.amount);
    });

    const total = Array.from(typeMap.values()).reduce((sum, amt) => sum + amt, 0);

    return Array.from(typeMap.entries())
      .map(([type, amount]) => ({
        type,
        amount: Math.round(amount),
        percentage: Math.round((amount / total) * 100) || 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredExpenses]);

  // Top 10 expenses
  const topExpenses = useMemo(() => {
    return [...filteredExpenses]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10);
  }, [filteredExpenses]);

  // Monthly trend with moving average
  const monthlyTrend = useMemo(() => {
    const monthMap = new Map<string, number>();

    data.expenses.forEach(expense => {
      monthMap.set(expense.monthName, (monthMap.get(expense.monthName) || 0) + expense.amount);
    });

    const sorted = Array.from(monthMap.entries())
      .map(([month, amount]) => ({ month, amount: Math.round(amount) }))
      .sort((a, b) => a.month.localeCompare(b.month));

    // Calculate 3-month moving average
    return sorted.map((item, index) => {
      const start = Math.max(0, index - 2);
      const slice = sorted.slice(start, index + 1);
      const avg = Math.round(slice.reduce((sum, s) => sum + s.amount, 0) / slice.length);
      return { ...item, movingAvg: avg };
    });
  }, [data.expenses]);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className={`text-4xl font-bold mb-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
          💡 Insights & Patterns
        </h1>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
          Discover spending patterns and behavioral insights
        </p>
      </div>

      {/* Month Filter */}
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-4 mb-6`}>
        <label className={`block text-sm font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
          📅 Filter by Month-Year
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedMonth('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedMonth === 'all'
                ? darkMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-500 text-white'
                : darkMode
                ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Time
          </button>
          {allMonths.map(month => (
            <button
              key={month}
              onClick={() => setSelectedMonth(month)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedMonth === month
                  ? darkMode
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-500 text-white'
                  : darkMode
                  ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {month}
            </button>
          ))}
        </div>
        <p className={`text-xs mt-3 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
          {selectedMonth === 'all' ? 'Showing all months' : `Showing data for ${selectedMonth}`}
        </p>
      </div>

      {/* Weekday vs Weekend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
          <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
            Weekday vs Weekend Spending
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={weekendComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
              <XAxis dataKey="type" tick={{ fill: darkMode ? '#9ca3af' : '#6b7280' }} />
              <YAxis tick={{ fill: darkMode ? '#9ca3af' : '#6b7280' }} />
              <Tooltip 
                formatter={(value: number) => `₹${value.toLocaleString()}`}
                contentStyle={{ 
                  backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                  border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`
                }}
              />
              <Bar dataKey="total" fill="#3b82f6" name="Total Spend" />
              <Bar dataKey="average" fill="#10b981" name="Average per Day" />
            </BarChart>
          </ResponsiveContainer>
          
          <div className="grid grid-cols-2 gap-4 mt-4">
            {weekendComparison.map((item, index) => (
              <div key={item.type} className={`p-4 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
                <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {item.type}
                </p>
                <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                  ₹{item.total.toLocaleString()}
                </p>
                <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                  {item.count} transactions • Avg: ₹{item.average.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Expense Type (Needs vs Wants) */}
        <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
          <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
            Needs vs Wants vs Savings
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={expenseTypeData}
                dataKey="amount"
                nameKey="type"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ type, percentage }) => `${type} (${percentage}%)`}
              >
                {expenseTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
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

          <div className="space-y-2 mt-4">
            {expenseTypeData.map((item, index) => (
              <div key={item.type} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {item.type}
                  </span>
                </div>
                <span className={`text-sm font-bold ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                  ₹{item.amount.toLocaleString()} ({item.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Spending by Weekday */}
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6 mb-6`}>
        <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
          Spending Pattern by Weekday
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weekdayData}>
            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
            <XAxis dataKey="day" tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 12 }} />
            <YAxis tick={{ fill: darkMode ? '#9ca3af' : '#6b7280' }} />
            <Tooltip 
              formatter={(value: number) => `₹${value.toLocaleString()}`}
              contentStyle={{ 
                backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`
              }}
            />
            <Legend />
            <Bar dataKey="total" fill="#8b5cf6" name="Total Spend" />
            <Bar dataKey="average" fill="#ec4899" name="Average per Transaction" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Payment Methods */}
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6 mb-6`}>
        <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
          Payment Method Distribution
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={paymentMethodData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
            <XAxis type="number" tick={{ fill: darkMode ? '#9ca3af' : '#6b7280' }} />
            <YAxis 
              type="category" 
              dataKey="method" 
              tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 12 }}
              width={150}
            />
            <Tooltip 
              formatter={(value: number) => `₹${value.toLocaleString()}`}
              contentStyle={{ 
                backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`
              }}
            />
            <Bar dataKey="amount" fill="#06b6d4" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly Trend with Moving Average */}
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6 mb-6`}>
        <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
          Monthly Spending Trend (with 3-Month Moving Average)
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
            <XAxis 
              dataKey="month" 
              tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis tick={{ fill: darkMode ? '#9ca3af' : '#6b7280' }} />
            <Tooltip 
              formatter={(value: number) => `₹${value.toLocaleString()}`}
              contentStyle={{ 
                backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`
              }}
            />
            <Legend />
            <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} name="Monthly Spend" />
            <Line type="monotone" dataKey="movingAvg" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" name="3-Month Avg" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Top 10 Expenses */}
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
        <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
          Top 10 Highest Expenses
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className={darkMode ? 'bg-gray-800' : 'bg-gray-50'}>
              <tr>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                  Rank
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                  Date
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                  Description
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                  Category
                </th>
                <th className={`px-6 py-3 text-right text-xs font-medium uppercase ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
              {topExpenses.map((expense, index) => (
                <tr key={index} className={darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                    #{index + 1}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                    {expense.date}
                  </td>
                  <td className={`px-6 py-4 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    {expense.description}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {expense.category}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold text-right ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                    ₹{expense.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
