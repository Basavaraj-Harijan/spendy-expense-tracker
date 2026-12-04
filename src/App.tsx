import { useState } from 'react';
import { AddExpenseView } from './components/AddExpenseView';
import { AppShellHeader } from './components/AppShellHeader';
import { BottomNav } from './components/BottomNav';
import { BudgetSettingsModal } from './components/BudgetSettingsModal';
import { ExpenseDetailModal } from './components/ExpenseDetailModal';
import { ExpensesView } from './components/ExpensesView';
import { HomeDashboardView } from './components/HomeDashboardView';
import { StatisticsView } from './components/StatisticsView';
import { useExpenseStore } from './hooks/useExpenseStore';
import { AppTab, Expense, ExpenseCategory } from './types/expense';

export default function App() {
  const store = useExpenseStore();

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [previousTab, setPreviousTab] = useState<Exclude<AppTab, 'add'>>('home');
  const [expensesFilterCategory, setExpensesFilterCategory] = useState<
    ExpenseCategory | 'All'
  >('All');
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);

  function handleSelectTab(nextTab: AppTab) {
    if (nextTab === 'add' && activeTab !== 'add') {
      setPreviousTab(activeTab);
    }
    if (nextTab === 'expenses' && activeTab !== 'statistics') {
      setExpensesFilterCategory('All');
    }
    setActiveTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleFilterCategoryInExpenses(cat: ExpenseCategory) {
    setExpensesFilterCategory(cat);
    setActiveTab('expenses');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-light-on-surface">
      {/* On mobile, Add Expense uses its own contextual back header; on desktop, AppShellHeader stays visible */}
      <div className={activeTab === 'add' ? 'hidden md:block' : ''}>
        <AppShellHeader
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onOpenBudgetModal={() => setIsBudgetModalOpen(true)}
        />
      </div>

      {/* Main Content Container */}
      <main
        className={`flex-1 w-full max-w-5xl mx-auto ${
          activeTab === 'add'
            ? 'md:px-6 md:py-6'
            : 'px-4 md:px-6 pt-4 md:pt-6 pb-24 md:pb-12'
        }`}
      >
        {activeTab === 'home' && (
          <HomeDashboardView
            totalBalance={store.totalBalance}
            monthlySpending={store.monthlySpending}
            monthlyBudget={store.monthlyBudget}
            remainingBudget={store.remainingBudget}
            budgetUsedPercent={store.budgetUsedPercent}
            weeklySpending={store.weeklySpending}
            vsLastWeekPercent={store.vsNovPercent}
            weeklyDailyBars={store.weeklyDailyBars}
            recentExpenses={store.expenses}
            onAddExpense={() => handleSelectTab('add')}
            onViewAllExpenses={() => handleSelectTab('expenses')}
            onSelectExpense={(exp) => setEditingExpense(exp)}
            onOpenBudgetModal={() => setIsBudgetModalOpen(true)}
          />
        )}

        {activeTab === 'expenses' && (
          <ExpensesView
            key={expensesFilterCategory}
            expenses={store.expenses}
            initialCategory={expensesFilterCategory}
            onSelectExpense={(exp) => setEditingExpense(exp)}
            onAddExpense={() => handleSelectTab('add')}
          />
        )}

        {activeTab === 'statistics' && (
          <StatisticsView
            monthlySpending={store.monthlySpending}
            sixMonthSpending={store.sixMonthSpending}
            decSpendByCategory={store.decSpendByCategory}
            sixMonthSpendByCategory={store.sixMonthSpendByCategory}
            monthlyHistory={store.monthlyHistory}
            vsNovPercent={store.vsNovPercent}
            vsNovDiff={store.vsNovDiff}
            onFilterCategoryInExpenses={handleFilterCategoryInExpenses}
          />
        )}

        {activeTab === 'add' && (
          <AddExpenseView
            onBack={() => handleSelectTab(previousTab)}
            onSaveExpense={(input) => store.addExpense(input)}
            onViewExpenses={() => handleSelectTab('expenses')}
          />
        )}
      </main>

      {/* Bottom Navigation (hidden on Add flow on mobile and hidden on md+ desktop) */}
      {activeTab !== 'add' && (
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      )}

      {/* Expense Edit/Delete Modal */}
      {editingExpense && (
        <ExpenseDetailModal
          expense={editingExpense}
          onClose={() => setEditingExpense(null)}
          onSave={store.updateExpense}
          onDelete={store.deleteExpense}
        />
      )}

      {/* Budget & Account Settings Modal */}
      {isBudgetModalOpen && (
        <BudgetSettingsModal
          monthlyBudget={store.monthlyBudget}
          totalBalance={store.totalBalance}
          onClose={() => setIsBudgetModalOpen(false)}
          onSave={store.updateBudgetAndBalance}
          onResetDemo={store.resetDemoData}
        />
      )}
    </div>
  );
}
