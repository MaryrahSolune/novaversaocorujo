
// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth, rtdb } from '@/lib/firebase';
import { ref, get } from 'firebase/database';
import type { UserCreditsData } from '@/services/creditService';
import { createUserProfile, getUserProfile, type UserProfileData } from '@/services/userService';

type CurrentUserType = UserProfileData & { uid: string };

interface AuthContextType {
  currentUser: CurrentUserType | null;
  userProfile: UserProfileData | null;
  userCredits: UserCreditsData | null;
  loading: boolean;
  creditsLoading: boolean;
  login: (email: string, password_DO_NOT_USE: string) => Promise<void>;
  signup: (displayName: string, email: string, password_DO_NOT_USE: string) => Promise<void>;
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

  const loadUserProfile = useCallback(async (user: User): Promise<void> => {
    try {
      let profile = await getUserProfile(user.uid);
      
      // Se o perfil não existir no banco de dados (caso raro, falha de rede na criação),
      // o sistema cria um perfil básico para garantir que o usuário não fique bloqueado.
      if (!profile) {
        console.warn(`Profile not found for authenticated user ${user.uid}. Creating one now.`);
        await createUserProfile(user.uid, user.displayName || user.email!, user.email!);
        profile = await getUserProfile(user.uid); 
      }

      if (profile) {
        const fullProfile: CurrentUserType = { uid: user.uid, ...profile };
        setCurrentUser(fullProfile);
        setUserCredits(profile.credits || null);
      } else {
         throw new Error("Failed to load or create user profile.");
      }
    } catch (error) {
      console.error("Error loading user profile from RTDB:", error);
      // Em caso de erro ao carregar o perfil, deslogamos o usuário para evitar um estado inconsistente.
      await signOut(auth);
      setCurrentUser(null);
      setUserCredits(null);
    } finally {
      // Garante que o loading principal só termine após o perfil estar resolvido.
      setLoading(false);
      setCreditsLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Apenas carrega o perfil se for um usuário diferente do que já está no estado.
        if (!currentUser || currentUser.uid !== user.uid) {
            setLoading(true);
            setCreditsLoading(true);
            await loadUserProfile(user);
        }
      } else {
        // Se o usuário deslogou, limpa todos os estados.
        setCurrentUser(null);
        setUserCredits(null);
        setLoading(false);
        setCreditsLoading(false);
      }
    });
    return () => unsubscribe();
  // A dependência foi ajustada para evitar re-execuções desnecessárias.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password_DO_NOT_USE: string): Promise<void> => {
    setLoading(true);
    await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // onAuthStateChanged cuidará do resto do fluxo de carregamento.
  };

  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string): Promise<void> => {
    setLoading(true);
    // 1. Cria o usuário apenas no serviço de autenticação.
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;
    if (user) {
        // 2. Chama a função de serviço (que age como um script de backend) para criar o perfil no banco de dados.
        await createUserProfile(user.uid, displayName, email);
    } else {
        setLoading(false);
        throw new Error("A criação do usuário falhou, nenhum usuário retornado.");
    }
    // 3. onAuthStateChanged detectará o novo usuário logado e carregará o perfil recém-criado.
  };

  const logout = async () => {
    await signOut(auth);
  };

  const refreshUserProfile = useCallback(async () => {
    const user = auth.currentUser;
    if (user) {
      setLoading(true);
      await loadUserProfile(user);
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
