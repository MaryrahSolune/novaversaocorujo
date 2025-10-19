
// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth, rtdb } from '@/lib/firebase';
import { ref, get } from 'firebase/database';
import type { UserCreditsData } from '@/services/creditService';
import { createUserProfile, getUserProfile, type UserProfileData } from '@/services/userService';
import { useRouter, usePathname } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

// O currentUser agora pode ser o User do Firebase ou o nosso perfil combinado.
// Para simplicidade e consistência, usaremos o nosso perfil enriquecido com o UID.
type CurrentUserType = UserProfileData & { uid: string };

interface AuthContextType {
  currentUser: CurrentUserType | null;
  userProfile: UserProfileData | null; // Mantido para consistência, mas é o mesmo que currentUser
  userCredits: UserCreditsData | null;
  loading: boolean;
  creditsLoading: boolean;
  login: (email: string, password_DO_NOT_USE: string) => Promise<CurrentUserType | null>;
  signup: (displayName: string, email: string, password_DO_NOT_USE: string) => Promise<boolean>;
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
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  const loadUserProfile = useCallback(async (user: User): Promise<CurrentUserType | null> => {
    setCreditsLoading(true);
    try {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        const fullProfile: CurrentUserType = { uid: user.uid, ...profile };
        setCurrentUser(fullProfile);
        setUserCredits(profile.credits || null);
        return fullProfile;
      } else {
        // This can happen if DB entry creation fails after auth creation.
        // We'll log out the user to prevent an inconsistent state.
        console.warn("Usuário autenticado sem perfil no RTDB. Desconectando para segurança.");
        await signOut(auth);
        return null;
      }
    } catch (error) {
      console.error("Erro ao carregar perfil de usuário do RTDB:", error);
      setCurrentUser(null);
      setUserCredits(null);
      // Don't sign out here, as it might be a temporary network issue.
      return null;
    } finally {
      setCreditsLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      if (user) {
        await loadUserProfile(user);
      } else {
        setCurrentUser(null);
        setUserCredits(null);
        setCreditsLoading(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadUserProfile]);

  const login = async (email: string, password_DO_NOT_USE: string): Promise<CurrentUserType | null> => {
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
      const user = userCredential.user;
      const profile = await loadUserProfile(user);
      // The onAuthStateChanged listener will also fire, but calling this ensures
      // the profile is loaded immediately for redirection logic on the login page.
      if (!profile) {
        throw new Error("Falha ao carregar perfil do usuário após o login.");
      }
      return profile;
    } catch (error: any) {
      console.error("Erro de login:", error);
      throw error; // Propagate error to the login page UI
    } finally {
        setLoading(false);
    }
  };

  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string): Promise<boolean> => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
      const user = userCredential.user;

      // This is the critical step: create the DB profile right after auth creation.
      // If this fails, the user is left in an inconsistent state.
      await createUserProfile(user.uid, displayName, email);
      
      // Let the onAuthStateChanged listener handle the profile loading and redirect
      // It will call loadUserProfile, which sets currentUser and triggers AuthGuard
      return true;
    } catch (error: any) {
      console.error("Erro no cadastro:", error);
      let description = "Ocorreu um erro desconhecido.";
      if (error.code === 'auth/email-already-in-use') {
        description = "Este e-mail já está em uso. Por favor, tente outro ou faça login.";
      }
      toast({ title: "Falha no Cadastro", description, variant: "destructive" });
      setLoading(false);
      return false;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      // onAuthStateChanged will clear currentUser and AuthGuard will redirect.
      router.push('/login'); // Force redirect to ensure clean state
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
      toast({ title: "Erro", description: "Não foi possível fazer logout.", variant: "destructive" });
    }
  };

  const refreshUserProfile = useCallback(async () => {
    const user = auth.currentUser;
    if (user) {
      setLoading(true);
      await loadUserProfile(user);
      setLoading(false);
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
