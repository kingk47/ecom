/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { ProductListing } from './pages/ProductListing';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/AdminDashboard';
import { ProductDetail } from './pages/ProductDetail';
import { Profile } from './pages/Profile';
import { Wishlist } from './pages/Wishlist';
import { Contact } from './pages/Contact';
import { About } from './pages/About';

const ProtectedRoute = ({ children, adminOnly = false, employeeOnly = false }: { children: React.ReactNode, adminOnly?: boolean, employeeOnly?: boolean }) => {
  const { user, isAdmin, isEmployee, loading } = useAuth();

  if (loading) return <div className="h-screen flex items-center justify-center font-serif text-2xl animate-pulse">LUXE & CO.</div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && !isAdmin) return <Navigate to="/" />;
  if (employeeOnly && !isEmployee) return <Navigate to="/" />;

  return <>{children}</>;
};

const Footer = () => (
  <footer className="bg-white border-t border-gray-100 pt-24 pb-12">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        <div className="col-span-1 md:col-span-2">
          <h2 className="text-2xl font-serif tracking-tighter font-bold mb-6">LUXE & CO.</h2>
          <p className="text-gray-500 font-light max-w-sm leading-relaxed">
            Redefining luxury through minimalist design and artisanal craftsmanship. Our mission is to provide timeless pieces for the modern individual.
          </p>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6 text-gold">Shop</h3>
          <ul className="space-y-4 text-sm text-gray-500 font-light">
            <li><Link to="/products" className="hover:text-gold transition-colors">All Products</Link></li>
            <li className="hover:text-gold cursor-pointer transition-colors">New Arrivals</li>
            <li className="hover:text-gold cursor-pointer transition-colors">Featured</li>
            <li className="hover:text-gold cursor-pointer transition-colors">Accessories</li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6 text-gold">Support</h3>
          <ul className="space-y-4 text-sm text-gray-500 font-light">
            <li><Link to="/contact" className="hover:text-gold transition-colors">Contact Us</Link></li>
            <li className="hover:text-gold cursor-pointer transition-colors">Shipping & Returns</li>
            <li className="hover:text-gold cursor-pointer transition-colors">FAQ</li>
            <li className="hover:text-gold cursor-pointer transition-colors">Privacy Policy</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center text-[10px] uppercase tracking-widest text-gray-400 font-bold">
        <p>© 2026 LUXE & CO. ALL RIGHTS RESERVED.</p>
        <div className="flex space-x-6 mt-4 md:mt-0">
          <span className="hover:text-gold cursor-pointer transition-colors">Instagram</span>
          <span className="hover:text-gold cursor-pointer transition-colors">Pinterest</span>
          <span className="hover:text-gold cursor-pointer transition-colors">Twitter</span>
        </div>
      </div>
    </div>
  </footer>
);

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen flex flex-col font-sans selection:bg-black selection:text-white">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<ProductListing />} />
                <Route path="/products/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route 
                  path="/profile" 
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/wishlist" 
                  element={
                    <ProtectedRoute>
                      <Wishlist />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/checkout" 
                  element={
                    <ProtectedRoute>
                      <Checkout />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/admin" 
                  element={
                    <ProtectedRoute employeeOnly>
                      <AdminDashboard />
                    </ProtectedRoute>
                  } 
                />
              </Routes>
            </main>
            <Footer />
            <Toaster position="bottom-right" />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

