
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
  uid: string;
  displayName: string | null;
  email: string | null;
  password_DO_NOT_USE?: string; // Campo para a senha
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


export async function createUserProfileWithPassword(displayName: string, email: string, password_DO_NOT_USE: string): Promise<{uid: string, profile: UserProfileData} | null> {
    const usersRef = ref(rtdb, 'users');
    const newUserRef = push(usersRef); // Gera um UID único
    const uid = newUserRef.key;

    if (!uid) {
        throw new Error("Failed to generate a unique user ID.");
    }

    const profileData: Omit<UserProfileData, 'uid'> = {
        displayName: displayName,
        email: email,
        password_DO_NOT_USE: password_DO_NOT_USE, // **RISCO DE SEGURANÇA**
        createdAt: serverTimestamp(),
        role: 'user',
        avatar: null,
        credits: {
          balance: 3,
          freeCreditClaimed: false
        },
        dailyRewardStreak: 0,
        lastClaimTimestamp: 0,
    };

    try {
        await set(newUserRef, { profile: profileData });
        
        // Incrementa contador de usuários
        const userCountRef = ref(rtdb, 'metadata/userCount');
        await runTransaction(userCountRef, (currentCount) => {
            return (currentCount || 0) + 1;
        });

        return { uid, profile: { uid, ...profileData } };
    } catch (error) {
        console.error("Error creating user profile in RTDB:", error);
        throw error;
    }
}


export async function getUserProfileByEmail(email: string): Promise<{ uid: string, profile: UserProfileData, password?: string } | null> {
    const usersRef = ref(rtdb, 'users');
    const emailQuery = query(usersRef, orderByChild('profile/email'), equalTo(email));
    try {
        const snapshot = await get(emailQuery);
        if (snapshot.exists()) {
            let userData: { uid: string, profile: UserProfileData, password?: string } | null = null;
            // A consulta retorna um objeto com os UIDs como chaves. Iteramos sobre ele.
            snapshot.forEach((childSnapshot) => {
                const userVal = childSnapshot.val();
                if (userVal.profile && userVal.profile.email === email) {
                  userData = {
                      uid: childSnapshot.key!,
                      profile: userVal.profile,
                      password: userVal.profile.password_DO_NOT_USE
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
export async function getAllUserProfiles(): Promise<Array<UserProfileData>> {
  const usersRef = ref(rtdb, 'users');
  try {
    const snapshot = await get(usersRef);
    const profiles: UserProfileData[] = [];
    if (snapshot.exists()) {
      snapshot.forEach((childSnapshot) => {
        const profileData = childSnapshot.child('profile').val();
        if (profileData) {
          profiles.push({ uid: childSnapshot.key!, ...profileData } as UserProfileData);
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
export async function updateUserProfileInRtdb(uid: string, data: Partial<Omit<UserProfileData, 'uid' | 'email' | 'createdAt' | 'password_DO_NOT_USE'>>): Promise<void> {
  const userProfileRef = ref(rtdb, `users/${uid}/profile`);
  try {
    await update(userProfileRef, data);
  } catch (error) {
    console.error("Error updating user profile in RTDB:", error);
    throw error;
  }
}

export async function getUserProfile(uid: string): Promise<UserProfileData | null> {
  const userRef = ref(rtdb, `users/${uid}/profile`); 
  try {
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      return snapshot.val() as UserProfileData;
    }
    return null;
  } catch (error) {
    console.error("Error fetching user profile from RTDB:", error);
    throw error;
  }
}
