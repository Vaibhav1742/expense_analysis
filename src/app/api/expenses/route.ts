import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { expenses } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { processExpenses, calculateKPIs, getMonthlyData, getCategoryData } from '@/lib/dataProcessing';
import { Expense } from '@/lib/types';

// Disable caching for this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const rows = await db.select().from(expenses);

    const rawExpenses: Expense[] = rows.map((row) => ({
      id: row.id,
      timestamp: row.timestamp,
      date: row.date,
      category: row.category,
      subCategory: row.subCategory,
      description: row.description,
      amount: row.amount,
      expenseType: row.expenseType,
      paymentMethod: row.paymentMethod,
    }));

    const processedExpenses = processExpenses(rawExpenses);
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
        error: error instanceof Error ? error.message : 'Failed to fetch expenses',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { date, category, subCategory, description, amount, expenseType, paymentMethod } = body;

    if (!date || !category || !subCategory || !description || !amount || !expenseType || !paymentMethod) {
      return NextResponse.json(
        { success: false, error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (typeof amount !== 'number' || amount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Amount must be a positive number' },
        { status: 400 }
      );
    }

    const [inserted] = await db
      .insert(expenses)
      .values({
        timestamp: new Date().toLocaleString('en-US'),
        date: String(date),
        category: String(category),
        subCategory: String(subCategory),
        description: String(description),
        amount: Number(amount),
        expenseType: String(expenseType),
        paymentMethod: String(paymentMethod),
      })
      .returning();

    return NextResponse.json({ success: true, data: inserted }, { status: 201 });
  } catch (error) {
    console.error('API Error (POST):', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create expense',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Expense ID is required' },
        { status: 400 }
      );
    }

    await db.delete(expenses).where(eq(expenses.id, Number(id)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('API Error (DELETE):', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete expense',
      },
      { status: 500 }
    );
  }
}
