export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function messageFor(status) {
  if (status === 400) return 'One of the products in your cart no longer exists.';
  if (status === 409) return 'Not enough stock for one of the items in your cart.';
  if (status === 503) return 'The catalog is temporarily unavailable. Please try again shortly.';
  return 'Something went wrong. Please try again.';
}

async function request(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Please try again.');
  }
  if (!response.ok) {
    throw new ApiError(response.status, messageFor(response.status));
  }
  return response.json();
}

export const fetchProducts = () => request('/api/catalog/products');

export const fetchOrders = () => request('/api/orders');

export const createOrder = (order) =>
  request('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order)
  });
