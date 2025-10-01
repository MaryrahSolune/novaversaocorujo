// src/app/(app)/rewards/page.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { claimSimpleReward } from '@/services/creditService';
import { ArrowLeft, Gift, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function RewardsPage() {
    const { t } = useLanguage();
    const { currentUser, refreshUserProfile } = useAuth();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);

    const handleClaimReward = async () => {
        if (!currentUser) {
            toast({ title: "Erro", description: "Você precisa estar logado para resgatar.", variant: "destructive" });
            return;
        }
        setIsLoading(true);
        try {
            const result = await claimSimpleReward(currentUser.uid);
            if (result.success) {
                toast({ title: "Recompensa Resgatada!", description: `O dia do seu resgate foi registrado com sucesso.` });
                await refreshUserProfile(); // Atualiza os dados do usuário no contexto
            } else {
                throw new Error(result.message);
            }
        } catch (error: any) {
            toast({ title: "Erro ao Resgatar", description: error.message || "Não foi possível registrar seu resgate.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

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
                <CardHeader>
                    <CardTitle>Resgate de Teste</CardTitle>
                    <CardDescription>Clique no botão abaixo para registrar o dia do resgate no banco de dados.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleClaimReward} disabled={isLoading}>
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Gift className="mr-2 h-4 w-4" />}
                        {isLoading ? "Registrando..." : "Registrar Dia do Resgate"}
                    </Button>
                </CardContent>
            </Card>

        </div>
    );
}
