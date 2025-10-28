
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, set, get, update, runTransaction, serverTimestamp } from 'firebase/database';

export interface UserCreditsData {
  balance: number;
  freeCreditClaimed: boolean;
  lastFreeCreditClaimTimestamp?: number | object | null;
}

const FREE_CREDITS_ON_CLAIM = 1;
const INITIAL_CREDITS = 10;


export async function initializeUserCredits(uid: string): Promise<void> {
  const creditsRef = ref(rtdb, `users/${uid}/credits`);
  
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
  const creditsRef = ref(rtdb, `users/${uid}/credits`);
  try {
    const snapshot = await get(creditsRef);
    if (snapshot.exists()) {
      return snapshot.val() as UserCreditsData;
    }
    // Se não existir, a criação do perfil deve cuidar disso.
    // Retornamos um valor padrão para evitar erros.
    return { balance: 0, freeCreditClaimed: false };
  } catch (error) {
    console.error("Error fetching user credits from RTDB:", error);
    return { balance: 0, freeCreditClaimed: false };
  }
}

export async function claimDailyReward(uid: string): Promise<{ success: boolean; message: string; }> {
    const userRef = ref(rtdb, `users/${uid}`);

    try {
        const snapshot = await get(userRef);
        if (!snapshot.exists()) {
            return { success: false, message: "Perfil de usuário não encontrado." };
        }

        const profile = snapshot.val();
        const now = Date.now();
        const lastClaim = profile.lastClaimTimestamp || 0;
        const twentyFourHours = 24 * 60 * 60 * 1000;

        if (now - lastClaim < twentyFourHours) {
            return { success: false, message: 'Você já resgatou sua recompensa nas últimas 24 horas.' };
        }

        let newStreak = (profile.dailyRewardStreak || 0) + 1;
        if (lastClaim > 0 && now - lastClaim > 48 * 60 * 60 * 1000) {
            newStreak = 1; // Reset streak if more than 48h have passed
        }
        if (newStreak > 30) {
            newStreak = 1;
        }

        const currentBalance = profile.credits?.balance || 0;
        const newBalance = currentBalance + 1;
        
        const updates: Record<string, any> = {};
        updates[`users/${uid}/credits/balance`] = newBalance;
        updates[`users/${uid}/dailyRewardStreak`] = newStreak;
        updates[`users/${uid}/lastClaimTimestamp`] = now;
        
        await update(ref(rtdb), updates);

        return { success: true, message: 'Recompensa diária resgatada com sucesso!' };

    } catch (error: any) {
        console.error("Erro ao resgatar recompensa diária:", error);
        return { success: false, message: error.message || "Ocorreu um erro ao tentar resgatar a recompensa." };
    }
}


export async function claimFreeCredit(uid: string): Promise<{ success: boolean; message: string; newBalance?: number }> {
    const creditsRef = ref(rtdb, `users/${uid}/credits`);
    try {
      const result = await runTransaction(creditsRef, (currentData: UserCreditsData | null) => {
        if (currentData === null) {
          return { balance: FREE_CREDITS_ON_CLAIM, freeCreditClaimed: true, lastFreeCreditClaimTimestamp: Date.now() };
        }
  
        if (currentData.freeCreditClaimed) {
          return; // Aborts the transaction
        }
  
        currentData.balance = (currentData.balance || 0) + FREE_CREDITS_ON_CLAIM;
        currentData.freeCreditClaimed = true;
        currentData.lastFreeCreditClaimTimestamp = Date.now();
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

/**
 * Deduz um valor do saldo de créditos de um usuário de forma segura usando uma transação.
 * Uma transação garante que a operação de leitura e escrita do saldo seja atômica,
 * prevenindo condições de corrida (várias cobranças simultâneas antes que o saldo seja atualizado).
 * @param uid - O ID do usuário.
 * @param amount - A quantidade de créditos a ser deduzida.
 * @returns Um objeto indicando o sucesso ou falha da operação.
 */
export async function deductCredit(uid: string, amount: number): Promise<{ success: boolean; message: string; newBalance?: number }> {
  const creditsBalanceRef = ref(rtdb, `users/${uid}/credits/balance`);
  try {
    const result = await runTransaction(creditsBalanceRef, (currentBalance) => {
      // A transação pode ser chamada com 'null' na primeira vez se o nó não existir.
      const balance = Number(currentBalance) || 0;
      if (balance >= amount) {
        // Se houver saldo, retorna o novo valor para ser escrito no banco de dados.
        return balance - amount;
      }
      // Retornar 'undefined' aborta a transação, pois o saldo é insuficiente.
      return undefined;
    });

    if (result.committed) {
      // A transação foi bem-sucedida.
      return { success: true, message: "Crédito deduzido com sucesso.", newBalance: result.snapshot.val() };
    } else {
      // A transação foi abortada, o que significa que o saldo era insuficiente.
      return { success: false, message: `Créditos insuficientes. Você precisa de ${amount} estrelas.` };
    }

  } catch (error: any) {
    console.error("Erro ao deduzir crédito:", error);
    return { success: false, message: error.message || "Ocorreu um erro ao deduzir o crédito." };
  }
}


export async function adminAddCredits(uid: string, amount: number): Promise<{ success: boolean, message: string, newBalance?: number }> {
  if (amount <= 0) {
    return { success: false, message: "Credit amount must be positive." };
  }
  const creditsBalanceRef = ref(rtdb, `users/${uid}/credits/balance`);
  try {
    const result = await runTransaction(creditsBalanceRef, (currentBalance) => {
        // Ensure the operation is numeric
        return (Number(currentBalance) || 0) + Number(amount);
    });

     if (result.committed && result.snapshot.exists()) {
      return { success: true, message: `${amount} estrelas adicionadas com sucesso.`, newBalance: result.snapshot.val() };
    } else {
      return { success: false, message: "Failed to add stars." };
    }
  } catch (error: any) {
    console.error("Error adding credits (admin):", error);
    return { success: false, message: error.message || "An error occurred while adding credits." };
  }
}
