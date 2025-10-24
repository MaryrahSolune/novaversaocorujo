// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile, type UserProfileData } from '@/services/userService';
import type { UserCreditsData } from '@/services/creditService';

// A estrutura do usuário que será usada em toda a aplicação.
// O UID é adicionado para fácil acesso.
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

  // Função para carregar o perfil do usuário usando o UID.
  // Esta é a abordagem mais direta e segura após o login.
  const loadUserProfile = useCallback(async (user: User) => {
    try {
      const userProfileData = await getUserProfile(user.uid);
      if (userProfileData) {
        setCurrentUser({ ...userProfileData, uid: user.uid });
      } else {
        // Se o perfil não for encontrado, pode haver um atraso na criação pela Cloud Function.
        // Vamos tentar novamente após um breve período.
        console.warn("Perfil não encontrado, tentando novamente em 3 segundos...");
        await new Promise(resolve => setTimeout(resolve, 3000));
        const retryProfileData = await getUserProfile(user.uid);
        if (retryProfileData) {
          setCurrentUser({ ...retryProfileData, uid: user.uid });
        } else {
          console.error("Erro crítico: Perfil de usuário não encontrado no banco de dados mesmo após a tentativa.");
          await signOut(auth); // Desloga para evitar estado inconsistente.
          setCurrentUser(null);
        }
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
    // onAuthStateChanged cuidará do resto.
  };
  
  // Função de cadastro (signup).
  // AGORA, ela APENAS cria o usuário no Firebase Auth. A Cloud Function cuidará da criação do perfil no DB.
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // Não é mais necessário criar o perfil aqui. O onAuthStateChanged será acionado
    // e o `loadUserProfile` encontrará o perfil criado pela Cloud Function.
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