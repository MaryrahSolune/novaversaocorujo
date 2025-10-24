// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { createUserProfile, getUserProfileByEmail, type UserProfileData } from '@/services/userService';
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
  refreshCredits: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CurrentUserType | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUserProfile = useCallback(async (user: User | null) => {
    if (user && user.email) {
      try {
        const userProfileData = await getUserProfileByEmail(user.email);
        if (userProfileData) {
          // A função agora retorna { uid, profile }, então montamos o currentUser corretamente
          setCurrentUser({ uid: userProfileData.uid, ...userProfileData.profile });
        } else {
          // Fallback: Se não encontrou, cria o perfil e tenta carregar de novo.
          await createUserProfile(user.uid, user.displayName || user.email.split('@')[0], user.email);
          const newUserProfileData = await getUserProfileByEmail(user.email);
          if (newUserProfileData) {
            setCurrentUser({ uid: newUserProfileData.uid, ...newUserProfileData.profile });
          } else {
             throw new Error("Falha ao criar ou buscar o perfil do usuário após o login.");
          }
        }
      } catch (error) {
        console.error("Erro ao carregar o perfil do usuário:", error);
        setCurrentUser(null);
      } finally {
        setLoading(false);
      }
    } else {
      setCurrentUser(null);
      setLoading(false);
    }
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
    // onAuthStateChanged irá lidar com o resto.
  };
  
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // Após a criação do Firebase Auth, crie imediatamente o perfil do RTDB.
    if(userCredential.user) {
        await createUserProfile(userCredential.user.uid, displayName, email);
        // onAuthStateChanged será acionado e carregará o novo perfil.
    }
  };

  const logout = async () => {
    await signOut(auth);
    // onAuthStateChanged definirá currentUser como nulo e acionará o re-roteamento.
  };

  const refreshCredits = useCallback(async () => {
    // Re-aciona o carregamento do perfil que inclui os créditos
    const user = auth.currentUser;
    if (user) {
      setLoading(true);
      await loadUserProfile(user);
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
    refreshCredits,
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
