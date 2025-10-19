// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth, rtdb } from '@/lib/firebase';
import { ref, get } from 'firebase/database';
import type { UserCreditsData } from '@/services/creditService';
import { createUserProfile, getUserProfile, type UserProfileData } from '@/services/userService';

type CurrentUserType = UserProfileData & { uid: string };

interface AuthContextType {
  currentUser: CurrentUserType | null;
  userProfile: UserProfileData | null;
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

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<CurrentUserType | null>(null);
  const [userCredits, setUserCredits] = useState<UserCreditsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [creditsLoading, setCreditsLoading] = useState(true);

  const loadUserProfile = useCallback(async (user: User): Promise<void> => {
    try {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        const fullProfile: CurrentUserType = { uid: user.uid, ...profile };
        setCurrentUser(fullProfile);
        setUserCredits(profile.credits || null);
      } else {
        // This case might happen if RTDB profile creation fails after auth creation.
        // We sign out to prevent a broken state.
        await signOut(auth);
        setCurrentUser(null);
        setUserCredits(null);
      }
    } catch (error) {
      console.error("Erro ao carregar perfil de usuário do RTDB, deslogando:", error);
      await signOut(auth);
      setCurrentUser(null);
      setUserCredits(null);
    } finally {
      setCreditsLoading(false);
      setLoading(false); // Mark loading as complete only after profile fetch attempt.
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Profile and user data will be loaded, but set loading to false AFTER that.
        await loadUserProfile(user);
      } else {
        // No user, so we are done loading.
        setCurrentUser(null);
        setUserCredits(null);
        setCreditsLoading(false);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [loadUserProfile]);

  const login = async (email: string, password_DO_NOT_USE: string): Promise<void> => {
    // signInWithEmailAndPassword will trigger onAuthStateChanged,
    // which will then handle loading the profile and setting the loading state.
    await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
  };

  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string): Promise<void> => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;
    if (user) {
        // Create the profile in RTDB. onAuthStateChanged will handle the rest.
        await createUserProfile(user.uid, displayName, email);
    } else {
        throw new Error("A criação do usuário falhou, nenhum usuário retornado.");
    }
  };

  const logout = async () => {
    await signOut(auth);
    // onAuthStateChanged will handle setting state to null.
  };

  const refreshUserProfile = useCallback(async () => {
    const user = auth.currentUser;
    if (user) {
      setLoading(true);
      await loadUserProfile(user);
    }
  }, [loadUserProfile]);
  
  const refreshCredits = useCallback(async () => {
    const user = auth.currentUser;
    if (user) {
      setCreditsLoading(true);
      try {
        const creditsRef = ref(rtdb, `users/${user.uid}/profile/credits`);
        const snapshot = await get(creditsRef);
        if (snapshot.exists()) {
          setUserCredits(snapshot.val());
        }
      } catch (error) {
        console.error("Erro ao atualizar créditos:", error);
      } finally {
        setCreditsLoading(false);
      }
    }
  }, []);

  const value: AuthContextType = {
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

  // Do not render children until the initial loading is complete
  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
