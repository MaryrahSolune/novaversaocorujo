// src/app/api/webhooks/stripe/route.ts
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { adminAddCredits } from '@/services/creditService';

// Os IDs dos preços e a quantidade de créditos correspondente
const priceToCreditsMap: { [key: string]: number } = {
    'price_1S1W3qA8O2eise2HZogkfT7d': 1,   // Pacote de Teste
    'price_1SHrOLARwKU2IUPRiEmM1b89': 10,  // Pacote do Buscador (R$8,00)
    'price_1SHr1LARwKU2IUPRGM9U2pGC': 50,  // Combo do Oráculo (R$25,00)
    'price_1SHr2vARwKU2IUPR8BK8G4wY': 120, // Tesouro do Místico (R$50,00)
};

export async function POST(request: Request) {
  const body = await request.text();
  const sig = request.headers.get('stripe-signature') as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    console.error("Stripe webhook secret or signature is missing.");
    return new NextResponse('Webhook secret not configured', { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  // Lidar com o evento checkout.session.completed
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;

    // Verificar se a sessão foi paga
    if (session.payment_status === 'paid') {
      const userId = session.metadata?.userId;
      
      if (!userId) {
        console.error('Webhook Error: userId not found in session metadata.');
        return new NextResponse('User ID not found in metadata', { status: 400 });
      }

      try {
        // Obter os itens da linha da sessão para determinar a quantidade de créditos
        const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
        let totalCreditsToAdd = 0;

        for (const item of lineItems.data) {
          const priceId = item.price?.id;
          if (priceId && priceToCreditsMap[priceId]) {
            totalCreditsToAdd += priceToCreditsMap[priceId] * (item.quantity || 1);
          }
        }
        
        if (totalCreditsToAdd > 0) {
          // Adicionar os créditos ao usuário no Firebase RTDB
          const result = await adminAddCredits(userId, totalCreditsToAdd);
          if (!result.success) {
             console.error(`Failed to add credits for user ${userId}: ${result.message}`);
             // Retornar um erro 500 para que a Stripe possa tentar reenviar o webhook
             return new NextResponse(`Failed to update user credits: ${result.message}`, { status: 500 });
          }
          console.log(`Successfully added ${totalCreditsToAdd} credits to user ${userId}.`);
        } else {
            console.warn(`No credits to add for session ${session.id}. Price ID mapping might be missing.`);
        }

      } catch (error: any) {
        console.error("Error processing successful payment:", error);
        return new NextResponse(`Internal Server Error: ${error.message}`, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}
