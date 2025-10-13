
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, set, get, update, runTransaction, serverTimestamp } from 'firebase/database';

export interface UserCreditsData {
  balance: number;
  freeCreditClaimed: boolean;
  lastFreeCreditClaimTimestamp?: number | object | null;
}

const FREE_CREDITS_ON_CLAIM = 1;
const INITIAL_CREDITS = 3;


export async function initializeUserCredits(uid: string): Promise<void> {
  const creditsRef = ref(rtdb, `users/${uid}/profile/credits`);
  
  const initialData: UserCreditsData = {
    balance: INITIAL_CREDITS,
    freeCreditClaimed: false,
  };
  try {
    const snapshot = await get(creditsRef);
    if (!snapshot.exists()) {
      await set(creditsRef, initialData);
    }
  } catch (error) {
    console.error("Error initializing user credits in RTDB:", error);
    throw error;
  }
}

export async function getUserCredits(uid: string): Promise<UserCreditsData | null> {
  const creditsRef = ref(rtdb, `users/${uid}/profile/credits`);
  try {
    const snapshot = await get(creditsRef);
    if (snapshot.exists()) {
      return snapshot.val() as UserCreditsData;
    }
    await initializeUserCredits(uid);
    const newSnapshot = await get(creditsRef);
    return newSnapshot.val() as UserCreditsData
  } catch (error) {
    console.error("Error fetching user credits from RTDB:", error);
    return { balance: 0, freeCreditClaimed: false };
  }
}

export async function claimDailyReward(uid: string): Promise<{ success: boolean; message: string; }> {
    const userRef = ref(rtdb, `users/${uid}`); // Correção: A referência agora é o nó do usuário

    try {
        const result = await runTransaction(userRef, (user) => {
            if (user && user.profile) {
                const now = Date.now();
                const lastClaim = user.profile.lastClaimTimestamp || 0;
                const twentyFourHours = 24 * 60 * 60 * 1000;

                // Check if 24 hours have passed
                if (now - lastClaim < twentyFourHours) {
                    // Abort transaction by returning undefined
                    return; 
                }

                // Reset streak if more than 48 hours have passed
                if (now - lastClaim > 2 * twentyFourHours) {
                    user.profile.dailyRewardStreak = 1;
                } else {
                    user.profile.dailyRewardStreak = (user.profile.dailyRewardStreak || 0) + 1;
                }
                
                // Cap streak at 30
                if (user.profile.dailyRewardStreak > 30) {
                    user.profile.dailyRewardStreak = 1;
                }

                if (!user.profile.credits) {
                    user.profile.credits = { balance: 0, freeCreditClaimed: false };
                }
                user.profile.credits.balance = (user.profile.credits.balance || 0) + 1;
                user.profile.lastClaimTimestamp = now;
            }
            return user;
        });

        if (result.committed) {
            return { success: true, message: 'Recompensa diária resgatada com sucesso!' };
        } else {
            // Transaction was aborted
            return { success: false, message: 'Você já resgatou sua recompensa nas últimas 24 horas.' };
        }
    } catch (error: any) {
        console.error("Erro ao resgatar recompensa diária:", error);
        return { success: false, message: error.message || "Ocorreu um erro ao tentar resgatar a recompensa." };
    }
}


export async function claimFreeCredit(uid: string): Promise<{ success: boolean; message: string; newBalance?: number }> {
    const creditsRef = ref(rtdb, `users/${uid}/profile/credits`);
    try {
      const result = await runTransaction(creditsRef, (currentData: UserCreditsData | null) => {
        if (currentData === null) {
          return { balance: FREE_CREDITS_ON_CLAIM, freeCreditClaimed: true, lastFreeCreditClaimTimestamp: serverTimestamp() };
        }
  
        if (currentData.freeCreditClaimed) {
          return; // Aborts the transaction
        }
  
        currentData.balance = (currentData.balance || 0) + FREE_CREDITS_ON_CLAIM;
        currentData.freeCreditClaimed = true;
        currentData.lastFreeCreditClaimTimestamp = serverTimestamp();
        return currentData;
      });
  
      if (result.committed && result.snapshot.exists()) {
        return { success: true, message: "Free credit claimed successfully.", newBalance: result.snapshot.val().balance };
      } else {
        return { success: false, message: "Free credit already claimed or transaction failed." };
      }
    } catch (error: any) {
      console.error("Error claiming free credit:", error);
      return { success: false, message: error.message || "An error occurred while claiming free credit." };
    }
}

export async function deductCredit(uid: string, amount: number): Promise<{ success: boolean; message: string; newBalance?: number }> {
  const creditsBalanceRef = ref(rtdb, `users/${uid}/profile/credits/balance`);
  try {
    const snapshot = await get(creditsBalanceRef);
    const currentBalance = Number(snapshot.val()) || 0;

    if (currentBalance < amount) {
      return { success: false, message: `Créditos insuficientes. Saldo atual: ${currentBalance}. Necessário: ${amount}.`, newBalance: currentBalance };
    }

    const newBalance = currentBalance - amount;
    await set(creditsBalanceRef, newBalance);

    return { success: true, message: "Credit deducted successfully.", newBalance: newBalance };

  } catch (error: any) {
    console.error("Error deducting credit:", error);
    return { success: false, message: error.message || "An error occurred while deducting credit." };
  }
}


export async function adminAddCredits(uid: string, amount: number): Promise<{ success: boolean, message: string, newBalance?: number }> {
  if (amount <= 0) {
    return { success: false, message: "Credit amount must be positive." };
  }
  const creditsBalanceRef = ref(rtdb, `users/${uid}/profile/credits/balance`);
  try {
    const result = await runTransaction(creditsBalanceRef, (currentBalance) => {
        // Ensure the operation is numeric
        return (Number(currentBalance) || 0) + Number(amount);
    });

     if (result.committed && result.snapshot.exists()) {
      return { success: true, message: `${amount} stars added successfully.`, newBalance: result.snapshot.val() };
    } else {
      return { success: false, message: "Failed to add stars." };
    }
  } catch (error: any) {
    console.error("Error adding credits (admin):", error);
    return { success: false, message: error.message || "An error occurred while adding credits." };
  }
}
