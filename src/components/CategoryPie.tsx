import { memo } from 'react';
import { CategoryData } from '@/lib/types';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useApp } from '@/context/AppContext';

interface CategoryPieProps {
  data: CategoryData[];
}

const COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', 
  '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'
];

function CategoryPie({ data }: CategoryPieProps) {
  const { darkMode } = useApp();
  // Take top 8 categories for better visualization
  const topCategories = data.slice(0, 8);

  return (
    <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-md p-6`}>
      <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>Category Distribution (Top 8)</h2>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={topCategories}
            dataKey="amount"
            nameKey="category"
            cx="50%"
            cy="50%"
            outerRadius={90}
            label={({ percentage }) => `${percentage}%`}
            labelLine={true}
          >
            {topCategories.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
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

export default memo(CategoryPie);
