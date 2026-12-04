import { FormEvent, useState } from 'react';
import {
  CATEGORIES,
  CATEGORY_META,
  CURRENCY_SYMBOL,
  PAYMENT_METHODS,
  PAYMENT_METHOD_ICON,
  TODAY_ISO,
} from '../data/seedData';
import { NewExpenseInput } from '../hooks/useExpenseStore';
import { ExpenseCategory, PaymentMethod } from '../types/expense';
import {
  formatCurrency,
  parseRupeeAmount,
  sanitizeRupeeInput,
} from '../utils/formatters';

interface AddExpenseViewProps {
  onBack: () => void;
  onSaveExpense: (input: NewExpenseInput) => void;
  onViewExpenses: () => void;
}

const PRESET_AMOUNTS = ['50', '100', '250', '500'];

export function AddExpenseView({
  onBack,
  onSaveExpense,
  onViewExpenses,
}: AddExpenseViewProps) {
  const [amountText, setAmountText] = useState('150');
  const [category, setCategory] = useState<ExpenseCategory>('Food & Chai');
  const [date, setDate] = useState(TODAY_ISO);
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI (GPay)');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedAmount, setSavedAmount] = useState<number | null>(null);

  function handleAmountChange(raw: string) {
    setAmountText(sanitizeRupeeInput(raw));
    setErrorMsg(null);
    setSavedAmount(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = parseRupeeAmount(amountText);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setErrorMsg('Enter an amount greater than ₹0.');
      return;
    }

    const trimmedNote = note.trim();
    onSaveExpense({
      merchant: trimmedNote || category,
      category,
      amount: parsed,
      date: date || TODAY_ISO,
      paymentMethod,
    });

    setSavedAmount(parsed);
    setNote('');
    setErrorMsg(null);
  }

  return (
    <div className="animate-view-enter min-h-screen md:min-h-0 flex flex-col bg-transparent">
      {/* Mobile Contextual Header */}
      <header className="md:hidden sticky top-0 z-20 spendly-glass-header px-4 py-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to previous screen"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors duration-100 hover:bg-light-surface-container"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-headline text-title-lg text-light-on-surface">
          Add expense
        </h1>
        <div className="w-10" />
      </header>

      {/* Desktop Contextual Header */}
      <div className="hidden md:flex max-w-xl w-full mx-auto items-center justify-between gap-4 mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span>Back</span>
        </button>
        <h1 className="font-headline text-headline-md text-light-on-surface">
          Add expense
        </h1>
        <div className="w-20" />
      </div>

      {/* Form Content */}
      <main className="flex-1 px-4 md:px-0 py-4 md:py-0 max-w-xl w-full mx-auto flex flex-col">
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-4">
          {/* Amount Card */}
          <article className="spendly-card rounded-xl p-6 flex flex-col items-center gap-3">
            <label
              htmlFor="expense-amount"
              className="font-label text-label-md text-light-on-surface-variant"
            >
              Amount (INR)
            </label>
            <div className="flex items-baseline justify-center gap-1.5 w-full">
              <span className="font-headline text-headline-lg text-light-primary">
                {CURRENCY_SYMBOL}
              </span>
              <input
                id="expense-amount"
                type="text"
                inputMode="decimal"
                value={amountText}
                onChange={(e) => handleAmountChange(e.target.value)}
                aria-label="Expense amount in Rupees"
                placeholder="0"
                className="w-44 text-center bg-transparent border-none p-0 font-headline text-display-lg-mobile tabular-nums text-light-on-surface focus:ring-0 focus:outline-none"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="font-label text-label-md text-light-error">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2">
              {PRESET_AMOUNTS.map((preset) => {
                const isSelected = amountText === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAmountText(preset);
                      setErrorMsg(null);
                      setSavedAmount(null);
                    }}
                    className={`px-3.5 py-1.5 rounded-full font-label text-label-md tabular-nums transition-all duration-100 min-h-[36px] active:scale-[0.97] ${
                      isSelected
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-secondary-container hover:text-light-on-secondary-container'
                    }`}
                  >
                    {CURRENCY_SYMBOL}
                    {preset}
                  </button>
                );
              })}
            </div>
          </article>

          {/* Category Selector */}
          <section className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Category
            </span>
            <div
              className="flex flex-wrap gap-2"
              role="radiogroup"
              aria-label="Expense category"
            >
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat;
                const icon = CATEGORY_META[cat].icon;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setSavedAmount(null);
                    }}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border font-label text-label-md transition-all duration-100 min-h-[40px] whitespace-nowrap active:scale-[0.98] ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary border-light-primary shadow-xs'
                        : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[16px] ${
                        isSelected ? '' : 'text-light-primary'
                      }`}
                      aria-hidden="true"
                    >
                      {icon}
                    </span>
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Date & Note Fields */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="w-full flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Date
              </span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-light-on-surface-variant text-[20px] absolute left-3 pointer-events-none"
                  aria-hidden="true"
                >
                  calendar_today
                </span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setSavedAmount(null);
                  }}
                  className="spendly-input w-full pl-10 pr-4 py-3 rounded-md font-body text-body-md text-light-on-surface tabular-nums"
                />
              </div>
            </label>

            <label className="w-full flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Note / Merchant
              </span>
              <input
                type="text"
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setSavedAmount(null);
                }}
                placeholder="e.g. Chai & Snacks, Auto fare"
                className="spendly-input w-full px-4 py-3 rounded-md font-body text-body-md text-light-on-surface placeholder:text-light-outline"
              />
            </label>
          </section>

          {/* Payment Method Selector */}
          <section className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Payment method
            </span>
            <div
              className="grid grid-cols-2 sm:grid-cols-3 gap-2"
              role="radiogroup"
              aria-label="Payment method"
            >
              {PAYMENT_METHODS.map((method) => {
                const isSelected = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(method);
                      setSavedAmount(null);
                    }}
                    aria-pressed={isSelected}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-md border font-label text-label-md transition-all duration-100 min-h-[44px] active:scale-[0.98] ${
                      isSelected
                        ? 'bg-light-secondary-container border-light-primary text-light-on-secondary-container'
                        : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[18px] shrink-0 ${
                        isSelected ? '' : 'text-light-on-surface-variant'
                      }`}
                      aria-hidden="true"
                    >
                      {PAYMENT_METHOD_ICON[method]}
                    </span>
                    <span className="truncate">{method}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Primary Submit CTA */}
          <div className="pt-2 pb-4 mt-auto flex flex-col gap-2">
            {savedAmount !== null && (
              <div
                role="status"
                className="inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span>
                    Saved {formatCurrency(savedAmount)} to December budget
                  </span>
                </span>
                <button
                  type="button"
                  onClick={onViewExpenses}
                  className="underline font-semibold whitespace-nowrap shrink-0"
                >
                  View list
                </button>
              </div>
            )}

            <button
              type="submit"
              className="spendly-primary-btn w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-label text-label-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary min-h-[48px]"
            >
              <span>Save expense</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
