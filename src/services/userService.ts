// src/services/userService.ts
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, set, get, update, query, orderByChild, equalTo } from 'firebase/database';
import type { UserCreditsData } from './creditService';

export interface BirthChartData {
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
}

// Estrutura do perfil do usuário no Realtime Database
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
 */
export async function createUserProfile(uid: string, displayName: string, email: string | null): Promise<UserProfileData> {
    const userRef = ref(rtdb, `users/${uid}`);

    const initialUserData: UserProfileData = {
        displayName: displayName,
        email: email,
        createdAt: Date.now(), // Usando Date.now() para evitar problemas com serverTimestamp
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
        return initialUserData;
    } catch (error) {
        console.error("Error creating user profile in RTDB:", error);
        throw error;
    }
}

/**
 * Busca um perfil de usuário no banco de dados usando o e-mail.
 * Requer uma regra de índice no `database.rules.json` em "users": { ".indexOn": "email" }
 */
export async function getUserProfileByEmail(email: string): Promise<UserProfileData | null> {
  if (!email) return null;
  
  const usersRef = ref(rtdb, 'users');
  const userQuery = query(usersRef, orderByChild('email'), equalTo(email));
  
  try {
    const snapshot = await get(userQuery);
    if (snapshot.exists()) {
      // A query retorna um objeto com UIDs como chaves. Pegamos o primeiro.
      const userData = snapshot.val();
      const uid = Object.keys(userData)[0];
      return userData[uid] as UserProfileData;
    }
    return null;
  } catch (error) {
    console.error("Error fetching user profile by email from RTDB:", error);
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
export async function updateUserProfile(uid: string, data: Partial<Omit<UserProfileData, 'uid' | 'email' | 'createdAt'>>): Promise<void> {
  const userProfileRef = ref(rtdb, `users/${uid}`);
  try {
    await update(userProfileRef, data);
  } catch (error) {
    console.error("Error updating user profile in RTDB:", error);
    throw error;
  }
}
