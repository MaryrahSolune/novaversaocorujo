// src/app/(app)/dashboard/page.tsx
'use client';

import { useEffect, useState, useCallback, type ComponentType, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { CreditCard, BookOpen, Lightbulb, PlusCircle, BookMarked, Gift, Loader2, Eye, BrainCircuit, LogOut, CheckCircle2, Lock, TreeDeciduous, VenetianMask, Flower, Grid3x3, BookCopy, Sparkles, Shell } from 'lucide-react';
import { 
  Gem, Sparkles as SparklesIcon, Moon, Sun, Star, Crown, Feather, Key, Scroll, 
  BrainCircuit as BrainIcon, Shield, Pyramid, Infinity as InfinityIcon, Hexagon, Flame, Leaf, 
  Cat, Bird, Bot, Cloud, Dna, Fish, Ghost, Grape, Zap, Pentagon, Rainbow, Heart 
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage, type TranslationKey } from '@/contexts/LanguageContext';
import { claimDailyReward } from '@/services/creditService';
import { getRewardCycle, type DailyReward } from '@/services/rewardService';
import { Skeleton } from '@/components/ui/skeleton';
import { intervalToDuration } from 'date-fns';
import { ptBR, enUS } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { OghamIcon } from '@/components/MysticIcons';
import { AdSlot } from '@/components/AdSlot';

const GIFT_COOLDOWN_MILLISECONDS = 24 * 60 * 60 * 1000;
const STREAK_RESET_MILLISECONDS = 48 * 60 * 60 * 1000;

const iconMap: { [key: string]: ComponentType<{ className?: string }> } = {
  Gem, Sparkles: SparklesIcon, Moon, Sun, Star, Crown, Feather, Key, Scroll, Eye, 
  BrainCircuit: BrainIcon, Shield, Pyramid, Infinity: InfinityIcon, Hexagon, Flower, Flame, Leaf, 
  Cat, Bird, Bot, Cloud, Dna, Fish, Ghost, Grape, Zap, Pentagon, Rainbow, Heart, Gift
};

// New component for the digital clock display
const DigitalTimer = ({ time }: { time: { hours: string; minutes: string; seconds: string } }) => (
  <div className="flex items-center justify-center gap-2 p-2 bg-black/80 rounded-lg font-mono text-3xl sm:text-4xl text-green-400 font-bold tracking-widest shadow-inner shadow-black/50">
    <span>{time.hours}</span>
    <span className="animate-subtle-pulse">:</span>
    <span>{time.minutes}</span>
    <span className="animate-subtle-pulse">:</span>
    <span>{time.seconds}</span>
  </div>
);


export default function DashboardPage() {
  const { currentUser, refreshCredits, logout, userProfile, refreshUserProfile } = useAuth();
  const { t, locale } = useLanguage();
  const { toast } = useToast();
  const router = useRouter();

  const [rewardCycle, setRewardCycle] = useState<DailyReward[]>([]);
  const [loadingRewards, setLoadingRewards] = useState(true);
  
  const [cooldownEndTime, setCooldownEndTime] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<{ hours: string; minutes: string; seconds: string } | null>(null);
  const [isClaimingReward, setIsClaimingReward] = useState(false);
  
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const dateFnsLocale = locale === 'pt-BR' ? ptBR : enUS;

  const displayName = userProfile?.displayName || userProfile?.email?.split('@')[0] || t('defaultSeekerName');
  
  const updateCountdown = useCallback(() => {
    if (cooldownEndTime) {
      const now = Date.now();
      const remaining = cooldownEndTime - now;

      if (remaining <= 0) {
        setTimeRemaining(null);
        setCooldownEndTime(null);
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = null;
        }
      } else {
        const duration = intervalToDuration({ start: 0, end: remaining });
        setTimeRemaining({
          hours: String(duration.hours || 0).padStart(2, '0'),
          minutes: String(duration.minutes || 0).padStart(2, '0'),
          seconds: String(duration.seconds || 0).padStart(2, '0'),
        });
      }
    }
  }, [cooldownEndTime]);

  // Effect to set the initial cooldown time based on userProfile
  useEffect(() => {
    if (userProfile?.lastClaimTimestamp) {
      const endTime = userProfile.lastClaimTimestamp + GIFT_COOLDOWN_MILLISECONDS;
      if (endTime > Date.now()) {
        setCooldownEndTime(endTime);
      } else {
        setCooldownEndTime(null);
      }
    } else {
      setCooldownEndTime(null);
    }
  }, [userProfile?.lastClaimTimestamp]);


  // Effect to manage the countdown timer interval
  useEffect(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
    
    if (cooldownEndTime) {
      updateCountdown(); // Run once immediately
      timerIntervalRef.current = setInterval(updateCountdown, 1000);
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [cooldownEndTime, updateCountdown]);


  useEffect(() => {
    setLoadingRewards(true);
    getRewardCycle()
      .then(cycle => setRewardCycle(cycle))
      .catch(error => console.error("Error fetching reward cycle:", error))
      .finally(() => setLoadingRewards(false));
  }, []);

  const handleClaimDailyReward = async () => {
    if (!currentUser?.uid || isClaimingReward || cooldownEndTime) return;

    console.log('[DEBUG] handleClaimDailyReward: Function called.');
    console.log('[DEBUG] handleClaimDailyReward: User UID:', currentUser.uid);

    setIsClaimingReward(true);
    try {
      const result = await claimDailyReward(currentUser.uid);
      
      console.log('[DEBUG] handleClaimDailyReward: Result from service:', JSON.stringify(result, null, 2));
      
      if (result.success && result.reward) {
        toast({ 
          title: t('rewardClaimedSuccessTitle'), 
          description: t('rewardClaimedSuccessDescription', { reward: `${result.reward.value} ${t(result.reward.type as TranslationKey)}` }) 
        });
        console.log('[DEBUG] handleClaimDailyReward: Success. Refreshing profile and credits.');
        await refreshUserProfile();
        await refreshCredits();
      } else {
        // If the claim failed, we still want to refresh the user profile
        // to get the most up-to-date `lastClaimTimestamp`.
        console.log('[DEBUG] handleClaimDailyReward: Claim failed. Refreshing profile to sync state.');
        await refreshUserProfile();
        
        // The service now returns a specific cooldown time if that was the reason for failure.
        if (result.cooldownEndTime) {
            const remaining = result.cooldownEndTime - Date.now();
            if (remaining > 0) {
              const duration = intervalToDuration({ start: 0, end: remaining });
              const formattedTime = `${String(duration.hours || 0).padStart(2, '0')}:${String(duration.minutes || 0).padStart(2, '0')}:${String(duration.seconds || 0).padStart(2, '0')}`;
              toast({
                title: t('rewardClaimErrorTitle'),
                description: t('rewardClaimErrorCooldown', { time: formattedTime }),
                variant: 'destructive',
              });
               // This is the crucial part: set the cooldown timer on the client
               // based on the accurate time returned from the server.
              console.log(`[DEBUG] handleClaimDailyReward: Cooldown active. Setting cooldown end time to: ${new Date(result.cooldownEndTime).toISOString()}`);
              setCooldownEndTime(result.cooldownEndTime);
            }
        } else {
           // Handle other generic errors
           toast({
            title: t('rewardClaimErrorTitle'),
            description: result.message || t('rewardClaimErrorGeneric'),
            variant: 'destructive',
          });
        }
      }
    } catch (error) {
      toast({ title: t('rewardClaimErrorTitle'), description: t('rewardClaimErrorGeneric'), variant: 'destructive' });
      console.error("[DEBUG] handleClaimDailyReward: CATCH BLOCK - Error claiming daily reward:", error);
    } finally {
      console.log('[DEBUG] handleClaimDailyReward: FINALLY block. Setting isClaimingReward to false.');
      setIsClaimingReward(false);
    }
  };


  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };
  
  const currentStreak = userProfile?.dailyRewardStreak || 0;
  const isClaimable = !cooldownEndTime && !isClaimingReward;

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold font-serif mb-2">
          <span>{t('welcomeMessage', { name: displayName })}</span>
        </h1>
        <p className="text-lg text-muted-foreground font-semibold">
          {t('dashboardSubtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Left Column for Actions */}
        <div className="lg:col-span-1 space-y-6">
            <Link href="/new-reading" className="block rounded-lg animated-aurora-background group">
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md h-full flex flex-col group-hover:bg-card/90">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xl font-serif">{t('newReadingCardTitle')}</CardTitle>
                  <PlusCircle className="h-6 w-6 text-primary" />
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground mb-4 font-medium">{t('newReadingCardDescription')}</p>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full">
                    <span className="cursor-pointer">{t('startNewReadingButton')}</span>
                  </Button>
                </CardFooter>
              </Card>
            </Link>
            
            <div className="rounded-lg animated-aurora-background">
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md h-full flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xl font-serif">{t('mesaRealTitle')}</CardTitle>
                  <Grid3x3 className="h-6 w-6 text-primary" />
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground mb-4 font-medium">{t('mesaRealDescription')}</p>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full">
                    <Link href="/mesa-real"><span>{t('mesaRealTitle')}</span></Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>

            <div className="rounded-lg animated-aurora-background">
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md h-full flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xl font-serif">{t('dreamInterpretation')}</CardTitle>
                  <BrainCircuit className="h-6 w-6 text-primary" />
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground mb-4 font-medium">{t('dreamInterpretationCardDescription')}</p>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full">
                    <Link href="/dream-interpretation"><span>{t('interpretDreamButton')}</span></Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>
            
             <div className="rounded-lg animated-aurora-background">
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md h-full flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xl font-serif">{t('iChingOracle')}</CardTitle>
                  <BookCopy className="h-6 w-6 text-primary" />
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground mb-4 font-medium">Consulte o antigo oráculo chinês para obter sabedoria e orientação.</p>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full">
                    <Link href="/i-ching"><span>Consultar I Ching</span></Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>

            <div className="rounded-lg animated-aurora-background">
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md h-full flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xl font-serif">{t('oghamOracle')}</CardTitle>
                  <OghamIcon className="h-6 w-6 text-primary" />
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground mb-4 font-medium">{t('oghamOracleDescription')}</p>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full">
                    <Link href="/ogham"><span>{t('lerOghamButton')}</span></Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>

            <div className="rounded-lg animated-aurora-background">
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md h-full flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xl font-serif">{t('yidamsPathTitle')}</CardTitle>
                  <Flower className="h-6 w-6 text-primary" />
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground mb-4 font-medium">{t('yidamsPathDescription')}</p>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full">
                    <Link href="/yidams"><span>{t('discoverYourYidamButton')}</span></Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>
            
            <div className="rounded-lg animated-aurora-background">
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md h-full flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xl font-serif">{t('buziosOracle')}</CardTitle>
                  <Shell className="h-6 w-6 text-primary" />
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground mb-4 font-medium">{t('buziosMenuDescription')}</p>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full">
                    <Link href="/buzios"><span>{t('consultarBuzios')}</span></Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>

             <div className="rounded-lg animated-aurora-background">
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md h-full flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xl font-serif">{t('astrology')}</CardTitle>
                  <Sparkles className="h-6 w-6 text-primary" />
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground mb-4 font-medium">Cadastre seu mapa astral e receba previsões diárias.</p>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full">
                    <Link href="/astrology"><span>{t('astrology')}</span></Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>
        </div>

        {/* Right Column for Credits and Rewards */}
        <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AdSlot id="ad-dashboard-top-1" className="h-full min-h-[220px]" />
                <AdSlot id="ad-dashboard-top-2" className="h-full min-h-[220px]" />
            </div>
            
            {/* Reward Calendar */}
            <div className="rounded-lg animated-aurora-background">
                <Card className="shadow-lg relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md">
                    <CardHeader>
                        <CardTitle className="text-xl font-serif flex items-center"><Gift className="mr-2 h-6 w-6 text-primary"/>{t('dailyRewardsTitle')}</CardTitle>
                        <CardDescription>{t('dailyRewardsSubtitle')}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loadingRewards ? (
                            <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                                {Array.from({length: 30}).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-md" />)}
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                                {rewardCycle.map((reward, index) => {
                                    const dayIndex = index;
                                    const isClaimed = currentStreak > dayIndex;
                                    const isToday = currentStreak === dayIndex;
                                    const isLocked = currentStreak < dayIndex;
                                    const IconComponent = iconMap[reward.iconName] || Gift;
                                    
                                    const bonusCredits = reward.type === 'credits' && reward.value > 1 ? `+${reward.value}` : null;

                                    return (
                                        <div 
                                          key={reward.day} 
                                          className={cn("relative p-2 border rounded-md flex flex-col items-center justify-center aspect-square transition-all",
                                            isClaimed && "bg-primary/20 border-primary/30",
                                            isToday && isClaimable && "border-primary border-2 shadow-lg shadow-primary/50",
                                            isLocked && "bg-muted/50 border-border/50 opacity-60",
                                            isToday && isClaimable && "cursor-pointer hover:scale-105 hover:shadow-accent/50",
                                            isClaimingReward && "cursor-wait"
                                          )}
                                          onClick={isToday && isClaimable ? handleClaimDailyReward : undefined}
                                        >
                                            {bonusCredits && !isClaimed && (
                                                <div className="absolute -top-2.5 -right-2.5 bg-accent text-accent-foreground text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-lg z-10 transform rotate-12 animate-subtle-pulse">
                                                    {bonusCredits}
                                                </div>
                                            )}
                                            {isClaimingReward && isToday && (
                                              <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm rounded-md z-20">
                                                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                                              </div>
                                            )}
                                            <p className="text-xs font-bold text-center absolute top-1 right-1">{reward.day}</p>
                                            <div className="flex-grow flex items-center justify-center">
                                                <IconComponent className={cn("h-8 w-8", isLocked ? "opacity-50" : "animate-icon-flow", isToday && isClaimable && "animate-subtle-pulse")} />
                                            </div>
                                            {isClaimed && <CheckCircle2 className="absolute bottom-1 right-1 h-4 w-4 text-green-500"/>}
                                            {isLocked && <Lock className="absolute bottom-1 right-1 h-3 w-3 text-muted-foreground"/>}
                                        </div>
                                    )
                                })}
                                </div>
                                <div className='text-center h-20 flex items-center justify-center'>
                                  {timeRemaining ? (
                                      <div className='flex flex-col items-center gap-1 animate-fade-in'>
                                        <DigitalTimer time={timeRemaining} />
                                        <p className="text-xs text-muted-foreground font-semibold mt-1">{t('comeBackIn', { time: '' })}</p>
                                      </div>
                                    ) : (
                                      <Button onClick={handleClaimDailyReward} disabled={isClaimingReward || !isClaimable} size="sm" className="w-full sm:w-auto animate-fade-in">
                                          {isClaimingReward ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                          {t('claimRewardButton')} - {t('dayLabel', {day: (currentStreak % 30) + 1})}
                                      </Button>
                                  )}
                                </div>
                            </div>
                        )}
                    </CardContent>
                    <CardFooter className="mt-4 p-4 bg-primary/10 rounded-b-lg border-t border-primary/20 flex items-center justify-center text-center">
                        <Star className="h-6 w-6 text-yellow-400 mr-3 flex-shrink-0 animate-subtle-pulse" />
                        <div>
                            <p className="font-bold text-primary">{t('specialPrizeNoticeTitle')}</p>
                            <p className="text-sm text-muted-foreground font-semibold">{t('specialPrizeNoticeDescription')}</p>
                        </div>
                    </CardFooter>
                </Card>
            </div>

        </div>
      </div>

       <div className="mt-12 text-center">
          <h2 className="text-2xl font-bold font-serif mb-4">{t('discoverYourPathTitle')}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-6 font-semibold">
            {t('discoverYourPathDescription')}
          </p>
          <div className="animated-aurora-background rounded-xl inline-block">
            <Image 
              src="/img/cartas.gif" 
              alt={t('discoverYourPathTitle')}
              data-ai-hint="shiva animation meditation" 
              width={800} 
              height={400} 
              className="rounded-lg shadow-xl mx-auto relative z-10"
              unoptimized={true}
            />
          </div>
        </div>
      
      <div className="mt-16 mb-8 text-center">
        <Button variant="outline" onClick={handleLogout} size="lg">
          <LogOut className="mr-2 h-5 w-5" />
          <span>{t('logout')}</span>
        </Button>
      </div>
    </div>
  );
}
