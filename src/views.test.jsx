import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CartView, Orders, Shop, filterProducts } from './views.jsx';

const products = [
  { id: 1, sku: 'DELL-XPS13', name: 'XPS 13 Laptop', brand: 'Dell', category: 'Laptops', price: 999, stock: 14 },
  { id: 2, sku: 'HP-24MH', name: '24-inch Monitor', brand: 'HP', category: 'Monitors', price: 139, stock: 40 },
  { id: 3, sku: 'RAZ-BWV4', name: 'BlackWidow V4 Keyboard', brand: 'Razer', category: 'Keyboards', price: 139, stock: 0 }
];
const noop = () => {};

describe('views', () => {
  it('filters by category, brand and search text', () => {
    const base = { category: 'All', brands: [], query: '' };
    expect(filterProducts(products, base)).toHaveLength(3);
    expect(filterProducts(products, { ...base, category: 'Monitors' })).toHaveLength(1);
    expect(filterProducts(products, { ...base, brands: ['Dell', 'HP'] })).toHaveLength(2);
    expect(filterProducts(products, { ...base, query: 'blackwidow' })).toHaveLength(1);
  });

  it('renders the product grid with prices and a disabled button for sold-out items', () => {
    const html = renderToString(
      <Shop
        products={products}
        state={{ loading: false, error: '' }}
        filters={{ category: 'All', brands: [], query: '' }}
        onFilters={noop}
        onAdd={noop}
      />
    );
    expect(html).toContain('XPS 13 Laptop');
    expect(html).toContain('$999.00');
    expect(html).toContain('Out of stock');
    expect(html.replace(/<!-- -->/g, '')).toContain('3 results');
  });

  it('renders an empty cart message', () => {
    const html = renderToString(<CartView cart={[]} onSetQty={noop} onRemove={noop} onCheckout={noop} onContinue={noop} />);
    expect(html).toContain('Your cart is empty');
  });

  it('renders orders with totals', () => {
    const orders = [
      {
        id: 7,
        customerName: 'Maya Patel',
        status: 'PENDING',
        total: 1197,
        items: [{ productId: 1, name: 'XPS 13 Laptop', quantity: 1, unitPrice: 999 }]
      }
    ];
    const html = renderToString(<Orders orders={orders} state={{ loading: false, error: '' }} notice="" />);
    expect(html).toContain('Maya Patel');
    expect(html).toContain('$1,197.00');
  });
});
