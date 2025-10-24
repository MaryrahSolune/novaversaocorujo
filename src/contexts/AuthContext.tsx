// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile, createUserProfile, type UserProfileData } from '@/services/userService';
import type { UserCreditsData } from '@/services/creditService';
import { useRouter } from 'next/navigation'; // Importa o useRouter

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
  const router = useRouter(); // Inicializa o router

  // Função para carregar o perfil do usuário usando o UID.
  const loadUserProfile = useCallback(async (user: User) => {
    try {
      const userProfileData = await getUserProfile(user.uid);
      if (userProfileData) {
        setCurrentUser({ ...userProfileData, uid: user.uid });
      } else {
        // Isso pode acontecer se houver um atraso na criação do perfil após o signup.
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

  // Função de login.
  const login = async (email: string, password_DO_NOT_USE: string) => {
    await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // onAuthStateChanged cuidará de carregar o perfil e o AuthGuard fará o redirecionamento.
  };
  
  // Função de cadastro (signup) com redirecionamento explícito.
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;
    if (!user) {
        throw new Error("Falha ao criar usuário na autenticação.");
    }
    
    // Cria o perfil no Realtime Database e aguarda a conclusão.
    await createUserProfile(user.uid, displayName, user.email);

    // Força o redirecionamento para o dashboard após o sucesso.
    // Isso garante que o usuário saia da página de signup.
    router.replace('/dashboard');
  };

  // Função de logout.
  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    router.push('/login'); // Garante que o usuário seja levado para a página de login
  };

  // Função para forçar a atualização do perfil.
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
