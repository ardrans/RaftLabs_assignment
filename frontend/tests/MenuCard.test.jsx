import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import MenuCard from '../src/components/MenuCard';
import { CartProvider } from '../src/context/CartContext';

const mockItem = {
  id: '123e4567-e89b-12d3-a456-426614174000',
  name: 'Cheesy Margherita Pizza',
  description: 'Fresh basil, mozzarella, and San Marzano tomato sauce.',
  price: 12.99,
  imageUrl: 'https://images.unsplash.com/photo-1604068549290',
  category: 'Pizza',
};

const renderWithCart = (ui) => {
  return render(<CartProvider>{ui}</CartProvider>);
};

describe('MenuCard Component', () => {
  test('renders item title, description, category badge, and formatted price', () => {
    renderWithCart(<MenuCard item={mockItem} />);

    expect(screen.getByText('Cheesy Margherita Pizza')).toBeInTheDocument();
    expect(screen.getByText('Fresh basil, mozzarella, and San Marzano tomato sauce.')).toBeInTheDocument();
    expect(screen.getByText('Pizza')).toBeInTheDocument();
    expect(screen.getByText('$12.99')).toBeInTheDocument();
  });

  test('renders "Add to Cart" button when item is not in cart', () => {
    renderWithCart(<MenuCard item={mockItem} />);

    const addButton = screen.getByRole('button', { name: /Add Cheesy Margherita Pizza to cart/i });
    expect(addButton).toBeInTheDocument();
  });

  test('clicking "Add to Cart" changes button to quantity controls with initial quantity 1', async () => {
    const user = userEvent.setup();
    renderWithCart(<MenuCard item={mockItem} />);

    const addButton = screen.getByRole('button', { name: /Add Cheesy Margherita Pizza to cart/i });
    await user.click(addButton);

    expect(screen.getByTestId('quantity-display')).toHaveTextContent('1');
    expect(screen.getByRole('button', { name: /Increase quantity/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Decrease quantity/i })).toBeInTheDocument();
  });

  test('clicking "+" increases quantity and "-" decreases quantity', async () => {
    const user = userEvent.setup();
    renderWithCart(<MenuCard item={mockItem} />);

    const addButton = screen.getByRole('button', { name: /Add Cheesy Margherita Pizza to cart/i });
    await user.click(addButton);

    const increaseBtn = screen.getByRole('button', { name: /Increase quantity/i });
    await user.click(increaseBtn);
    expect(screen.getByTestId('quantity-display')).toHaveTextContent('2');

    const decreaseBtn = screen.getByRole('button', { name: /Decrease quantity/i });
    await user.click(decreaseBtn);
    expect(screen.getByTestId('quantity-display')).toHaveTextContent('1');
  });
});
