'use client';

import { useMemo } from 'react';
import KPICards from '@/components/KPICards';
import MonthlyChart from '@/components/MonthlyChart';
import CategoryPie from '@/components/CategoryPie';
import ExpenseTypePie from '@/components/ExpenseTypePie';
import MonthlyComparisonChart from '@/components/MonthlyComparisonChart';
import { useApp } from '@/context/AppContext';
import { getCategoryIcon, getExpenseTypeIcon } from '@/lib/iconMapping';

export default function DashboardPage() {
  const { data, darkMode } = useApp();

  if (!data) {
    return null;
  }

  // Get unique months in chronological order
  const months = useMemo(() => {
    return Array.from(new Set(data.expenses.map(e => e.monthName)))
      .sort((a, b) => {
        const monthA = data.expenses.find(e => e.monthName === a)?.month || '';
        const monthB = data.expenses.find(e => e.monthName === b)?.month || '';
        return monthA.localeCompare(monthB);
      });
  }, [data.expenses]);

  // Category by Month Table
  const categoryByMonth = useMemo(() => {
    const categories = Array.from(new Set(data.expenses.map(e => e.category)));
    return categories.map(category => {
      const row: any = { category };
      let total = 0;
      months.forEach(month => {
        const amount = data.expenses
          .filter(e => e.category === category && e.monthName === month)
          .reduce((sum, e) => sum + e.amount, 0);
        row[month] = amount;
        total += amount;
      });
      row.total = total;
      return row;
    }).sort((a, b) => b.total - a.total);
  }, [data.expenses, months]);

  // Sub-Category by Month Table
  const subCategoryByMonth = useMemo(() => {
    const subCategories = Array.from(new Set(data.expenses.map(e => `${e.category} > ${e.subCategory}`)));
    return subCategories.map(subCat => {
      const row: any = { subCategory: subCat };
      let total = 0;
      months.forEach(month => {
        const amount = data.expenses
          .filter(e => `${e.category} > ${e.subCategory}` === subCat && e.monthName === month)
          .reduce((sum, e) => sum + e.amount, 0);
        row[month] = amount;
        total += amount;
      });
      row.total = total;
      return row;
    }).sort((a, b) => b.total - a.total);
  }, [data.expenses, months]);

  // Expense Type by Month Table
  const expenseTypeByMonth = useMemo(() => {
    const types = Array.from(new Set(data.expenses.map(e => e.expenseType)));
    return types.map(type => {
      const row: any = { type };
      let total = 0;
      months.forEach(month => {
        const amount = data.expenses
          .filter(e => e.expenseType === type && e.monthName === month)
          .reduce((sum, e) => sum + e.amount, 0);
        row[month] = amount;
        total += amount;
      });
      row.total = total;
      return row;
    }).sort((a, b) => b.total - a.total);
  }, [data.expenses, months]);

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

      {/* KPI Cards */}
      <KPICards kpis={data.kpis} />

      {/* Charts - Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <MonthlyChart data={data.monthly} />
        <CategoryPie data={data.categories} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ExpenseTypePie expenses={data.expenses} />
        <MonthlyComparisonChart data={data.monthly} />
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
          </Sub-Category-wise Monthly Spending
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
                }   <td className={`px-4 py-3 whitespace-nowrap text-sm text-right font-bold ${
                      darkMode ? 'text-blue-400 bg-gray-800' : 'text-blue-600 bg-gray-50'
                    }`}>
                      ₹{Math.round(row.total).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Expense Type-wise Monthly Spending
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

