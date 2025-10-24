
// src/services/userService.ts
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, set, get, serverTimestamp, update, remove, query, orderByChild, equalTo } from 'firebase/database';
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

/**
 * Cria o nó de perfil e créditos para um novo usuário no Realtime Database.
 * Esta função é chamada logo após a criação bem-sucedida do usuário no Firebase Auth.
 */
export async function createUserProfile(uid: string, displayName: string, email: string): Promise<void> {
    const userRef = ref(rtdb, `users/${uid}`);

    // Estrutura inicial do perfil do usuário
    const initialProfile: UserProfileData = {
        displayName: displayName,
        email: email,
        createdAt: serverTimestamp(),
        role: 'user' as 'user' | 'admin',
        avatar: { iconName: 'UserCircle2', gradient: 'aurora' },
        dailyRewardStreak: 0,
        lastClaimTimestamp: 0,
    };

    // Estrutura inicial dos créditos do usuário
    const initialCredits: UserCreditsData = {
        balance: 10,
        freeCreditClaimed: false,
        lastFreeCreditClaimTimestamp: null
    };

    try {
        const snapshot = await get(userRef);
        if (!snapshot.exists()) {
            // Usa 'update' em vez de 'set' para criar os nós 'profile' e 'credits' separadamente.
            // Isso evita a necessidade de um objeto-pai que una os dois.
            await update(ref(rtdb), {
                [`users/${uid}/profile`]: initialProfile,
                [`users/${uid}/credits`]: initialCredits
            });
        }
    } catch (error) {
        console.error("Error creating user profile in RTDB:", error);
        throw error;
    }
}


/**
 * Busca um perfil de usuário no banco de dados usando o e-mail como chave de busca.
 * Esta é a função primária para carregar dados de usuário após o login.
 * Requer uma regra de índice no `database.rules.json` para funcionar.
 */
export async function getUserProfileByEmail(email: string): Promise<{ uid: string, profile: UserProfileData } | null> {
    const usersRef = ref(rtdb, 'users');
    const emailQuery = query(usersRef, orderByChild('profile/email'), equalTo(email));
    try {
        const snapshot = await get(emailQuery);
        if (snapshot.exists()) {
            let userData: { uid: string, profile: UserProfileData } | null = null;
            // O snapshot retorna um objeto com os UIDs que correspondem à consulta.
            snapshot.forEach((childSnapshot) => {
                const userVal = childSnapshot.val();
                // Confirmação dupla de que o e-mail corresponde.
                if (userVal.profile && userVal.profile.email === email) {
                  userData = {
                      uid: childSnapshot.key!,
                      profile: {
                        ...userVal.profile,
                        // Adiciona os créditos ao objeto de perfil para consistência.
                        credits: userVal.credits || { balance: 0, freeCreditClaimed: true } 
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

// Esta função agora é secundária, usada quando o UID já é conhecido.
export async function getUserProfile(uid: string): Promise<UserProfileData | null> {
  const userRef = ref(rtdb, `users/${uid}`); 
  try {
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      const userVal = snapshot.val();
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
