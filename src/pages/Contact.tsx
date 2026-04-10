import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'react-hot-toast';
import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export const Contact = () => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate email sending
    setTimeout(() => {
      toast.success('Message sent! We will get back to you soon.');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-serif mb-4">Contact Us</h1>
        <p className="text-gray-500 font-light max-w-xl mx-auto">
          Have a question or need assistance? Our concierge team is here to help you with any inquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-12"
        >
          <div>
            <h2 className="text-2xl font-serif mb-8">Get in Touch</h2>
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="bg-gray-50 p-3 rounded-sm mr-4">
                  <Mail size={20} className="text-black" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">Email</p>
                  <p className="text-sm font-medium">concierge@luxeandco.com</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="bg-gray-50 p-3 rounded-sm mr-4">
                  <Phone size={20} className="text-black" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">Phone</p>
                  <p className="text-sm font-medium">+1 (888) LUXE-CO</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="bg-gray-50 p-3 rounded-sm mr-4">
                  <MapPin size={20} className="text-black" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">Flagship Store</p>
                  <p className="text-sm font-medium">742 Fifth Avenue, New York, NY 10019</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-8 rounded-sm">
            <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Hours of Operation</h3>
            <div className="space-y-2 text-sm text-gray-500 font-light">
              <div className="flex justify-between">
                <span>Monday – Friday</span>
                <span>10:00 AM – 7:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span>Saturday</span>
                <span>11:00 AM – 6:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span>Sunday</span>
                <span>Closed</span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Name</label>
                <Input 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  required 
                  className="rounded-none border-gray-200 focus:border-black" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Email</label>
                <Input 
                  type="email" 
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})} 
                  required 
                  className="rounded-none border-gray-200 focus:border-black" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Subject</label>
              <Input 
                value={formData.subject} 
                onChange={e => setFormData({...formData, subject: e.target.value})} 
                required 
                className="rounded-none border-gray-200 focus:border-black" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Message</label>
              <textarea 
                value={formData.message} 
                onChange={e => setFormData({...formData, message: e.target.value})} 
                required 
                rows={6}
                className="w-full px-3 py-2 text-sm border border-gray-200 focus:outline-none focus:border-black transition-colors rounded-none"
              />
            </div>
            <Button 
              type="submit" 
              disabled={loading}
              className="w-full bg-black text-white hover:bg-gray-800 rounded-none py-8 uppercase tracking-widest text-sm font-bold"
            >
              {loading ? 'Sending...' : 'Send Message'}
              {!loading && <Send size={16} className="ml-2" />}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};
