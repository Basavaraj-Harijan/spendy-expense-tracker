import { useEffect, useMemo, useState } from 'react';
import {
  BASE_DEC_SPEND_BY_CATEGORY,
  CATEGORIES,
  CURRENCY_CODE,
  DEFAULT_MONTHLY_BUDGET,
  DEFAULT_STARTING_BALANCE,
  INITIAL_EXPENSES,
  PRIOR_5M_SPEND_BY_CATEGORY,
  PRIOR_MONTHS_HISTORY,
  TODAY_ISO,
  WEEKLY_WINDOW_DAYS,
} from '../data/seedData';
import {
  CurrencyCode,
  Expense,
  ExpenseCategory,
  MonthlyHistoryPoint,
  PaymentMethod,
} from '../types/expense';

const STORAGE_KEY = 'spendly_app_state_inr_v2';

interface StoredState {
  currency: CurrencyCode;
  expenses: Expense[];
  monthlyBudget: number;
  startingBalance: number;
}

function roundInr(value: number): number {
  return Math.round(value * 100) / 100;
}

function loadStoredState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      if (parsed.currency === 'INR' && Array.isArray(parsed.expenses)) {
        return {
          currency: 'INR',
          expenses: parsed.expenses,
          monthlyBudget:
            typeof parsed.monthlyBudget === 'number' && parsed.monthlyBudget > 0
              ? roundInr(parsed.monthlyBudget)
              : DEFAULT_MONTHLY_BUDGET,
          startingBalance:
            typeof parsed.startingBalance === 'number'
              ? roundInr(parsed.startingBalance)
              : DEFAULT_STARTING_BALANCE,
        };
      }
    }
  } catch {
    // Fall back to default INR state on corrupted storage
  }
  return {
    currency: CURRENCY_CODE,
    expenses: INITIAL_EXPENSES,
    monthlyBudget: DEFAULT_MONTHLY_BUDGET,
    startingBalance: DEFAULT_STARTING_BALANCE,
  };
}

export interface NewExpenseInput {
  merchant: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  paymentMethod: PaymentMethod;
  note?: string;
}

export function useExpenseStore() {
  const [state, setState] = useState<StoredState>(loadStoredState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const sortedExpenses = useMemo(() => {
    return [...state.expenses].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt - a.createdAt;
    });
  }, [state.expenses]);

  const decSpendByCategory = useMemo(() => {
    const totals: Record<ExpenseCategory, number> = { ...BASE_DEC_SPEND_BY_CATEGORY };
    for (const exp of state.expenses) {
      totals[exp.category] = roundInr((totals[exp.category] ?? 0) + exp.amount);
    }
    return totals;
  }, [state.expenses]);

  const sixMonthSpendByCategory = useMemo(() => {
    const totals: Record<ExpenseCategory, number> = { ...PRIOR_5M_SPEND_BY_CATEGORY };
    for (const cat of CATEGORIES) {
      totals[cat] = roundInr(totals[cat] + decSpendByCategory[cat]);
    }
    return totals;
  }, [decSpendByCategory]);

  const monthlySpending = useMemo(() => {
    return roundInr(
      Object.values(decSpendByCategory).reduce((acc, v) => acc + v, 0)
    );
  }, [decSpendByCategory]);

  const sixMonthSpending = useMemo(() => {
    return roundInr(
      Object.values(sixMonthSpendByCategory).reduce((acc, v) => acc + v, 0)
    );
  }, [sixMonthSpendByCategory]);

  const remainingBudget = roundInr(state.monthlyBudget - monthlySpending);
  const budgetUsedPercent =
    state.monthlyBudget > 0 ? (monthlySpending / state.monthlyBudget) * 100 : 0;
  const totalBalance = roundInr(state.startingBalance - monthlySpending);

  // Weekly window Nov 27 – Dec 3
  const weeklySpending = useMemo(() => {
    const windowDates = new Set(WEEKLY_WINDOW_DAYS.map((d) => d.date));
    return roundInr(
      state.expenses
        .filter((e) => windowDates.has(e.date))
        .reduce((sum, e) => sum + e.amount, 0)
    );
  }, [state.expenses]);

  const weeklyDailyBars = useMemo(() => {
    const sumsByDate: Record<string, number> = {};
    for (const d of WEEKLY_WINDOW_DAYS) sumsByDate[d.date] = 0;
    for (const e of state.expenses) {
      if (e.date in sumsByDate) {
        sumsByDate[e.date] = roundInr(sumsByDate[e.date] + e.amount);
      }
    }

    const initialByDate: Record<string, number> = {
      '2026-11-27': 0,
      '2026-11-28': 0,
      '2026-11-29': 1250,
      '2026-11-30': 140,
      '2026-12-01': 0,
      '2026-12-02': 6799,
      '2026-12-03': 590,
    };

    const rawHeights = WEEKLY_WINDOW_DAYS.map((d) => {
      const actual = sumsByDate[d.date] || 0;
      const delta = actual - (initialByDate[d.date] || 0);
      const adjustedPx = Math.max(10, d.visualBaselineHeightPx + delta * 0.012);
      return {
        ...d,
        actualAmount: actual,
        rawHeightPx: adjustedPx,
      };
    });

    const maxPx = Math.max(82, ...rawHeights.map((h) => h.rawHeightPx));
    const maxActual = Math.max(...rawHeights.map((h) => h.actualAmount));

    return rawHeights.map((h) => ({
      ...h,
      heightPercent: Math.round((h.rawHeightPx / maxPx) * 100),
      isPeak: maxActual > 0 ? h.actualAmount === maxActual : h.date === '2026-12-02',
      isToday: h.date === TODAY_ISO,
    }));
  }, [state.expenses]);

  const monthlyHistory: MonthlyHistoryPoint[] = useMemo(() => {
    return [
      ...PRIOR_MONTHS_HISTORY,
      { key: '2026-12', label: 'Dec', amount: monthlySpending, isCurrent: true },
    ];
  }, [monthlySpending]);

  const novSpending = PRIOR_MONTHS_HISTORY[PRIOR_MONTHS_HISTORY.length - 1].amount;
  const vsNovPercent = ((monthlySpending - novSpending) / novSpending) * 100;
  const vsNovDiff = roundInr(monthlySpending - novSpending);

  function addExpense(input: NewExpenseInput): Expense {
    const created: Expense = {
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      merchant: input.merchant.trim() || input.category,
      category: input.category,
      amount: roundInr(input.amount),
      currency: CURRENCY_CODE,
      date: input.date,
      paymentMethod: input.paymentMethod,
      note: input.note?.trim() || undefined,
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      expenses: [created, ...prev.expenses],
    }));
    return created;
  }

  function updateExpense(id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>) {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((exp) =>
        exp.id === id
          ? {
              ...exp,
              ...updates,
              currency: CURRENCY_CODE,
              amount: updates.amount !== undefined ? roundInr(updates.amount) : exp.amount,
            }
          : exp
      ),
    }));
  }

  function deleteExpense(id: string) {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((exp) => exp.id !== id),
    }));
  }

  function updateBudgetAndBalance(newMonthlyBudget: number, newTotalBalance: number) {
    setState((prev) => ({
      ...prev,
      monthlyBudget:
        newMonthlyBudget > 0 ? roundInr(newMonthlyBudget) : prev.monthlyBudget,
      startingBalance: roundInr(newTotalBalance + monthlySpending),
    }));
  }

  function resetDemoData() {
    setState({
      currency: CURRENCY_CODE,
      expenses: INITIAL_EXPENSES,
      monthlyBudget: DEFAULT_MONTHLY_BUDGET,
      startingBalance: DEFAULT_STARTING_BALANCE,
    });
  }

  return {
    currency: state.currency,
    expenses: sortedExpenses,
    monthlyBudget: state.monthlyBudget,
    totalBalance,
    monthlySpending,
    sixMonthSpending,
    remainingBudget,
    budgetUsedPercent,
    weeklySpending,
    weeklyDailyBars,
    decSpendByCategory,
    sixMonthSpendByCategory,
    monthlyHistory,
    vsNovPercent,
    vsNovDiff,
    addExpense,
    updateExpense,
    deleteExpense,
    updateBudgetAndBalance,
    resetDemoData,
  };
}
