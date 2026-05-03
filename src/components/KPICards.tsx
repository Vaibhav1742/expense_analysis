import { memo } from 'react';
import { KPI } from '@/lib/types';
import { useApp } from '@/context/AppContext';
import { Wallet, Receipt } from 'lucide-react';

interface KPICardsProps {
  kpis: KPI;
}

function KPICards({ kpis }: KPICardsProps) {
  const { darkMode } = useApp();
  
  const cards = [
    {
      title: 'Total Spend',
      value: `₹${kpis.totalSpend.toLocaleString()}`,
      icon: Wallet,
      lightColor: 'bg-blue-50 border-blue-200 text-blue-600',
      darkColor: 'bg-blue-900/30 border-blue-700 text-blue-400',
    },
    {
      title: 'Transactions',
      value: kpis.totalTransactions.toLocaleString(),
      icon: Receipt,
      lightColor: 'bg-green-50 border-green-200 text-green-600',
      darkColor: 'bg-green-900/30 border-green-700 text-green-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className={`${
              darkMode ? card.darkColor : card.lightColor
            } border-2 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${
                  darkMode ? 'text-gray-300' : 'text-gray-600'
                }`}>{card.title}</p>
                <p className={`text-2xl font-bold mt-1 ${
                  darkMode ? 'text-gray-100' : 'text-gray-900'
                }`}>{card.value}</p>
              </div>
              <Icon className="w-10 h-10" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default memo(KPICards);
