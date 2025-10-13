
// src/app/(app)/rewards/page.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { claimDailyReward } from '@/services/creditService';
import { ArrowLeft, Gift, Loader2, CheckCircle2, Lock } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';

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
                    // Time is up, refresh user data to re-enable claim button
                    refreshUserProfile();
                    clearInterval(interval);
                }
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [canClaim, calculateTimeRemaining, refreshUserProfile]);

    const handleClaimReward = async () => {
        if (!currentUser) {
            toast({ title: t('rewardClaimErrorTitle'), description: t('mustBeLoggedInToRead'), variant: "destructive" });
            return;
        }
        setIsClaiming(true);
        try {
            const result = await claimDailyReward(currentUser.uid);
            if (result.success) {
                toast({ title: t('rewardClaimedSuccessTitle'), description: `Você ganhou 1 estrela! Continue sua jornada.` });
                await refreshUserProfile();
            } else {
                throw new Error(result.message);
            }
        } catch (error: any) {
            toast({ title: t('rewardClaimErrorTitle'), description: error.message || t('rewardClaimErrorGeneric'), variant: "destructive" });
        } finally {
            setIsClaiming(false);
        }
    };
    
    const dailyRewardStreak = userProfile?.dailyRewardStreak || 0;
    
    const dayToClaim = useMemo(() => {
      if (canClaim) {
        // If last claim was > 48h ago, streak resets to 1. Otherwise, it increments.
        const timeSinceLastClaim = Date.now() - lastClaimTimestamp;
        if (lastClaimTimestamp > 0 && timeSinceLastClaim > 48 * 60 * 60 * 1000) {
            return 1;
        }
        const nextDay = (dailyRewardStreak % 30) + 1;
        return nextDay;
      }
      return dailyRewardStreak % 30; // Shows current streak day if cannot claim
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
                         {authLoading ? <Skeleton className="h-4 w-48 mx-auto mt-1" /> : `Você está no dia ${dailyRewardStreak} de 30.`}
                    </CardDescription>
                     <div className="py-4">
                        <Progress value={(dailyRewardStreak / 30) * 100} className="w-full h-3" />
                        <p className="text-xs text-right mt-1 text-muted-foreground">{Math.round((dailyRewardStreak / 30) * 100)}%</p>
                    </div>
                </CardHeader>
                <CardContent className="mt-4">
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 sm:gap-4">
                        {Array.from({ length: 30 }, (_, i) => {
                            const day = i + 1;
                            const isClaimed = day <= dailyRewardStreak;
                            const isTodayToClaim = day === (dailyRewardStreak + 1) && canClaim;
                             const isFuture = day > (dailyRewardStreak + (canClaim ? 1 : 0));

                            return (
                                <div
                                key={day}
                                className={cn(
                                    "aspect-square rounded-lg flex flex-col items-center justify-center text-center p-2 transition-all duration-300",
                                    isClaimed && !isTodayToClaim ? "bg-green-700/50 border border-green-500/70 text-green-300" : "",
                                    isTodayToClaim ? "bg-primary/30 border-2 border-primary animate-subtle-pulse" : "",
                                    isFuture ? "bg-muted/30 border border-border/50 text-muted-foreground" : ""
                                )}
                                >
                                {authLoading ? <Skeleton className="h-full w-full" /> : (
                                    <>
                                        {(isClaimed && !isTodayToClaim) && <CheckCircle2 className="h-5 w-5 mb-1" />}
                                        {isTodayToClaim && <Gift className="h-5 w-5 mb-1 animate-bounce" />}
                                        {isFuture && <Lock className="h-4 w-4 mb-1" />}
                                        <span className="font-bold text-sm sm:text-base">{t('dayLabel', { day })}</span>
                                        <span className="text-xs font-semibold mt-1">1 <span className="text-accent">★</span></span>
                                     </>
                                )}
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
                 <CardFooter className="flex-col gap-4 pt-6 text-center">
                    {authLoading ? <Skeleton className="h-10 w-48" /> : canClaim ? (
                        <Button onClick={handleClaimReward} disabled={isClaiming} size="lg">
                            {isClaiming ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Gift className="mr-2 h-4 w-4" />}
                            {isClaiming ? t('claimingButton') : `Resgatar Recompensa do Dia ${dayToClaim}`}
                        </Button>
                    ) : (
                        <div className="text-center">
                            <p className="font-semibold text-muted-foreground">{t('comeBackIn')}</p>
                            <p className="text-2xl font-bold font-mono text-primary">{timeRemaining || 'Calculando...'}</p>
                        </div>
                    )}
                    <div className="mt-4 p-3 rounded-lg bg-accent/10 border border-accent/20 text-accent text-sm font-semibold">
                        <p>{t('specialPrizeNoticeDescription')}</p>
                    </div>
                </CardFooter>
                </div>
            </Card>
        </div>
    );
}
