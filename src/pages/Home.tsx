import React, { useEffect, useState } from 'react';
import { Hero } from '@/src/components/Hero';
import { ProductCard } from '@/src/components/ProductCard';
import { db } from '@/src/lib/firebase';
import { collection, query, where, limit, getDocs } from 'firebase/firestore';
import { Product } from '@/src/types';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const q = query(collection(db, 'products'), where('featured', '==', true), limit(4));
        const querySnapshot = await getDocs(q);
        const products: Product[] = [];
        querySnapshot.forEach((doc) => {
          products.push({ id: doc.id, ...doc.data() } as Product);
        });
        setFeaturedProducts(products);
      } catch (error) {
        console.error('Error fetching featured products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  return (
    <div className="bg-white">
      <Hero />

      {/* Featured Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="flex justify-between items-end mb-12">
          <div>
            <p className="text-xs font-bold tracking-[0.3em] uppercase text-gold mb-2">Curated Selection</p>
            <h2 className="text-4xl font-serif">Featured Products</h2>
          </div>
          <Link to="/products" className="group flex items-center text-sm font-medium hover:underline">
            View All <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] bg-gray-200 rounded-sm mb-4" />
                <div className="h-4 bg-gray-200 w-3/4 mb-2" />
                <div className="h-4 bg-gray-200 w-1/4" />
              </div>
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500 italic">
            No featured products yet. Check back soon.
          </div>
        )}
      </section>

      {/* Category Highlights */}
      <section className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative aspect-[16/9] overflow-hidden group cursor-pointer"
            >
              <img
                src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1999&auto=format&fit=crop"
                alt="Accessories"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-center text-white">
                <h3 className="text-3xl font-serif mb-4">Accessories</h3>
                <Link to="/products?category=accessories">
                  <span className="text-xs font-bold tracking-widest uppercase border-b border-white pb-1">Shop Now</span>
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative aspect-[16/9] overflow-hidden group cursor-pointer"
            >
              <img
                src="https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=1974&auto=format&fit=crop"
                alt="Footwear"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-center text-white">
                <h3 className="text-3xl font-serif mb-4">Footwear</h3>
                <Link to="/products?category=footwear">
                  <span className="text-xs font-bold tracking-widest uppercase border-b border-white pb-1">Shop Now</span>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 text-center max-w-4xl mx-auto px-4">
        <div className="bg-champagne p-12 md:p-20 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gold" />
          <h2 className="text-3xl md:text-4xl font-serif mb-4">Join the Inner Circle</h2>
          <p className="text-gray-500 mb-8 font-light max-w-md mx-auto">Subscribe to receive updates, access to exclusive deals, and more.</p>
          <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-6 py-4 border border-gray-200 bg-white focus:outline-none focus:border-gold transition-colors"
              required
            />
            <Button className="bg-black text-white hover:bg-gold hover:text-black px-10 py-4 rounded-none uppercase tracking-widest text-xs font-bold transition-all duration-500">
              Subscribe
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
};
