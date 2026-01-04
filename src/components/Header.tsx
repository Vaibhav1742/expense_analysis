'use client';

import { useApp } from '@/context/AppContext';

export default function Header() {
  const { darkMode, toggleDarkMode, lastUpdated, refreshData, loading } = useApp();

  return (
    <header className={`h-16 fixed top-0 right-0 left-0 md:left-64 ${
      darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'
    } border-b flex items-center justify-between px-4 md:px-6 z-10`}>
      {/* Left side - space for mobile menu button */}
      <div className="flex items-center space-x-4 md:ml-0 ml-12">
        {lastUpdated && (
          <p className={`text-xs md:text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-2 md:space-x-4">
        {/* Refresh Button */}
        <button
          onClick={refreshData}
          disabled={loading}
          aria-label={loading ? "Refreshing expense data" : "Refresh expense data"}
          className={`px-3 md:px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            loading
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : darkMode
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          {loading ? '🔄' : '🔄 Refresh'}
        </button>

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className={`p-2 rounded-lg transition-colors ${
            darkMode
              ? 'bg-gray-800 hover:bg-gray-700 text-yellow-400'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  );
}
