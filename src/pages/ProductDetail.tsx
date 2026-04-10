import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '@/src/lib/firebase';
import { doc, getDoc, collection, query, where, limit, getDocs } from 'firebase/firestore';
import { Product } from '@/src/types';
import { useCart } from '@/src/context/CartContext';
import { Button } from '@/components/ui/button';
import { motion } from 'motion/react';
import { ArrowLeft, ShieldCheck, Truck, RotateCcw, Minus, Plus, Heart } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductCard } from '@/src/components/ProductCard';
import { useAuth } from '@/src/context/AuthContext';

export const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useAuth();
  const navigate = useNavigate();

  const isWishlisted = id ? isInWishlist(id) : false;

  useEffect(() => {
    const fetchProductAndRelated = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const docSnap = await getDoc(doc(db, 'products', id));
        if (docSnap.exists()) {
          const productData = { id: docSnap.id, ...docSnap.data() } as Product;
          setProduct(productData);
          setQuantity(1);

          // Fetch related products
          const q = query(
            collection(db, 'products'),
            where('category', '==', productData.category),
            limit(5)
          );
          const relatedSnap = await getDocs(q);
          const related = relatedSnap.docs
            .map(doc => ({ id: doc.id, ...doc.data() } as Product))
            .filter(p => p.id !== id)
            .slice(0, 4);
          setRelatedProducts(related);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProductAndRelated();
    window.scrollTo(0, 0);
  }, [id]);

  const handleQuantityChange = (type: 'inc' | 'dec') => {
    if (type === 'inc') {
      if (product && quantity < product.stock) {
        setQuantity(prev => prev + 1);
      }
    } else {
      if (quantity > 1) {
        setQuantity(prev => prev - 1);
      }
    }
  };

  if (loading) {
    return (
      <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <Skeleton className="aspect-[3/4] w-full" />
          <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pt-40 text-center">
        <h1 className="text-2xl font-serif">Product not found</h1>
        <Button variant="link" onClick={() => navigate('/products')}>Back to Shop</Button>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center text-sm text-gray-500 hover:text-black mb-8 transition-colors"
      >
        <ArrowLeft size={16} className="mr-2" /> Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24 mb-32">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="aspect-[3/4] overflow-hidden bg-gray-100 rounded-sm"
        >
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col"
        >
          <p className="text-xs font-bold tracking-widest uppercase text-gray-400 mb-2">{product.category}</p>
          <h1 className="text-4xl lg:text-5xl font-serif mb-4">{product.name}</h1>
          <p className="text-2xl font-serif mb-8">${product.price.toLocaleString()}</p>
          
          <div className="prose prose-sm text-gray-600 mb-12 font-light leading-relaxed">
            <p>{product.description}</p>
          </div>

          <div className="space-y-6 mb-12">
            <div className="flex items-center space-x-4">
              <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Quantity</span>
              <div className="flex items-center border border-gray-200">
                <button 
                  onClick={() => handleQuantityChange('dec')}
                  className="p-2 hover:bg-gray-50 transition-colors disabled:opacity-30"
                  disabled={quantity <= 1}
                >
                  <Minus size={16} />
                </button>
                <span className="w-12 text-center text-sm font-medium">{quantity}</span>
                <button 
                  onClick={() => handleQuantityChange('inc')}
                  className="p-2 hover:bg-gray-50 transition-colors disabled:opacity-30"
                  disabled={product.stock <= quantity}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className="flex space-x-4">
              <Button
                onClick={() => addToCart(product, quantity)}
                disabled={product.stock === 0}
                variant="luxury"
                className="flex-1 rounded-none py-8 uppercase tracking-widest text-sm font-bold"
              >
                {product.stock === 0 ? 'Sold Out' : 'Add to Bag'}
              </Button>
              <Button
                variant="outline"
                onClick={() => toggleWishlist(product.id)}
                className={`rounded-none py-8 px-8 border-gray-200 hover:bg-gray-50 transition-all ${isWishlisted ? 'text-red-600 border-red-100 bg-red-50' : ''}`}
              >
                <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
              </Button>
            </div>
            {product.stock > 0 && product.stock <= 5 && (
              <p className="text-center text-xs text-red-600 font-bold uppercase tracking-widest">
                Only {product.stock} left in stock
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 border-t border-gray-100">
            <div className="flex flex-col items-center text-center">
              <Truck size={20} className="mb-2 text-gray-400" />
              <span className="text-[10px] uppercase tracking-widest font-bold">Free Shipping</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <RotateCcw size={20} className="mb-2 text-gray-400" />
              <span className="text-[10px] uppercase tracking-widest font-bold">30-Day Returns</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <ShieldCheck size={20} className="mb-2 text-gray-400" />
              <span className="text-[10px] uppercase tracking-widest font-bold">Secure Payment</span>
            </div>
          </div>
        </motion.div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="pt-24 border-t border-gray-100">
          <h2 className="text-3xl font-serif mb-12 text-center">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

