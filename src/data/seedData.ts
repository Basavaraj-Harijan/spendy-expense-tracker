import { CategoryMeta, Expense, ExpenseCategory, MonthlyHistoryPoint, PaymentMethod } from '../types/expense';

export const CURRENCY_CODE = 'INR' as const;
export const CURRENCY_SYMBOL = '₹' as const;

export const TODAY_ISO = '2026-12-03';
export const YESTERDAY_ISO = '2026-12-02';

// ₹1,43,500 starting balance - ₹18,500 December spend = ₹1,25,000 current balance
export const DEFAULT_MONTHLY_BUDGET = 25000;
export const DEFAULT_STARTING_BALANCE = 143500;

export const CATEGORIES: ExpenseCategory[] = [
  'Food & Chai',
  'Groceries',
  'Travel & Auto',
  'Bills & Recharge',
  'Rent & Stay',
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI (GPay)',
  'UPI (PhonePe)',
  'UPI (Paytm)',
  'Cash',
  'Debit Card',
  'Credit Card',
  'Net Banking',
];

export const CATEGORY_META: Record<ExpenseCategory, CategoryMeta> = {
  'Food & Chai': {
    label: 'Food & Chai',
    icon: 'restaurant',
    iconBoxClass: 'bg-light-tertiary-container/20 text-light-tertiary',
    dotClass: 'bg-light-primary',
    barClass: 'bg-light-primary',
    strokeColor: '#005F49',
  },
  Groceries: {
    label: 'Groceries',
    icon: 'shopping_cart',
    iconBoxClass: 'bg-light-secondary-container text-light-on-secondary-container',
    dotClass: 'bg-light-secondary',
    barClass: 'bg-light-secondary',
    strokeColor: '#446558',
  },
  'Rent & Stay': {
    label: 'Rent & Stay',
    icon: 'home',
    iconBoxClass: 'bg-light-secondary-container text-light-on-secondary-container',
    dotClass: 'bg-light-tertiary',
    barClass: 'bg-light-tertiary',
    strokeColor: '#873D33',
  },
  'Travel & Auto': {
    label: 'Travel & Auto',
    icon: 'directions_bus',
    iconBoxClass: 'bg-light-surface-container text-light-on-surface-variant',
    dotClass: 'bg-light-inverse-primary',
    barClass: 'bg-light-inverse-primary',
    strokeColor: '#60BC9D',
  },
  'Bills & Recharge': {
    label: 'Bills & Recharge',
    icon: 'bolt',
    iconBoxClass: 'bg-light-surface-container text-light-on-surface-variant',
    dotClass: 'bg-light-outline-variant',
    barClass: 'bg-light-outline-variant',
    strokeColor: '#BDC9C2',
  },
};

export const PAYMENT_METHOD_ICON: Record<PaymentMethod, string> = {
  'UPI (GPay)': 'qr_code_scanner',
  'UPI (PhonePe)': 'qr_code_2',
  'UPI (Paytm)': 'account_balance_wallet',
  Cash: 'payments',
  'Debit Card': 'credit_card',
  'Credit Card': 'credit_score',
  'Net Banking': 'account_balance',
};

// Earlier December baseline spending before the 7 recent ledger items (₹9,721 + ₹8,779 = ₹18,500)
export const BASE_DEC_SPEND_BY_CATEGORY: Record<ExpenseCategory, number> = {
  'Rent & Stay': 0,
  'Food & Chai': 4030,
  Groceries: 2050,
  'Bills & Recharge': 1901,
  'Travel & Auto': 1740,
};

// 5-month baseline category totals for Jul - Nov 2026 (₹1,02,100 total across 5 prior months)
export const PRIOR_5M_SPEND_BY_CATEGORY: Record<ExpenseCategory, number> = {
  'Rent & Stay': 32500,
  'Food & Chai': 24200,
  Groceries: 19800,
  'Bills & Recharge': 13600,
  'Travel & Auto': 12000,
};

export const PRIOR_MONTHS_HISTORY: MonthlyHistoryPoint[] = [
  { key: '2026-07', label: 'Jul', amount: 21400 },
  { key: '2026-08', label: 'Aug', amount: 19200 },
  { key: '2026-09', label: 'Sep', amount: 23500 },
  { key: '2026-10', label: 'Oct', amount: 17800 },
  { key: '2026-11', label: 'Nov', amount: 20200 },
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp-1',
    merchant: 'Chai & Snacks',
    category: 'Food & Chai',
    amount: 30,
    currency: 'INR',
    date: '2026-12-03',
    paymentMethod: 'UPI (GPay)',
    note: 'Cutting chai & samosa',
    iconOverride: 'local_cafe',
    createdAt: 1796308800000,
  },
  {
    id: 'exp-2',
    merchant: 'Bus / Auto Fare',
    category: 'Travel & Auto',
    amount: 60,
    currency: 'INR',
    date: '2026-12-03',
    paymentMethod: 'UPI (PhonePe)',
    note: 'Daily commute',
    iconOverride: 'directions_bus',
    createdAt: 1796298000000,
  },
  {
    id: 'exp-3',
    merchant: 'Fresh Groceries',
    category: 'Groceries',
    amount: 500,
    currency: 'INR',
    date: '2026-12-03',
    paymentMethod: 'UPI (Paytm)',
    note: 'Sabzi & kirana essentials',
    createdAt: 1796287200000,
  },
  {
    id: 'exp-4',
    merchant: 'Mobile Recharge',
    category: 'Bills & Recharge',
    amount: 299,
    currency: 'INR',
    date: '2026-12-02',
    paymentMethod: 'UPI (GPay)',
    note: 'Jio 28-day 5G pack',
    iconOverride: 'smartphone',
    createdAt: 1796211600000,
  },
  {
    id: 'exp-5',
    merchant: 'Hostel / Room Rent',
    category: 'Rent & Stay',
    amount: 6500,
    currency: 'INR',
    date: '2026-12-02',
    paymentMethod: 'Net Banking',
    note: 'December room rent',
    iconOverride: 'home',
    createdAt: 1796200800000,
  },
  {
    id: 'exp-6',
    merchant: 'South Indian Tiffin',
    category: 'Food & Chai',
    amount: 140,
    currency: 'INR',
    date: '2026-11-30',
    paymentMethod: 'Cash',
    note: 'Masala dosa & filter coffee',
    createdAt: 1796038800000,
  },
  {
    id: 'exp-7',
    merchant: 'DMart Monthly Kirana',
    category: 'Groceries',
    amount: 1250,
    currency: 'INR',
    date: '2026-11-29',
    paymentMethod: 'Debit Card',
    note: 'Atta, dal & cooking oil',
    createdAt: 1795952400000,
  },
];

// 7-day window matching Nov 27 – Dec 3
export const WEEKLY_WINDOW_DAYS = [
  { date: '2026-11-27', label: 'Fri', visualBaselineHeightPx: 34 },
  { date: '2026-11-28', label: 'Sat', visualBaselineHeightPx: 44 },
  { date: '2026-11-29', label: 'Sun', visualBaselineHeightPx: 54 },
  { date: '2026-11-30', label: 'Mon', visualBaselineHeightPx: 32 },
  { date: '2026-12-01', label: 'Tue', visualBaselineHeightPx: 40 },
  { date: '2026-12-02', label: 'Wed', visualBaselineHeightPx: 82 },
  { date: '2026-12-03', label: 'Thu', visualBaselineHeightPx: 58 },
];
