// src/app/api/checkout_sessions/route.ts
import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { priceId, userId, userEmail } = body;

    if (!priceId || typeof priceId !== 'string') {
      return NextResponse.json({ error: { message: 'Price ID é obrigatório e deve ser uma string.' } }, { status: 400 });
    }

    if (!userId) {
      return NextResponse.json({ error: { message: 'Usuário não autenticado.' } }, { status: 401 });
    }

    const origin = request.headers.get('origin') || 'https://corujamistica.com.br';

    // Cria uma sessão de checkout no Stripe
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'payment',
      metadata: {
        userId: userId,
      },
      customer_email: userEmail,
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/credits`,
    });

    return NextResponse.json({ url: session.url });

  } catch (err: any) {
    console.error('Erro ao criar sessão de checkout:', err);
    // Garante que a mensagem de erro seja sempre um texto
    const errorMessage = err.message || 'Ocorreu um erro desconhecido no servidor.';
    return NextResponse.json({ error: { message: errorMessage } }, { status: 500 });
  }
}
