// /src/app/api/verify_session/route.ts

import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { adminAddCredits } from '@/services/creditService';
import { rtdb } from '@/lib/firebase';
import { ref, set, get } from 'firebase/database';


// Mapeamento de IDs de preço para quantidade de créditos.
const priceToCreditsMap: { [key: string]: number } = {
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_SEEKER!]: 10,
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_ORACLE!]: 50,
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_MYSTIC!]: 120,
};

// Esta função garante que um pagamento só seja processado uma vez.
async function processPayment(sessionId: string, userId: string): Promise<{ success: boolean; message: string; }> {
    const sessionRef = ref(rtdb, `processed_stripe_sessions/${sessionId}`);
    
    const snapshot = await get(sessionRef);
    if (snapshot.exists()) {
        console.log(`Sessão ${sessionId} já processada.`);
        return { success: true, message: "Pagamento já processado anteriormente." };
    }

    // Se não foi processado, buscamos os detalhes da sessão no Stripe
    try {
        const session = await stripe.checkout.sessions.retrieve(sessionId, {
            expand: ['line_items'],
        });

        if (session.payment_status !== 'paid') {
            return { success: false, message: "Pagamento não confirmado." };
        }

        // Valida se o userId da sessão do Stripe corresponde ao userId que está pedindo a verificação
        if (session.metadata?.userId !== userId) {
            console.error(`Discrepância de usuário para a sessão ${sessionId}. Esperado: ${session.metadata?.userId}, Recebido: ${userId}`);
            return { success: false, message: "A sessão de pagamento não corresponde ao usuário atual." };
        }

        let totalCreditsToAdd = 0;
        session.line_items?.data.forEach(item => {
            const priceId = item.price?.id;
            if (priceId && priceToCreditsMap[priceId]) {
                totalCreditsToAdd += priceToCreditsMap[priceId] * (item.quantity || 1);
            }
        });

        if (totalCreditsToAdd > 0) {
            const creditResult = await adminAddCredits(userId, totalCreditsToAdd);
            if (creditResult.success) {
                // Marca a sessão como processada no banco de dados para evitar duplicidade
                await set(sessionRef, { userId: userId, processedAt: Date.now() });
                console.log(`Créditos adicionados com sucesso para o usuário ${userId} via verificação de sessão.`);
                return { success: true, message: "Créditos adicionados com sucesso." };
            } else {
                throw new Error(creditResult.message);
            }
        } else {
            return { success: false, message: "Nenhum produto válido encontrado na sessão." };
        }

    } catch (error: any) {
        console.error(`Erro ao processar o pagamento para a sessão ${sessionId}:`, error);
        return { success: false, message: error.message || "Erro ao processar o pagamento." };
    }
}


export async function POST(request: Request) {
    const { sessionId, userId } = await request.json();

    if (!sessionId) {
        return NextResponse.json({ success: false, error: 'ID da sessão é obrigatório.' }, { status: 400 });
    }
    if (!userId) {
        return NextResponse.json({ success: false, error: 'ID do usuário é obrigatório.' }, { status: 400 });
    }

    try {
        const result = await processPayment(sessionId, userId);
        
        if (result.success) {
            return NextResponse.json({ success: true, message: result.message });
        } else {
            return NextResponse.json({ success: false, error: result.message }, { status: 400 });
        }

    } catch (err: any) {
        console.error('Erro na API /verify_session:', err);
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
