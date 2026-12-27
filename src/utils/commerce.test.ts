import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSubtotal,
  calculateCartTotals,
  calculateLayawaySchedule,
  applyLayawayPayment,
  getMemberTier,
  isValidEmailFormat,
  isValidCardLuhn,
  detectCardBrand,
  formatCardNumberDisplay,
  isValidExpiry,
} from './commerce';
import type { CartItem, LayawayPlan } from '../types';

const sampleCart: CartItem[] = [
  {
    productId: 'candle-cedar',
    variantId: 'forest',
    title: 'Cedar & Fig Stoneware Candle',
    variantName: 'Forest Glaze',
    unitPrice: 68,
    quantity: 2,
    image: '/candle.jpg',
  },
  {
    productId: 'parfum-amber',
    variantId: '100ml',
    title: 'Whitmins No. 04 Eau de Parfum',
    variantName: '100ml',
    unitPrice: 145,
    quantity: 1,
    image: '/parfum.jpg',
  },
];

test('calculateSubtotal sums unit price times quantity', () => {
  assert.equal(calculateSubtotal(sampleCart), 281);
  assert.equal(calculateSubtotal([]), 0);
});

test('calculateCartTotals applies voucher, free shipping, and plan multiplier', () => {
  const classic = calculateCartTotals(sampleCart, 25, 'classic');
  assert.equal(classic.subtotal, 281);
  assert.equal(classic.discount, 25);
  assert.equal(classic.shipping, 0);
  assert.equal(classic.total, 256);
  assert.equal(classic.pointsEarned, 2560);

  const patron = calculateCartTotals(sampleCart, 25, 'patron');
  assert.equal(patron.pointsEarned, 5120);

  const smallCart = calculateCartTotals([sampleCart[0]], 100, 'classic');
  assert.equal(smallCart.discount, 100);
  assert.equal(smallCart.shipping, 12);
  assert.equal(smallCart.total, 48);
});

test('calculateLayawaySchedule splits balance accurately with rounding correction', () => {
  const sched = calculateLayawaySchedule(200, 4, 0.25);
  assert.equal(sched.deposit, 50);
  assert.equal(sched.remainingAfterDeposit, 150);
  const sum = sched.deposit + sched.installmentAmount * 3 + sched.finalInstallmentAmount;
  assert.equal(Math.round(sum * 100) / 100, 200);
});

test('applyLayawayPayment advances installments and marks plan completed at zero', () => {
  const active: LayawayPlan = {
    id: 'lay-1',
    ownerId: 'u1',
    productId: 'leather-tote',
    productTitle: 'Saddle Leather Day Tote',
    variantName: 'Cognac',
    totalAmount: 300,
    depositPaid: 75,
    amountPaid: 225,
    remainingBalance: 75,
    installmentCount: 4,
    installmentsPaid: 3,
    nextDueDate: 'Jan 15, 2027',
    status: 'active',
  };

  const completed = applyLayawayPayment(active, 75);
  assert.equal(completed.status, 'completed');
  assert.equal(completed.remainingBalance, 0);
  assert.equal(completed.installmentsPaid, 4);
  assert.throws(() => applyLayawayPayment(completed, 10));
});

test('getMemberTier assigns correct tiers and progress', () => {
  assert.equal(getMemberTier(250).name, 'House Member');
  assert.equal(getMemberTier(1200).name, 'Silver Circle');
  assert.equal(getMemberTier(3000).name, 'Atelier Patron');
  assert.equal(getMemberTier(3000).nextThreshold, null);
});

test('isValidEmailFormat validates addresses strictly', () => {
  assert.equal(isValidEmailFormat('member@whitmins.com'), true);
  assert.equal(isValidEmailFormat('not-an-email'), false);
  assert.equal(isValidEmailFormat('missing@domain'), false);
});

test('card Luhn, brand detection, formatting, and expiry validation work reliably', () => {
  assert.equal(isValidCardLuhn('4242 4242 4242 4242'), true);
  assert.equal(isValidCardLuhn('4242 4242 4242 4241'), false);
  assert.equal(isValidCardLuhn('1234'), false);
  assert.equal(detectCardBrand('4242424242424242'), 'Visa');
  assert.equal(detectCardBrand('5555555555554444'), 'Mastercard');
  assert.equal(detectCardBrand('378282246310005'), 'Amex');
  assert.equal(detectCardBrand('6011111111111117'), 'Discover');
  assert.equal(formatCardNumberDisplay('4242424242424242'), '4242 4242 4242 4242');
  assert.equal(isValidExpiry(12, 2030), true);
  assert.equal(isValidExpiry(1, 2024), false);
});

