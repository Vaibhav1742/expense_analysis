'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';

const CATEGORIES = [
  'Travel',
  'Food',
  'Shopping',
  'Medicine',
  'Fuel',
  'Investment',
  'Subscription',
  'Entertainment',
  'Personal Care',
  'PG Rent',
  'Vehicle Maintenance',
  'Others',
];

const SUB_CATEGORIES: Record<string, string[]> = {
  Travel: ['Travel - Home_transportation', 'Travel - Local', 'Travel - Home', 'Travel - Auto/Cab', 'Travel - Bus', 'Travel - Train', 'Travel - Flight', 'Travel - Other'],
  Food: ['Food - Snacks', 'Food - Fastfood', 'Food - Family', 'Food - Friends', 'Food - Self', 'Food - Groceries', 'Food - Beverages', 'Food - Other'],
  Shopping: ['Shopping - Household', 'Shopping - Clothing', 'Shopping - Electronics', 'Shopping - Online', 'Shopping - other'],
  Medicine: ['Medicine'],
  Fuel: ['Fuel - Car', 'Fuel - Activa', 'Fuel - Petrol', 'Fuel - Diesel', 'Fuel - CNG'],
  Investment: ['Investment - Jewelry', 'Investment - Mutual Fund', 'Investment - Stocks', 'Investment - FD', 'Investment - Other'],
  Subscription: ['Subscription - Mobile Recharge', 'Subscription - Jio hotstar', 'Subscription - Amazon Prime', 'Subscription - Netflix', 'Subscription - Other'],
  Entertainment: ['Entertainment - Movies', 'Entertainment - Gaming/Sports', 'Entertainment - Other'],
  'Personal Care': ['Personal Care - Grooming', 'Personal Care - Salon', 'Personal Care - Other'],
  'PG Rent': ['PG Rent - Rent', 'PG Rent - Electricity Bill'],
  'Vehicle Maintenance': ['Vehicle Maintenance - Insurance', 'Vehicle Maintenance - Service and PUC'],
  Others: ['Others'],
};

const EXPENSE_TYPES = [
  'Needs (Essentials / Fixed Expenses)',
  'Wants (Lifestyle / Variable Expenses)',
  'Savings & Investments',
];

const PAYMENT_METHODS = [
  'UPI - SBI',
  'UPI - BOI',
  'UPI - BOB',
  'Cash',
  'Other',
];

const initialForm = {
  date: new Date().toISOString().split('T')[0],
  category: '',
  subCategory: '',
  description: '',
  amount: '',
  expenseType: '',
  paymentMethod: '',
};

export default function AddExpensePage() {
  const { darkMode, refreshData } = useApp();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const subCategoryOptions = form.category ? (SUB_CATEGORIES[form.category] || []) : [];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => {
      // Reset subCategory when category changes
      if (name === 'category') {
        return { ...prev, category: value, subCategory: '' };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    // Format date from yyyy-MM-dd to d-MMM-yyyy (e.g. "1-Jul-2025")
    const dateObj = new Date(form.date + 'T00:00:00');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedDate = `${dateObj.getDate()}-${months[dateObj.getMonth()]}-${dateObj.getFullYear()}`;

    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: formattedDate,
          category: form.category,
          subCategory: form.subCategory,
          description: form.description.trim(),
          amount: parseFloat(form.amount),
          expenseType: form.expenseType,
          paymentMethod: form.paymentMethod,
        }),
      });

      const result = await res.json();

      if (result.success) {
        setMessage({ type: 'success', text: 'Expense added successfully!' });
        setForm(initialForm);
        await refreshData();
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to add expense' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const cardBg = darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
  const inputBg = darkMode ? 'bg-gray-700 border-gray-600 text-gray-100' : 'bg-gray-50 border-gray-300 text-gray-900';
  const labelText = darkMode ? 'text-gray-300' : 'text-gray-700';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">➕ Add Expense</h1>
      </div>

      <div className={`rounded-xl border ${cardBg} p-6 max-w-2xl`}>
        {message && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm font-medium ${
              message.type === 'success'
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Date & Amount row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="date" className={`block text-sm font-medium mb-1 ${labelText}`}>
                Date
              </label>
              <input
                type="date"
                id="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
                className={`w-full rounded-lg border px-3 py-2 text-sm ${inputBg} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
            </div>
            <div>
              <label htmlFor="amount" className={`block text-sm font-medium mb-1 ${labelText}`}>
                Amount (₹)
              </label>
              <input
                type="number"
                id="amount"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                required
                min="0.01"
                step="0.01"
                placeholder="0.00"
                className={`w-full rounded-lg border px-3 py-2 text-sm ${inputBg} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
            </div>
          </div>

          {/* Category & SubCategory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="category" className={`block text-sm font-medium mb-1 ${labelText}`}>
                Category
              </label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className={`w-full rounded-lg border px-3 py-2 text-sm ${inputBg} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              >
                <option value="">Select category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="subCategory" className={`block text-sm font-medium mb-1 ${labelText}`}>
                Sub-Category
              </label>
              <select
                id="subCategory"
                name="subCategory"
                value={form.subCategory}
                onChange={handleChange}
                required
                disabled={!form.category}
                className={`w-full rounded-lg border px-3 py-2 text-sm ${inputBg} focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50`}
              >
                <option value="">Select sub-category</option>
                {subCategoryOptions.map((sc) => (
                  <option key={sc} value={sc}>
                    {sc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Expense Type & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="expenseType" className={`block text-sm font-medium mb-1 ${labelText}`}>
                Expense Type
              </label>
              <select
                id="expenseType"
                name="expenseType"
                value={form.expenseType}
                onChange={handleChange}
                required
                className={`w-full rounded-lg border px-3 py-2 text-sm ${inputBg} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              >
                <option value="">Select type</option>
                {EXPENSE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="paymentMethod" className={`block text-sm font-medium mb-1 ${labelText}`}>
                Payment Method
              </label>
              <select
                id="paymentMethod"
                name="paymentMethod"
                value={form.paymentMethod}
                onChange={handleChange}
                required
                className={`w-full rounded-lg border px-3 py-2 text-sm ${inputBg} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              >
                <option value="">Select method</option>
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className={`block text-sm font-medium mb-1 ${labelText}`}>
              Description
            </label>
            <input
              type="text"
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              placeholder="e.g. Petrol (Car)"
              className={`w-full rounded-lg border px-3 py-2 text-sm ${inputBg} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Adding...' : 'Add Expense'}
          </button>
        </form>
      </div>
    </div>
  );
}
