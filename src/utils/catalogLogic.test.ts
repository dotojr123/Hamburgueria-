import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BURGERS,
  MENU_ADDONS,
  calculateItemUnitPrice,
  calculateCartSummary,
  filterMenuItems,
  validateCheckoutForm,
  validateCateringInquiry,
  formatBRL,
} from './catalogLogic';
import type { CartItem } from '../types';

test('calculateItemUnitPrice adjusts for patty counts and add-ons in BRL', () => {
  const base = 39.0;
  assert.equal(calculateItemUnitPrice(base, { pattyCount: 'Single' }), 31.0);
  assert.equal(calculateItemUnitPrice(base, { pattyCount: 'Double' }), 39.0);
  assert.equal(
    calculateItemUnitPrice(base, {
      pattyCount: 'Triple',
      addons: [MENU_ADDONS[0], MENU_ADDONS[1]],
    }),
    65.5
  );
  assert.equal(formatBRL(39), 'R$ 39,00');
});

test('calculateCartSummary computes subtotal, EMBER10 discount, tax, and free delivery threshold', () => {
  const items: CartItem[] = [
    {
      cartKey: 'c1',
      itemId: 'burger-classic',
      slug: 'classic',
      name: 'Clássico Smash',
      category: 'burgers',
      image: '',
      basePrice: 39.0,
      quantity: 2,
      addons: [],
    },
  ];

  // Subtotal = 78.00 (< 90 free delivery threshold)
  const summaryPickup = calculateCartSummary(items, 'pickup', '');
  assert.equal(summaryPickup.itemCount, 2);
  assert.equal(summaryPickup.subtotal, 78);
  assert.equal(summaryPickup.deliveryFee, 0);
  assert.equal(summaryPickup.freeDeliveryRemaining, 12);

  const summaryDelivery = calculateCartSummary(items, 'delivery', 'EMBER10');
  assert.equal(summaryDelivery.discount, 7.8);
  assert.equal(summaryDelivery.deliveryFee, 12.0);
  // discounted = 70.20, tax = 70.2 * 0.05 = 3.51, total = 70.20 + 3.51 + 12.00 = 85.71
  assert.equal(summaryDelivery.tax, 3.51);
  assert.equal(summaryDelivery.total, 85.71);
});

test('filterMenuItems filters by pt-BR dietTag and sorts by price', () => {
  const beef = filterMenuItems(BURGERS, 'Duplo Bovino', 'price-desc');
  assert.equal(beef.length, 3);
  assert.equal(beef[0].slug, 'truffle');
  assert.equal(beef[2].slug, 'classic');
});

test('validateCheckoutForm enforces required customer and delivery fields in pt-BR', () => {
  const invalid = validateCheckoutForm({
    customerName: 'A',
    customerEmail: 'bad-email',
    customerPhone: '123',
    fulfillment: 'delivery',
    deliveryAddress: '',
  });
  assert.ok(invalid.customerName);
  assert.ok(invalid.customerEmail);
  assert.ok(invalid.customerPhone);
  assert.ok(invalid.deliveryAddress);

  const validPickup = validateCheckoutForm({
    customerName: 'Roberto Oliveira',
    customerEmail: 'roberto@iagencia.studio',
    customerPhone: '11999990199',
    fulfillment: 'pickup',
    deliveryAddress: '',
  });
  assert.deepEqual(validPickup, {});
});

test('validateCateringInquiry enforces minimum 10 guests', () => {
  const bad = validateCateringInquiry({
    name: '',
    email: 'invalid',
    guests: '5',
    eventDate: '',
    message: '',
  });
  assert.ok(bad.name);
  assert.ok(bad.email);
  assert.ok(bad.guests);
  assert.ok(bad.eventDate);
});
