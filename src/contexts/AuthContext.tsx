// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { createUserProfile, getUserProfileByEmail, type UserProfileData } from '@/services/userService';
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

  // Função para carregar o perfil do usuário usando o e-mail.
  const loadUserProfile = useCallback(async (user: User) => {
    if (user.email) {
      try {
        const userProfileData = await getUserProfileByEmail(user.email);
        if (userProfileData) {
          setCurrentUser({ ...userProfileData, uid: user.uid });
        } else {
          // O perfil pode não existir imediatamente após o cadastro, então tentamos criá-lo.
          // Isso serve como uma salvaguarda.
          console.warn("Perfil não encontrado, tentando criar um perfil de backup...");
          const newProfile = await createUserProfile(user.uid, user.displayName || user.email.split('@')[0], user.email);
          setCurrentUser({ ...newProfile, uid: user.uid });
        }
      } catch (error) {
        console.error("Erro ao carregar o perfil do usuário pelo e-mail:", error);
        await signOut(auth); // Desloga em caso de erro crítico para evitar estado inconsistente.
        setCurrentUser(null);
      }
    } else {
        console.error("Usuário autenticado sem e-mail.");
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
    const userCredential = await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // onAuthStateChanged cuidará do resto.
  };
  
  // Função de cadastro (signup).
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;

    if (user) {
      // Cria o perfil imediatamente após a criação no autenticador.
      const newUserProfile = await createUserProfile(user.uid, displayName, user.email || email);
      // Atualiza o estado local imediatamente para evitar condições de corrida.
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
