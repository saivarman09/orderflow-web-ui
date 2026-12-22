import { describe, expect, it } from 'vitest';
import { addItem, cartCount, cartTotal, formatPrice, removeItem, setQuantity, toOrderRequest } from './cart.js';

const laptop = { id: 1, sku: 'DELL-XPS13', name: 'XPS 13 Laptop', brand: 'Dell', category: 'Laptops', price: 999, stock: 3 };
const mouse = { id: 10, sku: 'LOGI-MXM3S', name: 'MX Master 3S Mouse', brand: 'Logitech', category: 'Mice', price: 99, stock: 50 };
const soldOut = { id: 11, sku: 'RAZ-BWV4', name: 'BlackWidow V4 Keyboard', brand: 'Razer', category: 'Keyboards', price: 139, stock: 0 };

describe('cart', () => {
  it('adds a product and increases quantity on repeat adds', () => {
    let cart = addItem([], laptop);
    cart = addItem(cart, laptop);
    expect(cart).toHaveLength(1);
    expect(cart[0].quantity).toBe(2);
  });

  it('never goes above the available stock', () => {
    let cart = [];
    for (let i = 0; i < 10; i++) cart = addItem(cart, laptop);
    expect(cart[0].quantity).toBe(3);
  });

  it('ignores products that are out of stock', () => {
    expect(addItem([], soldOut)).toEqual([]);
  });

  it('calculates count and total', () => {
    let cart = addItem([], laptop);
    cart = addItem(cart, mouse, 2);
    expect(cartCount(cart)).toBe(3);
    expect(cartTotal(cart)).toBe(1197);
  });

  it('sets quantity, and removes a line when quantity drops below 1', () => {
    let cart = addItem([], mouse, 2);
    cart = setQuantity(cart, 10, 5);
    expect(cart[0].quantity).toBe(5);
    expect(setQuantity(cart, 10, 0)).toEqual([]);
    expect(removeItem(cart, 10)).toEqual([]);
  });

  it('builds the order request the order service expects', () => {
    const cart = addItem(addItem([], laptop), mouse, 2);
    expect(toOrderRequest('  Maya Patel ', cart)).toEqual({
      customerName: 'Maya Patel',
      items: [
        { productId: 1, quantity: 1 },
        { productId: 10, quantity: 2 }
      ]
    });
  });

  it('formats prices as US dollars', () => {
    expect(formatPrice(1197)).toBe('$1,197.00');
  });
});
