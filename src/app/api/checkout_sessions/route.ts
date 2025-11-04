// src/app/api/checkout_sessions/route.ts
import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function POST(request: Request) {
  const { priceId, userId, userEmail } = await request.json();

  if (!priceId) {
    return NextResponse.json({ error: { message: 'Price ID é obrigatório.' } }, { status: 400 });
  }

  if (!userId) {
    return NextResponse.json({ error: { message: 'Usuário não autenticado.' } }, { status: 401 });
  }

  // Determina a URL de origem dinamicamente para o redirecionamento.
  // Isso funciona tanto em desenvolvimento (localhost) quanto em produção.
  const origin = request.headers.get('origin') || 'https://corujamistica.com.br';

  try {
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
      // Incluímos o UID do Firebase no metadata para identificar o usuário no webhook
      metadata: {
        userId: userId,
      },
      // Passamos o email do cliente para o Stripe
      customer_email: userEmail,
      // URLs para redirecionamento após o pagamento
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/credits`,
    });

    // Retorna a URL da sessão para o frontend
    return NextResponse.json({ url: session.url });

  } catch (err: any) {
    console.error('Erro ao criar sessão de checkout:', err);
    return NextResponse.json({ error: { message: err.message } }, { status: 500 });
  }
}
