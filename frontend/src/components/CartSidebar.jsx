import { useCart } from '../hooks/useCart';
import CartItem from './CartItem';
import { useNavigate } from 'react-router-dom';

export default function CartSidebar() {
  const { items, total, itemCount, isCartOpen, closeCart, clearCart } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <>
      {/* Overlay */}
      {isCartOpen && (
        <div
          className="cart-overlay"
          onClick={closeCart}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`cart-sidebar ${isCartOpen ? 'cart-sidebar--open' : ''}`}
        aria-label="Shopping cart"
        role="complementary"
        id="cart-sidebar"
      >
        {/* Header */}
        <div className="cart-header">
          <div>
            <h2 className="cart-title">Your Cart</h2>
            {itemCount > 0 && (
              <p className="cart-subtitle">{itemCount} item{itemCount !== 1 ? 's' : ''}</p>
            )}
          </div>
          <div className="cart-header-actions">
            {items.length > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={clearCart} aria-label="Clear cart">
                Clear
              </button>
            )}
            <button
              className="cart-close-btn"
              onClick={closeCart}
              aria-label="Close cart"
              id="cart-close-btn"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Items */}
        <div className="cart-items">
          {items.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon">🛒</div>
              <p className="cart-empty-title">Your cart is empty</p>
              <p className="cart-empty-sub">Add items from the menu to get started</p>
              <button className="btn btn-primary" onClick={closeCart} style={{ marginTop: '1rem' }}>
                Browse Menu
              </button>
            </div>
          ) : (
            <ul className="cart-list" aria-label="Cart items">
              {items.map(item => (
                <CartItem key={item.id} item={item} />
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total-row">
              <span className="cart-total-label">Subtotal</span>
              <span className="cart-total-value">${total.toFixed(2)}</span>
            </div>
            <p className="cart-delivery-note">🚚 Free delivery on all orders</p>
            <button
              className="btn btn-primary btn-lg"
              onClick={handleCheckout}
              id="checkout-btn"
              style={{ width: '100%' }}
            >
              Proceed to Checkout →
            </button>
          </div>
        )}
      </aside>

      <style>{`
        .cart-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.6);
          backdrop-filter: blur(4px);
          z-index: 199;
          animation: fadeIn 200ms ease;
        }
        .cart-sidebar {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: min(420px, 100vw);
          background: hsl(var(--color-surface));
          border-left: 1px solid hsl(var(--color-border));
          z-index: 200;
          display: flex;
          flex-direction: column;
          transform: translateX(100%);
          transition: transform var(--transition-base);
          box-shadow: -8px 0 40px rgba(0,0,0,0.4);
        }
        .cart-sidebar--open { transform: translateX(0); }
        .cart-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid hsl(var(--color-border));
        }
        .cart-title { font-size: 1.3rem; font-weight: 800; }
        .cart-subtitle { font-size: 0.82rem; color: hsl(var(--color-text-muted)); margin-top: 2px; }
        .cart-header-actions { display: flex; align-items: center; gap: 0.5rem; }
        .cart-close-btn {
          width: 32px; height: 32px;
          border-radius: var(--radius-sm);
          background: hsl(var(--color-surface-2));
          border: 1px solid hsl(var(--color-border));
          color: hsl(var(--color-text-muted));
          cursor: pointer;
          font-size: 0.9rem;
          display: flex; align-items: center; justify-content: center;
          transition: all var(--transition-fast);
        }
        .cart-close-btn:hover { background: hsl(var(--color-error) / 0.2); color: hsl(var(--color-error)); }
        .cart-items { flex: 1; overflow-y: auto; padding: 1rem 1.5rem; }
        .cart-list { list-style: none; display: flex; flex-direction: column; gap: 1rem; }
        .cart-empty {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          height: 100%; padding: 3rem 1rem; text-align: center;
        }
        .cart-empty-icon { font-size: 4rem; margin-bottom: 1rem; opacity: 0.6; }
        .cart-empty-title { font-size: 1.1rem; font-weight: 700; color: hsl(var(--color-text)); }
        .cart-empty-sub { font-size: 0.85rem; color: hsl(var(--color-text-muted)); margin-top: 0.5rem; }
        .cart-footer {
          padding: 1.25rem 1.5rem;
          border-top: 1px solid hsl(var(--color-border));
          background: hsl(var(--color-surface-2));
          display: flex; flex-direction: column; gap: 0.75rem;
        }
        .cart-total-row { display: flex; justify-content: space-between; align-items: center; }
        .cart-total-label { font-size: 0.95rem; color: hsl(var(--color-text-muted)); }
        .cart-total-value { font-size: 1.4rem; font-weight: 800; color: hsl(var(--color-text)); }
        .cart-delivery-note { font-size: 0.78rem; color: hsl(var(--color-success)); text-align: center; }
      `}</style>
    </>
  );
}
