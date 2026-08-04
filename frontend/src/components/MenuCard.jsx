import { useCart } from '../hooks/useCart';

/**
 * MenuCard — displays a single food item with "Add to Cart" or quantity controls.
 */
export default function MenuCard({ item }) {
  const { items, addItem, updateQuantity, removeItem } = useCart();
  const cartItem = items.find(i => i.id === item.id);
  const quantity = cartItem?.quantity || 0;

  const handleAdd = () => addItem(item);
  const handleIncrease = () => updateQuantity(item.id, quantity + 1);
  const handleDecrease = () => {
    if (quantity === 1) removeItem(item.id);
    else updateQuantity(item.id, quantity - 1);
  };

  return (
    <article className="menu-card animate-fade-in" data-testid="menu-card">
      {/* Image */}
      <div className="menu-card-img-wrap">
        <img
          src={item.imageUrl}
          alt={item.name}
          className="menu-card-img"
          loading="lazy"
          onError={e => {
            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80';
          }}
        />
        <span className="menu-card-category badge badge-primary">{item.category}</span>
      </div>

      {/* Body */}
      <div className="menu-card-body">
        <h3 className="menu-card-name">{item.name}</h3>
        <p className="menu-card-desc">{item.description}</p>
        <div className="menu-card-footer">
          <span className="menu-card-price">${item.price.toFixed(2)}</span>

          {quantity === 0 ? (
            <button
              className="btn btn-accent btn-sm"
              onClick={handleAdd}
              aria-label={`Add ${item.name} to cart`}
              id={`add-to-cart-${item.id}`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add to Cart
            </button>
          ) : (
            <div className="qty-controls" role="group" aria-label={`Quantity for ${item.name}`}>
              <button
                className="qty-btn"
                onClick={handleDecrease}
                aria-label="Decrease quantity"
                id={`decrease-${item.id}`}
              >−</button>
              <span className="qty-value" data-testid="quantity-display">{quantity}</span>
              <button
                className="qty-btn"
                onClick={handleIncrease}
                aria-label="Increase quantity"
                id={`increase-${item.id}`}
              >+</button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .menu-card {
          background: hsl(var(--color-surface));
          border: 1px solid hsl(var(--color-border));
          border-radius: var(--radius-xl);
          overflow: hidden;
          transition: all var(--transition-base);
          display: flex;
          flex-direction: column;
        }
        .menu-card:hover {
          transform: translateY(-4px);
          border-color: hsl(var(--color-primary) / 0.4);
          box-shadow: 0 12px 40px rgba(0,0,0,0.4), var(--shadow-glow);
        }
        .menu-card-img-wrap {
          position: relative;
          height: 200px;
          overflow: hidden;
        }
        .menu-card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform var(--transition-slow);
        }
        .menu-card:hover .menu-card-img { transform: scale(1.05); }
        .menu-card-category {
          position: absolute;
          top: 0.75rem;
          left: 0.75rem;
        }
        .menu-card-body {
          padding: 1.25rem;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .menu-card-name {
          font-size: 1.05rem;
          font-weight: 700;
          color: hsl(var(--color-text));
          line-height: 1.3;
        }
        .menu-card-desc {
          font-size: 0.83rem;
          color: hsl(var(--color-text-muted));
          line-height: 1.5;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          flex: 1;
        }
        .menu-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 0.5rem;
          gap: 0.5rem;
        }
        .menu-card-price {
          font-size: 1.2rem;
          font-weight: 800;
          color: hsl(var(--color-accent));
          font-family: 'Poppins', sans-serif;
        }
        .qty-controls {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: hsl(var(--color-surface-2));
          border: 1px solid hsl(var(--color-border));
          border-radius: var(--radius-md);
          padding: 0.25rem;
        }
        .qty-btn {
          width: 30px;
          height: 30px;
          border-radius: var(--radius-sm);
          background: hsl(var(--color-primary));
          color: white;
          font-size: 1rem;
          font-weight: 700;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-fast);
          line-height: 1;
        }
        .qty-btn:hover { background: hsl(var(--color-primary-dark)); transform: scale(1.1); }
        .qty-value {
          font-size: 0.95rem;
          font-weight: 700;
          color: hsl(var(--color-text));
          min-width: 1.5rem;
          text-align: center;
        }
      `}</style>
    </article>
  );
}
