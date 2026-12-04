import { useState } from 'react';
import { CATEGORY_META } from '../data/seedData';
import { Expense } from '../types/expense';
import { formatCurrency, formatRelativeDay, formatShortDate, getExpenseIcon } from '../utils/formatters';

interface WeeklyDayBar {
  date: string;
  label: string;
  actualAmount: number;
  heightPercent: number;
  isPeak: boolean;
  isToday: boolean;
}

interface HomeDashboardViewProps {
  totalBalance: number;
  monthlySpending: number;
  monthlyBudget: number;
  remainingBudget: number;
  budgetUsedPercent: number;
  weeklySpending: number;
  vsLastWeekPercent: number;
  weeklyDailyBars: WeeklyDayBar[];
  recentExpenses: Expense[];
  onAddExpense: () => void;
  onViewAllExpenses: () => void;
  onSelectExpense: (expense: Expense) => void;
  onOpenBudgetModal: () => void;
}

export function HomeDashboardView({
  totalBalance,
  monthlySpending,
  monthlyBudget,
  remainingBudget,
  budgetUsedPercent,
  weeklySpending,
  vsLastWeekPercent,
  weeklyDailyBars,
  recentExpenses,
  onAddExpense,
  onViewAllExpenses,
  onSelectExpense,
  onOpenBudgetModal,
}: HomeDashboardViewProps) {
  const [selectedDayDate, setSelectedDayDate] = useState<string | null>(null);

  const clampedProgress = Math.min(100, Math.max(0, budgetUsedPercent));
  const budgetStatusLabel =
    budgetUsedPercent > 100
      ? 'Over budget'
      : budgetUsedPercent >= 85
      ? 'Near limit'
      : 'On track';

  const selectedDay = weeklyDailyBars.find((d) => d.date === selectedDayDate) ?? null;

  return (
    <div className="animate-view-enter grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      {/* Left / Primary Column */}
      <div className="lg:col-span-7 flex flex-col gap-4 lg:gap-5">
        {/* Total Balance & Monthly Budget Hero Card */}
        <article className="spendly-hero-card text-light-on-primary rounded-xl p-6 flex flex-col gap-4">
          <div className="relative flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="font-label text-label-md text-light-on-primary-container">
                  Total balance
                </span>
                <span className="text-xs text-light-on-primary-container/80">
                  · INR · Dec 2026
                </span>
              </div>
              <h1 className="font-headline text-display-lg-mobile md:text-[38px] md:leading-[44px] tabular-nums text-light-on-primary tracking-tight">
                {formatCurrency(totalBalance)}
              </h1>
            </div>

            <button
              type="button"
              onClick={onAddExpense}
              aria-label="Add expense"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-light-on-primary text-light-primary font-label text-label-md transition-all duration-150 hover:bg-light-surface-container-low active:scale-[0.97] shadow-sm whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                add
              </span>
              <span>Add</span>
            </button>
          </div>

          {/* Monthly Spending & Remaining Budget Split */}
          <div className="relative grid grid-cols-2 gap-3 pt-3.5 border-t border-light-on-primary/20">
            <div className="flex flex-col gap-1">
              <span className="font-body text-body-sm text-light-on-primary-container">
                Monthly spending
              </span>
              <span className="font-headline text-title-lg tabular-nums text-light-on-primary">
                {formatCurrency(monthlySpending)}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-body text-body-sm text-light-on-primary-container">
                Remaining budget
              </span>
              <span className="font-headline text-title-lg tabular-nums text-light-on-primary">
                {formatCurrency(remainingBudget)}
              </span>
            </div>
          </div>

          {/* Budget Progress Bar */}
          <div className="relative flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onOpenBudgetModal}
                className="font-body text-body-sm text-light-on-primary-container tabular-nums hover:underline text-left flex items-center gap-1"
              >
                <span>
                  {budgetUsedPercent.toFixed(1)}% of {formatCurrency(monthlyBudget)} budget
                </span>
                <span className="material-symbols-outlined text-[14px] opacity-80" aria-hidden="true">
                  edit
                </span>
              </button>
              <span className="font-label text-label-sm text-light-on-primary tabular-nums whitespace-nowrap shrink-0">
                {budgetStatusLabel}
              </span>
            </div>
            <div
              className="w-full h-2 rounded-full bg-light-on-primary/20 overflow-hidden"
              role="progressbar"
              aria-valuenow={Math.round(clampedProgress)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Monthly budget used"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  budgetUsedPercent > 100
                    ? 'bg-warning-container'
                    : 'bg-light-on-primary-container'
                }`}
                style={{ width: `${clampedProgress}%` }}
              />
            </div>
          </div>
        </article>

        {/* Simple 7-Day Spending Chart Card */}
        <article className="spendly-card rounded-lg p-4 md:p-5 flex flex-col gap-3">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Weekly spending
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {selectedDay
                  ? `${selectedDay.label}, ${formatShortDate(selectedDay.date)} · ${
                      selectedDay.actualAmount > 0
                        ? formatCurrency(selectedDay.actualAmount)
                        : '₹0 itemized'
                    }`
                  : 'Nov 27 – Dec 3'}
              </p>
            </div>
            <div className="text-right">
              <span className="font-headline text-title-lg tabular-nums text-light-on-surface">
                {formatCurrency(weeklySpending)}
              </span>
              <p className="font-body text-body-sm text-light-primary tabular-nums">
                {vsLastWeekPercent > 0 ? '+' : ''}
                {vsLastWeekPercent.toFixed(1)}% vs last wk
              </p>
            </div>
          </header>

          {/* 7-Day Bar Chart */}
          <div
            className="grid grid-cols-7 gap-2 items-end pt-3 pb-1 border-b border-light-outline-variant/40"
            role="group"
            aria-label="Daily spending bar chart from Friday to Thursday"
          >
            {weeklyDailyBars.map((day) => {
              const isSelected = selectedDayDate === day.date;
              const barColorClass = day.isPeak
                ? 'bg-light-tertiary'
                : day.isToday
                ? 'bg-light-primary'
                : 'bg-light-secondary-container';

              const labelColorClass = day.isToday
                ? 'text-light-primary'
                : day.isPeak
                ? 'text-light-on-surface'
                : 'text-light-outline';

              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() =>
                    setSelectedDayDate((prev) => (prev === day.date ? null : day.date))
                  }
                  aria-label={`${day.label} ${formatShortDate(day.date)}: ${formatCurrency(
                    day.actualAmount
                  )}`}
                  aria-pressed={isSelected}
                  className="flex flex-col items-center gap-1.5 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-sm"
                >
                  <div className="w-full h-24 flex items-end justify-center">
                    <div
                      className={`w-6 md:w-7 rounded-t-md transition-all duration-150 ${barColorClass} ${
                        isSelected
                          ? 'ring-2 ring-offset-2 ring-light-primary opacity-100 -translate-y-0.5'
                          : 'group-hover:opacity-90 group-hover:-translate-y-0.5'
                      }`}
                      style={{ height: `${Math.max(12, day.heightPercent)}%` }}
                    />
                  </div>
                  <span
                    className={`font-label text-label-sm ${
                      isSelected ? 'text-light-primary font-bold' : labelColorClass
                    }`}
                  >
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>
        </article>
      </div>

      {/* Right / Recent Expenses Column */}
      <section className="lg:col-span-5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Recent expenses
          </h2>
          <button
            type="button"
            onClick={onViewAllExpenses}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-light-primary font-label text-label-md hover:bg-light-surface-container transition-colors min-h-[36px] whitespace-nowrap shrink-0"
          >
            <span>View all</span>
          </button>
        </div>

        <article className="spendly-card rounded-lg divide-y divide-light-outline-variant/60 overflow-hidden">
          {recentExpenses.length === 0 ? (
            <div className="p-6 text-center flex flex-col items-center gap-2">
              <span
                className="material-symbols-outlined text-[28px] text-light-outline"
                aria-hidden="true"
              >
                receipt_long
              </span>
              <p className="font-title text-title-md text-light-on-surface">
                No expenses yet
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Add your first expense to track December spending in INR.
              </p>
            </div>
          ) : (
            recentExpenses.slice(0, 5).map((expense) => {
              const meta = CATEGORY_META[expense.category];
              const iconName = getExpenseIcon(expense);
              return (
                <button
                  key={expense.id}
                  type="button"
                  onClick={() => onSelectExpense(expense)}
                  className="spendly-row w-full text-left px-4 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${meta.iconBoxClass}`}
                    >
                      <span
                        className="material-symbols-outlined text-[20px]"
                        aria-hidden="true"
                      >
                        {iconName}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-light-on-surface truncate">
                        {expense.merchant}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {expense.category} · {formatRelativeDay(expense.date)}
                      </p>
                    </div>
                  </div>
                  <span className="font-title text-title-md tabular-nums text-light-on-surface shrink-0">
                    -{formatCurrency(expense.amount)}
                  </span>
                </button>
              );
            })
          )}
        </article>
      </section>
    </div>
  );
}
