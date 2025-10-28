// src/services/userService.ts
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, set, get, update, remove, runTransaction } from 'firebase/database';

// Define as interfaces aqui para serem usadas por outros serviços se necessário
export interface UserCreditsData {
  balance: number;
  freeCreditClaimed: boolean;
  lastClaimTimestamp?: number;
}

export interface BirthChartData {
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
}

export interface UserProfileData {
  displayName: string | null;
  email: string | null;
  createdAt: number;
  photoURL?: string | null;
  avatar?: {
    iconName: string;
    gradient: string;
  } | null;
  role: 'user' | 'admin';
  birthChart?: BirthChartData;
  credits?: UserCreditsData;
  dailyRewardStreak?: number;
  lastClaimTimestamp?: number;
}

// ETAPA DE CRIAÇÃO DO USUÁRIO
/**
 * Cria a estrutura inicial de créditos para um novo usuário.
 * Esta função é chamada internamente por `createUserProfile` e garante que todo novo usuário
 * tenha a sub-estrutura `/credits` corretamente configurada em seu perfil no banco de dados.
 * @param uid - O ID do usuário.
 * @returns Uma promessa que resolve quando os créditos são inicializados.
 */
export async function initializeUserCredits(uid: string): Promise<void> {
  const creditsRef = ref(rtdb, `users/${uid}/credits`);
  try {
    // Usando uma transação para garantir que não sobrescrevemos dados existentes, caso já existam por algum motivo.
    await runTransaction(creditsRef, (currentData) => {
      if (currentData === null) {
        // Se o nó de créditos não existe, cria a estrutura completa.
        return {
          balance: 10,
          freeCreditClaimed: false,
          lastClaimTimestamp: 0,
        };
      }
      // Se já existe, não faz nada para não sobrescrever o saldo atual.
      return currentData; 
    });
  } catch (error) {
    console.error("Error initializing user credits in RTDB:", error);
    throw new Error("Failed to initialize user credits.");
  }
}

/**
 * Cria o perfil completo para um novo usuário no Realtime Database, incluindo a estrutura de créditos.
 * Esta função é chamada explicitamente após a criação do usuário no Firebase Authentication.
 */
export async function createUserProfile(uid: string, displayName: string, email: string | null): Promise<void> {
    const userRef = ref(rtdb, `users/${uid}`);

    const initialUserData: Omit<UserProfileData, 'credits'> = { 
        displayName: displayName,
        email: email,
        createdAt: Date.now(),
        role: 'user',
        avatar: { iconName: 'UserCircle2', gradient: 'aurora' },
        dailyRewardStreak: 0,
        lastClaimTimestamp: 0,
    };

    try {
        // Primeiro, cria o perfil básico do usuário.
        await set(userRef, initialUserData);
        // Em seguida, chama a função para inicializar os créditos de forma segura, garantindo a harmonia da estrutura de dados.
        await initializeUserCredits(uid);
    } catch (error) {
        console.error("Error creating user profile and initializing credits in RTDB:", error);
        throw new Error("Failed to create user profile.");
    }
}


/**
 * Busca um perfil de usuário no banco de dados usando o UID.
 */
export async function getUserProfile(uid: string): Promise<UserProfileData | null> {
  if (!uid) return null;
  
  const userRef = ref(rtdb, `users/${uid}`);
  
  try {
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      return snapshot.val() as UserProfileData;
    }
    return null;
  } catch (error) {
    console.error("Error fetching user profile by UID from RTDB:", error);
    throw error;
  }
}

// Admin function to get all user profiles
export async function getAllUserProfiles(): Promise<Array<UserProfileData & { uid: string }>> {
  const usersRef = ref(rtdb, 'users');
  try {
    const snapshot = await get(usersRef);
    const profiles: (UserProfileData & { uid: string })[] = [];
    if (snapshot.exists()) {
      snapshot.forEach((childSnapshot) => {
        const userVal = childSnapshot.val();
        if (userVal && childSnapshot.key) {
          profiles.push({ 
            uid: childSnapshot.key, 
            ...userVal
          });
        }
      });
    }
    return profiles;
  } catch (error) {
    console.error("Error fetching all user profiles:", error);
    throw error;
  }
}

// Admin function to delete a user's RTDB data
export async function deleteUserRtdbData(uid: string): Promise<void> {
  const userRef = ref(rtdb, `users/${uid}`);
  try {
    await remove(userRef);
  } catch (error) {
    console.error("Error deleting user RTDB data:", error);
    throw error;
  }
}

// Update User Profile
export async function updateUserProfile(uid: string, data: Partial<Omit<UserProfileData, 'uid' | 'email' | 'createdAt'>>): Promise<void> {
  const userProfileRef = ref(rtdb, `users/${uid}`);
  try {
    await update(userProfileRef, data);
  } catch (error) {
    console.error("Error updating user profile in RTDB:", error);
    throw error;
  }
}
