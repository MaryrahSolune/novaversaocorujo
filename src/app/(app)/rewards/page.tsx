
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
import { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';

export default function RewardsPage() {
    const { t } = useLanguage();
    const { currentUser, refreshUserProfile, loading: authLoading } = useAuth();
    const userProfile = currentUser;
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState('');

    const lastClaimTimestamp = userProfile?.lastClaimTimestamp as number || 0;
    const dailyRewardStreak = userProfile?.dailyRewardStreak || 0;
    const canClaim = new Date().getTime() - lastClaimTimestamp > 24 * 60 * 60 * 1000;

    const calculateTimeRemaining = useCallback(() => {
        const now = new Date().getTime();
        const twentyFourHours = 24 * 60 * 60 * 1000;
        const timeSinceLastClaim = now - lastClaimTimestamp;
        
        if (timeSinceLastClaim < twentyFourHours) {
            const remaining = twentyFourHours - timeSinceLastClaim;
            const hours = Math.floor(remaining / (1000 * 60 * 60));
            const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
            return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }
        return '';
    }, [lastClaimTimestamp]);
    
    useEffect(() => {
        if (!canClaim) {
            const interval = setInterval(() => {
                setTimeRemaining(calculateTimeRemaining());
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [canClaim, calculateTimeRemaining]);

    const handleClaimReward = async () => {
        if (!currentUser) {
            toast({ title: t('rewardClaimErrorTitle'), description: t('mustBeLoggedInToRead'), variant: "destructive" });
            return;
        }
        setIsLoading(true);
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
            setIsLoading(false);
        }
    };
    
    const dayToClaim = dailyRewardStreak === 30 && canClaim ? 1 :
                       !canClaim ? dailyRewardStreak :
                       (dailyRewardStreak % 30) + 1;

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
                            const isClaimed = day <= dailyRewardStreak && !canClaim;
                            const isTodayToClaim = day === dayToClaim && canClaim;
                            const isFuture = day > dayToClaim || (day > dailyRewardStreak && !canClaim);

                            return (
                                <div
                                key={day}
                                className={cn(
                                    "aspect-square rounded-lg flex flex-col items-center justify-center text-center p-2 transition-all duration-300",
                                    isClaimed ? "bg-green-700/50 border border-green-500/70 text-green-300" : "",
                                    isTodayToClaim ? "bg-primary/30 border-2 border-primary animate-subtle-pulse" : "",
                                    isFuture ? "bg-muted/30 border border-border/50 text-muted-foreground" : ""
                                )}
                                >
                                {authLoading ? <Skeleton className="h-full w-full" /> : (
                                    <>
                                        {isClaimed && <CheckCircle2 className="h-5 w-5 mb-1" />}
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
                        <Button onClick={handleClaimReward} disabled={isLoading} size="lg">
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Gift className="mr-2 h-4 w-4" />}
                            {isLoading ? t('claimingButton') : `Resgatar Recompensa do Dia ${dayToClaim}`}
                        </Button>
                    ) : (
                        <div className="text-center">
                            <p className="font-semibold text-muted-foreground">{t('comeBackIn')}</p>
                            <p className="text-2xl font-bold font-mono text-primary">{timeRemaining}</p>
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

