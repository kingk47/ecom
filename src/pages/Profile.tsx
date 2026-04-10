import React, { useEffect, useState } from 'react';
import { useAuth } from '@/src/context/AuthContext';
import { db } from '@/src/lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Order } from '@/src/types';
import { motion } from 'motion/react';
import { Package, ChevronRight } from 'lucide-react';

export const Profile = () => {
  const { user, profile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user?.email) return;
      try {
        const q = query(
          collection(db, 'orders'),
          where('customerEmail', '==', user.email),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        setOrders(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
      } catch (error) {
        console.error('Error fetching user orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  return (
    <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-12">
        <h1 className="text-4xl font-serif mb-2">My Account</h1>
        <p className="text-gray-500 font-light">Welcome back, {profile?.name || user?.displayName || 'Guest'}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1">
          <div className="bg-gray-50 p-8 rounded-sm">
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Profile Details</h2>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Name</p>
                <p className="text-sm font-medium">{profile?.name || user?.displayName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Email</p>
                <p className="text-sm font-medium">{user?.email}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Account Type</p>
                <p className="text-sm font-medium uppercase tracking-widest text-xs">{profile?.role || 'User'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-xl font-serif mb-6">Order History</h2>
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map(i => <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-sm" />)}
            </div>
          ) : orders.length > 0 ? (
            <div className="space-y-6">
              {orders.map((order) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border border-gray-100 p-6 rounded-sm hover:border-black transition-colors group cursor-pointer"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center">
                      <Package size={20} className="text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm font-bold uppercase tracking-widest">Order #{order.id?.slice(-8)}</p>
                        <p className="text-xs text-gray-400">{order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : 'Recent'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">${order.total.toLocaleString()}</p>
                      <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 bg-gray-100 rounded-full">
                        {order.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex -space-x-2 overflow-hidden">
                      {order.items.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-gray-200 overflow-hidden">
                           {/* In a real app we'd fetch the image here, for now just a placeholder */}
                           <div className="w-full h-full flex items-center justify-center text-[10px] font-bold">{item.name[0]}</div>
                        </div>
                      ))}
                      {order.items.length > 3 && (
                        <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-gray-100 flex items-center justify-center text-[10px] font-bold">
                          +{order.items.length - 3}
                        </div>
                      )}
                    </div>
                    <ChevronRight size={16} className="text-gray-300 group-hover:text-black transition-colors" />
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border border-dashed border-gray-200 rounded-sm">
              <p className="text-gray-400 italic font-light">You haven't placed any orders yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
