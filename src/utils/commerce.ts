import type { CartItem, LayawayPlan, MembershipPlanId } from '../types';

export const PLAN_MULTIPLIERS: Record<MembershipPlanId, number> = {
  classic: 1,
  collector: 1.5,
  patron: 2,
};

export const FREE_SHIPPING_THRESHOLD = 175;
export const STANDARD_SHIPPING_FEE = 12;

export function calculateSubtotal(items: CartItem[]): number {
  return roundCurrency(
    items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  );
}

export function calculateCartTotals(
  items: CartItem[],
  voucherDiscount: number,
  planId: MembershipPlanId
): {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  pointsEarned: number;
} {
  const subtotal = calculateSubtotal(items);
  const clampedDiscount = Math.min(Math.max(0, roundCurrency(voucherDiscount)), subtotal);
  const discountedSubtotal = roundCurrency(subtotal - clampedDiscount);
  const qualifiesFreeShipping =
    discountedSubtotal >= FREE_SHIPPING_THRESHOLD || planId === 'patron' || subtotal === 0;
  const shipping = qualifiesFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
  const total = roundCurrency(discountedSubtotal + shipping);
  const pointsEarned = Math.round(discountedSubtotal * 10 * PLAN_MULTIPLIERS[planId]);

  return {
    subtotal,
    discount: clampedDiscount,
    shipping,
    total,
    pointsEarned,
  };
}

export function calculateLayawaySchedule(
  totalAmount: number,
  installmentCount: number = 4,
  depositRate: number = 0.25
): {
  deposit: number;
  remainingAfterDeposit: number;
  installmentAmount: number;
  finalInstallmentAmount: number;
} {
  if (totalAmount <= 0) {
    throw new Error('Layaway total must be greater than zero.');
  }
  const safeCount = Math.max(2, Math.min(12, Math.round(installmentCount)));
  const safeRate = Math.max(0.1, Math.min(0.5, depositRate));

  const deposit = roundCurrency(totalAmount * safeRate);
  const remainingAfterDeposit = roundCurrency(totalAmount - deposit);
  const baseInstallment = Math.floor((remainingAfterDeposit / safeCount) * 100) / 100;
  const finalInstallmentAmount = roundCurrency(
    remainingAfterDeposit - baseInstallment * (safeCount - 1)
  );

  return {
    deposit,
    remainingAfterDeposit,
    installmentAmount: baseInstallment,
    finalInstallmentAmount,
  };
}

export function applyLayawayPayment(plan: LayawayPlan, paymentAmount: number): LayawayPlan {
  if (plan.status !== 'active') {
    throw new Error('Only active layaway plans can accept payments.');
  }
  if (paymentAmount <= 0) {
    throw new Error('Payment amount must be positive.');
  }

  const nextPaid = roundCurrency(Math.min(plan.totalAmount, plan.amountPaid + paymentAmount));
  const nextRemaining = roundCurrency(Math.max(0, plan.totalAmount - nextPaid));
  const nextInstallmentsPaid = Math.min(plan.installmentCount, plan.installmentsPaid + 1);
  const isCompleted = nextRemaining <= 0.01 || nextInstallmentsPaid >= plan.installmentCount;

  return {
    ...plan,
    amountPaid: isCompleted ? plan.totalAmount : nextPaid,
    remainingBalance: isCompleted ? 0 : nextRemaining,
    installmentsPaid: isCompleted ? plan.installmentCount : nextInstallmentsPaid,
    nextDueDate: isCompleted ? 'Paid in full' : advanceDueDate(plan.nextDueDate),
    status: isCompleted ? 'completed' : 'active',
  };
}

export function getMemberTier(points: number): {
  name: string;
  nextThreshold: number | null;
  progressPct: number;
} {
  if (points >= 2500) {
    return { name: 'Atelier Patron', nextThreshold: null, progressPct: 100 };
  }
  if (points >= 1000) {
    return {
      name: 'Silver Circle',
      nextThreshold: 2500,
      progressPct: Math.min(100, Math.round(((points - 1000) / 1500) * 100)),
    };
  }
  return {
    name: 'House Member',
    nextThreshold: 1000,
    progressPct: Math.min(100, Math.round((points / 1000) * 100)),
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function isValidEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function generateCardNumber(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const part1 = String(1000 + (hash % 9000));
  const part2 = String(1000 + ((hash >> 5) % 9000));
  return `SSW · ${part1} · ${part2}`;
}

export function makeSafeDocId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36);
  return `${prefix}-${stamp}-${random}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function isValidCardLuhn(rawInput: string): boolean {
  const digits = rawInput.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function detectCardBrand(
  rawInput: string
): 'Visa' | 'Mastercard' | 'Amex' | 'Discover' {
  const digits = rawInput.replace(/\D/g, '');
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  if (/^(6011|65|64[4-9])/.test(digits)) return 'Discover';
  return 'Visa';
}

export function formatCardNumberDisplay(rawInput: string): string {
  const digits = rawInput.replace(/\D/g, '').slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function isValidExpiry(expMonth: number, expYear: number): boolean {
  if (!Number.isInteger(expMonth) || expMonth < 1 || expMonth > 12) return false;
  if (!Number.isInteger(expYear) || expYear < 2025 || expYear > 2045) return false;
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  if (expYear < y) return false;
  if (expYear === y && expMonth < m) return false;
  return true;
}

function advanceDueDate(current: string): string {
  const match = current.match(/^([A-Za-z]+)\s+(\d+),\s*(\d{4})$/);
  if (!match) return 'In 14 days';
  const parsed = new Date(`${match[1]} ${match[2]}, ${match[3]}`);
  if (Number.isNaN(parsed.getTime())) return 'In 14 days';
  parsed.setDate(parsed.getDate() + 14);
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

