'use client';

import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { getCategoryIcon, getExpenseTypeIcon } from '@/lib/iconMapping';
import { TrendingUp, TrendingDown, Minus, ArrowUpDown } from 'lucide-react';

export default function ComparePage() {
  const { darkMode, data } = useApp();
  const [month1, setMonth1] = useState<string>('');
  const [month2, setMonth2] = useState<string>('');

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

  // Set default months (latest two months)
  useMemo(() => {
    if (allMonths.length >= 2 && !month1 && !month2) {
      setMonth2(allMonths[allMonths.length - 1]);
      setMonth1(allMonths[allMonths.length - 2]);
    } else if (allMonths.length === 1 && !month1) {
      setMonth1(allMonths[0]);
    }
  }, [allMonths, month1, month2]);

  // Get expenses for each month
  const month1Expenses = useMemo(() => 
    data.expenses.filter(e => e.monthName === month1),
    [data.expenses, month1]
  );

  const month2Expenses = useMemo(() => 
    data.expenses.filter(e => e.monthName === month2),
    [data.expenses, month2]
  );

  // Calculate totals
  const month1Total = useMemo(() => 
    month1Expenses.reduce((sum, e) => sum + e.amount, 0),
    [month1Expenses]
  );

  const month2Total = useMemo(() => 
    month2Expenses.reduce((sum, e) => sum + e.amount, 0),
    [month2Expenses]
  );

  // Calculate change percentage
  const changePercent = useMemo(() => {
    if (month1Total === 0) return 0;
    return ((month2Total - month1Total) / month1Total) * 100;
  }, [month1Total, month2Total]);

  // Category comparison
  const categoryComparison = useMemo(() => {
    const allCategories = Array.from(new Set([...month1Expenses, ...month2Expenses].map(e => e.category)));
    
    return allCategories.map(category => {
      const month1Amount = month1Expenses.filter(e => e.category === category).reduce((sum, e) => sum + e.amount, 0);
      const month2Amount = month2Expenses.filter(e => e.category === category).reduce((sum, e) => sum + e.amount, 0);
      const change = month1Amount === 0 ? 0 : ((month2Amount - month1Amount) / month1Amount) * 100;
      
      return {
        category,
        month1: Math.round(month1Amount),
        month2: Math.round(month2Amount),
        change: Math.round(change * 10) / 10,
        difference: Math.round(month2Amount - month1Amount),
      };
    }).sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference));
  }, [month1Expenses, month2Expenses]);

  // Expense type comparison
  const expenseTypeComparison = useMemo(() => {
    const allTypes = Array.from(new Set([...month1Expenses, ...month2Expenses].map(e => e.expenseType)));
    
    return allTypes.map(type => {
      const month1Amount = month1Expenses.filter(e => e.expenseType === type).reduce((sum, e) => sum + e.amount, 0);
      const month2Amount = month2Expenses.filter(e => e.expenseType === type).reduce((sum, e) => sum + e.amount, 0);
      
      return {
        type,
        month1: Math.round(month1Amount),
        month2: Math.round(month2Amount),
      };
    });
  }, [month1Expenses, month2Expenses]);

  // Radar chart data for category comparison
  const radarData = useMemo(() => {
    return categoryComparison.slice(0, 8).map(cat => ({
      category: cat.category.length > 15 ? cat.category.slice(0, 12) + '...' : cat.category,
      [month1]: cat.month1,
      [month2]: cat.month2,
    }));
  }, [categoryComparison, month1, month2]);

  // Transaction count comparison
  const month1Count = month1Expenses.length;
  const month2Count = month2Expenses.length;
  const countChange = month1Count === 0 ? 0 : ((month2Count - month1Count) / month1Count) * 100;

  // Average transaction size
  const month1Avg = month1Count > 0 ? month1Total / month1Count : 0;
  const month2Avg = month2Count > 0 ? month2Total / month2Count : 0;
  const avgChange = month1Avg === 0 ? 0 : ((month2Avg - month1Avg) / month1Avg) * 100;

  const renderChangeIndicator = (change: number, category?: string) => {
    // For Investment and Savings, increase is good (green), decrease is bad (red)
    const isInvestment = category && (
      category.toLowerCase().includes('investment') || 
      category.toLowerCase().includes('savings') ||
      category.toLowerCase().includes('saving')
    );
    
    if (change > 0) {
      return (
        <span className={`inline-flex items-center gap-1 ${isInvestment ? 'text-green-500' : 'text-red-500'}`}>
          <TrendingUp className="w-4 h-4" />
          +{change.toFixed(1)}%
        </span>
      );
    } else if (change < 0) {
      return (
        <span className={`inline-flex items-center gap-1 ${isInvestment ? 'text-red-500' : 'text-green-500'}`}>
          <TrendingDown className="w-4 h-4" />
          {change.toFixed(1)}%
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 text-gray-500">
          <Minus className="w-4 h-4" />
          0%
        </span>
      );
    }
  };


  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className={`text-4xl font-bold mb-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
          ⚖️ Compare Months
        </h1>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
          Side-by-side comparison of spending between two months
        </p>
      </div>

      {/* Month Selectors */}
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6 mb-6`}>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Month 1
            </label>
            <select
              value={month1}
              onChange={(e) => setMonth1(e.target.value)}
              className={`w-full px-4 py-2 rounded-lg border ${
                darkMode 
                  ? 'bg-gray-800 border-gray-700 text-gray-100' 
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:ring-2 focus:ring-blue-500`}
            >
              <option value="">Select month...</option>
              {allMonths.map(month => (
                <option key={month} value={month}>{month}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-center">
            <ArrowUpDown className={`w-6 h-6 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`} />
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Month 2
            </label>
            <select
              value={month2}
              onChange={(e) => setMonth2(e.target.value)}
              className={`w-full px-4 py-2 rounded-lg border ${
                darkMode 
                  ? 'bg-gray-800 border-gray-700 text-gray-100' 
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:ring-2 focus:ring-blue-500`}
            >
              <option value="">Select month...</option>
              {allMonths.map(month => (
                <option key={month} value={month}>{month}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!month1 || !month2 ? (
        <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-8 text-center`}>
          <p className={`text-lg ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Please select two months to compare
          </p>
        </div>
      ) : (
        <>
          {/* Overall Comparison KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Total Spending */}
            <div className={`${darkMode ? 'bg-gradient-to-br from-blue-900/30 to-blue-800/20' : 'bg-gradient-to-br from-blue-50 to-blue-100'} rounded-lg shadow-md p-6`}>
              <h3 className={`text-sm font-medium mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Total Spending
              </h3>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{month1}</p>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                    ₹{month1Total.toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{month2}</p>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                    ₹{month2Total.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="text-center pt-2 border-t border-gray-300 dark:border-gray-700">
                {renderChangeIndicator(changePercent)}
              </div>
            </div>

            {/* Transaction Count */}
            <div className={`${darkMode ? 'bg-gradient-to-br from-green-900/30 to-green-800/20' : 'bg-gradient-to-br from-green-50 to-green-100'} rounded-lg shadow-md p-6`}>
              <h3 className={`text-sm font-medium mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Transactions
              </h3>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{month1}</p>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                    {month1Count}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{month2}</p>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                    {month2Count}
                  </p>
                </div>
              </div>
              <div className="text-center pt-2 border-t border-gray-300 dark:border-gray-700">
                {renderChangeIndicator(countChange)}
              </div>
            </div>

            {/* Average Transaction */}
            <div className={`${darkMode ? 'bg-gradient-to-br from-purple-900/30 to-purple-800/20' : 'bg-gradient-to-br from-purple-50 to-purple-100'} rounded-lg shadow-md p-6`}>
              <h3 className={`text-sm font-medium mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Avg Transaction
              </h3>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{month1}</p>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                    ₹{Math.round(month1Avg).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{month2}</p>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                    ₹{Math.round(month2Avg).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="text-center pt-2 border-t border-gray-300 dark:border-gray-700">
                {renderChangeIndicator(avgChange)}
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
            {/* Category Comparison Bar Chart */}
            <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
              <h2 className={`text-lg font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
                📊 Category Comparison
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryComparison.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
                  <XAxis 
                    dataKey="category" 
                    tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={100}
                  />
                  <YAxis tick={{ fill: darkMode ? '#9ca3af' : '#6b7280' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                      border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="month1" fill="#3b82f6" name={month1} />
                  <Bar dataKey="month2" fill="#10b981" name={month2} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Radar Chart */}
            <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
              <h2 className={`text-lg font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
                🎯 Category Pattern
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke={darkMode ? '#374151' : '#e5e7eb'} />
                  <PolarAngleAxis 
                    dataKey="category" 
                    tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 11 }}
                  />
                  <PolarRadiusAxis tick={{ fill: darkMode ? '#9ca3af' : '#6b7280' }} />
                  <Radar name={month1} dataKey={month1} stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                  <Radar name={month2} dataKey={month2} stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Expense Type Comparison */}
          <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6 mb-6`}>
            <h2 className={`text-lg font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
              💰 Expense Type Breakdown
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={expenseTypeComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
                <XAxis 
                  dataKey="type" 
                  tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 12 }}
                />
                <YAxis tick={{ fill: darkMode ? '#9ca3af' : '#6b7280' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                    border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Bar dataKey="month1" fill="#3b82f6" name={month1} />
                <Bar dataKey="month2" fill="#10b981" name={month2} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Detailed Category Table */}
          <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
            <h2 className={`text-lg font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
              📋 Detailed Category Comparison
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className={`border-b-2 ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <th className={`px-4 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Category
                    </th>
                    <th className={`px-4 py-3 text-right text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {month1}
                    </th>
                    <th className={`px-4 py-3 text-right text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {month2}
                    </th>
                    <th className={`px-4 py-3 text-right text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Difference
                    </th>
                    <th className={`px-4 py-3 text-right text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Change
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {categoryComparison.map((cat, index) => (
                    <tr 
                      key={cat.category}
                      className={`border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'} ${
                        darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'
                      }`}
                    >
                      <td className={`px-4 py-3 ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                        <div className="flex items-center gap-2">
                          {(() => {
                            const Icon = getCategoryIcon(cat.category);
                            return <Icon className="w-5 h-5" />;
                          })()}
                          <span className="font-medium">{cat.category}</span>
                        </div>
                      </td>
                      <td className={`px-4 py-3 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        ₹{cat.month1.toLocaleString()}
                      </td>
                      <td className={`px-4 py-3 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        ₹{cat.month2.toLocaleString()}
                      </td>
                      <td className={`px-4 py-3 text-right font-medium`}>
                        {(() => {
                          // For Investment/Savings, reverse the color logic
                          const isInvestment = cat.category.toLowerCase().includes('investment') || 
                                             cat.category.toLowerCase().includes('savings') ||
                                             cat.category.toLowerCase().includes('saving');
                          const colorClass = cat.difference > 0 
                            ? (isInvestment ? 'text-green-500' : 'text-red-500')
                            : cat.difference < 0 
                            ? (isInvestment ? 'text-red-500' : 'text-green-500')
                            : darkMode ? 'text-gray-500' : 'text-gray-400';
                          
                          return (
                            <span className={colorClass}>
                              {cat.difference > 0 ? '+' : ''}₹{cat.difference.toLocaleString()}
                            </span>
                          );
                        })()}
                      </td>
                      <td className={`px-4 py-3 text-right`}>
                        {renderChangeIndicator(cat.change, cat.category)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

