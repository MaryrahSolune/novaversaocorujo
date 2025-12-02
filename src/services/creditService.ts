// src/services/creditService.ts
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, runTransaction, get } from 'firebase/database';
import { getUserProfile, type UserProfileData } from './userService';

// Re-exporta o tipo para uso em outros serviços
export type UserCreditsData = UserProfileData['credits'];


/**
 * ETAPA 2: DEDUÇÃO DE CRÉDITO
 * Deduz um valor do saldo de créditos de um usuário de forma segura usando uma transação.
 * Esta é a única função que deve ser usada para debitar créditos.
 * A transação garante que a leitura e a escrita ocorram como uma única operação atômica no servidor do Firebase,
 * prevenindo condições de corrida (ex: cliques duplos) e garantindo a integridade do saldo.
 * @param uid - O ID do usuário.
 * @param amount - A quantidade de créditos a ser deduzida.
 * @returns Um objeto indicando o sucesso ou falha da operação.
 */
export async function deductCredit(uid: string, amount: number): Promise<{ success: boolean; message: string; newBalance?: number }> {
    if (!uid) {
      return { success: false, message: "ID de usuário inválido." };
    }
    const creditsRef = ref(rtdb, `users/${uid}/credits`);

    try {
        const result = await runTransaction(creditsRef, (currentCredits: UserCreditsData | null) => {
            // A transação "bloqueia" este nó para evitar condições de corrida.
            
            // GARANTIA: Se o nó não existe, inicializa com saldo 0.
            if (currentCredits === null) {
                return { balance: 0, freeCreditClaimed: false, lastClaimTimestamp: 0 };
            }
            
            const currentBalance = currentCredits.balance ?? 0;

            // LÓGICA CORRETA: Compara o saldo atual com o custo.
            if (currentBalance >= amount) {
                // Se houver, retorna o novo estado para ser escrito no banco de dados.
                const newCredits: UserCreditsData = {
                    ...currentCredits,
                    balance: currentBalance - amount,
                };
                return newCredits;
            } else {
                // SALDO INSUFICIENTE: Retornar 'undefined' aborta a transação.
                // Isso é crucial para a segurança e evita a cobrança.
                return; 
            }
        });

        if (result.committed) {
            // A transação foi bem-sucedida e os dados foram salvos.
            return { success: true, message: "Crédito deduzido com sucesso.", newBalance: result.snapshot.val()?.balance };
        } else {
            // A transação foi abortada (saldo insuficiente).
            // Ler o valor atual para a mensagem de erro correta.
            const currentSnapshot = await get(creditsRef);
            const currentBalance = currentSnapshot.exists() ? currentSnapshot.val().balance : 0;
            return { success: false, message: `Créditos insuficientes. Você precisa de ${amount} estrelas, mas possui apenas ${currentBalance}.` };
        }

    } catch (error: any) {
        console.error("Erro na transação de dedução de crédito:", error);
        return { success: false, message: error.message || "Ocorreu um erro ao processar a cobrança." };
    }
}


/**
 * Permite que um usuário resgate seu prêmio diário de estrelas.
 * @param uid - O ID do usuário.
 * @returns Um objeto indicando o sucesso, a mensagem e a quantidade de estrelas ganhas.
 */
export async function claimDailyReward(uid: string): Promise<{ success: boolean; message: string; amountWon?: number }> {
    const userRef = ref(rtdb, `users/${uid}`);
    try {
        const result = await runTransaction(userRef, (currentUserData: UserProfileData | null) => {
            if (currentUserData === null) {
                return; // Usuário não existe, aborta.
            }

            const now = Date.now();
            const lastClaim = currentUserData.lastClaimTimestamp || 0;
            const twentyFourHours = 24 * 60 * 60 * 1000;

            if (now - lastClaim < twentyFourHours) {
                // Ainda não se passaram 24 horas, aborta a transação.
                return;
            }

            const amountWon = Math.floor(Math.random() * 11); // Gera de 0 a 10
            
            // Atualiza o saldo e o timestamp
            currentUserData.credits.balance = (currentUserData.credits.balance || 0) + amountWon;
            currentUserData.lastClaimTimestamp = now;

            return currentUserData;
        });

        if (result.committed) {
            const amountWon = result.snapshot.val().credits.balance - (currentUser?.credits.balance || 0);
            return { 
                success: true, 
                message: `Você ganhou ${amountWon} estrelas!`,
                amountWon: amountWon
            };
        } else {
            const currentSnapshot = await get(userRef);
            const lastClaim = currentSnapshot.exists() ? (currentSnapshot.val().lastClaimTimestamp || 0) : 0;
            const remainingTime = 24 * 60 * 60 * 1000 - (Date.now() - lastClaim);
            const hours = Math.floor((remainingTime / (1000 * 60 * 60)) % 24);
            const minutes = Math.floor((remainingTime / (1000 * 60)) % 60);
            const seconds = Math.floor((remainingTime / 1000) % 60);
            const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
            return { success: false, message: `Você já resgatou seu prêmio hoje. Volte em ${timeString}.` };
        }
    } catch (error: any) {
        console.error("Erro na transação do prêmio diário:", error);
        return { success: false, message: error.message || "Ocorreu um erro ao resgatar o prêmio." };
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

/**
 * Busca apenas os dados de créditos de um usuário.
 * Nota: Usado principalmente para verificações no lado do servidor ou admin,
 * pois o AuthContext gerencia o estado no cliente.
 * @param uid - O ID do usuário.
 * @returns Os dados de créditos do usuário ou null se não encontrado.
 */
export async function getUserCredits(uid: string): Promise<UserCreditsData | null> {
    const creditsRef = ref(rtdb, `users/${uid}/credits`);
    try {
        const snapshot = await get(creditsRef);
        if (snapshot.exists()) {
            return snapshot.val();
        }
        return null;
    } catch (error) {
        console.error("Error fetching user credits from RTDB:", error);
        throw error;
    }
}
