import { useCart } from '../hooks/useCart';

/**
 * CartItem — a single row inside the cart sidebar.
 */
export default function CartItem({ item }) {
  const { updateQuantity, removeItem } = useCart();

  const handleIncrease = () => updateQuantity(item.id, item.quantity + 1);
  const handleDecrease = () => {
    if (item.quantity === 1) removeItem(item.id);
    else updateQuantity(item.id, item.quantity - 1);
  };

  return (
    <li className="cart-item" data-testid="cart-item">
      {/* Thumbnail */}
      <div className="cart-item-thumb">
        <img src={item.imageUrl} alt={item.name} />
      </div>

      {/* Details */}
      <div className="cart-item-details">
        <p className="cart-item-name">{item.name}</p>
        <p className="cart-item-price">${item.price.toFixed(2)} each</p>
        <p className="cart-item-subtotal">
          Subtotal: <strong>${(item.price * item.quantity).toFixed(2)}</strong>
        </p>
      </div>

      {/* Controls */}
      <div className="cart-item-controls">
        <div className="ci-qty" role="group" aria-label={`Quantity for ${item.name}`}>
          <button
            className="ci-btn"
            onClick={handleDecrease}
            aria-label={item.quantity === 1 ? `Remove ${item.name}` : 'Decrease quantity'}
          >
            {item.quantity === 1 ? '🗑' : '−'}
          </button>
          <span className="ci-qty-val" data-testid="cart-item-quantity">{item.quantity}</span>
          <button
            className="ci-btn"
            onClick={handleIncrease}
            aria-label="Increase quantity"
          >+</button>
        </div>
      </div>

      <style>{`
        .cart-item {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 0.875rem;
          background: hsl(var(--color-surface-2));
          border: 1px solid hsl(var(--color-border));
          border-radius: var(--radius-md);
          transition: border-color var(--transition-fast);
        }
        .cart-item:hover { border-color: hsl(var(--color-primary) / 0.3); }
        .cart-item-thumb {
          width: 56px; height: 56px;
          border-radius: var(--radius-md);
          overflow: hidden; flex-shrink: 0;
        }
        .cart-item-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .cart-item-details { flex: 1; min-width: 0; }
        .cart-item-name {
          font-size: 0.9rem; font-weight: 600;
          color: hsl(var(--color-text));
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .cart-item-price { font-size: 0.75rem; color: hsl(var(--color-text-muted)); margin-top: 2px; }
        .cart-item-subtotal { font-size: 0.78rem; color: hsl(var(--color-accent)); margin-top: 3px; }
        .cart-item-controls { display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; }
        .ci-qty {
          display: flex; align-items: center; gap: 4px;
          background: hsl(var(--color-surface));
          border: 1px solid hsl(var(--color-border));
          border-radius: var(--radius-sm); padding: 3px;
        }
        .ci-btn {
          width: 26px; height: 26px;
          border-radius: 4px;
          background: hsl(var(--color-surface-2));
          border: none; color: hsl(var(--color-text));
          font-size: 0.85rem; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all var(--transition-fast);
        }
        .ci-btn:hover { background: hsl(var(--color-primary)); color: white; }
        .ci-qty-val {
          font-size: 0.85rem; font-weight: 700;
          color: hsl(var(--color-text));
          min-width: 1.25rem; text-align: center;
        }
      `}</style>
    </li>
  );
}
