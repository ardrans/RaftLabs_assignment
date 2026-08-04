import { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext(null);

// ─── Helpers ───────────────────────────────────────────────────
const calculateTotal = items =>
  parseFloat(items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2));

const calculateItemCount = items =>
  items.reduce((sum, i) => sum + i.quantity, 0);

// ─── Reducer ───────────────────────────────────────────────────
function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.items.find(i => i.id === action.payload.id);
      const items = existing
        ? state.items.map(i =>
            i.id === action.payload.id ? { ...i, quantity: i.quantity + 1 } : i
          )
        : [...state.items, { ...action.payload, quantity: 1 }];
      return {
        ...state,
        items,
        total: calculateTotal(items),
        itemCount: calculateItemCount(items),
      };
    }
    case 'REMOVE_ITEM': {
      const items = state.items.filter(i => i.id !== action.payload);
      return {
        ...state,
        items,
        total: calculateTotal(items),
        itemCount: calculateItemCount(items),
      };
    }
    case 'UPDATE_QUANTITY': {
      const items = state.items
        .map(i =>
          i.id === action.payload.id ? { ...i, quantity: action.payload.quantity } : i
        )
        .filter(i => i.quantity > 0);
      return {
        ...state,
        items,
        total: calculateTotal(items),
        itemCount: calculateItemCount(items),
      };
    }
    case 'SET_ACTIVE_ORDER':
      return { ...state, activeOrderId: action.payload };
    case 'CLEAR_ACTIVE_ORDER':
      return { ...state, activeOrderId: null };
    case 'CLEAR_CART':
      return { ...state, items: [], total: 0, itemCount: 0 };
    case 'TOGGLE_CART':
      return { ...state, isCartOpen: !state.isCartOpen };
    case 'OPEN_CART':
      return { ...state, isCartOpen: true };
    case 'CLOSE_CART':
      return { ...state, isCartOpen: false };
    default:
      return state;
  }
}

// ─── Initial State ─────────────────────────────────────────────
const initialState = {
  items: [],
  total: 0,
  itemCount: 0,
  isCartOpen: false,
  activeOrderId: null,
};

// ─── Provider ──────────────────────────────────────────────────
export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(
    cartReducer,
    initialState,
    initial => {
      // Lazily load cart and active order from localStorage on first render
      try {
        const savedCart = localStorage.getItem('food_delivery_cart');
        const activeOrder = localStorage.getItem('food_delivery_active_order');
        let parsed = {};
        if (savedCart) {
          parsed = JSON.parse(savedCart);
        }
        return {
          ...initial,
          items: parsed.items || [],
          total: parsed.total || 0,
          itemCount: parsed.itemCount || 0,
          activeOrderId: activeOrder || null,
        };
      } catch {
        // localStorage not available or corrupt — fall through to initial
      }
      return initial;
    }
  );

  // Sync cart to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem(
        'food_delivery_cart',
        JSON.stringify({ items: state.items, total: state.total, itemCount: state.itemCount })
      );
    } catch {
      // ignore write errors
    }
  }, [state.items, state.total, state.itemCount]);

  // Sync active order to localStorage
  useEffect(() => {
    try {
      if (state.activeOrderId) {
        localStorage.setItem('food_delivery_active_order', state.activeOrderId);
      } else {
        localStorage.removeItem('food_delivery_active_order');
      }
    } catch {
      // ignore write errors
    }
  }, [state.activeOrderId]);

  const addItem = item => dispatch({ type: 'ADD_ITEM', payload: item });
  const removeItem = id => dispatch({ type: 'REMOVE_ITEM', payload: id });
  const updateQuantity = (id, quantity) =>
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
  const clearCart = () => dispatch({ type: 'CLEAR_CART' });
  const toggleCart = () => dispatch({ type: 'TOGGLE_CART' });
  const openCart = () => dispatch({ type: 'OPEN_CART' });
  const closeCart = () => dispatch({ type: 'CLOSE_CART' });
  const setActiveOrder = orderId => dispatch({ type: 'SET_ACTIVE_ORDER', payload: orderId });
  const clearActiveOrder = () => dispatch({ type: 'CLEAR_ACTIVE_ORDER' });

  return (
    <CartContext.Provider
      value={{
        ...state,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        toggleCart,
        openCart,
        closeCart,
        setActiveOrder,
        clearActiveOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ─── Hook ──────────────────────────────────────────────────────
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}

export default CartContext;
