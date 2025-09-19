// src/contexts/AuthContext.tsx
'use client';

import type { User } from 'firebase/auth'; // Mantido para tipagem, mas não para funcionalidade
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, onValue, off, get, set, serverTimestamp, query, orderByChild, equalTo } from 'firebase/database';
import type { UserCreditsData } from '@/services/creditService';
import { getUserProfileByEmail, type UserProfileData, createUserProfileWithPassword, getUserProfile } from '@/services/userService';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

// Simplificando o currentUser para ser apenas o nosso perfil do RTDB
type CurrentUserType = UserProfileData & { uid: string };

interface AuthContextType {
  currentUser: CurrentUserType | null;
  userProfile: UserProfileData | null;
  userCredits: UserCreditsData | null;
  loading: boolean;
  creditsLoading: boolean; // Novo estado para carregamento de créditos
  login: (email: string, password_DO_NOT_USE: string) => Promise<boolean>;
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
  const { toast } = useToast();
  
  // Revised useEffect for session initialization
  useEffect(() => {
    let isMounted = true;
    const sessionUserStr = sessionStorage.getItem('currentUser');
    if (sessionUserStr) {
        try {
            const sessionUser: CurrentUserType = JSON.parse(sessionUserStr);
            if (sessionUser && sessionUser.uid && isMounted) {
                setCurrentUser(sessionUser);
                refreshCredits(sessionUser.uid); // Pass uid directly
            }
        } catch (error) {
            console.error("Failed to parse user from sessionStorage:", error);
            sessionStorage.removeItem('currentUser');
        }
    }
    if (isMounted) {
      setLoading(false);
      // Mantemos creditsLoading como true até que a busca ativa termine.
    }
    return () => { isMounted = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password_DO_NOT_USE: string): Promise<boolean> => {
    setLoading(true);
    setCreditsLoading(true);
    try {
      const userRecord = await getUserProfileByEmail(email);

      if (userRecord && userRecord.password === password_DO_NOT_USE) {
        const fullProfile: CurrentUserType = { uid: userRecord.uid, ...userRecord.profile };
        setCurrentUser(fullProfile);
        // Os créditos são agora parte do 'fullProfile', então podemos definir diretamente.
        setUserCredits(fullProfile.credits || { balance: 0, freeCreditClaimed: false }); 
        sessionStorage.setItem('currentUser', JSON.stringify(fullProfile));
        setCreditsLoading(false); // Créditos foram carregados com o perfil.
        return true;
      } else {
        toast({ title: "Falha no Login", description: "E-mail ou senha inválidos.", variant: "destructive"});
        setCreditsLoading(false);
        return false; 
      }
    } catch (error) {
      console.error("Login error:", error);
      toast({ title: "Falha no Login", description: "Ocorreu um erro ao tentar fazer login.", variant: "destructive"});
      setCreditsLoading(false);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string): Promise<boolean> => {
    setLoading(true);
    setCreditsLoading(true);
    try {
        const existingUser = await getUserProfileByEmail(email);
        if (existingUser) {
            toast({ title: "Erro de Cadastro", description: "Este e-mail já está em uso.", variant: "destructive"});
            setCreditsLoading(false);
            return false;
        }

        const newUser = await createUserProfileWithPassword(displayName, email, password_DO_NOT_USE);
        if(newUser) {
            const fullProfile: CurrentUserType = { uid: newUser.uid, ...newUser.profile };
            setCurrentUser(fullProfile);
            // Os créditos são agora parte do 'fullProfile', então podemos definir diretamente.
            setUserCredits(fullProfile.credits || { balance: 3, freeCreditClaimed: false });
            sessionStorage.setItem('currentUser', JSON.stringify(fullProfile));
            setCreditsLoading(false);
            return true;
        }
        setCreditsLoading(false);
        return false;
    } catch (error: any) {
        console.error("Signup page error:", error);
        toast({
            title: "Falha no Cadastro",
            description: error.message || "Ocorreu um erro desconhecido.",
            variant: "destructive",
        });
        setCreditsLoading(false);
        return false;
    } finally {
        setLoading(false);
    }
  };

  const logout = async () => {
    setCurrentUser(null);
    setUserCredits(null);
    setLoading(false);
    setCreditsLoading(false);
    sessionStorage.removeItem('currentUser');
    router.push('/login');
  };

  const refreshUserProfile = useCallback(async () => {
     if (currentUser?.uid) {
        setLoading(true);
        try {
            const profileData = await getUserProfile(currentUser.uid);
            if(profileData){
                const fullProfile: CurrentUserType = { uid: currentUser.uid, ...profileData };
                setCurrentUser(fullProfile);
                setUserCredits(fullProfile.credits || null);
                sessionStorage.setItem('currentUser', JSON.stringify(fullProfile));
            } else {
                await logout();
            }
        } catch (error) {
            console.error("Error refreshing user profile:", error);
            await logout();
        } finally {
            setLoading(false);
        }
     }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.uid]);

  const refreshCredits = useCallback(async (uid?: string) => {
    const userId = uid || currentUser?.uid;
    if (userId) {
       setCreditsLoading(true);
       const creditsRef = ref(rtdb, `users/${userId}/profile/credits`);
       try {
          const snapshot = await get(creditsRef);
          if (snapshot.exists()) {
             setUserCredits(snapshot.val() as UserCreditsData);
          } else {
             // Se não existir, significa que é um usuário novo, inicializamos com o padrão.
             const initialCredits = { balance: 3, freeCreditClaimed: false };
             await set(creditsRef, initialCredits);
             setUserCredits(initialCredits);
          }
       } catch (error) {
          console.error("Error refreshing credits manually:", error);
          setUserCredits(null); // Limpa em caso de erro para evitar dados obsoletos
       } finally {
          setCreditsLoading(false);
       }
    } else {
        setCreditsLoading(false); // Garante que o loading termine se não houver usuário.
    }
  }, [currentUser?.uid]);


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
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
