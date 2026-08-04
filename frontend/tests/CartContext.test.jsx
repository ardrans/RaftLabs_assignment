import { describe, test, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { CartProvider, useCart } from '../src/context/CartContext';

const TestComponent = () => {
  const { items, total, itemCount, addItem, removeItem, updateQuantity, clearCart } = useCart();
  return (
    <div>
      <span data-testid="item-count">{itemCount}</span>
      <span data-testid="total">{total}</span>
      <button
        onClick={() =>
          addItem({
            id: 'item-1',
            name: 'Test Pizza',
            price: 10.0,
            imageUrl: 'http://test.com/img.jpg',
          })
        }
      >
        Add Item
      </button>
      <button onClick={() => updateQuantity('item-1', 3)}>Set Qty 3</button>
      <button onClick={() => removeItem('item-1')}>Remove Item</button>
      <button onClick={clearCart}>Clear</button>

      <ul>
        {items.map(item => (
          <li key={item.id} data-testid={`item-${item.id}`}>
            {item.name} - {item.quantity} x ${item.price}
          </li>
        ))}
      </ul>
    </div>
  );
};

describe('CartContext State & Operations', () => {
  test('starts with empty cart', () => {
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    );

    expect(screen.getByTestId('item-count')).toHaveTextContent('0');
    expect(screen.getByTestId('total')).toHaveTextContent('0');
  });

  test('addItem increases itemCount and calculates total', async () => {
    const user = userEvent.setup();
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    );

    await user.click(screen.getByText('Add Item'));

    expect(screen.getByTestId('item-count')).toHaveTextContent('1');
    expect(screen.getByTestId('total')).toHaveTextContent('10');
    expect(screen.getByTestId('item-item-1')).toHaveTextContent('Test Pizza - 1 x $10');
  });

  test('updateQuantity updates itemCount and subtotal correctly', async () => {
    const user = userEvent.setup();
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    );

    await user.click(screen.getByText('Add Item'));
    await user.click(screen.getByText('Set Qty 3'));

    expect(screen.getByTestId('item-count')).toHaveTextContent('3');
    expect(screen.getByTestId('total')).toHaveTextContent('30');
  });

  test('removeItem removes item and resets total', async () => {
    const user = userEvent.setup();
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    );

    await user.click(screen.getByText('Add Item'));
    await user.click(screen.getByText('Remove Item'));

    expect(screen.getByTestId('item-count')).toHaveTextContent('0');
    expect(screen.getByTestId('total')).toHaveTextContent('0');
    expect(screen.queryByTestId('item-item-1')).not.toBeInTheDocument();
  });

  test('clearCart empties all items', async () => {
    const user = userEvent.setup();
    render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    );

    await user.click(screen.getByText('Add Item'));
    await user.click(screen.getByText('Clear'));

    expect(screen.getByTestId('item-count')).toHaveTextContent('0');
    expect(screen.getByTestId('total')).toHaveTextContent('0');
  });
});
