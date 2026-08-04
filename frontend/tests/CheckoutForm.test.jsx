import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import CheckoutPage from '../src/pages/CheckoutPage';
import { CartProvider } from '../src/context/CartContext';
import axiosClient from '../src/api/axiosClient';

vi.mock('../src/api/axiosClient', () => ({
  default: {
    post: vi.fn(),
  },
}));

const mockCartState = {
  items: [
    {
      id: '123e4567-e89b-12d3-a456-426614174000',
      name: 'Margherita Pizza',
      price: 12.99,
      quantity: 2,
      imageUrl: 'http://test.com/pizza.jpg',
    },
  ],
  total: 25.98,
  itemCount: 2,
};

const renderCheckout = () => {
  localStorage.setItem('food_delivery_cart', JSON.stringify(mockCartState));

  return render(
    <CartProvider>
      <MemoryRouter>
        <CheckoutPage />
      </MemoryRouter>
    </CartProvider>
  );
};

describe('CheckoutPage Component Validation & Submission', () => {
  test('renders checkout form fields and order summary', () => {
    renderCheckout();

    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Delivery Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Phone Number/i)).toBeInTheDocument();
    expect(screen.getByText('Margherita Pizza')).toBeInTheDocument();
    expect(screen.getByText(/Total Amount/i)).toBeInTheDocument();
  });

  test('shows inline validation errors when submitting empty form', async () => {
    const user = userEvent.setup();
    renderCheckout();

    const submitBtn = screen.getByRole('button', { name: /Place Order/i });
    await user.click(submitBtn);

    expect(screen.getByText(/Name must be at least 2 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/Delivery address must be at least 5 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/Valid phone number/i)).toBeInTheDocument();
    expect(axiosClient.post).not.toHaveBeenCalled();
  });

  test('submits form with correct payload when input is valid', async () => {
    const user = userEvent.setup();
    axiosClient.post.mockResolvedValueOnce({
      data: {
        data: { id: 'order-999', status: 'ORDER_RECEIVED' },
      },
    });

    renderCheckout();

    await user.type(screen.getByLabelText(/Full Name/i), 'Jane Doe');
    await user.type(screen.getByLabelText(/Delivery Address/i), '456 Elm St, Brooklyn, NY');
    await user.type(screen.getByLabelText(/Phone Number/i), '+15559876543');

    const submitBtn = screen.getByRole('button', { name: /Place Order/i });
    await user.click(submitBtn);

    expect(axiosClient.post).toHaveBeenCalledWith('/orders', {
      customerName: 'Jane Doe',
      address: '456 Elm St, Brooklyn, NY',
      phone: '+15559876543',
      items: [
        {
          menuItemId: '123e4567-e89b-12d3-a456-426614174000',
          quantity: 2,
        },
      ],
    });
  });
});
