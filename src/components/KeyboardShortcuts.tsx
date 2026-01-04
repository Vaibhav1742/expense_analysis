'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

const navigationPaths = [
  '/dashboard',
  '/dashboard/data-explorer',
  '/dashboard/drilldown',
  '/dashboard/explorer',
  '/dashboard/calendar',
  '/dashboard/insights',
  '/dashboard/compare',
];

export default function KeyboardShortcuts() {
  const router = useRouter();
  const { toggleDarkMode, refreshData } = useApp();

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Global shortcuts with Ctrl/Cmd
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'd':
            e.preventDefault();
            toggleDarkMode();
            break;
          case 'r':
            e.preventDefault();
            refreshData();
            break;
          case 'k':
            e.preventDefault();
            // Focus search if available
            const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
            searchInput?.focus();
            break;
        }
      }

      // Number shortcuts for navigation (1-7)
      if (e.key >= '1' && e.key <= '7' && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
        const index = parseInt(e.key) - 1;
        if (navigationPaths[index]) {
          e.preventDefault();
          router.push(navigationPaths[index]);
        }
      }

      // ? key to show shortcuts help
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        showShortcutsHelp();
      }

      // Escape to close help
      if (e.key === 'Escape') {
        hideShortcutsHelp();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [router, toggleDarkMode, refreshData]);

  const showShortcutsHelp = () => {
    const helpDialog = document.getElementById('keyboard-shortcuts-help');
    if (helpDialog) {
      helpDialog.classList.remove('hidden');
      helpDialog.setAttribute('role', 'dialog');
      helpDialog.setAttribute('aria-modal', 'true');
      // Focus first focusable element
      const firstButton = helpDialog.querySelector('button');
      firstButton?.focus();
    }
  };

  const hideShortcutsHelp = () => {
    const helpDialog = document.getElementById('keyboard-shortcuts-help');
    if (helpDialog) {
      helpDialog.classList.add('hidden');
    }
  };

  return (
    <>
      {/* Skip to main content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-blue-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Keyboard shortcuts help dialog */}
      <div
        id="keyboard-shortcuts-help"
        className="hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
        onClick={hideShortcutsHelp}
      >
        <div
          className="bg-white dark:bg-gray-900 rounded-lg shadow-2xl max-w-2xl w-full p-8"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              ⌨️ Keyboard Shortcuts
            </h2>
            <button
              onClick={hideShortcutsHelp}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              aria-label="Close shortcuts help"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Navigation */}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Navigation</h3>
              <div className="space-y-2 text-sm">
                <ShortcutItem keys={['1']} description="Overview" />
                <ShortcutItem keys={['2']} description="Data Explorer" />
                <ShortcutItem keys={['3']} description="Drilldown" />
                <ShortcutItem keys={['4']} description="Explorer" />
                <ShortcutItem keys={['5']} description="Calendar" />
                <ShortcutItem keys={['6']} description="Insights" />
                <ShortcutItem keys={['7']} description="Compare" />
              </div>
            </div>

            {/* Actions */}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Actions</h3>
              <div className="space-y-2 text-sm">
                <ShortcutItem keys={['Ctrl', 'D']} description="Toggle dark mode" />
                <ShortcutItem keys={['Ctrl', 'R']} description="Refresh data" />
                <ShortcutItem keys={['Ctrl', 'K']} description="Focus search" />
                <ShortcutItem keys={['?']} description="Show this help" />
                <ShortcutItem keys={['Esc']} description="Close dialogs" />
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <strong>Tip:</strong> Use Tab to navigate, Enter/Space to activate, and Escape to close.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

function ShortcutItem({ keys, description }: { keys: string[]; description: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-700 dark:text-gray-300">{description}</span>
      <div className="flex gap-1">
        {keys.map((key, index) => (
          <kbd
            key={index}
            className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded border border-gray-300 dark:border-gray-600 text-xs font-mono"
          >
            {key}
          </kbd>
        ))}
      </div>
    </div>
  );
}
