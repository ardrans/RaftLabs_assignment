import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';

export default function Navbar() {
  const { itemCount, toggleCart, activeOrderId } = useCart();

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        {/* Logo */}
        <Link to="/" className="navbar-logo" aria-label="FoodFlow Home">
          <span className="logo-icon">🍔</span>
          <span className="logo-text">FoodFlows</span>
        </Link>

        <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {activeOrderId && (
            <Link
              to={`/orders/${activeOrderId}`}
              className="active-order-link badge badge-accent animate-pulse"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', textDecoration: 'none' }}
              id="active-order-nav-link"
            >
              🛵 Track Active Order
            </Link>
          )}

          {/* Cart Button */}
          <button
            className="cart-btn"
            onClick={toggleCart}
            aria-label={`Open cart, ${itemCount} items`}
            id="cart-toggle-btn"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span className="cart-btn-label">Cart</span>
            {itemCount > 0 && (
              <span className="cart-badge animate-bounce-in" aria-live="polite">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 100;
          height: 64px;
          background: rgba(13, 17, 27, 0.85);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid hsl(var(--color-border));
          box-shadow: 0 4px 24px rgba(0,0,0,0.3);
        }
        .navbar-inner {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          text-decoration: none;
          color: hsl(var(--color-text));
          transition: opacity var(--transition-fast);
        }
        .navbar-logo:hover { opacity: 0.85; }
        .logo-icon { font-size: 1.6rem; line-height: 1; }
        .logo-text {
          font-family: 'Poppins', sans-serif;
          font-size: 1.35rem;
          font-weight: 800;
          background: linear-gradient(135deg, hsl(var(--color-primary)), hsl(var(--color-accent)));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -0.02em;
        }
        .cart-btn {
          position: relative;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: hsl(var(--color-surface-2));
          border: 1px solid hsl(var(--color-border));
          border-radius: var(--radius-lg);
          color: hsl(var(--color-text));
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all var(--transition-base);
        }
        .cart-btn:hover {
          background: hsl(var(--color-primary));
          border-color: transparent;
          transform: translateY(-1px);
          box-shadow: 0 4px 14px rgba(91,127,255,0.4);
        }
        .cart-btn-label { display: none; }
        @media (min-width: 480px) { .cart-btn-label { display: inline; } }
        .cart-badge {
          position: absolute;
          top: -8px;
          right: -8px;
          min-width: 20px;
          height: 20px;
          padding: 0 5px;
          background: hsl(var(--color-accent));
          color: white;
          border-radius: 9999px;
          font-size: 0.7rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid hsl(var(--color-bg));
        }
      `}</style>
    </nav>
  );
}
