import { sqliteTable, text, real, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const expenses = sqliteTable('expenses', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  timestamp: text('timestamp').notNull(),     // e.g. "9/25/2025 11:22:39" - original Google Sheets submission timestamp
  date: text('date').notNull(),               // e.g. "1-Jul-2025"
  category: text('category').notNull(),        // e.g. "Food"
  subCategory: text('sub_category').notNull(), // e.g. "Food - Snacks"
  description: text('description').notNull(),
  amount: real('amount').notNull(),
  expenseType: text('expense_type').notNull(), // "Needs (Essentials / Fixed Expenses)", "Wants", "Savings & Investments"
  paymentMethod: text('payment_method').notNull(), // e.g. "UPI - SBI"
  createdAt: text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
});

export type InsertExpense = typeof expenses.$inferInsert;
export type SelectExpense = typeof expenses.$inferSelect;
