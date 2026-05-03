import { memo } from 'react';
import { MonthlyData } from '@/lib/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { useApp } from '@/context/AppContext';

interface MonthlyComparisonChartProps {
  data: MonthlyData[];
}

function MonthlyComparisonChart({ data }: MonthlyComparisonChartProps) {
  const { darkMode } = useApp();

  // Sort data chronologically
  const sortedData = [...data].sort((a, b) => a.month.localeCompare(b.month));

  // Calculate average spending
  const averageSpending = sortedData.reduce((sum, month) => sum + month.total, 0) / sortedData.length;

  // Create color based on whether above or below average
  const getBarColor = (amount: number) => {
    return amount > averageSpending ? '#ef4444' : '#10b981'; // Red if above average, green if below
  };

  return (
    <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
      <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
        Monthly Spending Comparison
      </h2>
      <p className={`text-sm mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
        Average: ₹{Math.round(averageSpending).toLocaleString()} 
        <span className="ml-2">
          🟢 Below Average | 🔴 Above Average
        </span>
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={sortedData}>
          <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
          <XAxis 
            dataKey="monthName" 
            stroke={darkMode ? '#9ca3af' : '#6b7280'}
            tick={{ fill: darkMode ? '#d1d5db' : '#374151', fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            stroke={darkMode ? '#9ca3af' : '#6b7280'}
            tick={{ fill: darkMode ? '#d1d5db' : '#374151' }}
            tickFormatter={(value) => `₹${value.toLocaleString()}`}
          />
          <Tooltip 
            formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Amount']}
            contentStyle={{ 
              backgroundColor: darkMode ? '#1f2937' : '#f9fafb', 
              border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
              color: darkMode ? '#f3f4f6' : '#111827'
            }}
            labelStyle={{ color: darkMode ? '#f3f4f6' : '#111827' }}
          />
          <Bar 
            dataKey="total" 
            name="Monthly Spend"
            radius={[8, 8, 0, 0]}
          >
            {sortedData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={getBarColor(entry.total)} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default memo(MonthlyComparisonChart);
