import { useMemo, memo } from 'react';
import { ProcessedExpense } from '@/lib/types';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useApp } from '@/context/AppContext';

interface ExpenseTypePieProps {
  expenses: ProcessedExpense[];
}

const COLORS = {
  Needs: '#ef4444',
  Wants: '#f59e0b', 
  Savings: '#10b981',
};

function ExpenseTypePie({ expenses }: ExpenseTypePieProps) {
  const { darkMode } = useApp();

  const expenseTypeData = useMemo(() => {
    const typeMap = new Map<string, number>();

    expenses.forEach(expense => {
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
  }, [expenses]);

  return (
    <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
      <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
        Expense Type Distribution
      </h2>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={expenseTypeData}
            dataKey="amount"
            nameKey="type"
            cx="50%"
            cy="50%"
            outerRadius={90}
            label={({ percentage }) => `${percentage}%`}
            labelLine={true}
          >
            {expenseTypeData.map((entry) => (
              <Cell 
                key={`cell-${entry.type}`} 
                fill={COLORS[entry.type as keyof typeof COLORS] || '#6b7280'} 
              />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number) => `₹${value.toLocaleString()}`}
            contentStyle={{ 
              backgroundColor: darkMode ? '#1f2937' : '#f9fafb', 
              border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
              color: darkMode ? '#f3f4f6' : '#111827'
            }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={60}
            iconType="circle"
            wrapperStyle={{ color: darkMode ? '#d1d5db' : '#374151' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default memo(ExpenseTypePie);
