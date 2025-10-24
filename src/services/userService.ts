// src/services/userService.ts
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, set, get, update, remove, query, orderByChild, equalTo } from 'firebase/database';
import type { UserCreditsData } from './creditService';

export interface BirthChartData {
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
}

// Estrutura simplificada, sem o nó 'profile'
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

/**
 * Cria o perfil para um novo usuário no Realtime Database.
 * Esta função é chamada logo após a criação bem-sucedida do usuário no Firebase Auth.
 */
export async function createUserProfile(uid: string, displayName: string, email: string | null): Promise<void> {
    const userRef = ref(rtdb, `users/${uid}`);

    // Nova estrutura simplificada
    const initialUserData: UserProfileData = {
        displayName: displayName,
        email: email,
        createdAt: Date.now(),
        role: 'user',
        avatar: { iconName: 'UserCircle2', gradient: 'aurora' },
        dailyRewardStreak: 0,
        lastClaimTimestamp: 0,
        credits: {
          balance: 10,
          freeCreditClaimed: false,
        }
    };

    try {
        await set(userRef, initialUserData);
    } catch (error) {
        console.error("Error creating user profile in RTDB:", error);
        throw error;
    }
}


/**
 * Busca um perfil de usuário no banco de dados usando o UID.
 * Este é o método primário e mais seguro de buscar dados do usuário após o login.
 */
export async function getUserProfile(uid: string): Promise<UserProfileData | null> {
  const userProfileRef = ref(rtdb, `users/${uid}`); 
  try {
    const snapshot = await get(userProfileRef);
    if (snapshot.exists()) {
      return snapshot.val() as UserProfileData;
    }
    return null;
  } catch (error) {
    console.error("Error fetching user profile from RTDB:", error);
    throw error;
  }
}

// Admin function to get all user profiles (requer regras de admin)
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
export async function updateUserProfileInRtdb(uid: string, data: Partial<Omit<UserProfileData, 'uid' | 'email' | 'createdAt'>>): Promise<void> {
  const userProfileRef = ref(rtdb, `users/${uid}`);
  try {
    await update(userProfileRef, data);
  } catch (error) {
    console.error("Error updating user profile in RTDB:", error);
    throw error;
  }
}


// Função para buscar por email, pode ser usada para checagens do lado do admin
// ou em cenários onde o UID não é conhecido, mas as regras precisam permitir a leitura.
export async function getUserProfileByEmail(email: string): Promise<(UserProfileData & { uid: string }) | null> {
    const usersRef = ref(rtdb, 'users');
    // NOTE: Esta query só funciona se a regra '.read' em '/users' for 'auth != null'
    // e se houver um '.indexOn' para 'email'.
    const emailQuery = query(usersRef, orderByChild('email'), equalTo(email));
    
    try {
        const snapshot = await get(emailQuery);
        if (snapshot.exists()) {
            let userData: (UserProfileData & { uid: string }) | null = null;
            snapshot.forEach((childSnapshot) => {
                userData = {
                    uid: childSnapshot.key!,
                    ...childSnapshot.val()
                };
            });
            return userData;
        }
        return null;
    } catch (error) {
        console.error("Error fetching user by email from RTDB:", error);
        throw new Error("Falha ao buscar dados do usuário por e-mail.");
    }
}
