import React from 'react';
import { useCart } from '@/src/context/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowLeft, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'motion/react';

export const Cart = () => {
  const { items, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="pt-40 pb-24 text-center px-4">
        <div className="max-w-md mx-auto">
          <ShoppingBag size={64} className="mx-auto text-gray-200 mb-6" />
          <h1 className="text-3xl font-serif mb-4">Your cart is empty</h1>
          <p className="text-gray-500 mb-8 font-light">Looks like you haven't added anything to your cart yet.</p>
          <Link to="/products">
            <Button className="bg-black text-white hover:bg-gray-800 rounded-none px-8 py-6 uppercase tracking-widest text-xs font-bold">
              Start Shopping
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-serif mb-12">Shopping Cart ({totalItems})</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8">
          <div className="space-y-8">
            {items.map((item) => (
              <motion.div
                layout
                key={item.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center space-x-6 py-6 border-b border-gray-100"
              >
                <div className="w-24 h-32 flex-shrink-0 overflow-hidden bg-gray-100 rounded-sm">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-medium">{item.name}</h3>
                      <p className="text-sm text-gray-500 uppercase tracking-wider">{item.category}</p>
                    </div>
                    <p className="text-lg font-semibold">${(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                  <div className="mt-6 flex justify-between items-center">
                    <div className="flex items-center border border-gray-200">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-2 hover:bg-gray-50 transition-colors"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-12 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-2 hover:bg-gray-50 transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-gray-400 hover:text-red-600 transition-colors flex items-center text-sm"
                    >
                      <Trash2 size={16} className="mr-2" />
                      Remove
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <Link to="/products" className="inline-flex items-center mt-8 text-sm font-medium text-gray-500 hover:text-black transition-colors">
            <ArrowLeft size={16} className="mr-2" />
            Continue Shopping
          </Link>
        </div>

        <div className="lg:col-span-4">
          <div className="bg-gray-50 p-8 rounded-sm sticky top-32">
            <h2 className="text-xl font-serif mb-6">Order Summary</h2>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span>${totalPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Shipping</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="pt-4 border-t border-gray-200 flex justify-between items-end">
                <span className="text-lg font-medium">Total</span>
                <span className="text-2xl font-serif">${totalPrice.toLocaleString()}</span>
              </div>
            </div>
            <Button
              onClick={() => navigate('/checkout')}
              className="w-full bg-black text-white hover:bg-gray-800 rounded-none py-6 uppercase tracking-widest text-xs font-bold"
            >
              Proceed to Checkout
            </Button>
            <p className="mt-4 text-[10px] text-gray-400 text-center uppercase tracking-widest">
              Secure Checkout • 30-Day Returns
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
