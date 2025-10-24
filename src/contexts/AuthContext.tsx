// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { createUserProfile, getUserProfile, type UserProfileData } from '@/services/userService';
import type { UserCreditsData } from '@/services/creditService';

// A estrutura do usuário que será usada em toda a aplicação.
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

  // Função para carregar o perfil do banco de dados usando o UID.
  const loadUserProfile = useCallback(async (user: User | null) => {
    if (user) {
      try {
        // Busca o perfil diretamente pelo UID.
        const userProfileData = await getUserProfile(user.uid);
        if (userProfileData) {
          setCurrentUser({ ...userProfileData, uid: user.uid });
        } else {
           // Se o perfil não existe (pode acontecer em um fluxo de erro),
           // desloga o usuário para evitar um estado inconsistente.
           console.error(`Perfil não encontrado para uid: ${user.uid}. Deslogando.`);
           await signOut(auth);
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

  // Monitora o estado de autenticação do Firebase.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setLoading(true);
      loadUserProfile(user);
    });
    return () => unsubscribe();
  }, [loadUserProfile]);

  // Função de login.
  const login = async (email: string, password_DO_NOT_USE: string) => {
    await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // onAuthStateChanged cuidará de carregar o perfil.
  };
  
  // Função de cadastro (signup) com fluxo síncrono correto.
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    // 1. Cria o usuário no Firebase Authentication.
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;

    // 2. Se a criação no autenticador for bem-sucedida, cria o perfil no banco de dados.
    if (user) {
        // Espera a função de criação do perfil terminar. Isso é crucial.
        await createUserProfile(user.uid, displayName, user.email || email);
        
        // 3. Força o recarregamento dos dados do usuário já com o perfil criado no banco.
        // Isso garante que o estado da aplicação seja atualizado imediatamente.
        await loadUserProfile(user);
    }
  };

  // Função de logout.
  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
  };

  // Função para forçar a atualização do perfil.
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
