
// src/services/userService.ts
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, set, get, serverTimestamp, update, remove, runTransaction, query, orderByChild, equalTo, push } from 'firebase/database';
import type { UserCreditsData } from './creditService';

export interface BirthChartData {
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
}

export interface UserProfileData {
  displayName: string | null;
  email: string | null;
  createdAt: number | object;
  photoURL?: string | null;
  avatar?: {
    iconName: string;
    gradient: string;
  } | null;
  role: 'user' | 'admin';
  birthChart?: BirthChartData;
  credits?: UserCreditsData;
  dailyRewardStreak?: number; // Guarda a contagem de dias consecutivos
  lastClaimTimestamp?: number; // Guarda o timestamp do último resgate
}


export async function createUserProfile(uid: string, displayName: string, email: string): Promise<void> {
    const userRef = ref(rtdb, `users/${uid}`);

    // Estrutura de dados completa que será salva no RTDB
    // A escrita é feita em dois nós separados ('profile' e 'credits') para alinhar com as regras de segurança
    const initialProfileData = {
        displayName: displayName,
        email: email,
        createdAt: serverTimestamp(),
        role: 'user' as 'user' | 'admin',
        avatar: null,
        dailyRewardStreak: 0,
        lastClaimTimestamp: 0,
    };
    
    const initialCreditsData = {
        balance: 3,
        freeCreditClaimed: false,
        lastFreeCreditClaimTimestamp: null
    };

    try {
        // Usa `update` para escrever em múltiplos caminhos de uma vez de forma atômica
        const updates: Record<string, any> = {};
        updates[`users/${uid}/profile`] = initialProfileData;
        updates[`users/${uid}/credits`] = initialCreditsData;
        
        await update(ref(rtdb), updates);

    } catch (error) {
        console.error("Error creating user profile in RTDB:", error);
        throw error;
    }
}


export async function getUserProfileByEmail(email: string): Promise<{ uid: string, profile: UserProfileData } | null> {
    const usersRef = ref(rtdb, 'users');
    const emailQuery = query(usersRef, orderByChild('profile/email'), equalTo(email));
    try {
        const snapshot = await get(emailQuery);
        if (snapshot.exists()) {
            let userData: { uid: string, profile: UserProfileData } | null = null;
            snapshot.forEach((childSnapshot) => {
                const userVal = childSnapshot.val();
                if (userVal.profile && userVal.profile.email === email) {
                  userData = {
                      uid: childSnapshot.key!,
                      profile: {
                        ...userVal.profile,
                        credits: userVal.credits || { balance: 0, freeCreditClaimed: true } // Combine credits
                      }
                  };
                }
            });
            return userData;
        }
        return null;
    } catch (error) {
        console.error("Error fetching user by email from RTDB:", error);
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
        // Garante que ambos `profile` e `uid` existam antes de adicionar à lista
        if (userVal && userVal.profile && childSnapshot.key) {
          profiles.push({ 
            uid: childSnapshot.key, 
            ...userVal.profile,
            credits: userVal.credits || { balance: 0, freeCreditClaimed: false }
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
  const userProfileRef = ref(rtdb, `users/${uid}/profile`);
  try {
    await update(userProfileRef, data);
  } catch (error) {
    console.error("Error updating user profile in RTDB:", error);
    throw error;
  }
}

export async function getUserProfile(uid: string): Promise<UserProfileData | null> {
  const userRef = ref(rtdb, `users/${uid}`); 
  try {
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      const userVal = snapshot.val();
      // Combine profile and credits into a single object
      return {
        ...userVal.profile,
        credits: userVal.credits || { balance: 0, freeCreditClaimed: false }
      };
    }
    return null;
  } catch (error) {
    console.error("Error fetching user profile from RTDB:", error);
    throw error;
  }
}
