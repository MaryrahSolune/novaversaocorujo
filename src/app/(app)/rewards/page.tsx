// src/app/(app)/rewards/page.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { ArrowLeft, Gift } from 'lucide-react';
import Link from 'next/link';

export default function RewardsPage() {
    const { t } = useLanguage();

    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-4xl">
            <Button asChild variant="outline" size="sm" className="mb-6">
                <Link href="/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" /> <span>{t('backToDashboardButton')}</span>
                </Link>
            </Button>
            <div className="text-center">
                <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary flex items-center justify-center gap-3">
                    <Gift className="h-10 w-10" />
                    {t('dailyRewardsTitle')}
                </h1>
                <p className="mt-4 text-lg text-muted-foreground">
                    {t('dailyRewardsSubtitle')}
                </p>
            </div>
            
            <Card className="mt-8 text-center bg-card/80 p-8">
                <CardContent>
                    <p className="text-xl font-semibold">Em breve...</p>
                    <p className="text-muted-foreground">O novo Calendário de Recompensas está sendo forjado nas estrelas. Volte em breve para resgatar seus presentes diários!</p>
                </CardContent>
            </Card>

        </div>
    );
}
