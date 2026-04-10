import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '@/src/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile } from '@/src/types';
import { toast } from 'react-hot-toast';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isEmployee: boolean;
  toggleWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isAdmin: false,
  isEmployee: false,
  toggleWishlist: async () => {},
  isInWishlist: () => false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const docRef = doc(db, 'users', firebaseUser.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        } else {
          // Create default profile for new users
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            name: firebaseUser.displayName || '',
            role: firebaseUser.email === 'glowvista760@gmail.com' ? 'admin' : 'user',
            wishlist: [],
          };
          await setDoc(docRef, newProfile);
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const toggleWishlist = async (productId: string) => {
    if (!user || !profile) {
      toast.error('Please login to use wishlist');
      return;
    }

    const newWishlist = profile.wishlist || [];
    const isAdded = newWishlist.includes(productId);
    
    let updatedWishlist;
    if (isAdded) {
      updatedWishlist = newWishlist.filter(id => id !== productId);
      toast.success('Removed from wishlist');
    } else {
      updatedWishlist = [...newWishlist, productId];
      toast.success('Added to wishlist');
    }

    const userRef = doc(db, 'users', user.uid);
    await setDoc(userRef, { wishlist: updatedWishlist }, { merge: true });
    setProfile({ ...profile, wishlist: updatedWishlist });
  };

  const isInWishlist = (productId: string) => {
    return profile?.wishlist?.includes(productId) || false;
  };

  const isAdmin = profile?.role === 'admin' || user?.email === 'glowvista760@gmail.com';
  const isEmployee = profile?.role === 'employee' || isAdmin;

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAdmin, isEmployee, toggleWishlist, isInWishlist }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
