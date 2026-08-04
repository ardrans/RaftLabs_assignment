import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import axiosClient from '../api/axiosClient';

export default function CheckoutPage() {
  const { items, total, clearCart, setActiveOrder } = useCart();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    customerName: '',
    address: '',
    phone: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const validateForm = () => {
    const errs = {};
    if (!formData.customerName.trim() || formData.customerName.trim().length < 2) {
      errs.customerName = 'Name must be at least 2 characters';
    }
    if (!formData.address.trim() || formData.address.trim().length < 5) {
      errs.address = 'Delivery address must be at least 5 characters';
    }
    const phoneRegex = /^[+]?[\d\s\-().]{7,20}$/;
    if (!formData.phone.trim() || !phoneRegex.test(formData.phone.trim())) {
      errs.phone = 'Valid phone number (7-20 digits) is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      const payload = {
        customerName: formData.customerName.trim(),
        address: formData.address.trim(),
        phone: formData.phone.trim(),
        items: items.map(item => ({
          menuItemId: item.id,
          quantity: item.quantity,
        })),
      };

      const res = await axiosClient.post('/orders', payload);
      const createdOrder = res.data.data;

      setActiveOrder(createdOrder.id);
      clearCart();
      navigate(`/orders/${createdOrder.id}`);
    } catch (err) {
      setSubmitError(err.message || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="page container flex items-center justify-center">
        <div className="card p-8 text-center max-w-md w-full my-12">
          <div className="text-5xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold mb-2">Your Cart is Empty</h2>
          <p className="text-text-muted mb-6">You need to add items to your cart before proceeding to checkout.</p>
          <button className="btn btn-primary btn-lg w-full" onClick={() => navigate('/')}>
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page container">
      <div className="max-w-4xl mx-auto">
        <div className="page-header-row flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold">Checkout</h1>
          <Link to="/" className="btn btn-ghost btn-sm self-start sm:self-auto">
            ← Back to Menu
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Form */}
          <div className="md:col-span-7">
            <div className="card p-6">
              <h2 className="text-xl font-bold mb-4 pb-3 border-b border-border">Delivery Information</h2>

              {submitError && (
                <div className="p-4 mb-4 rounded-md bg-error/10 border border-error/30 text-error text-sm" role="alert">
                  {submitError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate id="checkout-form">
                <div className="mb-4">
                  <label htmlFor="customerName" className="block text-sm font-semibold mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="customerName"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleChange}
                    className={`input ${errors.customerName ? 'error' : ''}`}
                    placeholder="John Doe"
                    disabled={isSubmitting}
                  />
                  {errors.customerName && <p className="text-xs text-error mt-1">{errors.customerName}</p>}
                </div>

                <div className="mb-4">
                  <label htmlFor="address" className="block text-sm font-semibold mb-1">
                    Delivery Address *
                  </label>
                  <textarea
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className={`input min-h-[90px] ${errors.address ? 'error' : ''}`}
                    placeholder="123 Main St, Apt 4B, New York, NY"
                    disabled={isSubmitting}
                  />
                  {errors.address && <p className="text-xs text-error mt-1">{errors.address}</p>}
                </div>

                <div className="mb-6">
                  <label htmlFor="phone" className="block text-sm font-semibold mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`input ${errors.phone ? 'error' : ''}`}
                    placeholder="+1 555 123 4567"
                    disabled={isSubmitting}
                  />
                  {errors.phone && <p className="text-xs text-error mt-1">{errors.phone}</p>}
                </div>

                <button
                  type="submit"
                  className="btn btn-accent btn-lg w-full"
                  disabled={isSubmitting}
                  id="place-order-btn"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Placing Order...
                    </span>
                  ) : (
                    `Place Order • $${total.toFixed(2)}`
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Order Summary */}
          <div className="md:col-span-5">
            <div className="card p-6 sticky top-[130px]">
              <h2 className="text-xl font-bold mb-4 pb-3 border-b border-border">Order Summary</h2>

              <div className="divide-y divide-border mb-4 max-h-[300px] overflow-y-auto pr-1">
                {items.map(item => (
                  <div key={item.id} className="py-3 flex justify-between items-center text-sm">
                    <div>
                      <p className="font-semibold text-text">{item.name}</p>
                      <p className="text-xs text-text-muted">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                    </div>
                    <span className="font-bold text-accent">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 flex justify-between items-center text-lg font-bold">
                <span>Total Amount</span>
                <span className="text-xl text-accent">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
