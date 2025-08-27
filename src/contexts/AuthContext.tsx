// src/contexts/AuthContext.tsx
'use client';

import type { User } from 'firebase/auth'; // Mantido para tipagem, mas não para funcionalidade
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, onValue, off, get, set, serverTimestamp, query, orderByChild, equalTo } from 'firebase/database';
import type { UserCreditsData } from '@/services/creditService';
import { getUserProfileByEmail, type UserProfileData, createUserProfileWithPassword } from '@/services/userService';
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

  const fetchUserSpecificData = useCallback(async (uid: string) => {
    setLoading(true);
    setCreditsLoading(true);
    try {
        const profileRef = ref(rtdb, `users/${uid}/profile`);
        const creditsRef = ref(rtdb, `users/${uid}/credits`);

        const profileSnapshot = await get(profileRef);
        const creditsSnapshot = await get(creditsRef);

        if (profileSnapshot.exists()) {
            const profileData = profileSnapshot.val();
            const fullProfile = { uid, ...profileData };
            setCurrentUser(fullProfile);
            sessionStorage.setItem('currentUser', JSON.stringify(fullProfile));
        } else {
            // Se o perfil não existe, desloga
            await logout();
            return;
        }

        if (creditsSnapshot.exists()) {
            setUserCredits(creditsSnapshot.val() as UserCreditsData);
        }

    } catch (error) {
        console.error("Error fetching user data on login/refresh:", error);
        await logout(); // Desloga em caso de erro para evitar estado inconsistente
    } finally {
        setLoading(false);
        setCreditsLoading(false);
    }
  }, []);

  // Effect to handle initial auth state from sessionStorage
  useEffect(() => {
    let isMounted = true;
    const initializeSession = async () => {
        setLoading(true);
        try {
            const storedUser = sessionStorage.getItem('currentUser');
            if (storedUser) {
                const userData: CurrentUserType = JSON.parse(storedUser);
                if (isMounted) {
                    setCurrentUser(userData);
                    // Fetch latest data on initial load for the logged-in user
                    await fetchUserSpecificData(userData.uid);
                }
            } else {
                 if(isMounted) {
                    setCreditsLoading(false);
                 }
            }
        } catch (error) {
            console.error("Failed to parse user from sessionStorage", error);
            sessionStorage.removeItem('currentUser');
             if(isMounted) {
                setCreditsLoading(false);
             }
        } finally {
             if (isMounted) {
                setLoading(false);
             }
        }
    };
    initializeSession();
    return () => { isMounted = false; };
  }, [fetchUserSpecificData]);

  const login = async (email: string, password_DO_NOT_USE: string): Promise<boolean> => {
    setLoading(true);
    setCreditsLoading(true);
    try {
      const userRecord = await getUserProfileByEmail(email);

      if (userRecord && userRecord.password === password_DO_NOT_USE) {
        await fetchUserSpecificData(userRecord.uid);
        return true;
      } else {
        toast({ title: "Falha no Login", description: "E-mail ou senha inválidos.", variant: "destructive"});
        return false; 
      }
    } catch (error) {
      console.error("Login error:", error);
      toast({ title: "Falha no Login", description: "Ocorreu um erro ao tentar fazer login.", variant: "destructive"});
      return false;
    } finally {
      setLoading(false);
      setCreditsLoading(false);
    }
  };

  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string): Promise<boolean> => {
    setLoading(true);
    setCreditsLoading(true);
    try {
        const existingUser = await getUserProfileByEmail(email);
        if (existingUser) {
            toast({ title: "Erro de Cadastro", description: "Este e-mail já está em uso.", variant: "destructive"});
            return false;
        }

        const newUser = await createUserProfileWithPassword(displayName, email, password_DO_NOT_USE);
        if(newUser) {
            await fetchUserSpecificData(newUser.uid);
            return true;
        }
        return false;
    } catch (error) {
        console.error("Signup page error:", error);
        toast({
            title: "Falha no Cadastro",
            description: (error as Error).message || "Ocorreu um erro desconhecido.",
            variant: "destructive",
        });
        return false;
    } finally {
        setLoading(false);
        setCreditsLoading(false);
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
        const profileRef = ref(rtdb, `users/${currentUser.uid}/profile`);
        try {
            const snapshot = await get(profileRef);
            if(snapshot.exists()){
                const profileData = snapshot.val();
                const fullProfile = { uid: currentUser.uid, ...profileData };
                setCurrentUser(fullProfile);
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
  }, [currentUser?.uid]);

  const refreshCredits = useCallback(async () => {
    if (currentUser?.uid) {
       setCreditsLoading(true);
       const creditsRef = ref(rtdb, `users/${currentUser.uid}/credits`);
       try {
          const snapshot = await get(creditsRef);
          if (snapshot.exists()) {
             setUserCredits(snapshot.val() as UserCreditsData);
          }
       } catch (error) {
          console.error("Error refreshing credits manually:", error);
       } finally {
          setCreditsLoading(false);
       }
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
