import { CATEGORY_META, TODAY_ISO, YESTERDAY_ISO } from '../data/seedData';
import { Expense } from '../types/expense';

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const inrPaiseFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(value: number, showDecimals = true): string {
  const rounded = Math.round(value * 100) / 100;
  const hasPaise = Math.abs(rounded % 1) > 0.001;
  const formatter = showDecimals && hasPaise ? inrPaiseFormatter : inrWholeFormatter;
  return formatter.format(rounded);
}

export function formatCompactCurrency(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_00_00_000) {
    return `${sign}₹${(abs / 1_00_00_000).toFixed(1)}Cr`;
  }
  if (abs >= 1_00_000) {
    return `${sign}₹${(abs / 1_00_000).toFixed(1)}L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(1)}k`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export function sanitizeRupeeInput(raw: string, allowNegative = false): string {
  const isNeg = allowNegative && raw.trim().startsWith('-');
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  let normalized =
    parts.length > 2
      ? `${parts[0]}.${parts.slice(1).join('')}`
      : parts.length === 2
      ? `${parts[0]}.${parts[1].slice(0, 2)}`
      : cleaned;

  // Strip redundant leading zeros like "0050" -> "50", while keeping "0.50" or "0"
  if (normalized.length > 1 && normalized.startsWith('0') && !normalized.startsWith('0.')) {
    normalized = normalized.replace(/^0+/, '') || '0';
  }

  return isNeg ? `-${normalized}` : normalized;
}

export function formatInputAmount(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Math.abs(rounded % 1) > 0.001 ? rounded.toFixed(2) : String(Math.round(rounded));
}

export function parseRupeeAmount(raw: string): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return NaN;
  return Math.round(parsed * 100) / 100;
}

export function formatRelativeDay(isoDate: string): string {
  if (isoDate === TODAY_ISO) return 'Today';
  if (isoDate === YESTERDAY_ISO) return 'Yesterday';
  return formatShortDate(isoDate);
}

export function formatGroupHeader(isoDate: string): string {
  const short = formatShortDate(isoDate);
  if (isoDate === TODAY_ISO) return `Today · ${short}`;
  if (isoDate === YESTERDAY_ISO) return `Yesterday · ${short}`;
  return short;
}

export function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const dt = new Date(year, month - 1, day);
  return dt.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}

export function getExpenseIcon(expense: Expense): string {
  if (expense.iconOverride) return expense.iconOverride;
  const lower = `${expense.merchant} ${expense.note ?? ''}`.toLowerCase();
  if (
    lower.includes('chai') ||
    lower.includes('tea') ||
    lower.includes('coffee') ||
    lower.includes('cafe')
  ) {
    return 'local_cafe';
  }
  if (
    lower.includes('recharge') ||
    lower.includes('jio') ||
    lower.includes('airtel') ||
    lower.includes('mobile')
  ) {
    return 'smartphone';
  }
  if (lower.includes('metro') || lower.includes('train')) {
    return 'train';
  }
  if (lower.includes('auto') || lower.includes('bus') || lower.includes('rickshaw')) {
    return 'directions_bus';
  }
  if (lower.includes('rent') || lower.includes('hostel') || lower.includes('pg')) {
    return 'home';
  }
  return CATEGORY_META[expense.category].icon;
}
