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

   const loadUserProfile = useCallback(async (user: User) => {
    if (user.email) {
      const userProfileData = await getUserProfileByEmail(user.email);
      if (userProfileData) {
        setCurrentUser({ uid: userProfileData.uid, ...userProfileData.profile });
      } else {
        // This case is for when a user exists in Auth but not in RTDB.
        await createUserProfile(user.uid, user.displayName || user.email.split('@')[0], user.email);
        const newUserProfileData = await getUserProfileByEmail(user.email);
        if (newUserProfileData) {
          setCurrentUser({ uid: newUserProfileData.uid, ...newUserProfileData.profile });
        } else {
           console.error("CRITICAL: Failed to create or fetch user profile after signup.");
           setCurrentUser(null);
        }
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await loadUserProfile(user);
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadUserProfile]);

  const login = async (email: string, password_DO_NOT_USE: string) => {
    await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // onAuthStateChanged will handle the rest
  };
  
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // Create profile immediately after signup is confirmed.
    if(userCredential.user) {
        await createUserProfile(userCredential.user.uid, displayName, email);
        // Manually trigger profile load as onAuthStateChanged might be slow.
        await loadUserProfile(userCredential.user);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
  };

  const refreshUserProfile = useCallback(async () => {
    const user = auth.currentUser;
    if (user) {
      setLoading(true);
      await loadUserProfile(user);
      setLoading(false);
    }
  }, [loadUserProfile]);

  const refreshCredits = useCallback(async () => {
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
