import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useOrderStatus } from '../hooks/useOrderStatus';
import OrderStatusTracker from '../components/OrderStatusTracker';

export default function OrderStatusPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axiosClient.get(`/orders/${id}`);
        setOrder(res.data.data);
      } catch (err) {
        setError(err.message || 'Failed to load order details.');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchOrder();
  }, [id]);

  const { status, connected } = useOrderStatus(id, order?.status);

  if (loading) {
    return (
      <div className="page container flex items-center justify-center">
        <div className="card p-8 text-center max-w-md w-full my-12" data-testid="order-loading-skeleton">
          <div className="skeleton h-8 w-48 mx-auto mb-4" />
          <div className="skeleton h-32 w-full mb-4" />
          <div className="skeleton h-12 w-full" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="page container flex items-center justify-center">
        <div className="card p-8 text-center max-w-md w-full my-12 border-error/30" data-testid="order-error-state">
          <div className="text-4xl mb-3">❌</div>
          <h2 className="text-xl font-bold text-error mb-2">Order Not Found</h2>
          <p className="text-sm text-text-muted mb-6">{error || 'Could not find the requested order.'}</p>
          <Link to="/" className="btn btn-primary btn-sm">
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page container">
      <div className="max-w-4xl mx-auto">
        <div className="page-header-row flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="badge badge-primary">Order ID</span>
              <span className="text-xs font-mono text-text-muted">{order.id}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Track Your Order</h1>
          </div>
          <Link to="/" className="btn btn-ghost btn-sm self-start sm:self-auto">
            ← Back to Menu
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Real-time Status Tracker */}
          <div className="md:col-span-7">
            <OrderStatusTracker status={status || order.status} connected={connected} />
          </div>

          {/* Order Details & Customer Info */}
          <div className="md:col-span-5 flex flex-col gap-6">
            {/* Customer Details */}
            <div className="card p-6">
              <h3 className="text-lg font-bold mb-3 pb-2 border-b border-border">Delivery Details</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-xs text-text-muted block">Customer Name</span>
                  <span className="font-semibold text-text">{order.customerName}</span>
                </div>
                <div>
                  <span className="text-xs text-text-muted block">Delivery Address</span>
                  <span className="font-semibold text-text">{order.address}</span>
                </div>
                <div>
                  <span className="text-xs text-text-muted block">Phone Number</span>
                  <span className="font-semibold text-text">{order.phone}</span>
                </div>
              </div>
            </div>

            {/* Items Summary */}
            <div className="card p-6">
              <h3 className="text-lg font-bold mb-3 pb-2 border-b border-border">Order Items</h3>
              <div className="divide-y divide-border mb-3 max-h-[220px] overflow-y-auto pr-1">
                {order.items.map(item => (
                  <div key={item.id} className="py-2.5 flex justify-between items-center text-sm">
                    <div>
                      <p className="font-semibold text-text">{item.menuItem?.name || 'Item'}</p>
                      <p className="text-xs text-text-muted">
                        {item.quantity} × ${item.unitPrice.toFixed(2)}
                      </p>
                    </div>
                    <span className="font-bold text-accent">${item.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border pt-3 flex justify-between items-center font-bold text-base">
                <span>Total</span>
                <span className="text-accent">${order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
