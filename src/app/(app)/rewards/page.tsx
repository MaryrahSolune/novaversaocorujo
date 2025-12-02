// src/app/(app)/rewards/page.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Gift, Loader2, Star, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { claimDailyReward } from '@/services/creditService';
import { Skeleton } from '@/components/ui/skeleton';
import { FallingGifts } from '@/components/FallingGifts';

export default function RewardsPage() {
    const { t } = useLanguage();
    const { currentUser, refreshUserProfile, loading: authLoading } = useAuth();
    const userProfile = currentUser;
    const { toast } = useToast();

    const [isClaiming, setIsClaiming] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState('');
    const [claimResult, setClaimResult] = useState<{ amount: number; message: string } | null>(null);

    const lastClaimTimestamp = useMemo(() => userProfile?.lastClaimTimestamp || 0, [userProfile]);

    const canClaim = useMemo(() => {
        if (!userProfile) return false;
        return Date.now() - (lastClaimTimestamp || 0) > 24 * 60 * 60 * 1000;
    }, [userProfile, lastClaimTimestamp]);

    const calculateTimeRemaining = useCallback(() => {
        if (!lastClaimTimestamp) return '';
        
        const now = Date.now();
        const twentyFourHours = 24 * 60 * 60 * 1000;
        const timeSinceLastClaim = now - lastClaimTimestamp;

        if (timeSinceLastClaim < twentyFourHours) {
            const remaining = twentyFourHours - timeSinceLastClaim;
            const hours = Math.floor((remaining / (1000 * 60 * 60)) % 24);
            const minutes = Math.floor((remaining / (1000 * 60)) % 60);
            const seconds = Math.floor((remaining / 1000) % 60);
            return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }
        return '';
    }, [lastClaimTimestamp]);
    
    useEffect(() => {
        if (!canClaim) {
            const newTime = calculateTimeRemaining();
            setTimeRemaining(newTime); // Set initial time
            if (newTime) {
                const interval = setInterval(() => {
                    const updatedTime = calculateTimeRemaining();
                    if (updatedTime) {
                        setTimeRemaining(updatedTime);
                    } else {
                        refreshUserProfile();
                        clearInterval(interval);
                    }
                }, 1000);
                return () => clearInterval(interval);
            }
        }
    }, [canClaim, calculateTimeRemaining, refreshUserProfile]);
    
    const handleClaim = async () => {
        if (!userProfile || isClaiming) return;

        setIsClaiming(true);
        setClaimResult(null);
        try {
            const result = await claimDailyReward(userProfile.uid);
            if (result.success) {
                const amountWon = result.amountWon ?? 0;
                setClaimResult({ 
                    amount: amountWon, 
                    message: amountWon > 0 
                        ? `Parabéns! Você ganhou ${amountWon} estrela(s)!` 
                        : "Que pena! Nenhuma estrela hoje. Tente novamente amanhã!"
                });
                toast({
                    title: "Prêmio Diário Resgatado!",
                    description: `Você recebeu ${amountWon} estrela(s).`,
                });
                await refreshUserProfile();
            } else {
                toast({
                    title: "Aguarde um Pouco",
                    description: result.message,
                    variant: 'destructive'
                });
            }
        } catch (error: any) {
            toast({
                title: "Erro ao Resgatar",
                description: error.message || "Não foi possível resgatar seu prêmio.",
                variant: 'destructive'
            });
        } finally {
            setIsClaiming(false);
            // Hide the result message after a few seconds
            setTimeout(() => setClaimResult(null), 5000);
        }
    };


    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-2xl">
            <Button asChild variant="outline" size="sm" className="mb-6">
                <Link href="/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" /> <span>{t('backToDashboardButton')}</span>
                </Link>
            </Button>
            <div className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary flex items-center justify-center gap-3">
                    <Gift className="h-10 w-10" />
                    {t('dailyTreasuresTitle')}
                </h1>
                <p className="mt-4 text-lg text-muted-foreground">
                    {t('dailyTreasuresSubtitle')}
                </p>
            </div>
            
            <Card className="relative overflow-hidden mt-8 p-4 sm:p-6 shadow-xl animated-aurora-background">
                <FallingGifts />
                <div className="relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md rounded-lg p-6">
                    <CardHeader className="p-0 text-center">
                        <CardTitle className="text-2xl font-serif">{t('dailyGiftTitle')}</CardTitle>
                        <CardDescription>
                            Clique no presente abaixo para tentar a sua sorte!
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="mt-6 flex flex-col items-center justify-center space-y-6 min-h-[250px]">
                        
                        {claimResult && (
                             <div className="flex flex-col items-center justify-center text-center animate-fade-in">
                                {claimResult.amount > 0 ? (
                                    <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
                                ) : (
                                    <XCircle className="h-16 w-16 text-destructive mb-4" />
                                )}
                                <p className="text-2xl font-bold font-serif text-accent">{claimResult.message}</p>
                                <p className="text-muted-foreground">Seu saldo de estrelas foi atualizado.</p>
                            </div>
                        )}

                        {!claimResult && (
                           <button onClick={handleClaim} disabled={!canClaim || isClaiming || authLoading} className="group transition-transform duration-300 ease-out hover:scale-105 active:scale-95 disabled:cursor-not-allowed">
                               <Gift className="h-32 w-32 text-yellow-400 animate-subtle-pulse drop-shadow-[0_0_15px_hsl(var(--accent)/0.7)] group-disabled:animate-none group-disabled:text-muted-foreground/50"/>
                           </button>
                        )}
                        
                         {authLoading ? (
                             <Skeleton className="h-10 w-48" />
                         ) : (
                           <Button onClick={handleClaim} disabled={!canClaim || isClaiming} size="lg" className="w-full max-w-sm text-lg py-6">
                               {isClaiming ? (
                                   <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                               ) : canClaim ? (
                                   <><Star className="mr-2 h-5 w-5"/>Resgatar Prêmio Diário</>
                               ) : (
                                   `Volte em ${timeRemaining}`
                               )}
                           </Button>
                         )}
                    </CardContent>
                </div>
            </Card>
        </div>
    );
}
