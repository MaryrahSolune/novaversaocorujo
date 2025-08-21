
'use client';

import type { User } from 'firebase/auth';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { auth, rtdb } from '@/lib/firebase';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { ref, onValue, off, get } from 'firebase/database';
import type { UserCreditsData } from '@/services/creditService';
import { getUserProfile, type UserProfileData } from '@/services/userService';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfileData | null;
  userCredits: UserCreditsData | null;
  loading: boolean;
  logout: () => Promise<void>;
  refreshCredits: () => void;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [userCredits, setUserCredits] = useState<UserCreditsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = useCallback(async (uid: string) => {
    try {
      const profileData = await getUserProfile(uid);
      setUserProfile(profileData);

      const creditsRef = ref(rtdb, `users/${uid}/credits`);
      const creditsListener = onValue(creditsRef, (snapshot) => {
        setUserCredits(snapshot.val() as UserCreditsData);
      }, (error) => {
        console.error("Error fetching user credits:", error);
        setUserCredits(null);
      });
      return () => off(creditsRef, 'value', creditsListener);
    } catch (error) {
      console.error("Error fetching user data:", error);
      setUserProfile(null);
      setUserCredits(null);
      return () => {};
    }
  }, []);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      setCurrentUser(user);
      
      let creditsCleanup: (() => void) | null = null;
      
      if (user) {
        // Fetch profile and credits data together
        const profileData = await getUserProfile(user.uid);
        setUserProfile(profileData);
        
        const creditsRef = ref(rtdb, `users/${user.uid}/credits`);
        creditsCleanup = onValue(creditsRef, (snapshot) => {
          setUserCredits(snapshot.val() as UserCreditsData);
        });

      } else {
        // Clear all user data on logout
        setUserProfile(null);
        setUserCredits(null);
      }
      
      setLoading(false);
      
      return () => {
        if (creditsCleanup) {
          creditsCleanup();
        }
      };
    });

    return () => {
      unsubscribeAuth();
    };
  }, []);


  const logout = async () => {
    try {
      await firebaseSignOut(auth);
      setUserProfile(null);
      setUserCredits(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const refreshCredits = useCallback(async () => {
    if (currentUser) {
       const creditsRef = ref(rtdb, `users/${currentUser.uid}/credits`);
       try {
          const snapshot = await get(creditsRef);
          setUserCredits(snapshot.val() as UserCreditsData);
       } catch (error) {
          console.error("Error refreshing credits manually:", error);
       }
    }
  }, [currentUser]);

  const refreshUserProfile = useCallback(async () => {
    if (currentUser) {
      try {
        const profile = await getUserProfile(currentUser.uid);
        setUserProfile(profile);
      } catch (error) {
        console.error("Error refreshing user profile:", error);
      }
    }
  }, [currentUser]);
  
  const value = {
    currentUser,
    userProfile,
    userCredits,
    loading,
    logout,
    refreshCredits,
    refreshUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
