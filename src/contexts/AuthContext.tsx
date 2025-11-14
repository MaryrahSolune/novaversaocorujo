// src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile, createUserProfile, type UserProfileData } from '@/services/userService';
import { useRouter } from 'next/navigation';
import { useLanguage } from './LanguageContext'; // Importar para usar traduções

// A estrutura do usuário que será usada em toda a aplicação.
// O UID é adicionado para fácil acesso.
export type CurrentUserType = UserProfileData & { uid: string };

interface AuthContextType {
  currentUser: CurrentUserType | null;
  loading: boolean;
  login: (email: string, password_DO_NOT_USE: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  signup: (displayName: string, email: string, password_DO_NOT_USE: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CurrentUserType | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { t } = useLanguage(); // Usar o hook de tradução

  // Esta função é o coração do contexto. É responsável por buscar todos os dados
  // do perfil do usuário do Firebase Realtime Database assim que o login é confirmado.
  const loadUserData = useCallback(async (user: User) => {
    try {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        setCurrentUser({ ...profile, uid: user.uid });
        return profile.role; // Retorna o papel do usuário
      } else {
        // Se o perfil não existe, cria um (cenário comum para login social novo)
        await createUserProfile(user.uid, user.displayName || 'Novo Usuário', user.email);
        const newProfile = await getUserProfile(user.uid);
        if (newProfile) {
          setCurrentUser({ ...newProfile, uid: user.uid });
          return newProfile.role;
        } else {
           throw new Error("Falha ao criar e carregar novo perfil de usuário.");
        }
      }
    } catch (error) {
      console.error("Erro ao carregar dados do usuário:", error);
      await signOut(auth); // Desloga em caso de erro para evitar dados inconsistentes.
      setCurrentUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Monitora o estado de autenticação do Firebase.
  // Esta é a função que "ouve" o Firebase e reage a logins e logouts.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      if (user) {
        await loadUserData(user);
      } else {
        setCurrentUser(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [loadUserData]);
  
  const login = async (email: string, password_DO_NOT_USE: string) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password_DO_NOT_USE);
      const userProfile = await getUserProfile(userCredential.user.uid);
      const destination = userProfile?.role === 'admin' ? '/admin' : '/dashboard';
      router.replace(destination);
    } catch (error: any) {
      // Tratamento de erro cirúrgico
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-email') {
        throw new Error(t('emailNotFoundError'));
      } else if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        throw new Error(t('wrongPasswordError'));
      } else {
        console.error("Erro de login não tratado:", error);
        throw new Error(t('genericLoginError'));
      }
    }
  };

  const loginWithGoogle = async () => {
    try {
        const provider = new GoogleAuthProvider();
        const result = await signInWithPopup(auth, result.user);
        const user = result.user;
        const role = await loadUserData(user); // loadUserData agora cria o perfil se não existir.
        
        const destination = role === 'admin' ? '/admin' : '/dashboard';
        router.replace(destination);
    } catch (error: any) {
        console.error("Erro no login com Google:", error);
        throw new Error(error.message || "Não foi possível fazer login com o Google.");
    }
  };
  
  const signup = async (displayName: string, email: string, password_DO_NOT_USE: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password_DO_NOT_USE);
    const user = userCredential.user;
    if (!user) {
        throw new Error("Falha ao criar usuário na autenticação.");
    }
    
    // Cria o perfil completo no banco de dados. O onAuthStateChanged cuidará de carregar os dados.
    await createUserProfile(user.uid, displayName, user.email);
    router.replace('/dashboard');
  };

  const logout = async () => {
    await signOut(auth);
    // O onAuthStateChanged cuidará de limpar o estado e o AuthGuard redirecionará.
    router.push('/login'); 
  };
  
  // Esta função é chamada por outras partes da aplicação (ex: após deduzir um crédito)
  // para forçar a busca dos dados mais recentes do banco de dados.
  const refreshUserProfile = useCallback(async () => {
    const user = auth.currentUser;
    if (user) {
      // Re-executa o carregamento de dados para garantir que a UI reflita o estado mais recente do DB.
      await loadUserData(user);
    }
  }, [loadUserData]);


  const value = {
    currentUser,
    loading,
    login,
    loginWithGoogle,
    signup,
    logout,
    refreshUserProfile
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
