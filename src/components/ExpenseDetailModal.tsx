import { FormEvent, useState } from 'react';
import {
  CATEGORIES,
  CATEGORY_META,
  CURRENCY_SYMBOL,
  PAYMENT_METHODS,
  PAYMENT_METHOD_ICON,
} from '../data/seedData';
import { Expense, ExpenseCategory, PaymentMethod } from '../types/expense';
import {
  formatInputAmount,
  parseRupeeAmount,
  sanitizeRupeeInput,
} from '../utils/formatters';

interface ExpenseDetailModalProps {
  expense: Expense;
  onClose: () => void;
  onSave: (id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>) => void;
  onDelete: (id: string) => void;
}

export function ExpenseDetailModal({
  expense,
  onClose,
  onSave,
  onDelete,
}: ExpenseDetailModalProps) {
  const [merchant, setMerchant] = useState(expense.merchant);
  const [amountText, setAmountText] = useState(formatInputAmount(expense.amount));
  const [category, setCategory] = useState<ExpenseCategory>(expense.category);
  const [date, setDate] = useState(expense.date);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(expense.paymentMethod);
  const [note, setNote] = useState(expense.note ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = parseRupeeAmount(amountText);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setErrorMsg('Enter an amount greater than ₹0.');
      return;
    }

    onSave(expense.id, {
      merchant: merchant.trim() || category,
      amount: parsed,
      category,
      date,
      paymentMethod,
      note: note.trim() || undefined,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-expense-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-enter w-full max-w-md bg-light-surface-container-lowest rounded-t-3xl md:rounded-xl border border-light-outline-variant p-5 md:p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="md:hidden w-10 h-1.5 bg-light-outline-variant rounded-full mx-auto -mt-1 mb-1" />

        <div className="flex items-center justify-between gap-3">
          <h2
            id="edit-expense-title"
            className="font-headline text-title-lg text-light-on-surface"
          >
            Edit expense
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Merchant
            </span>
            <input
              type="text"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              className="spendly-input w-full px-3.5 py-2.5 rounded-md font-body text-body-md text-light-on-surface"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Amount ({CURRENCY_SYMBOL} INR)
              </span>
              <div className="relative flex items-center">
                <span className="absolute left-3 font-headline text-body-md text-light-primary pointer-events-none">
                  {CURRENCY_SYMBOL}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={amountText}
                  onChange={(e) => {
                    setAmountText(sanitizeRupeeInput(e.target.value));
                    setErrorMsg(null);
                  }}
                  className="spendly-input w-full pl-7 pr-3.5 py-2.5 rounded-md font-body text-body-md tabular-nums text-light-on-surface"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Date
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="spendly-input w-full px-3.5 py-2.5 rounded-md font-body text-body-md tabular-nums text-light-on-surface"
              />
            </label>
          </div>

          {errorMsg && (
            <p role="alert" className="font-label text-label-md text-light-error">
              {errorMsg}
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Category
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border font-label text-label-md transition-colors ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[15px] ${
                        isSelected ? '' : 'text-light-primary'
                      }`}
                      aria-hidden="true"
                    >
                      {CATEGORY_META[cat].icon}
                    </span>
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Payment method
            </span>
            <div className="grid grid-cols-2 gap-2">
              {PAYMENT_METHODS.map((method) => {
                const isSelected = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    aria-pressed={isSelected}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md border font-label text-label-md transition-colors ${
                      isSelected
                        ? 'bg-light-secondary-container border-light-primary text-light-on-secondary-container'
                        : 'bg-light-surface border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px] shrink-0" aria-hidden="true">
                      {PAYMENT_METHOD_ICON[method]}
                    </span>
                    <span className="truncate">{method}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Note (optional)
            </span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add details..."
              className="spendly-input w-full px-3.5 py-2.5 rounded-md font-body text-body-md text-light-on-surface"
            />
          </label>

          <div className="pt-2 flex items-center justify-between gap-2">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="px-4 py-2.5 rounded-full text-light-error hover:bg-light-error-container/50 font-label text-label-md transition-colors"
              >
                Delete
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onDelete(expense.id);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-full bg-light-error text-light-on-error font-label text-label-md"
                >
                  Confirm delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2.5 py-2 rounded-full text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="submit"
              className="spendly-primary-btn px-5 py-2.5 rounded-full font-label text-label-lg"
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
