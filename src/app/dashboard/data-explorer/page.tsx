'use client';

import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { ProcessedExpense } from '@/lib/types';
import { getCategoryIcon, getExpenseTypeIcon, getPaymentMethodIcon } from '@/lib/iconMapping';
import QuickFilters from '@/components/QuickFilters';

export default function DataExplorerPage() {
  const { getFilteredExpenses, darkMode, data } = useApp();
  const [sortColumn, setSortColumn] = useState<keyof ProcessedExpense>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [subCategoryFilter, setSubCategoryFilter] = useState<string[]>([]);
  const [expenseTypeFilter, setExpenseTypeFilter] = useState<string[]>([]);
  const [monthFilter, setMonthFilter] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  if (!data) return null;

  const allCategories = useMemo(() => 
    Array.from(new Set(data.expenses.map(e => e.category))).sort(),
    [data]
  );

  const allSubCategories = useMemo(() => 
    Array.from(new Set(data.expenses.map(e => e.subCategory))).sort(),
    [data]
  );

  const allExpenseTypes = useMemo(() => 
    Array.from(new Set(data.expenses.map(e => e.expenseType))).sort(),
    [data]
  );

  const allMonths = useMemo(() => 
    Array.from(new Set(data.expenses.map(e => e.monthName)))
      .sort((a, b) => {
        // Sort chronologically by converting to YYYY-MM format
        const monthA = data.expenses.find(e => e.monthName === a)?.month || '';
        const monthB = data.expenses.find(e => e.monthName === b)?.month || '';
        return monthA.localeCompare(monthB);
      }),
    [data]
  );

  const filteredExpenses = useMemo(() => {
    // Start with context filtered expenses (Quick Filters)
    let expenses = getFilteredExpenses();

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      expenses = expenses.filter(e => 
        e.description.toLowerCase().includes(term) ||
        e.category.toLowerCase().includes(term) ||
        e.subCategory.toLowerCase().includes(term)
      );
    }

    // Category filter
    if (categoryFilter.length > 0) {
      expenses = expenses.filter(e => categoryFilter.includes(e.category));
    }

    // Sub-category filter
    if (subCategoryFilter.length > 0) {
      expenses = expenses.filter(e => subCategoryFilter.includes(e.subCategory));
    }

    // Expense type filter
    if (expenseTypeFilter.length > 0) {
      expenses = expenses.filter(e => expenseTypeFilter.includes(e.expenseType));
    }

    // Month filter
    if (monthFilter.length > 0) {
      expenses = expenses.filter(e => monthFilter.includes(e.monthName));
    }

    // Sort
    expenses.sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];
      const direction = sortDirection === 'asc' ? 1 : -1;
      
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return (aVal - bVal) * direction;
      }
      return String(aVal).localeCompare(String(bVal)) * direction;
    });

    return expenses;
  }, [getFilteredExpenses, searchTerm, categoryFilter, subCategoryFilter, expenseTypeFilter, monthFilter, sortColumn, sortDirection]);

  const paginatedExpenses = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredExpenses.slice(start, start + itemsPerPage);
  }, [filteredExpenses, currentPage]);

  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);

  const handleSort = (column: keyof ProcessedExpense) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const toggleFilter = (value: string, filter: string[], setFilter: (val: string[]) => void) => {
    if (filter.includes(value)) {
      setFilter(filter.filter(v => v !== value));
    } else {
      setFilter([...filter, value]);
    }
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
          📋 Data Explorer
        </h1>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
          Excel-like view of all your expense data
        </p>
      </div>

      {/* Quick Filters */}
      <QuickFilters />

      {/* Filters */}
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6 mb-6`}>
        <h2 className={`text-lg font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
          🔍 Filters
        </h2>

        {/* Search */}
        <div className="mb-4">
          <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Search
          </label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by description, category, or sub-category..."
            className={`w-full px-4 py-2 rounded-lg border ${
              darkMode 
                ? 'bg-gray-800 border-gray-700 text-gray-100' 
                : 'bg-white border-gray-300 text-gray-900'
            } focus:ring-2 focus:ring-blue-500`}
          />
        </div>

        {/* Category Filter */}
        <div className="mb-4">
          <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Categories ({categoryFilter.length} selected)
          </label>
          <div className="flex flex-wrap gap-2">
            {allCategories.map(cat => (
              <button
                key={cat}
                onClick={() => toggleFilter(cat, categoryFilter, setCategoryFilter)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  categoryFilter.includes(cat)
                    ? 'bg-blue-600 text-white'
                    : darkMode
                    ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Category Filter */}
        <div className="mb-4">
          <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Sub-Categories ({subCategoryFilter.length} selected)
          </label>
          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
            {allSubCategories.map(sub => (
              <button
                key={sub}
                onClick={() => toggleFilter(sub, subCategoryFilter, setSubCategoryFilter)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  subCategoryFilter.includes(sub)
                    ? 'bg-green-600 text-white'
                    : darkMode
                    ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>

        {/* Expense Type Filter */}
        <div className="mb-4">
          <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Expense Type ({expenseTypeFilter.length} selected)
          </label>
          <div className="flex flex-wrap gap-2">
            {allExpenseTypes.map(type => (
              <button
                key={type}
                onClick={() => toggleFilter(type, expenseTypeFilter, setExpenseTypeFilter)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  expenseTypeFilter.includes(type)
                    ? 'bg-purple-600 text-white'
                    : darkMode
                    ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Month-Year Filter */}
        <div className="mb-4">
          <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Month-Year ({monthFilter.length} selected)
          </label>
          <div className="flex flex-wrap gap-2">
            {allMonths.map(month => (
              <button
                key={month}
                onClick={() => toggleFilter(month, monthFilter, setMonthFilter)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  monthFilter.includes(month)
                    ? 'bg-orange-600 text-white'
                    : darkMode
                    ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {month}
              </button>
            ))}
          </div>
        </div>

        {/* Clear Filters */}
        <button
          onClick={() => {
            setSearchTerm('');
            setCategoryFilter([]);
            setSubCategoryFilter([]);
            setExpenseTypeFilter([]);
            setMonthFilter([]);
            setCurrentPage(1);
          }}
          className={`px-4 py-2 rounded-lg font-medium ${
            darkMode
              ? 'bg-gray-800 hover:bg-gray-700 text-gray-300'
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
          }`}
        >
          Clear All Filters
        </button>
      </div>

      {/* Summary */}
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-4 mb-4`}>
        <div className="flex items-center justify-between">
          <p className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
            Showing <span className="font-bold">{filteredExpenses.length}</span> transactions
            {filteredExpenses.length !== data.expenses.length && (
              <span> (filtered from {data.expenses.length} total)</span>
            )}
          </p>
          <p className={`font-bold text-xl ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
            Total: ₹{totalAmount.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className={darkMode ? 'bg-gray-800' : 'bg-gray-50'}>
              <tr>
                {['date', 'category', 'subCategory', 'description', 'amount', 'expenseType', 'paymentMethod'].map(col => (
                  <th
                    key={col}
                    onClick={() => handleSort(col as keyof ProcessedExpense)}
                    className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer hover:bg-opacity-75 ${
                      darkMode ? 'text-gray-300' : 'text-gray-500'
                    }`}
                  >
                    <div className="flex items-center space-x-1">
                      <span>{col.replace(/([A-Z])/g, ' $1').trim()}</span>
                      {sortColumn === col && (
                        <span>{sortDirection === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
              {paginatedExpenses.map((expense, index) => {
                const CategoryIcon = getCategoryIcon(expense.category);
                const SubCategoryIcon = getCategoryIcon(expense.subCategory);
                const TypeIcon = getExpenseTypeIcon(expense.expenseType);
                const PaymentIcon = getPaymentMethodIcon(expense.paymentMethod);
                
                return (
                  <tr key={index} className={darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                      {expense.date}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                      <div className="flex items-center gap-2">
                        <CategoryIcon className="w-4 h-4" />
                        {expense.category}
                      </div>
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      <div className="flex items-center gap-2">
                        <SubCategoryIcon className="w-4 h-4" />
                        {expense.subCategory}
                      </div>
                    </td>
                    <td className={`px-6 py-4 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {expense.description}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                      ₹{expense.amount.toLocaleString()}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      <div className="flex items-center gap-2">
                        <TypeIcon className="w-4 h-4" />
                        {expense.expenseType}
                      </div>
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      <div className="flex items-center gap-2">
                        <PaymentIcon className="w-4 h-4" />
                        {expense.paymentMethod}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className={`px-6 py-4 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} flex items-center justify-between`}>
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg font-medium ${
                currentPage === 1
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : darkMode
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              Previous
            </button>
            <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg font-medium ${
                currentPage === totalPages
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : darkMode
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
