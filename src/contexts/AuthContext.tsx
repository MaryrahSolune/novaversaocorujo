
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
  login: (email: string, password_DO_NOT_USE: string) => Promise<boolean>;
  signup: (displayName: string, email: string, password_DO_NOT_USE: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshCredits: () => void;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<CurrentUserType | null>(null);
  const [userCredits, setUserCredits] = useState<UserCreditsData | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  const fetchUserSpecificData = useCallback((uid: string) => {
    const profileRef = ref(rtdb, `users/${uid}/profile`);
    const creditsRef = ref(rtdb, `users/${uid}/credits`);
    
    // Listen for real-time updates on profile
    const profileListener = onValue(profileRef, (snapshot) => {
      if (snapshot.exists()) {
        const profileData = snapshot.val();
        setCurrentUser(prevUser => ({
          ...(prevUser || { uid }), // keep uid if prevUser is null
          ...profileData,
          uid: uid,
        }));
        sessionStorage.setItem('currentUser', JSON.stringify({ uid, ...profileData }));
      }
    });

    // Listen for real-time updates on credits
    const creditsListener = onValue(creditsRef, (snapshot) => {
        setUserCredits(snapshot.val() as UserCreditsData);
    });

    // Return a cleanup function to detach listeners
    return () => {
      off(profileRef, 'value', profileListener);
      off(creditsRef, 'value', creditsListener);
    };
  }, []);

  // Effect to handle initial auth state from sessionStorage and setup listeners
  useEffect(() => {
    let cleanupListeners = () => {};
    try {
      const storedUser = sessionStorage.getItem('currentUser');
      if (storedUser) {
        const userData: CurrentUserType = JSON.parse(storedUser);
        setCurrentUser(userData);
        // Setup listeners and get the cleanup function
        cleanupListeners = fetchUserSpecificData(userData.uid);
      }
    } catch (error) {
      console.error("Failed to parse user from sessionStorage", error);
      sessionStorage.removeItem('currentUser');
    } finally {
      setLoading(false);
    }
    // Cleanup listeners on component unmount
    return cleanupListeners;
  }, [fetchUserSpecificData]);


  const login = async (email: string, password_DO_NOT_USE: string): Promise<boolean> => {
    setLoading(true);
    try {
      const userRecord = await getUserProfileByEmail(email);

      if (userRecord && userRecord.password === password_DO_NOT_USE) {
        const loggedInUser: CurrentUserType = {
          ...userRecord.profile,
          uid: userRecord.uid,
        };
        setCurrentUser(loggedInUser);
        sessionStorage.setItem('currentUser', JSON.stringify(loggedInUser)); // Armazenar no session storage
        fetchUserSpecificData(loggedInUser.uid);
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
    }
  };

  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string): Promise<boolean> => {
    setLoading(true);
    try {
        const existingUser = await getUserProfileByEmail(email);
        if (existingUser) {
            toast({ title: "Erro de Cadastro", description: "Este e-mail já está em uso.", variant: "destructive"});
            return false;
        }

        const newUser = await createUserProfileWithPassword(displayName, email, password_DO_NOT_USE);
        if(newUser) {
            const loggedInUser: CurrentUserType = {
                ...newUser.profile,
                uid: newUser.uid
            };
            setCurrentUser(loggedInUser);
            sessionStorage.setItem('currentUser', JSON.stringify(loggedInUser));
            fetchUserSpecificData(loggedInUser.uid);
            return true;
        }
        return false;
    } catch (error) {
        console.error("Signup error:", error);
        return false;
    } finally {
        setLoading(false);
    }
  };

  const logout = async () => {
    setCurrentUser(null);
    setUserCredits(null);
    sessionStorage.removeItem('currentUser');
    // The listeners will be cleaned up by the main useEffect when the component unmounts/re-renders
    router.push('/login');
  };

  const refreshCredits = useCallback(async () => {
    if (currentUser) {
       const creditsRef = ref(rtdb, `users/${currentUser.uid}/credits`);
       try {
          const snapshot = await get(creditsRef);
          setUserCredits(snapshot.val() as UserCreditsData);
       } catch (error) {
          console.error("Error refreshing credits manually:", error);
       }
    }
  }, [currentUser]);

  const refreshUserProfile = useCallback(async () => {
     if (currentUser) {
      try {
        const userRef = ref(rtdb, `users/${currentUser.uid}/profile`);
        const snapshot = await get(userRef);
        if (snapshot.exists()) {
            const profileData = snapshot.val();
            const loggedInUser: CurrentUserType = {
                ...profileData,
                uid: currentUser.uid,
            };
             setCurrentUser(loggedInUser);
             sessionStorage.setItem('currentUser', JSON.stringify(loggedInUser));
        }
      } catch (error) {
        console.error("Error refreshing user profile:", error);
      }
    }
  }, [currentUser]);

  const value: AuthContextType = {
    currentUser,
    userProfile: currentUser, // userProfile é agora o mesmo que currentUser
    userCredits,
    loading,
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
