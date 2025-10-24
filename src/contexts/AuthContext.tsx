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
  userProfile: UserProfileData | null; // For legacy compatibility in components
  userCredits: UserCreditsData | null;
  loading: boolean;
  creditsLoading: boolean;
  login: (email: string, password_DO_NOT_USE: string) => Promise<void>;
  signup: (displayName: string, email: string, password_DO_NOT_USE: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshCredits: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CurrentUserType | null>(null);
  const [loading, setLoading] = useState(true);

  const userCredits = currentUser?.credits || null;
  const creditsLoading = loading;

  const handleUser = useCallback(async (user: User | null) => {
    if (user && user.email) {
      const userProfileData = await getUserProfileByEmail(user.email);
      if (userProfileData) {
        setCurrentUser({ uid: userProfileData.uid, ...userProfileData.profile });
      } else {
         console.warn(`Profile for ${user.email} not found. Creating one.`);
         await createUserProfile(user.uid, user.displayName || user.email.split('@')[0], user.email);
         const newUserProfile = await getUserProfileByEmail(user.email);
         if (newUserProfile) {
           setCurrentUser({ uid: newUserProfile.uid, ...newUserProfile.profile });
         } else {
           console.error("CRITICAL: Failed to create or fetch user profile after signup.");
           setCurrentUser(null);
         }
      }
    } else {
      setCurrentUser(null);
    }
    setLoading(false);
  }, []);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, handleUser);
    return () => unsubscribe();
  }, [handleUser]);
  
  const login = async (email: string, password_DO_NOT_USE: string) => {
    await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
  };
  
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // The onAuthStateChanged listener will handle profile creation.
  };

  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
  };

  const refreshUserProfile = useCallback(async () => {
    const user = auth.currentUser;
    if (user) {
      setLoading(true);
      await handleUser(user);
    }
  }, [handleUser]);

  const refreshCredits = useCallback(async () => {
    // This is now handled by refreshUserProfile which re-fetches the entire profile
    await refreshUserProfile();
  }, [refreshUserProfile]);

  const value = {
    currentUser,
    userProfile: currentUser,
    userCredits,
    loading,
    creditsLoading,
    login,
    signup,
    logout,
    refreshCredits,
    refreshUserProfile,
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
