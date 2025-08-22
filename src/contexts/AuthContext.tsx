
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
  const [creditsLoading, setCreditsLoading] = useState(true); // Inicializa como true
  const router = useRouter();
  const { toast } = useToast();

  const fetchUserSpecificData = useCallback((uid: string) => {
    setCreditsLoading(true); // Inicia o carregamento dos créditos
    const profileRef = ref(rtdb, `users/${uid}/profile`);
    const creditsRef = ref(rtdb, `users/${uid}/credits`);
    
    // Listen for real-time updates on profile
    const profileListener = onValue(profileRef, (snapshot) => {
      if (snapshot.exists()) {
        const profileData = snapshot.val();
        const fullProfile = { uid, ...profileData };
        setCurrentUser(fullProfile);
        sessionStorage.setItem('currentUser', JSON.stringify(fullProfile)); // Keep session storage in sync
      } else {
        // Handle case where profile is deleted while user is logged in
        logout();
      }
    });

    // Listen for real-time updates on credits
    const creditsListener = onValue(creditsRef, (snapshot) => {
        setUserCredits(snapshot.val() as UserCreditsData);
        setCreditsLoading(false); // Finaliza o carregamento dos créditos
    });

    // Return a cleanup function to detach listeners
    return () => {
      off(profileRef, 'value', profileListener);
      off(creditsRef, 'value', creditsListener);
    };
  }, []); // 'logout' is a dependency that will be handled by the context re-render

  // Effect to handle initial auth state from sessionStorage and setup listeners
  useEffect(() => {
    setLoading(true);
    let cleanupListeners = () => {};
    
    const initializeSession = async () => {
      try {
        const storedUser = sessionStorage.getItem('currentUser');
        if (storedUser) {
          const userData: CurrentUserType = JSON.parse(storedUser);
          setCurrentUser(userData);
          if (userData && userData.uid) {
            // Iniciar listeners para atualizações em tempo real
            cleanupListeners = fetchUserSpecificData(userData.uid);
          } else {
             setCreditsLoading(false);
          }
        } else {
            setCreditsLoading(false);
        }
      } catch (error) {
        console.error("Failed to parse user from sessionStorage", error);
        sessionStorage.removeItem('currentUser');
        setCreditsLoading(false);
      } finally {
        setLoading(false);
      }
    };

    initializeSession();
    
    // Cleanup listeners on component unmount
    return () => cleanupListeners();
  }, [fetchUserSpecificData]);


  const login = async (email: string, password_DO_NOT_USE: string): Promise<boolean> => {
    setLoading(true);
    setCreditsLoading(true);
    try {
      const userRecord = await getUserProfileByEmail(email);

      if (userRecord && userRecord.password === password_DO_NOT_USE) {
        const loggedInUser: CurrentUserType = {
          ...userRecord.profile,
          uid: userRecord.uid,
        };
        
        const creditsSnapshot = await get(ref(rtdb, `users/${loggedInUser.uid}/credits`));
        setUserCredits(creditsSnapshot.exists() ? creditsSnapshot.val() : { balance: 0, freeCreditClaimed: false });
        
        setCurrentUser(loggedInUser);
        sessionStorage.setItem('currentUser', JSON.stringify(loggedInUser));
        
        // Inicia os listeners em tempo real para futuras atualizações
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
            const loggedInUser: CurrentUserType = {
                ...newUser.profile,
                uid: newUser.uid
            };
            
            const creditsSnapshot = await get(ref(rtdb, `users/${loggedInUser.uid}/credits`));
            setUserCredits(creditsSnapshot.exists() ? creditsSnapshot.val() : { balance: 0, freeCreditClaimed: false });

            setCurrentUser(loggedInUser);
            sessionStorage.setItem('currentUser', JSON.stringify(loggedInUser));

            fetchUserSpecificData(loggedInUser.uid);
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
    setCreditsLoading(false);
    sessionStorage.removeItem('currentUser');
    router.push('/login');
  };

  const refreshUserProfile = useCallback(async () => {
     if (currentUser?.uid) {
        const profileRef = ref(rtdb, `users/${currentUser.uid}/profile`);
        const snapshot = await get(profileRef);
        if(snapshot.exists()){
            const profileData = snapshot.val();
            const fullProfile = { uid: currentUser.uid, ...profileData };
            setCurrentUser(fullProfile);
             sessionStorage.setItem('currentUser', JSON.stringify(fullProfile));
        }
     }
  }, [currentUser?.uid]);

  const refreshCredits = useCallback(async () => {
    if (currentUser?.uid) {
       setCreditsLoading(true);
       const creditsRef = ref(rtdb, `users/${currentUser.uid}/credits`);
       try {
          const snapshot = await get(creditsRef);
          setUserCredits(snapshot.val() as UserCreditsData);
       } catch (error) {
          console.error("Error refreshing credits manually:", error);
       } finally {
          setCreditsLoading(false);
       }
    }
  }, [currentUser?.uid]);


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
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
