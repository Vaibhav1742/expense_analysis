import { NextResponse } from 'next/server';
import { fetchExpenseDataPublic } from '@/lib/googleSheets';
import { processExpenses, calculateKPIs, getMonthlyData, getCategoryData } from '@/lib/dataProcessing';

// Disable caching for this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    // Fetch raw data from Google Sheets
    const rawExpenses = await fetchExpenseDataPublic();
    
    // Process and enrich data
    const processedExpenses = processExpenses(rawExpenses);
    
    // Calculate analytics
    const kpis = calculateKPIs(rawExpenses);
    const monthlyData = getMonthlyData(processedExpenses);
    const categoryData = getCategoryData(rawExpenses);
    
    return NextResponse.json({
      success: true,
      data: {
        expenses: processedExpenses,
        kpis,
        monthly: monthlyData,
        categories: categoryData,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch expenses' 
      },
      { status: 500 }
    );
  }
}
