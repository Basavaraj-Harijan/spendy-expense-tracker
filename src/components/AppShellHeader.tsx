import { AppTab } from '../types/expense';

interface AppShellHeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenBudgetModal: () => void;
}

export function AppShellHeader({
  activeTab,
  onSelectTab,
  onOpenBudgetModal,
}: AppShellHeaderProps) {
  return (
    <header className="sticky top-0 z-20 spendly-glass-header">
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-md group"
        >
          <span className="w-8 h-8 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0 shadow-xs transition-transform duration-150 group-hover:scale-105">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              account_balance_wallet
            </span>
          </span>
          <span className="font-headline text-title-lg text-light-on-surface tracking-tight">
            Spendly
          </span>
        </button>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-semibold"
        >
          {(
            [
              { id: 'home', label: 'Home' },
              { id: 'expenses', label: 'Expenses' },
              { id: 'statistics', label: 'Statistics' },
            ] as const
          ).map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-2 whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'border-light-primary text-light-primary'
                    : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Mobile Month Selector / Desktop Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBudgetModal}
            title="Edit monthly budget and balance in INR"
            className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-100 whitespace-nowrap shrink-0 min-h-[36px] shadow-2xs"
          >
            <span
              className="material-symbols-outlined text-[16px] text-light-primary"
              aria-hidden="true"
            >
              calendar_month
            </span>
            <span className="font-label text-label-md tabular-nums">Dec 2026</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('add')}
            className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full spendly-primary-btn font-label text-label-md whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              add
            </span>
            <span>Add expense</span>
          </button>
        </div>
      </div>
    </header>
  );
}
