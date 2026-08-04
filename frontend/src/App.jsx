import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import CartSidebar from './components/CartSidebar';
import MenuPage from './pages/MenuPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderStatusPage from './pages/OrderStatusPage';

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <div className="app-container min-h-screen bg-bg text-text pt-16">
          <Navbar />
          <CartSidebar />
          <Routes>
            <Route path="/" element={<MenuPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders/:id" element={<OrderStatusPage />} />
            <Route path="*" element={<MenuPage />} />
          </Routes>
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}
