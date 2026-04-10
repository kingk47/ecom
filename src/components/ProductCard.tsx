import React from 'react';
import { Product } from '@/src/types';
import { useCart } from '@/src/context/CartContext';
import { useAuth } from '@/src/context/AuthContext';
import { motion } from 'motion/react';
import { ShoppingBag, Eye, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useAuth();
  const isWishlisted = isInWishlist(product.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group relative"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 rounded-sm">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        
        {/* Wishlist Button */}
        <button 
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          className={`absolute top-4 right-4 p-2 rounded-full transition-all duration-300 z-10 ${
            isWishlisted ? 'bg-red-600 text-white' : 'bg-white/80 text-black hover:bg-white'
          }`}
        >
          <Heart size={16} fill={isWishlisted ? "currentColor" : "none"} />
        </button>

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-500 flex items-center justify-center opacity-0 group-hover:opacity-100 space-x-4">
          <Button
            variant="secondary"
            size="icon"
            className="rounded-full bg-white text-black hover:bg-black hover:text-white transition-all duration-300"
            onClick={() => addToCart(product)}
          >
            <ShoppingBag size={18} />
          </Button>
          <Link to={`/products/${product.id}`}>
            <Button
              variant="secondary"
              size="icon"
              className="rounded-full bg-white text-black hover:bg-black hover:text-white transition-all duration-300"
            >
              <Eye size={18} />
            </Button>
          </Link>
        </div>
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-[10px] font-bold px-2 py-1 uppercase tracking-widest text-red-600">
            Low Stock
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute top-4 left-4 bg-black/90 backdrop-blur-sm text-[10px] font-bold px-2 py-1 uppercase tracking-widest text-white">
            Sold Out
          </span>
        )}
      </div>
      <div className="mt-4 flex justify-between items-start">
        <div>
          <h3 className="text-sm font-medium text-gray-900 group-hover:underline transition-all">
            <Link to={`/products/${product.id}`}>{product.name}</Link>
          </h3>
          <p className="mt-1 text-xs text-gray-500 uppercase tracking-wider">{product.category}</p>
        </div>
        <p className="text-sm font-semibold text-gray-900">${product.price.toLocaleString()}</p>
      </div>
    </motion.div>
  );
};
