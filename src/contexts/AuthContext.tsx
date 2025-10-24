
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
  creditsLoading: boolean; // Maintained for compatibility
  login: (email: string, password_DO_NOT_USE: string) => Promise<void>;
  signup: (displayName: string, email: string, password_DO_NOT_USE: string) => Promise<void>;
  logout: () => Promise<void>;
  userCredits: UserCreditsData | null; // For direct access
  refreshCredits: () => Promise<void>; // Kept for manual refresh if needed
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
          setCurrentUser({ uid: userProfileData.uid, ...userProfileData.profile });
        } else {
          // This case should ideally be handled by signup, but as a fallback:
          await createUserProfile(user.uid, user.displayName || user.email.split('@')[0], user.email);
          const newUserProfileData = await getUserProfileByEmail(user.email);
          if (newUserProfileData) {
            setCurrentUser({ uid: newUserProfileData.uid, ...newUserProfileData.profile });
          } else {
            throw new Error("Failed to create or fetch user profile after login.");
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
    // After Firebase Auth creation, immediately create the RTDB profile.
    if(userCredential.user) {
        await createUserProfile(userCredential.user.uid, displayName, email);
        // onAuthStateChanged will fire and load the new profile.
    }
  };

  const logout = async () => {
    await signOut(auth);
    // onAuthStateChanged will set currentUser to null and trigger re-route.
  };

  const refreshCredits = useCallback(async () => {
    // Re-triggers the profile load which includes credits
    const user = auth.currentUser;
    if (user) {
      setLoading(true);
      await loadUserProfile(user);
    }
  }, [loadUserProfile]);


  const value = {
    currentUser,
    userProfile: currentUser, // Legacy for components that might still use it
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
