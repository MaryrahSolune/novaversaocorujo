
// src/services/userService.ts
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, set, get, serverTimestamp, update, remove, runTransaction, query, orderByChild, equalTo, push } from 'firebase/database';

export interface BirthChartData {
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
}

// A senha não deve ser armazenada aqui na vida real.
// Isto é apenas para seguir a instrução explícita do usuário.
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
  dailyRewardStreak: number;
  lastClaimTimestamp: number | null;
  whatsapp?: UserWhatsappPreferences;
  birthChart?: BirthChartData;
}

export interface UserWhatsappPreferences {
  isEnabled: boolean;
  phoneNumber: string;
  frequency: '3h' | '6h' | '9h' | 'daily' | 'weekly';
}

export async function createUserProfileWithPassword(displayName: string, email: string, password_DO_NOT_USE: string): Promise<{uid: string, profile: UserProfileData} | null> {
    const usersRef = ref(rtdb, 'users');
    const newUserRef = push(usersRef); // Gera um UID único
    const uid = newUserRef.key;

    if (!uid) {
        throw new Error("Failed to generate a unique user ID.");
    }

    const profileData: UserProfileData = {
        uid: uid,
        displayName: displayName,
        email: email,
        password_DO_NOT_USE: password_DO_NOT_USE, // **RISCO DE SEGURANÇA**
        createdAt: serverTimestamp(),
        role: 'user',
        dailyRewardStreak: 0,
        lastClaimTimestamp: null,
        avatar: null,
    };

    try {
        await set(newUserRef, { profile: profileData });
        
        // Inicializa créditos para o novo usuário
        const creditsRef = ref(rtdb, `users/${uid}/credits`);
        await set(creditsRef, { balance: 3, freeCreditClaimed: false });

        // Incrementa contador de usuários
        const userCountRef = ref(rtdb, 'metadata/userCount');
        await runTransaction(userCountRef, (currentCount) => {
            return (currentCount || 0) + 1;
        });

        return { uid, profile: profileData };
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
            snapshot.forEach((childSnapshot) => {
                const userVal = childSnapshot.val();
                userData = {
                    uid: childSnapshot.key!,
                    profile: userVal.profile,
                    password: userVal.profile.password_DO_NOT_USE
                };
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
export async function updateUserProfile(uid: string, data: Partial<Omit<UserProfileData, 'uid' | 'email' | 'createdAt' | 'password_DO_NOT_USE'>>): Promise<void> {
  const userProfileRef = ref(rtdb, `users/${uid}/profile`);
  try {
    await update(userProfileRef, data);
  } catch (error) {
    console.error("Error updating user profile in RTDB:", error);
    throw error;
  }
}

// Update WhatsApp Preferences
export async function updateUserWhatsappPreferences(uid: string, preferences: UserWhatsappPreferences): Promise<void> {
    const whatsappRef = ref(rtdb, `users/${uid}/profile/whatsapp`);
    try {
        await set(whatsappRef, preferences);
    } catch (error) {
        console.error("Error updating WhatsApp preferences in RTDB:", error);
        throw error;
    }
}


export async function getUserProfile(uid: string): Promise<UserProfileData | null> {
  const userProfileRef = ref(rtdb, `users/${uid}/profile`);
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
