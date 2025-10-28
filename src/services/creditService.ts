// src/services/creditService.ts
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, runTransaction } from 'firebase/database';
import type { UserCreditsData } from './userService'; // Import a estrutura

const INITIAL_CREDITS = 10;

/**
 * Cria a estrutura inicial de créditos para um novo usuário.
 * Esta função é chamada internamente por `createUserProfile`.
 * @param uid - O ID do usuário.
 * @returns Uma promessa que resolve quando os créditos são inicializados.
 */
export async function initializeUserCredits(uid: string): Promise<void> {
  const creditsRef = ref(rtdb, `users/${uid}/credits`);
  try {
    // Usando uma transação para garantir que não sobrescrevemos dados existentes.
    await runTransaction(creditsRef, (currentData) => {
      if (currentData === null) {
        return {
          balance: INITIAL_CREDITS,
          freeCreditClaimed: false,
          lastClaimTimestamp: 0,
        };
      }
      return currentData; // Se já existe, não faz nada
    });
  } catch (error) {
    console.error("Error initializing user credits in RTDB:", error);
    throw new Error("Failed to initialize user credits.");
  }
}

/**
 * Deduz um valor do saldo de créditos de um usuário de forma segura usando uma transação.
 * Esta é a única função que deve ser usada para debitar créditos.
 * @param uid - O ID do usuário.
 * @param amount - A quantidade de créditos a ser deduzida.
 * @returns Um objeto indicando o sucesso ou falha da operação.
 */
export async function deductCredit(uid: string, amount: number): Promise<{ success: boolean; message: string; newBalance?: number }> {
    const creditsRef = ref(rtdb, `users/${uid}/credits`);

    try {
        const result = await runTransaction(creditsRef, (currentCredits: UserCreditsData | null) => {
            // Se o nó de créditos não existe, o usuário não tem saldo.
            if (currentCredits === null) {
                // Aborta a transação retornando undefined.
                return; 
            }

            const currentBalance = currentCredits.balance || 0;

            if (currentBalance >= amount) {
                // Se houver saldo, retorna o novo estado para ser escrito no banco de dados.
                currentCredits.balance -= amount;
                return currentCredits;
            } else {
                // Retornar 'undefined' aborta a transação se o saldo for insuficiente.
                return;
            }
        });

        if (result.committed) {
            // A transação foi bem-sucedida e os dados foram salvos.
            return { success: true, message: "Crédito deduzido com sucesso.", newBalance: result.snapshot.val()?.balance };
        } else {
            // A transação foi abortada (saldo insuficiente ou nó de créditos inexistente).
            return { success: false, message: `Créditos insuficientes. Você precisa de ${amount} estrelas.` };
        }

    } catch (error: any) {
        console.error("Erro na transação de dedução de crédito:", error);
        return { success: false, message: error.message || "Ocorreu um erro ao processar a cobrança." };
    }
}


// Funções de ADMIN e resgate de bônus permanecem, mas não são o foco da correção principal.

/**
 * Permite que um usuário resgate sua recompensa diária.
 * @param uid - O ID do usuário.
 */
export async function claimDailyReward(uid: string): Promise<{ success: boolean; message: string; }> {
    const userRef = ref(rtdb, `users/${uid}`);

    try {
        const result = await runTransaction(userRef, (profile) => {
            if (profile) {
                const now = Date.now();
                const lastClaim = profile.lastClaimTimestamp || 0;
                const twentyFourHours = 24 * 60 * 60 * 1000;

                if (now - lastClaim < twentyFourHours) {
                    // Não pode resgatar ainda. Aborta a transação.
                    return;
                }

                // Lógica para streak
                let newStreak = (profile.dailyRewardStreak || 0) + 1;
                if (lastClaim > 0 && now - lastClaim > 48 * 60 * 60 * 1000) {
                    newStreak = 1; // Reseta
                }
                if (newStreak > 30) newStreak = 1;

                // Inicializa créditos se não existirem
                if (!profile.credits) {
                    profile.credits = { balance: 0, freeCreditClaimed: false };
                }
                
                profile.credits.balance = (profile.credits.balance || 0) + 1;
                profile.dailyRewardStreak = newStreak;
                profile.lastClaimTimestamp = now;

                return profile;
            }
            return profile;
        });

        if (result.committed) {
            return { success: true, message: 'Recompensa diária resgatada com sucesso!' };
        } else {
            return { success: false, message: 'Você já resgatou sua recompensa nas últimas 24 horas.' };
        }

    } catch (error: any) {
        console.error("Erro ao resgatar recompensa diária:", error);
        return { success: false, message: error.message || "Ocorreu um erro ao tentar resgatar a recompensa." };
    }
}

/**
 * Permite que um usuário resgate seu crédito gratuito inicial.
 * @param uid - O ID do usuário.
 */
export async function claimFreeCredit(uid: string): Promise<{ success: boolean; message: string; newBalance?: number }> {
    const creditsRef = ref(rtdb, `users/${uid}/credits`);
    try {
      const result = await runTransaction(creditsRef, (currentData: UserCreditsData | null) => {
        if (currentData === null) {
          // Se não existe, cria com o crédito gratuito já resgatado
          return { balance: 1, freeCreditClaimed: true };
        }
        if (currentData.freeCreditClaimed) {
          return; // Aborta a transação
        }
        currentData.balance = (currentData.balance || 0) + 1;
        currentData.freeCreditClaimed = true;
        return currentData;
      });
  
      if (result.committed) {
        return { success: true, message: "Crédito gratuito resgatado com sucesso.", newBalance: result.snapshot.val().balance };
      } else {
        return { success: false, message: "Crédito gratuito já foi resgatado." };
      }
    } catch (error: any) {
      console.error("Error claiming free credit:", error);
      return { success: false, message: error.message || "Ocorreu um erro ao resgatar o crédito gratuito." };
    }
}

/**
 * Função de Admin para adicionar créditos a um usuário.
 * @param uid - O ID do usuário.
 * @param amount - A quantidade de créditos a adicionar.
 */
export async function adminAddCredits(uid: string, amount: number): Promise<{ success: boolean, message: string, newBalance?: number }> {
  if (amount <= 0) {
    return { success: false, message: "A quantidade de créditos deve ser positiva." };
  }
  const creditsBalanceRef = ref(rtdb, `users/${uid}/credits/balance`);
  try {
    const result = await runTransaction(creditsBalanceRef, (currentBalance) => {
        return (Number(currentBalance) || 0) + Number(amount);
    });

     if (result.committed) {
      return { success: true, message: `${amount} estrelas adicionadas com sucesso.`, newBalance: result.snapshot.val() };
    } else {
      return { success: false, message: "Falha ao adicionar estrelas." };
    }
  } catch (error: any) {
    console.error("Error adding credits (admin):", error);
    return { success: false, message: error.message || "Ocorreu um erro ao adicionar créditos." };
  }
}
