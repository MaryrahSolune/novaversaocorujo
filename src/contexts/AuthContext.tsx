// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { createUserProfile, getUserProfile, type UserProfileData } from '@/services/userService';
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
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CurrentUserType | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUserProfile = useCallback(async (user: User | null) => {
    if (user) {
      try {
        const userProfileData = await getUserProfile(user.uid);
        if (userProfileData) {
          setCurrentUser({ ...userProfileData, uid: user.uid });
        } else {
           // Isso acontece se a escrita do perfil falhar ou se o usuário foi deletado do DB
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
    // onAuthStateChanged irá lidar com o carregamento do perfil.
  };
  
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;
    if (user) {
        // Primeiro, cria o perfil no banco de dados e ESPERA a conclusão.
        await createUserProfile(user.uid, displayName, user.email || email);
        // Depois, força o recarregamento dos dados do usuário já com o perfil criado.
        await loadUserProfile(user);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
  };

  const refreshUserProfile = useCallback(async () => {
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
