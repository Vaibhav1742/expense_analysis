'use client';

import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameDay, parseISO } from 'date-fns';
import { getCategoryIcon } from '@/lib/iconMapping';

export default function CalendarPage() {
  const { data, darkMode } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  if (!data) return null;

  // Get all dates with expenses in current month view
  const monthExpenses = useMemo(() => {
    const monthStr = format(currentMonth, 'yyyy-MM');
    
    // Filter by month string (e.g., "2025-12")
    return data.expenses.filter(e => {
      // e.month should be in format "2025-12"
      return e.month === monthStr;
    });
  }, [data.expenses, currentMonth]);

  // Group expenses by date
  const expensesByDate = useMemo(() => {
    const grouped = new Map<string, typeof monthExpenses>();
    
    monthExpenses.forEach(expense => {
      const dateKey = expense.dateStr; // Use standardized date format
      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, []);
      }
      grouped.get(dateKey)!.push(expense);
    });
    
    return grouped;
  }, [monthExpenses]);

  // Calculate daily totals for heatmap intensity
  const dailyTotals = useMemo(() => {
    const totals = new Map<string, number>();
    
    expensesByDate.forEach((expenses, date) => {
      const total = expenses.reduce((sum, e) => sum + e.amount, 0);
      totals.set(date, total);
    });
    
    return totals;
  }, [expensesByDate]);

  // Get max spending for color scaling
  const maxSpending = useMemo(() => {
    return Math.max(...Array.from(dailyTotals.values()), 0);
  }, [dailyTotals]);

  // Get color intensity based on spending
  const getHeatmapColor = (amount: number) => {
    if (amount === 0) return darkMode ? 'bg-gray-800' : 'bg-gray-50';
    
    const intensity = amount / maxSpending;
    
    if (darkMode) {
      if (intensity > 0.8) return 'bg-red-500';
      if (intensity > 0.6) return 'bg-orange-500';
      if (intensity > 0.4) return 'bg-yellow-500';
      if (intensity > 0.2) return 'bg-blue-500';
      return 'bg-blue-400';
    } else {
      if (intensity > 0.8) return 'bg-red-200';
      if (intensity > 0.6) return 'bg-orange-200';
      if (intensity > 0.4) return 'bg-yellow-200';
      if (intensity > 0.2) return 'bg-blue-200';
      return 'bg-blue-100';
    }
  };

  // Generate calendar grid
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
    
    // Get day of week for first day (0 = Sunday)
    const firstDayOfWeek = getDay(monthStart);
    
    // Add empty days at the beginning
    const emptyDays = Array(firstDayOfWeek).fill(null);
    
    return [...emptyDays, ...daysInMonth];
  }, [currentMonth]);

  // Get expenses for selected date
  const selectedDateExpenses = useMemo(() => {
    if (!selectedDate) return [];
    const dateKey = format(selectedDate, 'yyyy-MM-dd');
    return expensesByDate.get(dateKey) || [];
  }, [selectedDate, expensesByDate]);

  const selectedDateTotal = useMemo(() => 
    selectedDateExpenses.reduce((sum, e) => sum + e.amount, 0),
    [selectedDateExpenses]
  );

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handleToday = () => setCurrentMonth(new Date());

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className={`text-4xl font-bold mb-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
          📅 Spending Calendar
        </h1>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
          Visual heatmap of your daily spending patterns
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="xl:col-span-2">
          <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={handlePrevMonth}
                className={`p-2 rounded-lg ${
                  darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'
                }`}
              >
                <ChevronLeft className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
              </button>
              
              <div className="flex items-center gap-4">
                <h2 className={`text-2xl font-bold ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
                  {format(currentMonth, 'MMMM yyyy')}
                </h2>
                <button
                  onClick={handleToday}
                  className={`px-3 py-1 rounded-lg text-sm font-medium ${
                    darkMode 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                  }`}
                >
                  Today
                </button>
              </div>
              
              <button
                onClick={handleNextMonth}
                className={`p-2 rounded-lg ${
                  darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'
                }`}
              >
                <ChevronRight className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
              </button>
            </div>

            {/* Month Summary */}
            <div className="mb-6 grid grid-cols-3 gap-4">
              <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total Spending</p>
                <p className={`text-xl font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                  ₹{monthExpenses.reduce((sum, e) => sum + e.amount, 0).toLocaleString()}
                </p>
              </div>
              <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Transactions</p>
                <p className={`text-xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                  {monthExpenses.length}
                </p>
              </div>
              <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Active Days</p>
                <p className={`text-xl font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                  {expensesByDate.size}
                </p>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {/* Week day headers */}
              {weekDays.map(day => (
                <div 
                  key={day}
                  className={`text-center text-sm font-semibold py-2 ${
                    darkMode ? 'text-gray-400' : 'text-gray-600'
                  }`}
                >
                  {day}
                </div>
              ))}

              {/* Calendar days */}
              {calendarDays.map((day, index) => {
                if (!day) {
                  return <div key={`empty-${index}`} />;
                }

                const dateKey = format(day, 'yyyy-MM-dd');
                const dayTotal = dailyTotals.get(dateKey) || 0;
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                const isToday = isSameDay(day, new Date());
                
                return (
                  <button
                    key={dateKey}
                    onClick={() => handleDateClick(day)}
                    className={`
                      aspect-square rounded-lg p-2 text-center transition-all
                      ${getHeatmapColor(dayTotal)}
                      ${isSelected ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-gray-900' : ''}
                      ${isToday ? 'ring-1 ring-yellow-400' : ''}
                      hover:scale-105 hover:shadow-lg
                    `}
                  >
                    <div className={`text-sm font-medium ${
                      dayTotal > 0 
                        ? darkMode ? 'text-white' : 'text-gray-900'
                        : darkMode ? 'text-gray-500' : 'text-gray-400'
                    }`}>
                      {format(day, 'd')}
                    </div>
                    {dayTotal > 0 && (
                      <div className={`text-xs mt-1 ${
                        darkMode ? 'text-white/80' : 'text-gray-700'
                      }`}>
                        ₹{Math.round(dayTotal).toLocaleString()}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-6 pt-4 border-t border-gray-300 dark:border-gray-700">
              <p className={`text-xs font-medium mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Spending Intensity
              </p>
              <div className="flex items-center gap-2">
                <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Less</span>
                <div className={`w-6 h-6 rounded ${darkMode ? 'bg-blue-400' : 'bg-blue-100'}`} />
                <div className={`w-6 h-6 rounded ${darkMode ? 'bg-blue-500' : 'bg-blue-200'}`} />
                <div className={`w-6 h-6 rounded ${darkMode ? 'bg-yellow-500' : 'bg-yellow-200'}`} />
                <div className={`w-6 h-6 rounded ${darkMode ? 'bg-orange-500' : 'bg-orange-200'}`} />
                <div className={`w-6 h-6 rounded ${darkMode ? 'bg-red-500' : 'bg-red-200'}`} />
                <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>More</span>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Date Details */}
        <div className="xl:col-span-1">
          <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6 sticky top-4`}>
            {!selectedDate ? (
              <div className="text-center py-12">
                <CalendarIcon className={`w-12 h-12 mx-auto mb-4 ${darkMode ? 'text-gray-700' : 'text-gray-300'}`} />
                <p className={`${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                  Click on a date to view transactions
                </p>
              </div>
            ) : (
              <>
                <h3 className={`text-lg font-bold mb-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
                  {format(selectedDate, 'EEEE, MMM d')}
                </h3>
                <p className={`text-2xl font-bold mb-4 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                  ₹{selectedDateTotal.toLocaleString()}
                </p>

                {selectedDateExpenses.length === 0 ? (
                  <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                    No expenses on this day
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {selectedDateExpenses.map((expense, index) => (
                      <div 
                        key={index}
                        className={`p-3 rounded-lg border ${
                          darkMode 
                            ? 'bg-gray-800 border-gray-700' 
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {(() => {
                              const Icon = getCategoryIcon(expense.category);
                              return <Icon className="w-5 h-5" />;
                            })()}
                            <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                              {expense.category}
                            </span>
                          </div>
                          <span className={`font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                            ₹{expense.amount.toLocaleString()}
                          </span>
                        </div>
                        
                        <div className={`text-xs space-y-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          <p className="truncate">📝 {expense.description}</p>
                          <p>🏷️ {expense.subCategory}</p>
                          <p>💳 {expense.paymentMethod}</p>
                          <p className={`text-xs px-2 py-0.5 rounded inline-block ${
                            darkMode ? 'bg-gray-700' : 'bg-gray-200'
                          }`}>
                            {expense.expenseType}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
