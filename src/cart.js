// Pure cart helpers: no React and no network, so they are easy to test.

export function addItem(cart, product, qty = 1) {
  const existing = cart.find((l) => l.productId === product.id);
  if (existing) {
    return cart.map((l) =>
      l.productId === product.id ? { ...l, quantity: Math.min(l.quantity + qty, product.stock) } : l
    );
  }
  if (product.stock < 1) return cart;
  return [
    ...cart,
    {
      productId: product.id,
      sku: product.sku,
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: product.price,
      stock: product.stock,
      quantity: Math.min(qty, product.stock)
    }
  ];
}

export function removeItem(cart, productId) {
  return cart.filter((l) => l.productId !== productId);
}

export function setQuantity(cart, productId, quantity) {
  if (quantity < 1) return removeItem(cart, productId);
  return cart.map((l) => (l.productId === productId ? { ...l, quantity: Math.min(quantity, l.stock) } : l));
}

export function cartCount(cart) {
  return cart.reduce((n, l) => n + l.quantity, 0);
}

export function cartTotal(cart) {
  return Math.round(cart.reduce((sum, l) => sum + l.price * l.quantity, 0) * 100) / 100;
}

export function toOrderRequest(customerName, cart) {
  return {
    customerName: customerName.trim(),
    items: cart.map((l) => ({ productId: l.productId, quantity: l.quantity }))
  };
}

export function formatPrice(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}
