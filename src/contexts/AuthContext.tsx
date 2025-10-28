// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile, createUserProfile, type UserProfileData } from '@/services/userService';
import { getUserCredits, type UserCreditsData } from '@/services/creditService';
import { useRouter } from 'next/navigation';

// A estrutura do usuário que será usada em toda a aplicação.
// O UID é adicionado para fácil acesso.
export type CurrentUserType = UserProfileData & { uid: string };

interface AuthContextType {
  currentUser: CurrentUserType | null;
  userCredits: UserCreditsData | null;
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

  // Função para carregar o perfil completo do usuário e seus créditos.
  const loadUserData = useCallback(async (user: User) => {
    setLoading(true);
    setCreditsLoading(true);
    try {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        setCurrentUser({ ...profile, uid: user.uid });
        // O perfil do RTDB já contém os créditos, então podemos usá-los diretamente
        // e, se necessário, buscar separadamente como fallback.
        const credits = profile.credits || await getUserCredits(user.uid);
        setUserCredits(credits);
      } else {
        // Isso pode acontecer se o perfil ainda não foi criado no RTDB.
        console.warn(`Perfil para o UID ${user.uid} não encontrado.`);
        setCurrentUser(null);
        setUserCredits(null);
      }
    } catch (error) {
      console.error("Erro ao carregar dados do usuário:", error);
      await signOut(auth); // Desloga em caso de erro para evitar estado inconsistente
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
    const user = userCredential.user;
    if (user) {
        await loadUserData(user); // Carrega todos os dados após o login
        // O redirecionamento pode ser feito após o carregamento dos dados
        const userProfile = await getUserProfile(user.uid);
        const destination = userProfile?.role === 'admin' ? '/admin' : '/dashboard';
        router.replace(destination);
    }
  };
  
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;
    if (!user) {
        throw new Error("Falha ao criar usuário na autenticação.");
    }
    
    // Cria o perfil e depois carrega todos os dados
    await createUserProfile(user.uid, displayName, user.email);
    await loadUserData(user);
    router.replace('/dashboard');
  };

  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    setUserCredits(null);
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
