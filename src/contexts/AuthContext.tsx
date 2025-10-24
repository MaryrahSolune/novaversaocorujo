// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile, createUserProfile, type UserProfileData } from '@/services/userService';
import type { UserCreditsData } from '@/services/creditService';
import { useRouter } from 'next/navigation';

// A estrutura do usuário que será usada em toda a aplicação.
// O UID é adicionado para fácil acesso.
export type CurrentUserType = UserProfileData & { uid: string };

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
  const router = useRouter();

  // Função para carregar o perfil do usuário usando o UID.
  const loadUserProfile = useCallback(async (user: User) => {
    try {
      const userProfileData = await getUserProfile(user.uid);
      if (userProfileData) {
        setCurrentUser({ ...userProfileData, uid: user.uid });
      } else {
        console.warn(`Perfil para o UID ${user.uid} não encontrado. O usuário pode ter sido recém-criado.`);
        setCurrentUser(null);
      }
    } catch (error) {
      console.error("Erro ao carregar o perfil do usuário:", error);
      await signOut(auth);
      setCurrentUser(null);
    }
  }, []);

  // Monitora o estado de autenticação do Firebase.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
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
    const userCredential = await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;
    if (user) {
        const userProfile = await getUserProfile(user.uid);
        if (userProfile) {
            setCurrentUser({ ...userProfile, uid: user.uid });
            const destination = userProfile.role === 'admin' ? '/admin' : '/dashboard';
            router.replace(destination);
        } else {
             // Se o perfil não for encontrado, ainda desloga para evitar estado inconsistente
            await signOut(auth);
            throw new Error("Perfil de usuário não encontrado após o login.");
        }
    }
  };
  
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;
    if (!user) {
        throw new Error("Falha ao criar usuário na autenticação.");
    }
    
    await createUserProfile(user.uid, displayName, user.email);
    // Após criar o perfil, carrega os dados e redireciona
    const newUserProfile = await getUserProfile(user.uid);
    if(newUserProfile) {
      setCurrentUser({ ...newUserProfile, uid: user.uid });
    }
    router.replace('/dashboard');
  };

  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    router.push('/login'); 
  };

  const refreshUserProfile = useCallback(async () => {
    const user = auth.currentUser;
    if (user) {
      setLoading(true);
      await loadUserProfile(user);
      setLoading(false);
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
