import { useMemo, useState } from 'react';
import { CATEGORIES, CATEGORY_META } from '../data/seedData';
import { Expense, ExpenseCategory } from '../types/expense';
import { formatCurrency, formatGroupHeader, getExpenseIcon } from '../utils/formatters';

interface ExpensesViewProps {
  expenses: Expense[];
  initialCategory?: ExpenseCategory | 'All';
  onSelectExpense: (expense: Expense) => void;
  onAddExpense: () => void;
}

export function ExpensesView({
  expenses,
  initialCategory = 'All',
  onSelectExpense,
  onAddExpense,
}: ExpensesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ExpenseCategory | 'All'>(
    initialCategory
  );

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses.filter((exp) => {
      const matchesCat = activeCategory === 'All' || exp.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = `${exp.merchant} ${exp.category} ${exp.paymentMethod} ${
        exp.note ?? ''
      }`.toLowerCase();
      return haystack.includes(q);
    });
  }, [expenses, activeCategory, searchQuery]);

  const totalShownSum = useMemo(() => {
    return filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  }, [filteredExpenses]);

  const groupedByDate = useMemo(() => {
    const groups: { date: string; label: string; items: Expense[] }[] = [];
    const map = new Map<string, Expense[]>();

    for (const exp of filteredExpenses) {
      const list = map.get(exp.date);
      if (list) {
        list.push(exp);
      } else {
        const nextList = [exp];
        map.set(exp.date, nextList);
        groups.push({
          date: exp.date,
          label: formatGroupHeader(exp.date),
          items: nextList,
        });
      }
    }
    return groups;
  }, [filteredExpenses]);

  const filterOptions: Array<ExpenseCategory | 'All'> = ['All', ...CATEGORIES];

  return (
    <div className="animate-view-enter max-w-3xl mx-auto flex flex-col gap-3.5 md:gap-4">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-headline text-headline-md text-light-on-surface">
          Expenses
        </h1>
        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
          {filteredExpenses.length} shown · {formatCurrency(totalShownSum)}
        </span>
      </div>

      {/* Searchbar */}
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="w-full relative flex items-center spendly-input rounded-full px-4 py-2"
      >
        <span
          className="material-symbols-outlined text-light-on-surface-variant text-[20px] mr-2 shrink-0"
          aria-hidden="true"
        >
          search
        </span>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search expenses"
          placeholder="Search merchant, UPI app, note, or category..."
          className="w-full bg-transparent border-none p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:ring-0 focus:outline-none min-h-[28px]"
        />
        {searchQuery.length > 0 && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="ml-2 inline-flex items-center justify-center w-7 h-7 rounded-full text-light-on-surface-variant hover:bg-light-surface-container shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              close
            </span>
          </button>
        )}
      </form>

      {/* Filter Chips */}
      <div
        className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        role="group"
        aria-label="Filter by category"
      >
        {filterOptions.map((cat) => {
          const isSelected = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              aria-pressed={isSelected}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-4 py-2 rounded-full border font-label text-label-md transition-all duration-150 min-h-[38px] active:scale-[0.98] ${
                isSelected
                  ? 'bg-light-primary text-light-on-primary border-light-primary shadow-xs'
                  : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container'
              }`}
            >
              <span>{cat}</span>
            </button>
          );
        })}
      </div>

      {/* Transaction List Grouped by Date */}
      {groupedByDate.length > 0 ? (
        <div className="flex flex-col gap-4">
          {groupedByDate.map((group) => (
            <section key={group.date} className="flex flex-col gap-2">
              <h2 className="font-label text-label-md text-light-on-surface-variant">
                {group.label}
              </h2>
              <article className="spendly-card rounded-lg divide-y divide-light-outline-variant/60 overflow-hidden">
                {group.items.map((expense) => {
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
                            {expense.category} · {expense.paymentMethod}
                            {expense.note ? ` · ${expense.note}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="font-title text-title-md tabular-nums text-light-on-surface shrink-0">
                        -{formatCurrency(expense.amount)}
                      </span>
                    </button>
                  );
                })}
              </article>
            </section>
          ))}
        </div>
      ) : (
        <div className="spendly-card flex flex-col items-center justify-center text-center py-10 px-4 gap-2 rounded-lg">
          <span
            className="material-symbols-outlined text-[32px] text-light-outline"
            aria-hidden="true"
          >
            search_off
          </span>
          <p className="font-title text-title-md text-light-on-surface">
            No matching expenses
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {expenses.length === 0
              ? 'Your expense ledger is currently empty.'
              : 'Try another keyword or clear your category filter.'}
          </p>
          {expenses.length === 0 ? (
            <button
              type="button"
              onClick={onAddExpense}
              className="mt-2 px-5 py-2.5 rounded-full spendly-primary-btn font-label text-label-md"
            >
              Add expense
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="mt-2 px-4 py-2 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-md hover:bg-light-secondary-container transition-colors"
            >
              Reset filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
