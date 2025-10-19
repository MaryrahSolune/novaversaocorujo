
// src/app/(app)/reading/[readingId]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, BookOpenText, ArrowLeft, AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function ViewReadingPage() {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading for a moment to avoid flashing content
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-3xl">
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-3xl text-center">
      <Card className="mt-8 shadow-lg animated-aurora-background">
        <div className="relative z-10 bg-card/80 backdrop-blur-md p-6">
          <CardHeader>
            <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto" />
            <CardTitle className="text-2xl font-serif text-amber-400 mt-4">Funcionalidade Desativada</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground font-semibold text-lg">
              Para otimizar os custos e a performance da aplicação, o histórico de leituras foi desativado. Suas futuras leituras serão geradas no momento da consulta, mas não serão mais salvas em sua conta.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" /> {t('backToDashboardButton')}
              </Link>
            </Button>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}
