import { useMemo, useState } from 'react';
import { CATEGORIES, CATEGORY_META } from '../data/seedData';
import { ExpenseCategory, MonthlyHistoryPoint } from '../types/expense';
import { formatCompactCurrency, formatCurrency } from '../utils/formatters';

interface StatisticsViewProps {
  monthlySpending: number;
  sixMonthSpending: number;
  decSpendByCategory: Record<ExpenseCategory, number>;
  sixMonthSpendByCategory: Record<ExpenseCategory, number>;
  monthlyHistory: MonthlyHistoryPoint[];
  vsNovPercent: number;
  vsNovDiff: number;
  onFilterCategoryInExpenses: (category: ExpenseCategory) => void;
}

const DONUT_RADIUS = 46;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS; // ~289.027

export function StatisticsView({
  monthlySpending,
  sixMonthSpending,
  decSpendByCategory,
  sixMonthSpendByCategory,
  monthlyHistory,
  vsNovPercent,
  vsNovDiff,
  onFilterCategoryInExpenses,
}: StatisticsViewProps) {
  const [period, setPeriod] = useState<'month' | '6m'>('month');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | null>(null);
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('2026-12');

  const activeSpendMap =
    period === 'month' ? decSpendByCategory : sixMonthSpendByCategory;
  const activeTotal = period === 'month' ? monthlySpending : sixMonthSpending;

  const categoryRows = useMemo(() => {
    const ordered = [...CATEGORIES].sort(
      (a, b) => activeSpendMap[b] - activeSpendMap[a]
    );
    let cumulativeOffset = 0;

    return ordered.map((cat) => {
      const amount = activeSpendMap[cat];
      const ratio = activeTotal > 0 ? amount / activeTotal : 0;
      const percent = Math.round(ratio * 100);
      const exactPercent = ratio * 100;
      const dashLength = ratio * DONUT_CIRCUMFERENCE;
      const dashOffset = -cumulativeOffset;
      cumulativeOffset += dashLength;

      return {
        category: cat,
        meta: CATEGORY_META[cat],
        amount,
        percent,
        exactPercent,
        dashLength,
        dashOffset,
      };
    });
  }, [activeSpendMap, activeTotal]);

  const maxHistoryAmount = useMemo(() => {
    return Math.max(100, ...monthlyHistory.map((m) => m.amount));
  }, [monthlyHistory]);

  const selectedCategoryRow = categoryRows.find(
    (r) => r.category === selectedCategory
  );
  const selectedMonthPoint =
    monthlyHistory.find((m) => m.key === selectedMonthKey) ??
    monthlyHistory[monthlyHistory.length - 1];

  const absDiffFormatted = formatCurrency(Math.abs(vsNovDiff), false);
  const diffPrefix = vsNovDiff <= 0 ? '-' : '+';

  return (
    <div className="animate-view-enter flex flex-col gap-4 lg:gap-6">
      {/* Header + Time Period Segmented Control */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Statistics
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Amounts in Indian Rupees (INR)
          </p>
        </div>
        <div
          className="inline-flex items-center p-1 rounded-full bg-light-surface-container border border-light-outline-variant/60"
          role="group"
          aria-label="Time period"
        >
          <button
            type="button"
            onClick={() => setPeriod('month')}
            aria-pressed={period === 'month'}
            className={`px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors duration-100 whitespace-nowrap shrink-0 ${
              period === 'month'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Month
          </button>
          <button
            type="button"
            onClick={() => setPeriod('6m')}
            aria-pressed={period === '6m'}
            className={`px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors duration-100 whitespace-nowrap shrink-0 ${
              period === '6m'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            6M
          </button>
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 gap-3 lg:gap-4 items-stretch">
        <article className="spendly-card h-full rounded-lg p-4 md:p-5 flex flex-col gap-1">
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Total spent
          </span>
          <span className="font-headline text-headline-md tabular-nums text-light-on-surface">
            {formatCurrency(activeTotal)}
          </span>
          <span
            className={`font-label text-label-sm tabular-nums ${
              period === 'month' && vsNovPercent > 0
                ? 'text-light-tertiary'
                : 'text-light-primary'
            }`}
          >
            {period === 'month'
              ? `${vsNovPercent > 0 ? '+' : ''}${vsNovPercent.toFixed(1)}% vs Nov`
              : 'Jul – Dec 2026'}
          </span>
        </article>

        <article className="spendly-card h-full rounded-lg p-4 md:p-5 flex flex-col gap-1">
          <span className="font-body text-body-sm text-light-on-surface-variant">
            {period === 'month' ? 'Daily average' : 'Monthly average'}
          </span>
          <span className="font-headline text-headline-md tabular-nums text-light-on-surface">
            {period === 'month'
              ? formatCurrency(Math.round(monthlySpending / 30), false)
              : formatCurrency(Math.round(sixMonthSpending / 6), false)}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {period === 'month' ? 'Across 30 days' : 'Across 6 months'}
          </span>
        </article>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start">
        {/* Spending by Category Card */}
        <article className="spendly-card rounded-lg p-4 md:p-5 flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Spending by category
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {period === 'month' ? 'December breakdown' : '6-month breakdown'}
              </p>
            </div>
            {selectedCategoryRow && (
              <button
                type="button"
                onClick={() => onFilterCategoryInExpenses(selectedCategoryRow.category)}
                className="text-xs font-label text-light-primary hover:underline whitespace-nowrap shrink-0"
              >
                View {selectedCategoryRow.category} →
              </button>
            )}
          </header>

          {/* Donut Chart + Center Total */}
          <div className="flex items-center justify-center py-2">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg
                viewBox="0 0 120 120"
                className="w-full h-full -rotate-90"
                role="img"
                aria-label="Donut chart of spending by category"
              >
                <circle
                  cx="60"
                  cy="60"
                  r={DONUT_RADIUS}
                  fill="none"
                  stroke="#EBEFEB"
                  strokeWidth="14"
                />
                {categoryRows.map((row) => {
                  const isDimmed =
                    selectedCategory !== null && selectedCategory !== row.category;
                  return (
                    <circle
                      key={row.category}
                      cx="60"
                      cy="60"
                      r={DONUT_RADIUS}
                      fill="none"
                      stroke={row.meta.strokeColor}
                      strokeWidth="14"
                      strokeDasharray={`${row.dashLength.toFixed(2)} ${DONUT_CIRCUMFERENCE.toFixed(2)}`}
                      strokeDashoffset={row.dashOffset.toFixed(2)}
                      className="cursor-pointer transition-opacity duration-150"
                      style={{ opacity: isDimmed ? 0.3 : 1 }}
                      onClick={() =>
                        setSelectedCategory((prev) =>
                          prev === row.category ? null : row.category
                        )
                      }
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                <span className="font-body text-body-sm text-light-on-surface-variant truncate max-w-[96px]">
                  {selectedCategoryRow ? selectedCategoryRow.category : 'Total'}
                </span>
                <span className="font-headline text-title-md md:text-title-lg tabular-nums text-light-on-surface">
                  {selectedCategoryRow
                    ? formatCurrency(selectedCategoryRow.amount, false)
                    : formatCurrency(Math.floor(activeTotal), false)}
                </span>
              </div>
            </div>
          </div>

          {/* Category Breakdown List */}
          <div className="flex flex-col gap-3">
            {categoryRows.map((row) => {
              const isSelected = selectedCategory === row.category;
              return (
                <button
                  key={row.category}
                  type="button"
                  onClick={() =>
                    setSelectedCategory((prev) =>
                      prev === row.category ? null : row.category
                    )
                  }
                  className={`w-full text-left flex flex-col gap-1.5 rounded-md p-1.5 -mx-1.5 transition-colors ${
                    isSelected
                      ? 'bg-light-surface-container-low'
                      : 'hover:bg-light-surface-container-low/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${row.meta.dotClass}`}
                      />
                      <span className="font-title text-title-md text-light-on-surface truncate">
                        {row.category}
                      </span>
                    </div>
                    <span className="font-label text-label-md tabular-nums text-light-on-surface shrink-0">
                      {formatCurrency(row.amount)} · {row.percent}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-light-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${row.meta.barClass}`}
                      style={{ width: `${Math.min(100, row.exactPercent)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </article>

        {/* Monthly Trends Card */}
        <article className="spendly-card rounded-lg p-4 md:p-5 flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Monthly trends
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {selectedMonthPoint
                  ? `${selectedMonthPoint.label} 2026 · ${formatCurrency(
                      selectedMonthPoint.amount
                    )}`
                  : 'Jul – Dec 2026'}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${
                vsNovDiff <= 0
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'bg-light-tertiary-container/20 text-light-tertiary'
              }`}
            >
              <span
                className="material-symbols-outlined text-[14px]"
                aria-hidden="true"
              >
                {vsNovDiff <= 0 ? 'trending_down' : 'trending_up'}
              </span>
              <span>
                {diffPrefix}
                {absDiffFormatted} vs Nov
              </span>
            </span>
          </header>

          {/* 6-Month Bar Chart */}
          <div
            className="grid grid-cols-6 gap-2 items-end pt-3"
            role="group"
            aria-label="6 month spending trend from July to December"
          >
            {monthlyHistory.map((point) => {
              const heightPct = Math.max(
                20,
                Math.round((point.amount / maxHistoryAmount) * 100)
              );
              const isSelected = selectedMonthKey === point.key;
              return (
                <button
                  key={point.key}
                  type="button"
                  onClick={() => setSelectedMonthKey(point.key)}
                  aria-label={`${point.label} 2026: ${formatCurrency(point.amount)}`}
                  aria-pressed={isSelected}
                  className="flex flex-col items-center gap-1.5 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-sm"
                >
                  <span
                    className={`font-body text-body-sm tabular-nums ${
                      point.isCurrent || isSelected
                        ? 'text-light-primary font-semibold'
                        : 'text-light-outline'
                    }`}
                  >
                    {formatCompactCurrency(point.amount)}
                  </span>
                  <div className="w-full h-24 md:h-28 flex items-end justify-center">
                    <div
                      className={`w-7 md:w-8 rounded-t-sm transition-all duration-150 ${
                        point.isCurrent
                          ? 'bg-light-primary'
                          : 'bg-light-secondary-container'
                      } ${
                        isSelected
                          ? 'ring-2 ring-offset-1 ring-light-primary'
                          : 'group-hover:opacity-85'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`font-label text-label-sm ${
                      point.isCurrent || isSelected
                        ? 'text-light-primary'
                        : 'text-light-outline'
                    }`}
                  >
                    {point.label}
                  </span>
                </button>
              );
            })}
          </div>
        </article>
      </div>
    </div>
  );
}
