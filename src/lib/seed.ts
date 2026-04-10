import { db } from './firebase';
import { collection, addDoc, getDocs, query, limit } from 'firebase/firestore';

const categories = [
  { name: 'Accessories', description: 'Premium leather goods and jewelry' },
  { name: 'Footwear', description: 'Handcrafted shoes and boots' },
  { name: 'Apparel', description: 'Timeless clothing essentials' },
];

const products = [
  {
    name: 'Classic Leather Tote',
    description: 'Handcrafted from premium Italian leather, this tote is the perfect companion for your daily essentials. Features a spacious interior and a minimalist design.',
    price: 450,
    image: 'https://images.unsplash.com/photo-1544816153-12ad5d7133a1?q=80&w=1974&auto=format&fit=crop',
    category: 'Accessories',
    stock: 15,
    featured: true
  },
  {
    name: 'Minimalist Gold Watch',
    description: 'A timeless timepiece featuring a clean dial and a genuine leather strap. Water-resistant and built to last.',
    price: 295,
    image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=1999&auto=format&fit=crop',
    category: 'Accessories',
    stock: 10,
    featured: true
  },
  {
    name: 'Chelsea Boots',
    description: 'Classic Chelsea boots made from supple suede with a durable rubber sole. Perfect for both casual and formal occasions.',
    price: 320,
    image: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?q=80&w=1935&auto=format&fit=crop',
    category: 'Footwear',
    stock: 8,
    featured: true
  },
  {
    name: 'Silk Evening Gown',
    description: 'An elegant evening gown crafted from 100% pure silk. Features a flattering silhouette and a subtle shimmer.',
    price: 850,
    image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=1908&auto=format&fit=crop',
    category: 'Apparel',
    stock: 5,
    featured: true
  },
  {
    name: 'Cashmere Scarf',
    description: 'Ultra-soft cashmere scarf that provides warmth and style. Available in a variety of neutral tones.',
    price: 180,
    image: 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?q=80&w=1974&auto=format&fit=crop',
    category: 'Accessories',
    stock: 25,
    featured: false
  }
];

export const seedDatabase = async () => {
  try {
    // Check if already seeded
    const q = query(collection(db, 'categories'), limit(1));
    const snap = await getDocs(q);
    if (!snap.empty) {
      console.log('Database already has data');
      return;
    }

    const categoryIds: Record<string, string> = {};

    // Add Categories
    for (const cat of categories) {
      const docRef = await addDoc(collection(db, 'categories'), cat);
      categoryIds[cat.name] = docRef.id;
    }

    // Add Products
    for (const prod of products) {
      await addDoc(collection(db, 'products'), {
        ...prod,
        category: categoryIds[prod.category]
      });
    }

    console.log('Database seeded successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};
