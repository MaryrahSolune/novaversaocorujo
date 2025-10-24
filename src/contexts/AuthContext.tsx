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

  // Monitora o estado de autenticação do Firebase.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      if (user) {
        try {
          const userProfileData = await getUserProfile(user.uid);
          if (userProfileData) {
            setCurrentUser({ ...userProfileData, uid: user.uid });
          } else {
            // Este caso pode acontecer se a criação do perfil falhar por algum motivo.
            // Deslogar garante que não ficamos em um estado inconsistente.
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
    });
    return () => unsubscribe();
  }, []);

  // Função de login.
  const login = async (email: string, password_DO_NOT_USE: string) => {
    await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // onAuthStateChanged cuidará de carregar o perfil e atualizar o estado.
  };
  
  // Função de cadastro (signup) com fluxo síncrono para evitar race conditions.
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    // 1. Cria o usuário no Firebase Authentication.
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;

    // 2. Se a criação no autenticador for bem-sucedida, cria o perfil no banco de dados.
    if (user) {
      // Esta função agora retorna o perfil criado
      const newUserProfile = await createUserProfile(user.uid, displayName, user.email || email);
      
      // 3. Atualiza o estado local imediatamente com o novo perfil,
      //    evitando a necessidade de esperar pelo onAuthStateChanged.
      setCurrentUser({
        ...newUserProfile,
        uid: user.uid,
      });
    } else {
        throw new Error("Não foi possível criar o usuário no Firebase Authentication.");
    }
  };

  // Função de logout.
  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
  };

  // Função para forçar a atualização do perfil.
  const refreshUserProfile = useCallback(async () => {
    const user = auth.currentUser;
    if (user) {
      setLoading(true);
      try {
        const userProfileData = await getUserProfile(user.uid);
        if (userProfileData) {
          setCurrentUser({ ...userProfileData, uid: user.uid });
        }
      } catch (error) {
        console.error("Erro ao forçar a atualização do perfil:", error);
      } finally {
        setLoading(false);
      }
    }
  }, []);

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