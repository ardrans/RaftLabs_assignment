import React from 'react';

const STATUS_STEPS = [
  { id: 'ORDER_RECEIVED', label: 'Order Received', icon: '📝', desc: 'Order received and confirmed' },
  { id: 'PREPARING', label: 'Preparing', icon: '👨‍🍳', desc: 'Chef is cooking your meal' },
  { id: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: '🛵', desc: 'Rider is on the way' },
  { id: 'DELIVERED', label: 'Delivered', icon: '🎉', desc: 'Enjoy your food!' },
];

export default function OrderStatusTracker({ status, connected = true }) {
  const currentIndex = STATUS_STEPS.findIndex(step => step.id === status);
  const activeIndex = currentIndex === -1 ? 0 : currentIndex;

  return (
    <div className="status-tracker-card card p-6 animate-fade-in" data-testid="order-status-tracker">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
        <div>
          <h2 className="text-xl font-bold">Order Progress</h2>
          <p className="text-xs text-text-muted mt-1">Real-time status updates via WebSocket</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-success animate-pulse' : 'bg-warning'}`} />
          <span className="text-xs font-semibold text-text-muted">
            {connected ? 'Live Sync Active' : 'Connecting...'}
          </span>
        </div>
      </div>

      <div className="tracker-steps">
        {STATUS_STEPS.map((step, idx) => {
          const isCompleted = idx < activeIndex;
          const isActive = idx === activeIndex;
          const isPending = idx > activeIndex;

          return (
            <div
              key={step.id}
              className={`tracker-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''} ${isPending ? 'pending' : ''}`}
              data-testid={`status-step-${step.id}`}
            >
              <div className="step-icon-container">
                <div className="step-icon-inner">
                  {isCompleted ? '✓' : step.icon}
                </div>
              </div>

              <div className="step-content">
                <div className="flex items-center gap-2">
                  <h4 className="step-label">{step.label}</h4>
                  {isActive && <span className="badge badge-accent animate-pulse">In Progress</span>}
                  {isCompleted && <span className="badge badge-success">Done</span>}
                </div>
                <p className="step-desc">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        .tracker-steps {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          position: relative;
          padding-left: 0.5rem;
        }
        .tracker-steps::before {
          content: '';
          position: absolute;
          top: 1.25rem;
          bottom: 1.25rem;
          left: 1.625rem;
          width: 3px;
          background: hsl(var(--color-surface-2));
          z-index: 0;
        }
        .tracker-step {
          display: flex;
          align-items: flex-start;
          gap: 1.25rem;
          position: relative;
          z-index: 1;
        }
        .step-icon-container {
          width: 2.5rem;
          height: 2.5rem;
          border-radius: 9999px;
          background: hsl(var(--color-surface-2));
          border: 2px solid hsl(var(--color-border));
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-base);
          flex-shrink: 0;
        }
        .step-icon-inner {
          font-size: 1.1rem;
        }
        .tracker-step.completed .step-icon-container {
          background: hsl(var(--color-success));
          border-color: hsl(var(--color-success));
          color: white;
        }
        .tracker-step.active .step-icon-container {
          background: hsl(var(--color-primary));
          border-color: hsl(var(--color-primary));
          box-shadow: 0 0 16px rgba(91, 127, 255, 0.5);
          animation: pulse-glow 2s infinite;
        }
        .step-content {
          flex: 1;
          padding-top: 0.15rem;
        }
        .step-label {
          font-size: 1rem;
          font-weight: 700;
          color: hsl(var(--color-text));
        }
        .tracker-step.pending .step-label {
          color: hsl(var(--color-text-muted));
        }
        .step-desc {
          font-size: 0.825rem;
          color: hsl(var(--color-text-muted));
          margin-top: 0.25rem;
        }
      `}</style>
    </div>
  );
}
