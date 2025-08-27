// src/app/(app)/astrology/page.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sparkles, Construction } from 'lucide-react';
import Image from 'next/image';

export default function AstrologyPage() {
  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8 space-y-12">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary flex items-center justify-center gap-3">
            <Sparkles className="h-10 w-10" />
            Astrologia
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Em breve, um universo de autoconhecimento através do seu mapa astral.
        </p>
      </header>

      <div className="animated-aurora-background rounded-xl">
        <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl p-6 md:p-8">
          <CardHeader className="text-center">
            <Construction className="h-12 w-12 text-accent mx-auto mb-4" />
            <CardTitle className="text-2xl font-bold">Módulo em Construção</CardTitle>
          </CardHeader>
          <CardContent className="text-lg text-center leading-relaxed space-y-4">
            <p>
              Estamos polindo as estrelas e alinhando os planetas para trazer a você uma experiência astrológica completa e personalizada.
            </p>
            <p className="font-semibold">
              Em breve, você poderá cadastrar seu mapa astral, receber previsões diárias personalizadas, notificações e muito mais.
            </p>
          </CardContent>
        </Card>
      </div>

       <div className="flex justify-center mt-12">
        <Image 
            src="/img/constelacao.gif" 
            alt="Constelação Mística" 
            width={500} 
            height={500} 
            unoptimized 
            className="rounded-lg shadow-2xl shadow-primary/20"
            data-ai-hint="constellation animation"
        />
      </div>

    </div>
  );
}
