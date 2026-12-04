import { FormEvent, useState } from 'react';
import { CURRENCY_SYMBOL } from '../data/seedData';
import {
  formatInputAmount,
  parseRupeeAmount,
  sanitizeRupeeInput,
} from '../utils/formatters';

interface BudgetSettingsModalProps {
  monthlyBudget: number;
  totalBalance: number;
  onClose: () => void;
  onSave: (monthlyBudget: number, totalBalance: number) => void;
  onResetDemo: () => void;
}

export function BudgetSettingsModal({
  monthlyBudget,
  totalBalance,
  onClose,
  onSave,
  onResetDemo,
}: BudgetSettingsModalProps) {
  const [budgetText, setBudgetText] = useState(formatInputAmount(monthlyBudget));
  const [balanceText, setBalanceText] = useState(formatInputAmount(totalBalance));
  const [confirmReset, setConfirmReset] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedBudget = parseRupeeAmount(budgetText);
    const parsedBalance = parseRupeeAmount(balanceText);

    if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
      setErrorMsg('Monthly budget must be greater than ₹0.');
      return;
    }
    if (!Number.isFinite(parsedBalance)) {
      setErrorMsg('Enter a valid account balance in ₹.');
      return;
    }

    onSave(parsedBudget, parsedBalance);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-enter w-full max-w-md bg-light-surface-container-lowest rounded-t-3xl md:rounded-xl border border-light-outline-variant p-5 md:p-6 flex flex-col gap-4 shadow-xl">
        <div className="md:hidden w-10 h-1.5 bg-light-outline-variant rounded-full mx-auto -mt-1 mb-1" />

        <div className="flex items-center justify-between gap-3">
          <div>
            <h2
              id="budget-settings-title"
              className="font-headline text-title-lg text-light-on-surface"
            >
              December 2026 Budget (INR)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Adjust your monthly spending target or current Rupee balance.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Monthly budget ({CURRENCY_SYMBOL} INR)
            </span>
            <div className="relative flex items-center">
              <span className="absolute left-3 font-headline text-body-md text-light-primary pointer-events-none">
                {CURRENCY_SYMBOL}
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={budgetText}
                onChange={(e) => {
                  setBudgetText(sanitizeRupeeInput(e.target.value));
                  setErrorMsg(null);
                }}
                className="spendly-input w-full pl-7 pr-3.5 py-2.5 rounded-md font-body text-body-md tabular-nums text-light-on-surface"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Current total balance ({CURRENCY_SYMBOL} INR)
            </span>
            <div className="relative flex items-center">
              <span className="absolute left-3 font-headline text-body-md text-light-primary pointer-events-none">
                {CURRENCY_SYMBOL}
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={balanceText}
                onChange={(e) => {
                  setBalanceText(sanitizeRupeeInput(e.target.value, true));
                  setErrorMsg(null);
                }}
                className="spendly-input w-full pl-7 pr-3.5 py-2.5 rounded-md font-body text-body-md tabular-nums text-light-on-surface"
              />
            </div>
          </label>

          {errorMsg && (
            <p role="alert" className="font-label text-label-md text-light-error">
              {errorMsg}
            </p>
          )}

          <div className="pt-2 flex items-center justify-between gap-2">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-3 py-2 rounded-full text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md transition-colors"
              >
                Reset demo data
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetDemo();
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-full bg-light-tertiary text-light-on-tertiary font-label text-label-md"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-2 rounded-full text-light-on-surface-variant font-label text-label-md"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="submit"
              className="spendly-primary-btn px-5 py-2.5 rounded-full font-label text-label-lg"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
