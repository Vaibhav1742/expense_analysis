'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';

const navItems = [
  { name: 'Overview', path: '/dashboard', icon: '📊' },
  { name: 'Add Expense', path: '/dashboard/add', icon: '➕' },
  { name: 'Data Explorer', path: '/dashboard/data-explorer', icon: '📋' },
  { name: 'Drilldown', path: '/dashboard/drilldown', icon: '🔍' },
  { name: 'Explorer', path: '/dashboard/explorer', icon: '🌲' },
  { name: 'Calendar', path: '/dashboard/calendar', icon: '📅' },
  { name: 'Insights', path: '/dashboard/insights', icon: '💡' },
  { name: 'Compare', path: '/dashboard/compare', icon: '⚖️' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { darkMode } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className={`md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg ${
          darkMode ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'
        } shadow-lg`}
      >
        {isMobileMenuOpen ? '✕' : '☰'}
      </button>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        w-64 h-screen fixed left-0 top-0 z-40 transform transition-transform duration-300
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
        ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} 
        border-r flex flex-col
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-inherit">
          <h1 className="text-2xl font-bold">💰 Expense Tracker</h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? darkMode
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-500 text-white'
                    : darkMode
                    ? 'text-gray-300 hover:bg-gray-800'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className={`p-4 border-t ${darkMode ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-500'} text-sm`}>
          <p>Manual refresh only</p>
          <p className="text-xs mt-1">Click refresh to update</p>
        </div>
      </aside>
    </>
  );
}
