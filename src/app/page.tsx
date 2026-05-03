import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-2xl text-center">
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          💰 Personal Expense Tracker
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Track, analyze, and optimize your spending with comprehensive insights
        </p>
        
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-2xl font-semibold mb-4">Features</h2>
          <ul className="text-left space-y-2 text-gray-700">
            <li className="flex items-center">
              <span className="mr-2">📊</span>
              Real-time KPI dashboard
            </li>
            <li className="flex items-center">
              <span className="mr-2">📈</span>
              Monthly expense trends
            </li>
            <li className="flex items-center">
              <span className="mr-2">🥧</span>
              Category-wise breakdowns
            </li>
            <li className="flex items-center">
              <span className="mr-2">➕</span>
              Add expenses directly from the app
            </li>
          </ul>
        </div>

        <Link 
          href="/dashboard"
          className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
        >
          View Dashboard →
        </Link>

        <p className="mt-6 text-sm text-gray-500">
          Your personal expense data, always up to date
        </p>
      </div>
    </div>
  );
}
