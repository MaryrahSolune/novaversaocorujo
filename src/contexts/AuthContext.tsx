// src/contexts/AuthContext.tsx
'use client';

import type { User } from 'firebase/auth'; // Mantido para tipagem, mas não para funcionalidade
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, get, set, serverTimestamp, update, runTransaction, query, orderByChild, equalTo, push } from 'firebase/database';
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

// Helper function to safely get user from localStorage
const getUserFromLocalStorage = (): CurrentUserType | null => {
    // This check ensures localStorage is only accessed on the client-side
    if (typeof window === 'undefined') {
        return null;
    }
    try {
        const sessionUserStr = localStorage.getItem('currentUser');
        if (sessionUserStr) {
            const sessionUser = JSON.parse(sessionUserStr);
            // Basic validation
            if (sessionUser && typeof sessionUser.uid === 'string') {
                return sessionUser;
            }
        }
    } catch (error) {
        console.error("Failed to parse user from localStorage:", error);
        localStorage.removeItem('currentUser'); // Clean up corrupted data
    }
    return null;
};


export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  // Initialize state directly from localStorage
  const [currentUser, setCurrentUser] = useState<CurrentUserType | null>(getUserFromLocalStorage);
  const [userCredits, setUserCredits] = useState<UserCreditsData | null>(() => currentUser?.credits || null);
  const [loading, setLoading] = useState(true);
  const [creditsLoading, setCreditsLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();
  
  useEffect(() => {
    // This effect now primarily serves to verify the session and fetch fresh data.
    const sessionUser = getUserFromLocalStorage();
    if (sessionUser) {
        setCurrentUser(sessionUser);
        setUserCredits(sessionUser.credits || null);
        setCreditsLoading(false);
        // Refresh data in the background to ensure it's up-to-date
        refreshUserProfile(sessionUser.uid);
    }
    setLoading(false);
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
        setUserCredits(fullProfile.credits || { balance: 0, freeCreditClaimed: false }); 
        localStorage.setItem('currentUser', JSON.stringify(fullProfile)); // Use localStorage
        setCreditsLoading(false);
        setLoading(false);
        return true;
      } else {
        toast({ title: "Falha no Login", description: "E-mail ou senha inválidos.", variant: "destructive"});
        setCreditsLoading(false);
        setLoading(false);
        return false; 
      }
    } catch (error) {
      console.error("Login error:", error);
      toast({ title: "Falha no Login", description: "Ocorreu um erro ao tentar fazer login.", variant: "destructive"});
      setCreditsLoading(false);
      setLoading(false);
      return false;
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
            localStorage.setItem('currentUser', JSON.stringify(fullProfile)); // Use localStorage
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
    localStorage.removeItem('currentUser'); // Use localStorage
    router.push('/');
  };

  const refreshUserProfile = useCallback(async (uid?: string) => {
     const userId = uid || currentUser?.uid;
     if (userId) {
        setLoading(true);
        setCreditsLoading(true);
        try {
            const profileData = await getUserProfile(userId);
            if(profileData){
                const fullProfile: CurrentUserType = { uid: userId, ...profileData };
                setCurrentUser(fullProfile);
                setUserCredits(fullProfile.credits || null);
                localStorage.setItem('currentUser', JSON.stringify(fullProfile)); // Use localStorage
            } else {
                console.warn("No profile data found for user, logging out.");
                await logout();
            }
        } catch (error) {
            console.error("Error refreshing user profile:", error);
            // Do NOT log out here, as it can cause unexpected redirects.
            // Let AuthGuard handle the session state.
        } finally {
            setLoading(false);
            setCreditsLoading(false);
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
             // Also update the currentUser object to keep it in sync
             setCurrentUser(prevUser => {
                if (!prevUser) return null;
                const updatedProfile = { ...prevUser, credits: snapshot.val() };
                localStorage.setItem('currentUser', JSON.stringify(updatedProfile)); // Use localStorage
                return updatedProfile;
             });
          } else {
             const initialCredits = { balance: 3, freeCreditClaimed: false };
             await set(creditsRef, initialCredits);
             setUserCredits(initialCredits);
          }
       } catch (error) {
          console.error("Error refreshing credits manually:", error);
          setUserCredits(null);
       } finally {
          setCreditsLoading(false);
       }
    } else {
        setCreditsLoading(false);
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
