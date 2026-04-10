export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  images?: string[];
  category: string;
  stock: number;
  featured: boolean;
  specifications?: {
    size?: string[];
    color?: string[];
    fabric?: string;
    [key: string]: any;
  };
}

export interface Category {
  id: string;
  name: string;
  description?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  items: {
    productId: string;
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  status: 'pending' | 'approved' | 'cancelled' | 'shipped' | 'delivered';
  createdAt: any; // Firestore Timestamp
}

export interface UserProfile {
  uid: string;
  email: string;
  name?: string;
  role: 'admin' | 'employee' | 'user';
  wishlist?: string[];
}
