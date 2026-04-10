import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy, where } from 'firebase/firestore';
import { Product, Category, Order, UserProfile } from '@/src/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'react-hot-toast';
import { Plus, Trash2, Edit, Package, ShoppingCart, Tag, BarChart3, Database, Users, CheckCircle, XCircle, Clock, TrendingUp, DollarSign, ArrowUpRight, Search, Filter, MoreVertical } from 'lucide-react';
import { seedDatabase } from '@/src/lib/seed';
import { useAuth } from '@/src/context/AuthContext';
import { sendOrderStatusEmail } from '@/src/services/emailService';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export const AdminDashboard = () => {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [employees, setEmployees] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Form States
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ type: 'product' | 'category' | 'employee', id: string, extra?: any } | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: 0,
    image: '',
    images: [] as string[],
    category: '',
    stock: 0,
    featured: false,
    specifications: {
      size: [] as string[],
      color: [] as string[],
      fabric: ''
    }
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const prodSnap = await getDocs(collection(db, 'products'));
      setProducts(prodSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));

      const catSnap = await getDocs(collection(db, 'categories'));
      setCategories(catSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category)));

      const orderSnap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')));
      setOrders(orderSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));

      if (isAdmin) {
        const userSnap = await getDocs(query(collection(db, 'users'), where('role', 'in', ['admin', 'employee'])));
        setEmployees(userSnap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), productForm);
        toast.success('Product updated');
      } else {
        await addDoc(collection(db, 'products'), productForm);
        toast.success('Product added');
      }
      setIsProductDialogOpen(false);
      setEditingProduct(null);
      resetProductForm();
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  };

  const resetProductForm = () => {
    setProductForm({
      name: '',
      description: '',
      price: 0,
      image: '',
      images: [],
      category: '',
      stock: 0,
      featured: false,
      specifications: {
        size: [],
        color: [],
        fabric: ''
      }
    });
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      toast.success('Product deleted');
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'products');
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    
    const { type, id, extra } = confirmAction;
    
    try {
      if (type === 'product') {
        await deleteDoc(doc(db, 'products', id));
        toast.success('Product deleted');
      } else if (type === 'category') {
        await deleteDoc(doc(db, 'categories', id));
        toast.success('Category deleted');
      } else if (type === 'employee') {
        await updateDoc(doc(db, 'users', id), { role: 'user' });
        toast.success('Employee role removed');
      }
      fetchData();
    } catch (error) {
      console.error(`Error performing ${type} action:`, error);
      toast.error('Action failed');
    } finally {
      setIsConfirmDialogOpen(false);
      setConfirmAction(null);
    }
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      images: product.images || [],
      category: product.category,
      stock: product.stock,
      featured: product.featured,
      specifications: {
        size: product.specifications?.size || [],
        color: product.specifications?.color || [],
        fabric: product.specifications?.fabric || ''
      }
    });
    setIsProductDialogOpen(true);
  };

  const handleOrderStatusUpdate = async (orderId: string, newStatus: Order['status']) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      toast.success(`Order status updated to ${newStatus}`);
      
      // Send Email Notification
      const order = orders.find(o => o.id === orderId);
      if (order) {
        await sendOrderStatusEmail({
          to_name: order.customerName,
          to_email: order.customerEmail,
          order_id: orderId,
          order_status: newStatus,
          order_total: `$${order.total.toLocaleString()}`,
          order_details: order.items.map(item => `${item.name} (x${item.quantity})`).join(', ')
        });
      }
      
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'orders');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      case 'shipped': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'delivered': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const chartData = orders.slice().reverse().map(order => ({
    date: order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Recent',
    amount: order.total
  })).slice(-7);

  const StatCard = ({ title, value, icon: Icon, trend, color }: { title: string, value: string | number, icon: any, trend?: string, color: string }) => (
    <Card className="rounded-none border-gray-100 shadow-sm overflow-hidden relative group">
      <div className={cn("absolute top-0 left-0 w-1 h-full", color)} />
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{title}</CardTitle>
        <div className={cn("p-2 rounded-full", color.replace('bg-', 'bg-opacity-10 text-'))}>
          <Icon size={16} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-serif mb-1">{value}</div>
        {trend && (
          <div className="flex items-center text-[10px] font-bold text-green-600 uppercase tracking-wider">
            <TrendingUp size={10} className="mr-1" /> {trend}
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-serif mb-2">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm font-light">Manage your luxury boutique operations and insights.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Button 
            variant="outline" 
            className="rounded-none border-gray-200 hover:border-gold transition-colors"
            onClick={async () => {
              await seedDatabase();
              toast.success('Database seeded');
              fetchData();
            }}
          >
            <Database className="mr-2 h-4 w-4" /> Seed Data
          </Button>
          <Dialog open={isProductDialogOpen} onOpenChange={(open) => {
            setIsProductDialogOpen(open);
            if (!open) {
              setEditingProduct(null);
              resetProductForm();
            }
          }}>
            <DialogTrigger render={
              <Button className="bg-black text-white hover:bg-gold hover:text-black transition-all duration-500 rounded-none px-6">
                <Plus className="mr-2 h-4 w-4" /> Add Product
              </Button>
            } />
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto rounded-none border-none p-0">
              <div className="bg-white p-8">
                <DialogHeader className="mb-8">
                  <DialogTitle className="text-3xl font-serif">{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleProductSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Product Identity</label>
                        <Input placeholder="Product Name" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} required className="rounded-none border-gray-200 focus:border-gold" />
                        <textarea 
                          placeholder="Detailed Description" 
                          className="w-full min-h-[120px] px-3 py-2 border border-gray-200 rounded-none text-sm focus:outline-none focus:border-gold transition-colors"
                          value={productForm.description} 
                          onChange={e => setProductForm({...productForm, description: e.target.value})} 
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Price ($)</label>
                          <Input type="number" value={productForm.price} onChange={e => setProductForm({...productForm, price: Number(e.target.value)})} required className="rounded-none border-gray-200 focus:border-gold" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Stock Level</label>
                          <Input type="number" value={productForm.stock} onChange={e => setProductForm({...productForm, stock: Number(e.target.value)})} required className="rounded-none border-gray-200 focus:border-gold" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Visuals</label>
                        <Input placeholder="Primary Image URL" value={productForm.image} onChange={e => setProductForm({...productForm, image: e.target.value})} required className="rounded-none border-gray-200 focus:border-gold" />
                        <Input 
                          placeholder="Gallery URLs (comma separated)" 
                          value={productForm.images.join(', ')} 
                          onChange={e => setProductForm({...productForm, images: e.target.value.split(',').map(s => s.trim()).filter(s => s)})} 
                          className="rounded-none border-gray-200 focus:border-gold"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Classification</label>
                        <select 
                          className="w-full h-10 px-3 border border-gray-200 rounded-none text-sm focus:border-gold outline-none"
                          value={productForm.category}
                          onChange={e => setProductForm({...productForm, category: e.target.value})}
                          required
                        >
                          <option value="">Select Category</option>
                          {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Visibility</label>
                        <div className="flex items-center space-x-3 p-3 border border-gray-100">
                          <input type="checkbox" id="featured" checked={productForm.featured} onChange={e => setProductForm({...productForm, featured: e.target.checked})} className="accent-gold h-4 w-4" />
                          <label htmlFor="featured" className="text-sm font-medium">Feature on Homepage</label>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-100">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 block mb-4">Artisanal Specifications</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-400">Sizes</label>
                        <Input 
                          placeholder="S, M, L..." 
                          value={productForm.specifications.size.join(', ')} 
                          onChange={e => setProductForm({
                            ...productForm, 
                            specifications: { ...productForm.specifications, size: e.target.value.split(',').map(s => s.trim()).filter(s => s) }
                          })} 
                          className="rounded-none border-gray-200 focus:border-gold"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-400">Colors</label>
                        <Input 
                          placeholder="Noir, Gold..." 
                          value={productForm.specifications.color.join(', ')} 
                          onChange={e => setProductForm({
                            ...productForm, 
                            specifications: { ...productForm.specifications, color: e.target.value.split(',').map(s => s.trim()).filter(s => s) }
                          })} 
                          className="rounded-none border-gray-200 focus:border-gold"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-400">Material</label>
                        <Input 
                          placeholder="Silk, Leather..." 
                          value={productForm.specifications.fabric} 
                          onChange={e => setProductForm({
                            ...productForm, 
                            specifications: { ...productForm.specifications, fabric: e.target.value }
                          })} 
                          className="rounded-none border-gray-200 focus:border-gold"
                        />
                      </div>
                    </div>
                  </div>

                  <Button type="submit" className="w-full bg-black text-white hover:bg-gold hover:text-black py-8 uppercase tracking-widest text-sm font-bold transition-all duration-500 rounded-none">
                    {editingProduct ? 'Update Masterpiece' : 'Publish Masterpiece'}
                  </Button>
                </form>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <StatCard title="Inventory" value={products.length} icon={Package} trend="+2 new this week" color="bg-gold" />
        <StatCard title="Orders" value={orders.length} icon={ShoppingCart} trend="+12% from last month" color="bg-black" />
        <StatCard title="Revenue" value={`$${orders.reduce((sum, o) => sum + o.total, 0).toLocaleString()}`} icon={DollarSign} trend="+8% vs target" color="bg-gold" />
        <StatCard title="Active Staff" value={employees.length} icon={Users} color="bg-black" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        <Card className="lg:col-span-2 rounded-none border-gray-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-serif">Revenue Performance</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d4af37" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#d4af37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#999'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#999'}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: '0', fontSize: '12px' }}
                  itemStyle={{ color: '#000' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#d4af37" fillOpacity={1} fill="url(#colorAmount)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="rounded-none border-gray-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-serif">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {orders.slice(0, 5).map((order, i) => (
                <div key={order.id} className="flex items-center justify-between group cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-champagne flex items-center justify-center text-[10px] font-bold">
                      {order.customerName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-medium group-hover:text-gold transition-colors">{order.customerName}</p>
                      <p className="text-[10px] text-gray-400">{order.createdAt?.toDate ? order.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}</p>
                    </div>
                  </div>
                  <p className="text-xs font-bold">${order.total.toLocaleString()}</p>
                </div>
              ))}
            </div>
            <Button variant="link" className="w-full mt-6 text-[10px] uppercase tracking-widest font-bold text-gray-400 hover:text-gold">View All Activity</Button>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="products" className="w-full">
        <TabsList className="bg-transparent border-b border-gray-100 rounded-none h-auto p-0 space-x-12 mb-8">
          <TabsTrigger value="products" className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:text-gold data-[state=active]:bg-transparent px-0 pb-4 text-xs font-bold uppercase tracking-widest transition-all">Products</TabsTrigger>
          <TabsTrigger value="orders" className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:text-gold data-[state=active]:bg-transparent px-0 pb-4 text-xs font-bold uppercase tracking-widest transition-all">Orders</TabsTrigger>
          <TabsTrigger value="categories" className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:text-gold data-[state=active]:bg-transparent px-0 pb-4 text-xs font-bold uppercase tracking-widest transition-all">Categories</TabsTrigger>
          {isAdmin && <TabsTrigger value="employees" className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:text-gold data-[state=active]:bg-transparent px-0 pb-4 text-xs font-bold uppercase tracking-widest transition-all">Staff</TabsTrigger>}
        </TabsList>

        <TabsContent value="products">
          <div className="bg-white border border-gray-100 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div className="relative max-w-xs w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <Input placeholder="Search inventory..." className="pl-9 rounded-none border-gray-200 text-xs h-9 focus:border-gold" />
              </div>
              <Button variant="outline" size="sm" className="rounded-none text-xs border-gray-200">
                <Filter size={14} className="mr-2" /> Filter
              </Button>
            </div>
            <table className="w-full text-left">
              <thead className="bg-white text-[10px] uppercase tracking-widest font-bold text-gray-400 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-5">Product</th>
                  <th className="px-6 py-5">Category</th>
                  <th className="px-6 py-5">Price</th>
                  <th className="px-6 py-5">Stock</th>
                  <th className="px-6 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map(product => (
                  <tr key={product.id} className="text-sm hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-16 bg-gray-100 overflow-hidden flex-shrink-0">
                          <img src={product.image} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{product.name}</p>
                          <p className="text-[10px] text-gray-400 uppercase tracking-tighter">ID: {product.id.slice(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-none">
                        {categories.find(c => c.id === product.category)?.name || product.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium">${product.price.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <div className={cn("w-1.5 h-1.5 rounded-full", product.stock <= 5 ? 'bg-red-500 animate-pulse' : 'bg-green-500')} />
                        <span className={cn("text-xs", product.stock <= 5 ? 'text-red-600 font-bold' : 'text-gray-600')}>{product.stock} units</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-1">
                        <Button variant="ghost" size="icon" onClick={() => openEditProduct(product)} className="hover:text-gold"><Edit size={16} /></Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-red-400 hover:text-red-600" 
                          onClick={() => {
                            setConfirmAction({ type: 'product', id: product.id });
                            setIsConfirmDialogOpen(true);
                          }}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="orders">
          <div className="bg-white border border-gray-100 overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-white text-[10px] uppercase tracking-widest font-bold text-gray-400 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-5">Order</th>
                  <th className="px-6 py-5">Customer</th>
                  <th className="px-6 py-5">Total</th>
                  <th className="px-6 py-5">Status</th>
                  <th className="px-6 py-5">Actions</th>
                  <th className="px-6 py-5 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map(order => (
                  <tr key={order.id} className="text-sm hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-[10px] text-gray-400">#{order.id?.slice(0, 8).toUpperCase()}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{order.customerName}</div>
                      <div className="text-[10px] text-gray-400">{order.customerEmail}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">${order.total.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className={cn("rounded-none border uppercase text-[9px] tracking-widest font-bold px-2 py-0.5", getStatusColor(order.status))}>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          title="Approve"
                          className="text-green-600 hover:bg-green-50"
                          onClick={() => handleOrderStatusUpdate(order.id!, 'approved')}
                        >
                          <CheckCircle size={16} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          title="Cancel"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => handleOrderStatusUpdate(order.id!, 'cancelled')}
                        >
                          <XCircle size={16} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          title="Set Pending"
                          className="text-gray-400 hover:bg-gray-50"
                          onClick={() => handleOrderStatusUpdate(order.id!, 'pending')}
                        >
                          <Clock size={16} />
                        </Button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-gray-500 text-xs">
                      {order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : 'Just now'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="categories">
           <div className="max-w-2xl">
             <div className="flex space-x-4 mb-8">
               <Input placeholder="New Category Name" id="new-cat" className="rounded-none border-gray-200 focus:border-gold" />
               <Button onClick={async () => {
                 const name = (document.getElementById('new-cat') as HTMLInputElement).value;
                 if (!name) return;
                 await addDoc(collection(db, 'categories'), { name });
                 toast.success('Category added');
                 fetchData();
                 (document.getElementById('new-cat') as HTMLInputElement).value = '';
               }} className="bg-black text-white hover:bg-gold hover:text-black transition-all duration-500 rounded-none px-8">Add Category</Button>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               {categories.map(cat => (
                 <div key={cat.id} className="bg-white border border-gray-100 p-6 flex justify-between items-center group hover:border-gold transition-colors">
                   <div>
                     <span className="font-serif text-lg">{cat.name}</span>
                     <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">
                       {products.filter(p => p.category === cat.id).length} Products
                     </p>
                   </div>
                   <Button variant="ghost" size="icon" className="text-red-300 hover:text-red-600 transition-colors" onClick={() => {
                     setConfirmAction({ type: 'category', id: cat.id });
                     setIsConfirmDialogOpen(true);
                   }}><Trash2 size={16} /></Button>
                 </div>
               ))}
             </div>
           </div>
        </TabsContent>

        {isAdmin && (
          <TabsContent value="employees">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white border border-gray-100 overflow-hidden shadow-sm">
                <table className="w-full text-left">
                  <thead className="bg-white text-[10px] uppercase tracking-widest font-bold text-gray-400 border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-5">Staff Member</th>
                      <th className="px-6 py-5">Role</th>
                      <th className="px-6 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {employees.map(emp => (
                      <tr key={emp.uid} className="text-sm hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{emp.name || 'Anonymous Staff'}</div>
                          <div className="text-[10px] text-gray-400">{emp.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <Badge className={cn("rounded-none text-[9px] uppercase tracking-widest font-bold", emp.role === 'admin' ? 'bg-black text-white' : 'bg-champagne text-gold border-gold/20')}>
                            {emp.role}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {emp.role !== 'admin' && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-red-400 hover:text-red-600 text-[10px] uppercase tracking-widest font-bold"
                              onClick={() => {
                                setConfirmAction({ type: 'employee', id: emp.uid });
                                setIsConfirmDialogOpen(true);
                              }}
                            >
                              Revoke Access
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="bg-champagne/30 p-8 border border-gold/10">
                <h3 className="text-sm font-bold uppercase tracking-widest mb-4 text-gold">Appoint Staff</h3>
                <p className="text-xs text-gray-500 mb-6 leading-relaxed">Grant administrative privileges to registered users by their email address. They must have an existing account.</p>
                <div className="space-y-4">
                  <Input placeholder="User Email Address" id="emp-email" className="rounded-none border-gold/20 bg-white focus:border-gold" />
                  <Button onClick={async () => {
                    const email = (document.getElementById('emp-email') as HTMLInputElement).value;
                    if (!email) return;
                    const q = query(collection(db, 'users'), where('email', '==', email));
                    const snap = await getDocs(q);
                    if (snap.empty) {
                      toast.error('User not found in our records');
                      return;
                    }
                    const userDoc = snap.docs[0];
                    await updateDoc(doc(db, 'users', userDoc.id), { role: 'employee' });
                    toast.success('Staff access granted');
                    fetchData();
                    (document.getElementById('emp-email') as HTMLInputElement).value = '';
                  }} className="w-full bg-black text-white hover:bg-gold hover:text-black transition-all duration-500 rounded-none py-6 uppercase tracking-widest text-xs font-bold">
                    Grant Access
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        )}
      </Tabs>

      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent className="sm:max-w-[400px] rounded-none border-none p-0 overflow-hidden">
          <div className="bg-white p-8">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-2xl font-serif">Confirm Action</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-gray-500 mb-8 leading-relaxed">
              Are you sure you want to perform this action? This might be irreversible.
            </p>
            <div className="flex space-x-4">
              <Button 
                variant="outline" 
                className="flex-1 rounded-none border-gray-200 uppercase tracking-widest text-[10px] font-bold"
                onClick={() => setIsConfirmDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1 bg-red-600 text-white hover:bg-red-700 rounded-none uppercase tracking-widest text-[10px] font-bold"
                onClick={handleConfirmAction}
              >
                Confirm
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
