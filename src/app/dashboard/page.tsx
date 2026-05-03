'use client';

import { useMemo } from 'react';
import KPICards from '@/components/KPICards';
import MonthlyChart from '@/components/MonthlyChart';
import CategoryPie from '@/components/CategoryPie';
import ExpenseTypePie from '@/components/ExpenseTypePie';
import MonthlyComparisonChart from '@/components/MonthlyComparisonChart';
import QuickFilters from '@/components/QuickFilters';
import { useApp } from '@/context/AppContext';
import { getCategoryIcon, getExpenseTypeIcon } from '@/lib/iconMapping';

export default function DashboardPage() {
  const { data, darkMode, getFilteredExpenses } = useApp();
  
  // Use filtered data for all calculations
  const filteredExpenses = getFilteredExpenses();

  if (!data) {
    return null;
  }

  // Calculate KPIs from filtered data
  const filteredKPIs = useMemo(() => {
    const amounts = filteredExpenses.map(e => e.amount).sort((a, b) => a - b);
    const totalSpend = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalTransactions = filteredExpenses.length;
    
    return {
      totalSpend,
      totalTransactions,
      averageTransaction: totalTransactions > 0 ? totalSpend / totalTransactions : 0,
      medianTransaction: totalTransactions > 0 ? amounts[Math.floor(totalTransactions / 2)] : 0,
      maxExpense: totalTransactions > 0 ? Math.max(...amounts) : 0,
      minExpense: totalTransactions > 0 ? Math.min(...amounts) : 0,
    };
  }, [filteredExpenses]);

  // Aggregate monthly data from filtered expenses
  const filteredMonthlyData = useMemo(() => {
    const monthlyMap = new Map<string, { total: number; count: number; amounts: number[]; month: string; monthName: string }>();
    
    filteredExpenses.forEach(expense => {
      const existing = monthlyMap.get(expense.month) || { 
        total: 0, 
        count: 0, 
        amounts: [],
        month: expense.month, 
        monthName: expense.monthName 
      };
      existing.total += expense.amount;
      existing.count += 1;
      existing.amounts.push(expense.amount);
      monthlyMap.set(expense.month, existing);
    });

    return Array.from(monthlyMap.values())
      .sort((a, b) => a.month.localeCompare(b.month))
      .map(m => ({
        month: m.month,
        monthName: m.monthName,
        total: Math.round(m.total),
        transactions: m.count,
        average: Math.round(m.total / m.count),
        max: m.amounts.length > 0 ? Math.max(...m.amounts) : 0,
      }));
  }, [filteredExpenses]);

  // Aggregate category data from filtered expenses
  const filteredCategoryData = useMemo(() => {
    const categoryMap = new Map<string, number>();
    
    filteredExpenses.forEach(expense => {
      const existing = categoryMap.get(expense.category) || 0;
      categoryMap.set(expense.category, existing + expense.amount);
    });

    return Array.from(categoryMap.entries())
      .map(([category, amount]) => ({
        category,
        amount: Math.round(amount),
        percentage: 0, // Will be calculated after sorting
      }))
      .sort((a, b) => b.amount - a.amount)
      .map((item, index, array) => {
        const totalSum = array.reduce((sum, cat) => sum + cat.amount, 0);
        return {
          ...item,
          percentage: totalSum > 0 ? Math.round((item.amount / totalSum) * 100) : 0,
        };
      });
  }, [filteredExpenses]);

  // Get unique months in chronological order
  const months = useMemo(() => {
    return Array.from(new Set(filteredExpenses.map(e => e.monthName)))
      .sort((a, b) => {
        const monthA = filteredExpenses.find(e => e.monthName === a)?.month || '';
        const monthB = filteredExpenses.find(e => e.monthName === b)?.month || '';
        return monthA.localeCompare(monthB);
      });
  }, [filteredExpenses]);

  // Category by Month Table
  const categoryByMonth = useMemo(() => {
    const categories = Array.from(new Set(filteredExpenses.map(e => e.category)));
    return categories.map(category => {
      const row: any = { category };
      let total = 0;
      months.forEach(month => {
        const amount = filteredExpenses
          .filter(e => e.category === category && e.monthName === month)
          .reduce((sum, e) => sum + e.amount, 0);
        row[month] = amount;
        total += amount;
      });
      row.total = total;
      return row;
    }).sort((a, b) => b.total - a.total);
  }, [filteredExpenses, months]);

  // Sub-Category by Month Table
  const subCategoryByMonth = useMemo(() => {
    const subCategories = Array.from(new Set(filteredExpenses.map(e => `${e.category} > ${e.subCategory}`)));
    return subCategories.map(subCat => {
      const row: any = { subCategory: subCat };
      let total = 0;
      months.forEach(month => {
        const amount = filteredExpenses
          .filter(e => `${e.category} > ${e.subCategory}` === subCat && e.monthName === month)
          .reduce((sum, e) => sum + e.amount, 0);
        row[month] = amount;
        total += amount;
      });
      row.total = total;
      return row;
    }).sort((a, b) => b.total - a.total);
  }, [filteredExpenses, months]);

  // Expense Type by Month Table
  const expenseTypeByMonth = useMemo(() => {
    const types = Array.from(new Set(filteredExpenses.map(e => e.expenseType)));
    return types.map(type => {
      const row: any = { type };
      let total = 0;
      months.forEach(month => {
        const amount = filteredExpenses
          .filter(e => e.expenseType === type && e.monthName === month)
          .reduce((sum, e) => sum + e.amount, 0);
        row[month] = amount;
        total += amount;
      });
      row.total = total;
      return row;
    }).sort((a, b) => b.total - a.total);
  }, [filteredExpenses, months]);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className={`text-4xl font-bold mb-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
          📊 Overview Dashboard
        </h1>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
          High-level view of your spending patterns
        </p>
      </div>

      {/* Quick Filters */}
      <QuickFilters />

      {/* KPI Cards */}
      <KPICards kpis={filteredKPIs} />

      {/* Charts - Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <MonthlyChart data={filteredMonthlyData} darkMode={darkMode} />
        <CategoryPie data={filteredCategoryData} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ExpenseTypePie expenses={filteredExpenses} />
        <MonthlyComparisonChart data={filteredMonthlyData} />
      </div>

      {/* Month-wise Tables */}
      <div className="space-y-6">
        {/* Category by Month */}
        <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
          <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
            Category-wise Monthly Spending
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className={darkMode ? 'bg-gray-800' : 'bg-gray-50'}>
                <tr>
                  <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider sticky left-0 ${
                    darkMode ? 'text-gray-300 bg-gray-800' : 'text-gray-500 bg-gray-50'
                  }`}>
                    Category
                  </th>
                  {months.map(month => (
                    <th key={month} className={`px-4 py-3 text-right text-xs font-medium uppercase tracking-wider ${
                      darkMode ? 'text-gray-300' : 'text-gray-500'
                    }`}>
                      {month}
                    </th>
                  ))}
                  <th className={`px-4 py-3 text-right text-xs font-medium uppercase tracking-wider ${
                    darkMode ? 'text-gray-300 bg-gray-800' : 'text-gray-500 bg-gray-50'
                  }`}>
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                {categoryByMonth.map((row, index) => {
                  const Icon = getCategoryIcon(row.category);
                  return (
                    <tr key={index} className={darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}>
                      <td className={`px-4 py-3 whitespace-nowrap text-sm font-medium sticky left-0 ${
                        darkMode ? 'text-gray-100 bg-gray-900 hover:bg-gray-800' : 'text-gray-900 bg-white hover:bg-gray-50'
                      }`}>
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          {row.category}
                        </div>
                      </td>
                      {months.map(month => (
                        <td key={month} className={`px-4 py-3 whitespace-nowrap text-sm text-right ${
                          darkMode ? 'text-gray-200' : 'text-gray-900'
                        }`}>
                          {row[month] > 0 ? `₹${Math.round(row[month]).toLocaleString()}` : '-'}
                        </td>
                      ))}
                      <td className={`px-4 py-3 whitespace-nowrap text-sm text-right font-bold ${
                        darkMode ? 'text-blue-400 bg-gray-800' : 'text-blue-600 bg-gray-50'
                      }`}>
                        ₹{Math.round(row.total).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sub-Category by Month */}
        <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
          <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
            Sub-Category-wise Monthly Spending
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className={darkMode ? 'bg-gray-800' : 'bg-gray-50'}>
                <tr>
                  <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider sticky left-0 ${
                    darkMode ? 'text-gray-300 bg-gray-800' : 'text-gray-500 bg-gray-50'
                  }`}>
                    Sub-Category
                  </th>
                  {months.map(month => (
                    <th key={month} className={`px-4 py-3 text-right text-xs font-medium uppercase tracking-wider ${
                      darkMode ? 'text-gray-300' : 'text-gray-500'
                    }`}>
                      {month}
                    </th>
                  ))}
                  <th className={`px-4 py-3 text-right text-xs font-medium uppercase tracking-wider ${
                    darkMode ? 'text-gray-300 bg-gray-800' : 'text-gray-500 bg-gray-50'
                  }`}>
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                {subCategoryByMonth.map((row, index) => {
                  const Icon = getCategoryIcon(row.subCategory.split(' > ')[1] || row.subCategory);
                  return (
                    <tr key={index} className={darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}>
                      <td className={`px-4 py-3 whitespace-nowrap text-sm font-medium sticky left-0 ${
                        darkMode ? 'text-gray-100 bg-gray-900 hover:bg-gray-800' : 'text-gray-900 bg-white hover:bg-gray-50'
                      }`}>
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          {row.subCategory}
                        </div>
                      </td>
                      {months.map(month => (
                        <td key={month} className={`px-4 py-3 whitespace-nowrap text-sm text-right ${
                          darkMode ? 'text-gray-200' : 'text-gray-900'
                        }`}>
                          {row[month] > 0 ? `₹${Math.round(row[month]).toLocaleString()}` : '-'}
                        </td>
                      ))}
                      <td className={`px-4 py-3 whitespace-nowrap text-sm text-right font-bold ${
                        darkMode ? 'text-blue-400 bg-gray-800' : 'text-blue-600 bg-gray-50'
                      }`}>
                        ₹{Math.round(row.total).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Expense Type by Month */}
        <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
          <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
            Expense Type-wise Monthly Spending
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className={darkMode ? 'bg-gray-800' : 'bg-gray-50'}>
                <tr>
                  <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider sticky left-0 ${
                    darkMode ? 'text-gray-300 bg-gray-800' : 'text-gray-500 bg-gray-50'
                  }`}>
                    Expense Type
                  </th>
                  {months.map(month => (
                    <th key={month} className={`px-4 py-3 text-right text-xs font-medium uppercase tracking-wider ${
                      darkMode ? 'text-gray-300' : 'text-gray-500'
                    }`}>
                      {month}
                    </th>
                  ))}
                  <th className={`px-4 py-3 text-right text-xs font-medium uppercase tracking-wider ${
                    darkMode ? 'text-gray-300 bg-gray-800' : 'text-gray-500 bg-gray-50'
                  }`}>
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                {expenseTypeByMonth.map((row, index) => {
                  const Icon = getExpenseTypeIcon(row.type);
                  return (
                    <tr key={index} className={darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}>
                      <td className={`px-4 py-3 whitespace-nowrap text-sm font-medium sticky left-0 ${
                        darkMode ? 'text-gray-100 bg-gray-900 hover:bg-gray-800' : 'text-gray-900 bg-white hover:bg-gray-50'
                      }`}>
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          {row.type}
                        </div>
                      </td>
                      {months.map(month => (
                        <td key={month} className={`px-4 py-3 whitespace-nowrap text-sm text-right ${
                          darkMode ? 'text-gray-200' : 'text-gray-900'
                        }`}>
                          {row[month] > 0 ? `₹${Math.round(row[month]).toLocaleString()}` : '-'}
                        </td>
                      ))}
                      <td className={`px-4 py-3 whitespace-nowrap text-sm text-right font-bold ${
                        darkMode ? 'text-blue-400 bg-gray-800' : 'text-blue-600 bg-gray-50'
                      }`}>
                        ₹{Math.round(row.total).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
