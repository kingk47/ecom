import React from 'react';
import { motion } from 'motion/react';

export const About = () => {
  return (
    <div className="pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-24">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs font-bold tracking-[0.4em] uppercase text-gray-400 mb-4"
          >
            Our Story
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-serif mb-8"
          >
            The Art of Refinement
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-500 font-light max-w-2xl mx-auto text-lg leading-relaxed"
          >
            Founded in 2024, Luxe & Co. was born from a simple vision: to create a sanctuary for those who seek beauty in simplicity and quality in every detail.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-24 items-center mb-32">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="aspect-[4/5] overflow-hidden rounded-sm"
          >
            <img
              src="https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=2070&auto=format&fit=crop"
              alt="Craftsmanship"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <h2 className="text-4xl font-serif">Uncompromising Quality</h2>
            <p className="text-gray-500 font-light leading-relaxed">
              We believe that true luxury is not about excess, but about the perfect balance of form and function. Each piece in our collection is meticulously sourced and crafted by master artisans who share our commitment to excellence.
            </p>
            <p className="text-gray-500 font-light leading-relaxed">
              From the selection of the finest materials to the final finishing touches, we ensure that every product that bears the Luxe & Co. name meets our rigorous standards of quality and durability.
            </p>
            <div className="pt-8 border-t border-gray-100 grid grid-cols-2 gap-8">
              <div>
                <p className="text-2xl font-serif mb-1">100%</p>
                <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Ethically Sourced</p>
              </div>
              <div>
                <p className="text-2xl font-serif mb-1">Handmade</p>
                <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400">By Artisans</p>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="bg-black text-white py-24 px-8 text-center rounded-sm">
          <h2 className="text-4xl font-serif mb-8">A Commitment to Sustainability</h2>
          <p className="text-white/70 font-light max-w-2xl mx-auto mb-12 leading-relaxed">
            We are dedicated to minimizing our environmental footprint. By focusing on timeless designs and durable materials, we encourage a more conscious approach to consumption—one that values longevity over trends.
          </p>
          <div className="flex justify-center space-x-12">
             <div className="text-center">
               <p className="text-xs font-bold tracking-widest uppercase mb-2">Plastic Free</p>
               <p className="text-white/40 text-[10px]">Packaging</p>
             </div>
             <div className="text-center">
               <p className="text-xs font-bold tracking-widest uppercase mb-2">Carbon Neutral</p>
               <p className="text-white/40 text-[10px]">Shipping</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
