import { useEffect, useState } from 'react';
import { createOrder, fetchOrders, fetchProducts } from './api.js';
import { addItem, cartCount, removeItem, setQuantity, toOrderRequest } from './cart.js';
import { CartView, Checkout, Header, Orders, Shop } from './views.jsx';

const CART_KEY = 'orderflow.cart';

function loadCart() {
  try {
    return JSON.parse(window.localStorage.getItem(CART_KEY)) ?? [];
  } catch {
    return [];
  }
}

export default function App() {
  const [view, setView] = useState('shop');
  const [products, setProducts] = useState([]);
  const [productsState, setProductsState] = useState({ loading: true, error: '' });
  const [filters, setFilters] = useState({ category: 'All', brands: [], query: '' });
  const [cart, setCart] = useState(loadCart);
  const [customerName, setCustomerName] = useState('');
  const [placing, setPlacing] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [orders, setOrders] = useState([]);
  const [ordersState, setOrdersState] = useState({ loading: false, error: '' });
  const [notice, setNotice] = useState('');

  useEffect(() => {
    fetchProducts()
      .then((list) => {
        setProducts(list);
        setProductsState({ loading: false, error: '' });
      })
      .catch((e) => setProductsState({ loading: false, error: e.message }));
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Storage can be unavailable (private mode); the cart then lives only in memory.
    }
  }, [cart]);

  useEffect(() => {
    if (view !== 'orders') return;
    setOrdersState({ loading: true, error: '' });
    fetchOrders()
      .then((list) => {
        setOrders(list);
        setOrdersState({ loading: false, error: '' });
      })
      .catch((e) => setOrdersState({ loading: false, error: e.message }));
  }, [view]);

  function navigate(next) {
    setNotice('');
    setCheckoutError('');
    setView(next);
  }

  async function placeOrder() {
    setPlacing(true);
    setCheckoutError('');
    try {
      const order = await createOrder(toOrderRequest(customerName, cart));
      setCart([]);
      setView('orders');
      setNotice(`Order #${order.id} placed. Thank you, ${order.customerName}!`);
    } catch (e) {
      setCheckoutError(e.message);
    } finally {
      setPlacing(false);
    }
  }

  return (
    <>
      <Header
        view={view}
        cartQty={cartCount(cart)}
        query={filters.query}
        onQuery={(query) => setFilters((f) => ({ ...f, query }))}
        onNavigate={navigate}
      />
      <main className="page">
        {view === 'shop' && (
          <Shop
            products={products}
            state={productsState}
            filters={filters}
            onFilters={setFilters}
            onAdd={(p) => setCart((c) => addItem(c, p))}
          />
        )}
        {view === 'cart' && (
          <CartView
            cart={cart}
            onSetQty={(id, q) => setCart((c) => setQuantity(c, id, q))}
            onRemove={(id) => setCart((c) => removeItem(c, id))}
            onCheckout={() => navigate('checkout')}
            onContinue={() => navigate('shop')}
          />
        )}
        {view === 'checkout' && (
          <Checkout
            cart={cart}
            customerName={customerName}
            onName={setCustomerName}
            onPlace={placeOrder}
            placing={placing}
            error={checkoutError}
          />
        )}
        {view === 'orders' && <Orders orders={orders} state={ordersState} notice={notice} />}
      </main>
      <footer className="footer">OrderFlow demo shop · product images are stand-in illustrations</footer>
    </>
  );
}
