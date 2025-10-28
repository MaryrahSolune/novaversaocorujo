// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile, createUserProfile, type UserProfileData, type UserCreditsData } from '@/services/userService';
import { useRouter } from 'next/navigation';

// A estrutura do usuário que será usada em toda a aplicação.
// O UID é adicionado para fácil acesso.
export type CurrentUserType = UserProfileData & { uid: string };

interface AuthContextType {
  currentUser: CurrentUserType | null;
  userCredits: UserCreditsData | null; // Apenas os dados de crédito
  loading: boolean;
  creditsLoading: boolean; 
  login: (email: string, password_DO_NOT_USE: string) => Promise<void>;
  signup: (displayName: string, email: string, password_DO_NOT_USE: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CurrentUserType | null>(null);
  const [userCredits, setUserCredits] = useState<UserCreditsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [creditsLoading, setCreditsLoading] = useState(true);
  const router = useRouter();

  // Função centralizada para carregar todos os dados do usuário.
  const loadUserData = useCallback(async (user: User) => {
    setLoading(true);
    setCreditsLoading(true);
    try {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        // Separa o perfil principal dos dados de crédito para gerenciamento de estado mais fácil
        const { credits, ...mainProfile } = profile;
        setCurrentUser({ ...mainProfile, uid: user.uid });
        setUserCredits(credits || { balance: 0, freeCreditClaimed: false });
      } else {
        console.warn(`Perfil para o UID ${user.uid} não encontrado. Isso não deveria acontecer após o login/cadastro.`);
        await signOut(auth); // Desloga para evitar estado inconsistente
        setCurrentUser(null);
        setUserCredits(null);
      }
    } catch (error) {
      console.error("Erro ao carregar dados do usuário:", error);
      await signOut(auth);
      setCurrentUser(null);
      setUserCredits(null);
    } finally {
      setLoading(false);
      setCreditsLoading(false);
    }
  }, []);

  // Monitora o estado de autenticação do Firebase.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await loadUserData(user);
      } else {
        setCurrentUser(null);
        setUserCredits(null);
        setLoading(false);
        setCreditsLoading(false);
      }
    });
    return () => unsubscribe();
  }, [loadUserData]);

  const login = async (email: string, password_DO_NOT_USE: string) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // O onAuthStateChanged vai detectar a mudança e chamar loadUserData.
    const userProfile = await getUserProfile(userCredential.user.uid);
    const destination = userProfile?.role === 'admin' ? '/admin' : '/dashboard';
    router.replace(destination);
  };
  
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;
    if (!user) {
        throw new Error("Falha ao criar usuário na autenticação.");
    }
    
    // Cria o perfil no banco de dados. O onAuthStateChanged cuidará de carregar os dados.
    await createUserProfile(user.uid, displayName, user.email);
    router.replace('/dashboard');
  };

  const logout = async () => {
    await signOut(auth);
    // O onAuthStateChanged cuidará de limpar o estado.
    router.push('/login'); 
  };

  const refreshUserProfile = useCallback(async () => {
    const user = auth.currentUser;
    if (user) {
      await loadUserData(user);
    }
  }, [loadUserData]);

  const value = {
    currentUser,
    userCredits,
    loading,
    creditsLoading,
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
