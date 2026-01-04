'use client';

import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { ProcessedExpense } from '@/lib/types';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { getCategoryIcon } from '@/lib/iconMapping';

interface ExpandedState {
  months: Set<string>;
  categories: Set<string>;
  subCategories: Set<string>;
}

export default function ExplorerPage() {
  const { data, darkMode } = useApp();
  const [expanded, setExpanded] = useState<ExpandedState>({
    months: new Set(),
    categories: new Set(),
    subCategories: new Set(),
  });

  if (!data) return null;

  // Group expenses by month
  const monthlyData = useMemo(() => {
    const monthMap = new Map<string, { expenses: ProcessedExpense[]; total: number; monthKey: string }>();
    
    data.expenses.forEach(expense => {
      if (!monthMap.has(expense.monthName)) {
        monthMap.set(expense.monthName, { expenses: [], total: 0, monthKey: expense.month });
      }
      const monthData = monthMap.get(expense.monthName)!;
      monthData.expenses.push(expense);
      monthData.total += expense.amount;
    });

    return Array.from(monthMap.entries())
      .map(([month, data]) => ({
        month,
        expenses: data.expenses,
        total: Math.round(data.total),
        count: data.expenses.length,
        monthKey: data.monthKey,
      }))
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey));
  }, [data.expenses]);

  // Get categories for a month
  const getCategoriesForMonth = (monthExpenses: ProcessedExpense[]) => {
    const categoryMap = new Map<string, { expenses: ProcessedExpense[]; total: number }>();
    
    monthExpenses.forEach(expense => {
      if (!categoryMap.has(expense.category)) {
        categoryMap.set(expense.category, { expenses: [], total: 0 });
      }
      const catData = categoryMap.get(expense.category)!;
      catData.expenses.push(expense);
      catData.total += expense.amount;
    });

    return Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        expenses: data.expenses,
        total: Math.round(data.total),
        count: data.expenses.length,
      }))
      .sort((a, b) => b.total - a.total);
  };

  // Get sub-categories for a category
  const getSubCategoriesForCategory = (categoryExpenses: ProcessedExpense[]) => {
    const subCategoryMap = new Map<string, { expenses: ProcessedExpense[]; total: number }>();
    
    categoryExpenses.forEach(expense => {
      if (!subCategoryMap.has(expense.subCategory)) {
        subCategoryMap.set(expense.subCategory, { expenses: [], total: 0 });
      }
      const subData = subCategoryMap.get(expense.subCategory)!;
      subData.expenses.push(expense);
      subData.total += expense.amount;
    });

    return Array.from(subCategoryMap.entries())
      .map(([subCategory, data]) => ({
        subCategory,
        expenses: data.expenses,
        total: Math.round(data.total),
        count: data.expenses.length,
      }))
      .sort((a, b) => b.total - a.total);
  };

  const toggleMonth = (month: string) => {
    setExpanded(prev => {
      const newMonths = new Set(prev.months);
      if (newMonths.has(month)) {
        newMonths.delete(month);
        // Also collapse all children
        const newCategories = new Set(prev.categories);
        const newSubCategories = new Set(prev.subCategories);
        Array.from(prev.categories).forEach(cat => {
          if (cat.startsWith(`${month}:`)) {
            newCategories.delete(cat);
          }
        });
        Array.from(prev.subCategories).forEach(sub => {
          if (sub.startsWith(`${month}:`)) {
            newSubCategories.delete(sub);
          }
        });
        return { months: newMonths, categories: newCategories, subCategories: newSubCategories };
      } else {
        newMonths.add(month);
        return { ...prev, months: newMonths };
      }
    });
  };

  const toggleCategory = (month: string, category: string) => {
    const key = `${month}:${category}`;
    setExpanded(prev => {
      const newCategories = new Set(prev.categories);
      if (newCategories.has(key)) {
        newCategories.delete(key);
        // Also collapse all children
        const newSubCategories = new Set(prev.subCategories);
        Array.from(prev.subCategories).forEach(sub => {
          if (sub.startsWith(key)) {
            newSubCategories.delete(sub);
          }
        });
        return { ...prev, categories: newCategories, subCategories: newSubCategories };
      } else {
        newCategories.add(key);
        return { ...prev, categories: newCategories };
      }
    });
  };

  const toggleSubCategory = (month: string, category: string, subCategory: string) => {
    const key = `${month}:${category}:${subCategory}`;
    setExpanded(prev => {
      const newSubCategories = new Set(prev.subCategories);
      if (newSubCategories.has(key)) {
        newSubCategories.delete(key);
      } else {
        newSubCategories.add(key);
      }
      return { ...prev, subCategories: newSubCategories };
    });
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className={`text-4xl font-bold mb-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
          🌲 Hierarchical Explorer
        </h1>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
          Expandable tree view - Click to explore expenses at each level
        </p>
      </div>

      {/* Summary */}
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-4 mb-6`}>
        <div className="flex items-center justify-between">
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {data.expenses.length} total transactions across {monthlyData.length} months
          </p>
          <p className={`text-xl font-bold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
            Total: ₹{data.kpis.totalSpend.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Hierarchical Tree */}
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
        <div className="space-y-2">
          {monthlyData.map((monthData) => {
            const monthExpanded = expanded.months.has(monthData.month);
            const categories = monthExpanded ? getCategoriesForMonth(monthData.expenses) : [];

            return (
              <div key={monthData.month} className="border-l-4 border-blue-500">
                {/* Month Level */}
                <button
                  onClick={() => toggleMonth(monthData.month)}
                  className={`w-full px-4 py-3 flex items-center justify-between transition-colors ${
                    darkMode
                      ? 'hover:bg-gray-800 bg-gray-850'
                      : 'hover:bg-gray-50 bg-gray-100'
                  } rounded-r-lg`}
                >
                  <div className="flex items-center gap-3">
                    {monthExpanded ? (
                      <ChevronDown className="w-5 h-5 text-blue-500" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-blue-500" />
                    )}
                    <span className={`text-lg font-bold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                      📅 {monthData.month}
                    </span>
                    <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      ({monthData.count} transactions)
                    </span>
                  </div>
                  <span className={`text-lg font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                    ₹{monthData.total.toLocaleString()}
                  </span>
                </button>

                {/* Categories under this month */}
                {monthExpanded && (
                  <div className="ml-8 mt-2 space-y-2">
                    {categories.map((categoryData) => {
                      const categoryKey = `${monthData.month}:${categoryData.category}`;
                      const categoryExpanded = expanded.categories.has(categoryKey);
                      const subCategories = categoryExpanded 
                        ? getSubCategoriesForCategory(categoryData.expenses) 
                        : [];
                      const CategoryIcon = getCategoryIcon(categoryData.category);

                      return (
                        <div key={categoryKey} className="border-l-4 border-green-500">
                          {/* Category Level */}
                          <button
                            onClick={() => toggleCategory(monthData.month, categoryData.category)}
                            className={`w-full px-4 py-3 flex items-center justify-between transition-colors ${
                              darkMode
                                ? 'hover:bg-gray-800 bg-gray-850'
                                : 'hover:bg-gray-50 bg-gray-50'
                            } rounded-r-lg`}
                          >
                            <div className="flex items-center gap-3">
                              {categoryExpanded ? (
                                <ChevronDown className="w-4 h-4 text-green-500" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-green-500" />
                              )}
                              <CategoryIcon className="w-5 h-5 text-green-600" />
                              <span className={`font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                {categoryData.category}
                              </span>
                              <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                ({categoryData.count})
                              </span>
                            </div>
                            <span className={`font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                              ₹{categoryData.total.toLocaleString()}
                            </span>
                          </button>

                          {/* Sub-categories under this category */}
                          {categoryExpanded && (
                            <div className="ml-8 mt-2 space-y-2">
                              {subCategories.map((subCategoryData) => {
                                const subCategoryKey = `${monthData.month}:${categoryData.category}:${subCategoryData.subCategory}`;
                                const subCategoryExpanded = expanded.subCategories.has(subCategoryKey);
                                const SubCategoryIcon = getCategoryIcon(subCategoryData.subCategory);

                                return (
                                  <div key={subCategoryKey} className="border-l-4 border-orange-500">
                                    {/* Sub-Category Level */}
                                    <button
                                      onClick={() => toggleSubCategory(monthData.month, categoryData.category, subCategoryData.subCategory)}
                                      className={`w-full px-4 py-2 flex items-center justify-between transition-colors ${
                                        darkMode
                                          ? 'hover:bg-gray-800 bg-gray-850'
                                          : 'hover:bg-gray-50 bg-white'
                                      } rounded-r-lg`}
                                    >
                                      <div className="flex items-center gap-3">
                                        {subCategoryExpanded ? (
                                          <ChevronDown className="w-4 h-4 text-orange-500" />
                                        ) : (
                                          <ChevronRight className="w-4 h-4 text-orange-500" />
                                        )}
                                        <SubCategoryIcon className="w-4 h-4 text-orange-600" />
                                        <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                          {subCategoryData.subCategory}
                                        </span>
                                        <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                          ({subCategoryData.count})
                                        </span>
                                      </div>
                                      <span className={`text-sm font-bold ${darkMode ? 'text-orange-400' : 'text-orange-600'}`}>
                                        ₹{subCategoryData.total.toLocaleString()}
                                      </span>
                                    </button>

                                    {/* Transactions under this sub-category */}
                                    {subCategoryExpanded && (
                                      <div className="ml-8 mt-2 space-y-1">
                                        {subCategoryData.expenses.map((expense, idx) => (
                                          <div
                                            key={idx}
                                            className={`px-4 py-2 rounded-lg ${
                                              darkMode ? 'bg-gray-800' : 'bg-gray-50'
                                            }`}
                                          >
                                            <div className="flex items-center justify-between">
                                              <div className="flex-1">
                                                <p className={`text-sm font-medium ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                                  {expense.description || 'No description'}
                                                </p>
                                                <div className="flex items-center gap-4 mt-1">
                                                  <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                                    📅 {expense.date}
                                                  </span>
                                                  <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                                    💳 {expense.paymentMethod}
                                                  </span>
                                                  <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                                    🏷️ {expense.expenseType}
                                                  </span>
                                                </div>
                                              </div>
                                              <span className={`text-sm font-bold ml-4 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                                                ₹{expense.amount.toLocaleString()}
                                              </span>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
