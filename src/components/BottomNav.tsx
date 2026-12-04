import { AppTab } from '../types/expense';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 spendly-glass-nav px-4 py-1.5"
    >
      <div className="max-w-[390px] mx-auto grid grid-cols-4 items-center gap-1">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] rounded-lg transition-colors ${
            activeTab === 'home'
              ? 'text-light-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              activeTab === 'home' ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            home
          </span>
          <span className="font-label text-label-sm">Home</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('expenses')}
          aria-current={activeTab === 'expenses' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] rounded-lg transition-colors ${
            activeTab === 'expenses'
              ? 'text-light-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              activeTab === 'expenses' ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            receipt_long
          </span>
          <span className="font-label text-label-sm">Expenses</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('add')}
          aria-label="Add expense"
          className="flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] text-light-primary"
        >
          <span className="w-11 h-8 rounded-full spendly-primary-btn inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              add
            </span>
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Add
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('statistics')}
          aria-current={activeTab === 'statistics' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] rounded-lg transition-colors ${
            activeTab === 'statistics'
              ? 'text-light-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              activeTab === 'statistics' ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            bar_chart
          </span>
          <span className="font-label text-label-sm">Statistics</span>
        </button>
      </div>
    </nav>
  );
}
