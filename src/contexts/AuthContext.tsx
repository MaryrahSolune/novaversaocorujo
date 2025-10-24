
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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CurrentUserType | null>(null);
  const [loading, setLoading] = useState(true);

  const userCredits = currentUser?.credits || null;
  const creditsLoading = loading;

  const loadUserProfile = useCallback(async (user: User | null) => {
    if (user && user.email) {
      try {
        const userProfileData = await getUserProfileByEmail(user.email);
        if (userProfileData) {
          setCurrentUser({ uid: userProfileData.uid, ...userProfileData.profile });
        } else {
          // This case is for when a user exists in Auth but not in RTDB.
          // This might happen if RTDB data was manually deleted. We re-create it.
          await createUserProfile(user.uid, user.displayName || user.email.split('@')[0], user.email);
          const newUserProfileData = await getUserProfileByEmail(user.email);
          if (newUserProfileData) {
            setCurrentUser({ uid: newUserProfileData.uid, ...newUserProfileData.profile });
          } else {
             console.error("CRITICAL: Failed to create or fetch user profile after login.");
             setCurrentUser(null);
          }
        }
      } catch (error) {
        console.error("Error loading user profile:", error);
        setCurrentUser(null);
      }
    } else {
      setCurrentUser(null);
    }
    // Set loading to false only after all user-related state changes are done.
    setLoading(false);
  }, []);


  useEffect(() => {
    // onAuthStateChanged returns an unsubscribe function
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setLoading(true); // Set loading to true when auth state is changing
      loadUserProfile(user);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [loadUserProfile]);

  const login = async (email: string, password_DO_NOT_USE: string) => {
    await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // onAuthStateChanged will handle loading the profile
  };
  
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // Create profile immediately after signup is confirmed.
    if(userCredential.user) {
        await createUserProfile(userCredential.user.uid, displayName, email);
        // onAuthStateChanged will handle loading the profile
    }
  };

  const logout = async () => {
    await signOut(auth);
    // onAuthStateChanged will set currentUser to null
  };

  const refreshCredits = useCallback(async () => {
    // This function can be simplified, as the user profile is the single source of truth now.
    // We just need to re-trigger the load.
    const user = auth.currentUser;
    if (user) {
      setLoading(true);
      await loadUserProfile(user);
    }
  }, [loadUserProfile]);

  const value = {
    currentUser,
    userProfile: currentUser, // Keep for backward compatibility if used elsewhere
    userCredits,
    loading,
    creditsLoading,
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
