import ProductArt from './art.jsx';
import { cartCount, cartTotal, formatPrice } from './cart.js';

export function Header({ view, cartQty, query, onQuery, onNavigate }) {
  return (
    <header className="header">
      <div className="header-top">
        <button className="brand" onClick={() => onNavigate('shop')}>
          <span className="logo" aria-hidden="true">→</span> OrderFlow
        </button>
        <label className="search">
          <span className="sr-only">Search electronics</span>
          <input
            type="search"
            placeholder="Search laptops, phones, monitors, consoles"
            value={query}
            onChange={(e) => {
              onQuery(e.target.value);
              onNavigate('shop');
            }}
          />
        </label>
        <nav aria-label="Account" className="nav">
          <button className={view === 'orders' ? 'navlink active' : 'navlink'} onClick={() => onNavigate('orders')}>
            Orders
          </button>
          <button className={view === 'cart' ? 'navlink active' : 'navlink'} onClick={() => onNavigate('cart')}>
            Cart ({cartQty})
          </button>
        </nav>
      </div>
    </header>
  );
}

export function StockChip({ stock }) {
  if (stock < 1) return <span className="chip chip-out">Out of stock</span>;
  if (stock <= 5) return <span className="chip chip-low">Only {stock} left</span>;
  return <span className="chip chip-in">In stock</span>;
}

function unique(list) {
  return [...new Set(list)].sort();
}

export function filterProducts(products, filters) {
  const q = filters.query.trim().toLowerCase();
  return products.filter(
    (p) =>
      (filters.category === 'All' || p.category === filters.category) &&
      (filters.brands.length === 0 || filters.brands.includes(p.brand)) &&
      (q === '' || `${p.brand} ${p.name}`.toLowerCase().includes(q))
  );
}

export function Shop({ products, state, filters, onFilters, onAdd }) {
  const categories = ['All', ...unique(products.map((p) => p.category))];
  const brands = unique(products.map((p) => p.brand));
  const shown = filterProducts(products, filters);

  function toggleBrand(brand) {
    const brandsNow = filters.brands.includes(brand)
      ? filters.brands.filter((b) => b !== brand)
      : [...filters.brands, brand];
    onFilters({ ...filters, brands: brandsNow });
  }

  return (
    <div className="shop">
      <aside className="card filters" aria-label="Filters">
        <fieldset>
          <legend>Category</legend>
          {categories.map((c) => (
            <label key={c} className="check">
              <input
                type="radio"
                name="category"
                checked={filters.category === c}
                onChange={() => onFilters({ ...filters, category: c })}
              />
              {c}
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Brand</legend>
          {brands.map((b) => (
            <label key={b} className="check">
              <input type="checkbox" checked={filters.brands.includes(b)} onChange={() => toggleBrand(b)} />
              {b}
            </label>
          ))}
        </fieldset>
      </aside>
      <section aria-label="Results" className="results">
        <h1>Electronics</h1>
        {state.loading && <p className="muted">Loading products…</p>}
        {state.error && <p className="banner banner-error" role="alert">{state.error}</p>}
        {!state.loading && !state.error && <p className="muted">{shown.length} results</p>}
        <div className="grid">
          {shown.map((p) => (
            <article key={p.id} className="card product">
              <div className="art-box">
                <ProductArt product={p} />
              </div>
              <div className="muted strong">{p.brand}</div>
              <h2>{p.name}</h2>
              <StockChip stock={p.stock} />
              <div className="price">{formatPrice(p.price)}</div>
              <button className="btn btn-amber" disabled={p.stock < 1} onClick={() => onAdd(p)}>
                {p.stock < 1 ? 'Unavailable' : 'Add to cart'}
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export function CartView({ cart, onSetQty, onRemove, onCheckout, onContinue }) {
  if (cart.length === 0) {
    return (
      <section className="card">
        <h1>Your cart is empty</h1>
        <button className="btn btn-amber" onClick={onContinue}>Continue shopping</button>
      </section>
    );
  }
  return (
    <div className="two-col">
      <section className="card" aria-label="Cart items">
        <h1>Shopping cart</h1>
        {cart.map((l) => (
          <div key={l.productId} className="line">
            <div className="line-art">
              <ProductArt product={l} />
            </div>
            <div className="line-info">
              <div className="muted strong">{l.brand}</div>
              <h2>{l.name}</h2>
              <div className="qty">
                <button className="btn btn-small" aria-label={`Decrease quantity of ${l.name}`} onClick={() => onSetQty(l.productId, l.quantity - 1)}>−</button>
                <span aria-live="polite">{l.quantity}</span>
                <button className="btn btn-small" aria-label={`Increase quantity of ${l.name}`} onClick={() => onSetQty(l.productId, l.quantity + 1)} disabled={l.quantity >= l.stock}>+</button>
                <button className="linkbtn" onClick={() => onRemove(l.productId)}>Delete</button>
              </div>
            </div>
            <div className="price">{formatPrice(l.price * l.quantity)}</div>
          </div>
        ))}
        <div className="subtotal">Subtotal ({cartCount(cart)} items): <strong>{formatPrice(cartTotal(cart))}</strong></div>
      </section>
      <aside className="card summary" aria-label="Summary">
        <div>Subtotal ({cartCount(cart)} items): <strong>{formatPrice(cartTotal(cart))}</strong></div>
        <button className="btn btn-amber" onClick={onCheckout}>Proceed to checkout</button>
      </aside>
    </div>
  );
}

export function Checkout({ cart, customerName, onName, onPlace, placing, error }) {
  const canPlace = customerName.trim().length > 0 && cart.length > 0 && !placing;
  return (
    <div className="two-col">
      <section className="card" aria-label="Checkout">
        <h1>Checkout</h1>
        <label className="field">
          Full name
          <input type="text" value={customerName} maxLength={120} onChange={(e) => onName(e.target.value)} />
        </label>
        <h2>Review items</h2>
        {cart.map((l) => (
          <div key={l.productId} className="line compact">
            <div className="line-art small"><ProductArt product={l} /></div>
            <div className="line-info">{l.brand} {l.name} × {l.quantity}</div>
            <div className="price">{formatPrice(l.price * l.quantity)}</div>
          </div>
        ))}
        <p className="muted">Prices and stock are confirmed with the catalog when you place the order.</p>
      </section>
      <aside className="card summary" aria-label="Order summary">
        <h2>Order summary</h2>
        <div className="row"><span>Items ({cartCount(cart)})</span><span>{formatPrice(cartTotal(cart))}</span></div>
        <div className="row"><span>Delivery</span><span>Free</span></div>
        <div className="row total"><span>Order total</span><span>{formatPrice(cartTotal(cart))}</span></div>
        {error && <p className="banner banner-error" role="alert">{error}</p>}
        <button className="btn btn-amber" disabled={!canPlace} onClick={onPlace}>
          {placing ? 'Placing order…' : 'Place your order'}
        </button>
        <p className="muted">Demo checkout: no payment is taken.</p>
      </aside>
    </div>
  );
}

export function Orders({ orders, state, notice }) {
  return (
    <section aria-label="Orders">
      <h1>Your orders</h1>
      {notice && <p className="banner banner-ok" role="status">{notice}</p>}
      {state.loading && <p className="muted">Loading orders…</p>}
      {state.error && <p className="banner banner-error" role="alert">{state.error}</p>}
      {!state.loading && !state.error && orders.length === 0 && <p className="muted">No orders yet.</p>}
      {orders.map((o) => (
        <article key={o.id} className="card order">
          <div className="order-head">
            <div><div className="muted">ORDER #</div><strong>{o.id}</strong></div>
            <div><div className="muted">CUSTOMER</div><strong>{o.customerName}</strong></div>
            <div><div className="muted">TOTAL</div><strong>{formatPrice(o.total)}</strong></div>
            <span className="chip chip-low">{o.status}</span>
          </div>
          <ul>
            {o.items.map((i) => (
              <li key={`${o.id}-${i.productId}`}>{i.name} × {i.quantity} — {formatPrice(i.unitPrice * i.quantity)}</li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
