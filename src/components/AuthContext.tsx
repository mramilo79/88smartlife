import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  User as FirebaseUser,
  signOut
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

type AuthContextType = {
  user: FirebaseUser | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  isAuthReady: boolean;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Check Firestore for admin role
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          const adminStatus = userDoc.data().role === 'admin';
          setIsAdmin(adminStatus);
          if (adminStatus) {
            import('../lib/store').then(m => m.seedDatabase());
          }
        } else {
          // Default admin check based on email
          const isDefaultAdmin = firebaseUser.email === 'mmrshoponline@gmail.com';
          setIsAdmin(isDefaultAdmin);
          
          if (isDefaultAdmin) {
            import('../lib/store').then(m => m.seedDatabase());
          }
          
          // Create user profile if it doesn't exist
          try {
            await setDoc(doc(db, 'users', firebaseUser.uid), {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              role: isDefaultAdmin ? 'admin' : 'user',
              createdAt: Date.now()
            });
          } catch (error) {
            console.error('Error creating user profile:', error);
          }
        }
      } else {
        setIsAdmin(false);
      }
      
      setIsAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, isLoggedIn: !!user, isAdmin, isAuthReady, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

