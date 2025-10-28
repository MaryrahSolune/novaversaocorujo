// src/app/(app)/rewards/page.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Gift, Loader2, CheckCircle2, Lock, Construction } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


export default function RewardsPage() {
    const { t } = useLanguage();
    const { currentUser, refreshUserProfile, loading: authLoading } = useAuth();
    const userProfile = currentUser;
    const { toast } = useToast();
    const [isClaiming, setIsClaiming] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState('');

    const lastClaimTimestamp = useMemo(() => userProfile?.lastClaimTimestamp || 0, [userProfile]);
    
    const canClaim = useMemo(() => {
        if (authLoading || !currentUser) return false;
        return Date.now() - lastClaimTimestamp > 24 * 60 * 60 * 1000;
    }, [authLoading, currentUser, lastClaimTimestamp]);
    
    const calculateTimeRemaining = useCallback(() => {
        const now = Date.now();
        const twentyFourHours = 24 * 60 * 60 * 1000;
        const timeSinceLastClaim = now - lastClaimTimestamp;

        if (lastClaimTimestamp === 0) return '';
        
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
            setTimeRemaining(calculateTimeRemaining());
            const interval = setInterval(() => {
                const newTimeRemaining = calculateTimeRemaining();
                if (newTimeRemaining) {
                    setTimeRemaining(newTimeRemaining);
                } else {
                    if(currentUser) refreshUserProfile(); // Note: refreshUserProfile is async but we can't await in useEffect
                    clearInterval(interval);
                }
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [canClaim, calculateTimeRemaining, refreshUserProfile, currentUser]);
    
    const dailyRewardStreak = userProfile?.dailyRewardStreak || 0;
    
    const dayToClaim = useMemo(() => {
      if (canClaim) {
        const timeSinceLastClaim = Date.now() - lastClaimTimestamp;
        if (lastClaimTimestamp > 0 && timeSinceLastClaim > 48 * 60 * 60 * 1000) {
            return 1;
        }
        const nextDay = (dailyRewardStreak % 30) + 1;
        return nextDay;
      }
      return dailyRewardStreak % 30;
    }, [canClaim, dailyRewardStreak, lastClaimTimestamp]);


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
            
            <Card className="mt-8 p-4 sm:p-6 shadow-xl animated-aurora-background">
                <div className="relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md rounded-lg p-6">
                    <CardHeader className="p-0 text-center">
                        <CardTitle className="text-2xl font-serif">{t('rewardTrack')}</CardTitle>
                        <CardDescription>
                            Estamos aprimorando esta função para você!
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="mt-6">
                        <Alert className="border-accent/50 bg-accent/10 text-accent-foreground">
                            <Construction className="h-5 w-5 text-accent" />
                            <AlertTitle className="font-bold text-accent">Função em Desenvolvimento</AlertTitle>
                            <AlertDescription>
                                O calendário de recompensas diárias está sendo reformulado para uma experiência ainda melhor. Agradecemos sua paciência e, em breve, você poderá resgatar seus prêmios aqui.
                            </AlertDescription>
                        </Alert>
                    </CardContent>
                </div>
            </Card>
        </div>
    );
}
