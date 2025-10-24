// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { createUserProfile, getUserProfileByEmail, type UserProfileData } from '@/services/userService';
import type { UserCreditsData } from '@/services/creditService';

type CurrentUserType = UserProfileData & { uid: string };

interface AuthContextType {
  currentUser: CurrentUserType | null;
  loading: boolean;
  creditsLoading: boolean; 
  login: (email: string, password_DO_NOT_USE: string) => Promise<void>;
  signup: (displayName: string, email: string, password_DO_NOT_USE: string) => Promise<void>;
  logout: () => Promise<void>;
  userCredits: UserCreditsData | null;
  refreshCredits: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CurrentUserType | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUserProfile = useCallback(async (user: User | null) => {
    if (user && user.email) {
      try {
        const userProfileData = await getUserProfileByEmail(user.email);
        if (userProfileData) {
          setCurrentUser(userProfileData);
        } else {
           // This case can happen if profile creation failed or is in progress.
           // For signup, the profile will be loaded again after creation.
           setCurrentUser(null);
        }
      } catch (error) {
        console.error("Erro ao carregar o perfil do usuário:", error);
        setCurrentUser(null);
      }
    } else {
      setCurrentUser(null);
    }
    setLoading(false);
  }, []);


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setLoading(true);
      loadUserProfile(user);
    });
    return () => unsubscribe();
  }, [loadUserProfile]);

  const login = async (email: string, password_DO_NOT_USE: string) => {
    await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // onAuthStateChanged will handle the rest.
  };
  
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;
    if (user) {
        // Wait for profile creation to complete before proceeding.
        await createUserProfile(user.uid, displayName, email);
        // Force a reload of the profile to ensure UI consistency.
        await loadUserProfile(user);
    }
  };

  const logout = async () => {
    await signOut(auth);
    // onAuthStateChanged will set currentUser to null.
  };

  const refreshCredits = useCallback(async () => {
    // This function can now be simplified as loadUserProfile is the source of truth
    if (auth.currentUser) {
      setLoading(true);
      await loadUserProfile(auth.currentUser);
    }
  }, [loadUserProfile]);


  const value = {
    currentUser,
    userCredits: currentUser?.credits || null,
    loading,
    creditsLoading: loading,
    login,
    signup,
    logout,
    refreshCredits,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
