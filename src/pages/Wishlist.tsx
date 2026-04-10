import React, { useEffect, useState } from 'react';
import { db } from '@/src/lib/firebase';
import { collection, getDocs, query, where, documentId } from 'firebase/firestore';
import { Product } from '@/src/types';
import { ProductCard } from '@/src/components/ProductCard';
import { useAuth } from '@/src/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Heart, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export const Wishlist = () => {
  const { profile, loading: authLoading } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchWishlistProducts = async () => {
      if (!profile?.wishlist || profile.wishlist.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const q = query(
          collection(db, 'products'),
          where(documentId(), 'in', profile.wishlist)
        );
        const snap = await getDocs(q);
        setProducts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      } catch (error) {
        console.error('Error fetching wishlist:', error);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading) {
      fetchWishlistProducts();
    }
  }, [profile?.wishlist, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-serif mb-12">Your Wishlist</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {[1, 2, 3, 4].map((i) => (
            <div key={i}>
              <Skeleton className="aspect-[3/4] w-full mb-4" />
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-12">
        <h1 className="text-4xl font-serif">Your Wishlist</h1>
        <p className="text-sm text-gray-500 uppercase tracking-widest font-bold">
          {products.length} {products.length === 1 ? 'Item' : 'Items'}
        </p>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-32 bg-gray-50 rounded-sm">
          <Heart size={48} className="mx-auto mb-6 text-gray-200" />
          <h2 className="text-2xl font-serif mb-4">Your wishlist is empty</h2>
          <p className="text-gray-500 font-light mb-8 max-w-xs mx-auto">
            Save your favorite items to keep track of them and buy them later.
          </p>
          <Button 
            onClick={() => navigate('/products')}
            className="bg-black text-white rounded-none px-8 py-6 uppercase tracking-widest text-xs font-bold"
          >
            Explore Collection
          </Button>
        </div>
      )}
    </div>
  );
};
