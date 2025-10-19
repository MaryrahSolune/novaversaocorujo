// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth, rtdb } from '@/lib/firebase';
import { ref, get } from 'firebase/database';
import type { UserCreditsData } from '@/services/creditService';
import { createUserProfile, getUserProfile, type UserProfileData } from '@/services/userService';
import { useRouter, usePathname } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

// O currentUser agora pode ser o User do Firebase ou o nosso perfil combinado.
// Para simplicidade e consistência, usaremos o nosso perfil enriquecido com o UID.
type CurrentUserType = UserProfileData & { uid: string };

interface AuthContextType {
  currentUser: CurrentUserType | null;
  userProfile: UserProfileData | null; // Mantido para consistência, mas é o mesmo que currentUser
  userCredits: UserCreditsData | null;
  loading: boolean;
  creditsLoading: boolean;
  login: (email: string, password_DO_NOT_USE: string) => Promise<CurrentUserType | null>;
  signup: (displayName: string, email: string, password_DO_NOT_USE: string) => Promise<boolean>;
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

  const loadUserProfile = useCallback(async (user: User): Promise<CurrentUserType | null> => {
    try {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        const fullProfile: CurrentUserType = { uid: user.uid, ...profile };
        setCurrentUser(fullProfile);
        setUserCredits(profile.credits || null);
        return fullProfile;
      }
      return null;
    } catch (error) {
      console.error("Erro ao carregar perfil de usuário do RTDB:", error);
      // Don't sign out here, just return null. AuthGuard will handle redirection.
      setCurrentUser(null);
      setUserCredits(null);
      return null;
    } finally {
      setCreditsLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await loadUserProfile(user);
      } else {
        setCurrentUser(null);
        setUserCredits(null);
        setCreditsLoading(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadUserProfile]);

  const login = async (email: string, password_DO_NOT_USE: string): Promise<CurrentUserType | null> => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    if (userCredential.user) {
      const userProfile = await loadUserProfile(userCredential.user);
      return userProfile;
    }
    return null;
  };

  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string): Promise<boolean> => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;
    if (user) {
        await createUserProfile(user.uid, displayName, email);
        // The onAuthStateChanged listener will handle setting the user state.
        return true;
    }
    return false;
  };

  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    setUserCredits(null);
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

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};