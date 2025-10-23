
// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth, rtdb } from '@/lib/firebase';
import { ref, get } from 'firebase/database';
import type { UserCreditsData } from '@/services/creditService';
import { createUserProfile, getUserProfileByEmail, type UserProfileData } from '@/services/userService';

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
      // Prioriza a busca por e-mail, conforme a nova lógica.
      const userProfileWithUid = await getUserProfileByEmail(user.email!);
      
      if (userProfileWithUid) {
        setCurrentUser(userProfileWithUid as CurrentUserType);
        setUserCredits(userProfileWithUid.profile.credits || null);
      } else {
         // Se não encontrar, tenta criar um novo perfil.
         console.warn(`Profile not found for authenticated user with email ${user.email}. Creating one.`);
         await createUserProfile(user.uid, user.displayName || user.email!, user.email!);
         const newUserProfileWithUid = await getUserProfileByEmail(user.email!);
         if(newUserProfileWithUid) {
           setCurrentUser(newUserProfileWithUid as CurrentUserType);
           setUserCredits(newUserProfileWithUid.profile.credits || null);
         } else {
           throw new Error("Failed to load or create user profile after second attempt.");
         }
      }
    } catch (error) {
      console.error("Error loading user profile from RTDB:", error);
      await signOut(auth); // Desloga o usuário em caso de erro de perfil.
      setCurrentUser(null);
      setUserCredits(null);
    } finally {
      setLoading(false);
      setCreditsLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        if (!currentUser || currentUser.email !== user.email) { // Verifica pelo e-mail
            setLoading(true);
            setCreditsLoading(true);
            await loadUserProfile(user);
        } else {
            setLoading(false);
        }
      } else {
        setCurrentUser(null);
        setUserCredits(null);
        setLoading(false);
        setCreditsLoading(false);
      }
    });
    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password_DO_NOT_USE: string): Promise<void> => {
    setLoading(true);
    await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    // A lógica de carregamento do perfil agora está centralizada no onAuthStateChanged
  };

  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string): Promise<void> => {
    setLoading(true);
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;
    if (user) {
        // A criação do perfil no DB acontece após o onAuthStateChanged detectar o novo usuário.
        // Isso centraliza e simplifica o fluxo de carregamento/criação.
        await createUserProfile(user.uid, displayName, email);
    } else {
        setLoading(false);
        throw new Error("A criação do usuário falhou, nenhum usuário retornado.");
    }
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
    if (user && currentUser) { // Garante que temos o UID do usuário atual
      setCreditsLoading(true);
      try {
        const creditsRef = ref(rtdb, `users/${currentUser.uid}/profile/credits`);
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
  }, [currentUser]);

  const value: AuthContextType = {
    currentUser,
    userProfile: currentUser, // userProfile é agora o mesmo que currentUser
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
