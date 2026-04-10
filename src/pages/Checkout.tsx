import React, { useState } from 'react';
import { useCart } from '@/src/context/CartContext';
import { useAuth } from '@/src/context/AuthContext';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { sendOrderStatusEmail } from '@/src/services/emailService';

export const Checkout = () => {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.displayName || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    zip: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setLoading(true);
    try {
      // 1. Create Order in Firestore
      const orderData = {
        customerName: formData.name,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        customerAddress: `${formData.address}, ${formData.city}, ${formData.zip}`,
        items: items.map(item => ({
          productId: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        total: totalPrice,
        status: 'pending',
        createdAt: serverTimestamp(),
      };

      const orderRef = await addDoc(collection(db, 'orders'), orderData);

      // 2. Update Inventory
      for (const item of items) {
        const productRef = doc(db, 'products', item.id);
        await updateDoc(productRef, {
          stock: increment(-item.quantity)
        });
      }

      // 3. Send Email Notification
      await sendOrderStatusEmail({
        to_name: formData.name,
        to_email: formData.email,
        order_id: orderRef.id,
        order_status: 'pending',
        order_total: `$${totalPrice.toLocaleString()}`,
        order_details: items.map(item => `${item.name} (x${item.quantity})`).join(', ')
      });

      setSuccess(true);
      clearCart();
      toast.success('Order placed successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'orders');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="pt-40 pb-24 text-center px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md mx-auto"
        >
          <CheckCircle2 size={80} className="mx-auto text-green-500 mb-6" />
          <h1 className="text-4xl font-serif mb-4">Thank You</h1>
          <p className="text-gray-500 mb-8 font-light">
            Your order has been placed successfully. We've sent a confirmation email to {formData.email}.
          </p>
          <Button 
            onClick={() => navigate('/products')}
            className="bg-black text-white hover:bg-gray-800 rounded-none px-8 py-6 uppercase tracking-widest text-xs font-bold"
          >
            Continue Shopping
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-serif mb-12">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="space-y-8">
            <section>
              <h2 className="text-xl font-serif mb-6 border-b border-gray-100 pb-2">Contact Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Full Name</label>
                  <Input name="name" value={formData.name} onChange={handleChange} required className="rounded-none border-gray-200 focus:border-black" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Email Address</label>
                  <Input name="email" type="email" value={formData.email} onChange={handleChange} required className="rounded-none border-gray-200 focus:border-black" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Phone Number</label>
                  <Input name="phone" value={formData.phone} onChange={handleChange} required className="rounded-none border-gray-200 focus:border-black" />
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-serif mb-6 border-b border-gray-100 pb-2">Shipping Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Street Address</label>
                  <Input name="address" value={formData.address} onChange={handleChange} required className="rounded-none border-gray-200 focus:border-black" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">City</label>
                  <Input name="city" value={formData.city} onChange={handleChange} required className="rounded-none border-gray-200 focus:border-black" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">ZIP / Postal Code</label>
                  <Input name="zip" value={formData.zip} onChange={handleChange} required className="rounded-none border-gray-200 focus:border-black" />
                </div>
              </div>
            </section>

            <Button
              type="submit"
              disabled={loading || items.length === 0}
              className="w-full bg-black text-white hover:bg-gray-800 rounded-none py-8 uppercase tracking-widest text-sm font-bold transition-all"
            >
              {loading ? 'Processing...' : `Pay $${totalPrice.toLocaleString()}`}
            </Button>
          </form>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-gray-50 p-8 rounded-sm sticky top-32">
            <h2 className="text-xl font-serif mb-6">Order Summary</h2>
            <div className="space-y-4 max-h-[400px] overflow-y-auto mb-6 pr-2">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-16 bg-gray-200 rounded-sm overflow-hidden flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-gray-400 text-xs">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="font-semibold">${(item.price * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-gray-200 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span>${totalPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="pt-4 flex justify-between items-end">
                <span className="text-lg font-medium">Total</span>
                <span className="text-2xl font-serif">${totalPrice.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
