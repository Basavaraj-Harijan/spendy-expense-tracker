export type CurrencyCode = 'INR';

export type ExpenseCategory =
  | 'Food & Chai'
  | 'Groceries'
  | 'Travel & Auto'
  | 'Bills & Recharge'
  | 'Rent & Stay';

export type PaymentMethod =
  | 'UPI (GPay)'
  | 'UPI (PhonePe)'
  | 'UPI (Paytm)'
  | 'Cash'
  | 'Debit Card'
  | 'Credit Card'
  | 'Net Banking';

export type AppTab = 'home' | 'expenses' | 'add' | 'statistics';

export interface Expense {
  id: string;
  merchant: string;
  category: ExpenseCategory;
  amount: number;
  currency: CurrencyCode;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  note?: string;
  iconOverride?: string;
  createdAt: number;
}

export interface CategoryMeta {
  label: ExpenseCategory;
  icon: string;
  iconBoxClass: string;
  dotClass: string;
  barClass: string;
  strokeColor: string;
}

export interface MonthlyHistoryPoint {
  key: string;
  label: string;
  amount: number;
  isCurrent?: boolean;
}
