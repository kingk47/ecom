import React, { useEffect, useState } from 'react';
import { db } from '@/src/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { Product, Category } from '@/src/types';
import { ProductCard } from '@/src/components/ProductCard';
import { useSearchParams } from 'react-router-dom';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

export const ProductListing = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch Categories
        const catSnap = await getDocs(collection(db, 'categories'));
        const cats: Category[] = catSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
        setCategories(cats);

        // Fetch Products
        let q = collection(db, 'products');
        if (activeCategory !== 'all') {
          // @ts-ignore
          q = query(q, where('category', '==', activeCategory));
        }
        const prodSnap = await getDocs(q);
        const prods: Product[] = prodSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        setProducts(prods);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeCategory]);

  return (
    <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="text-5xl font-serif mb-4">Shop All</h1>
        <p className="text-gray-500 font-light max-w-xl mx-auto">
          Explore our complete range of premium products, designed for those who appreciate the finer things in life.
        </p>
      </div>

      <div className="flex justify-center mb-12">
        <Tabs value={activeCategory} onValueChange={(val) => setSearchParams(val === 'all' ? {} : { category: val })}>
          <TabsList className="bg-transparent border-b border-gray-100 rounded-none h-auto p-0 space-x-8">
            <TabsTrigger 
              value="all" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:text-gold data-[state=active]:bg-transparent px-0 pb-2 text-sm font-medium uppercase tracking-widest transition-all"
            >
              All
            </TabsTrigger>
            {categories.map((cat) => (
              <TabsTrigger 
                key={cat.id} 
                value={cat.id}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:text-gold data-[state=active]:bg-transparent px-0 pb-2 text-sm font-medium uppercase tracking-widest transition-all"
              >
                {cat.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i}>
              <Skeleton className="aspect-[3/4] w-full mb-4" />
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24">
          <p className="text-gray-500 italic">No products found in this category.</p>
        </div>
      )}
    </div>
  );
};
