
// src/app/(app)/dashboard/page.tsx
'use client';

import * as React from 'react';
import { useEffect, useState, useCallback, type ComponentType, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { CreditCard, BookOpen, Lightbulb, PlusCircle, BookMarked, Gift, Loader2, Eye, BrainCircuit, LogOut, CheckCircle2, Lock, TreeDeciduous, VenetianMask, Flower, Grid3x3, BookCopy, Sparkles, Shell, YinYang, Star as StarIcon } from 'lucide-react';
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
import { FallingGifts } from '@/components/FallingGifts';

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

const oracleLinks = [
  { href: '/new-reading', icon: <VenetianMask />, titleKey: 'newReadingCardTitle', descriptionKey: 'newReadingCardDescription' },
  { href: '/mesa-real', icon: <Grid3x3 />, titleKey: 'mesaRealTitle', descriptionKey: 'mesaRealDescription' },
  { href: '/dream-interpretation', icon: <BrainCircuit />, titleKey: 'dreamInterpretation', descriptionKey: 'dreamInterpretationCardDescription' },
  { href: '/i-ching', icon: <BookCopy />, titleKey: 'iChingOracle', descriptionKey: 'iChingMenuDescription' },
  { href: '/ogham', icon: <OghamIcon />, titleKey: 'oghamOracle', descriptionKey: 'oghamOracleDescription' },
  {
    icon: <Flower />,
    href: '/yidams',
    titleKey: "yidamsPathTitle",
    descriptionParts: [
      { text: "Escolha uma Carta ", isHighlighted: false },
      { text: "para descobrir a ", isHighlighted: false },
      { text: "Divindade ", isHighlighted: false },
      { text: "de sua jornada.", isHighlighted: false },
    ],
  },
  { href: '/buzios', icon: <Shell />, titleKey: 'buziosOracle', descriptionKey: 'buziosMenuDescription' },
  { 
    href: '/astrology', 
    icon: <Sparkles />, 
    titleKey: 'astrology', 
    specialDescription: true
  },
]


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

  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);
  
  const displayName = isClient && userProfile ? (userProfile.displayName || userProfile.email?.split('@')[0] || t('defaultSeekerName')) : '';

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

    setIsClaimingReward(true);
    try {
      const result = await claimDailyReward(currentUser.uid);
      
      if (result.success && result.reward) {
        toast({ 
          title: t('rewardClaimedSuccessTitle'), 
          description: t('rewardClaimedSuccessDescription', { reward: `${result.reward.value} ${t(result.reward.type as TranslationKey)}` }) 
        });
        await refreshUserProfile();
        await refreshCredits();
      } else {
        await refreshUserProfile(); // Refresh profile even on failure to get latest cooldown info
        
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
              setCooldownEndTime(result.cooldownEndTime);
            }
        } else {
           toast({
            title: t('rewardClaimErrorTitle'),
            description: result.message || t('rewardClaimErrorGeneric'),
            variant: 'destructive',
          });
        }
      }
    } catch (error) {
      toast({ title: t('rewardClaimErrorTitle'), description: t('rewardClaimErrorGeneric'), variant: 'destructive' });
      console.error("Error claiming daily reward:", error);
    } finally {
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
          {displayName ? (
            <span>{t('welcomeMessage', { name: displayName })}</span>
          ) : (
            <Skeleton className="h-10 w-3/4" />
          )}
        </h1>
        <p className="text-lg text-muted-foreground font-semibold">
          {t('dashboardSubtitle')}
        </p>
      </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {oracleLinks.map((link) => {
           const Icon = link.icon;
           return (
            <div key={link.href} className="group [perspective:1000px]">
             <Link href={link.href} className="block w-full h-full">
                <div className="relative w-full h-full rounded-xl shadow-lg transition-all duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(10deg)]">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/30 rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse_slow"></div>
                <Card className="relative z-10 shadow-lg bg-card/80 dark:bg-card/75 backdrop-blur-md h-full flex flex-col transition-all duration-300 ease-in-out group-hover:bg-card/90 group-hover:shadow-2xl group-hover:shadow-primary/20 text-center">
                    <CardHeader className="flex flex-col items-center justify-center space-y-2 pb-2">
                      <CardTitle className="text-xl font-serif text-primary">{t(link.titleKey as TranslationKey)}</CardTitle>
                       {React.cloneElement(link.icon as React.ReactElement, { className: "h-8 w-8 text-accent mb-4 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" })}
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <div className="text-lg font-semibold text-foreground/90 mb-4">
                           {link.specialDescription ? (
                                <>
                                    <p>{t('astrologyMenuDescription1')}</p>
                                    <p>{t('astrologyMenuDescription2')}</p>
                                    <p>{t('astrologyMenuDescription3')}</p>
                                </>
                           ) : link.descriptionKey ? (
                                <p>{t(link.descriptionKey as TranslationKey)}</p>
                           ) : (
                                <>
                                {link.descriptionParts?.map((part, partIndex) => 
                                    part.isHighlighted ? (
                                    <span key={partIndex} className={cn("font-signature text-2xl", part.color || "text-accent")}>
                                        {part.text}
                                    </span>
                                    ) : (
                                    <span key={partIndex}>{part.text}</span>
                                    )
                                )}
                                </>
                            )}
                        </div>
                    </CardContent>
                </Card>
                </div>
              </Link>
            </div>
           )
        })}
       </div>


        {/* Daily Rewards Section */}
        <div className="mb-8">
            <div className="rounded-lg animated-aurora-background">
                <Card className="shadow-lg relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md">
                    <CardHeader>
                        <CardTitle className="text-xl font-serif flex items-center"><Gift className="mr-2 h-6 w-6 text-primary"/>{t('dailyRewardsTitle')}</CardTitle>
                        <CardDescription>{t('dailyRewardsSubtitle')}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loadingRewards ? (
                            <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                                {Array.from({length: 30}).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-md" />)}
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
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
                        <StarIcon className="h-6 w-6 text-yellow-400 mr-3 flex-shrink-0 animate-subtle-pulse" />
                        <div>
                            <p className="font-bold text-primary">{t('specialPrizeNoticeTitle')}</p>
                            <p className="text-sm text-muted-foreground font-semibold">{t('specialPrizeNoticeDescription')}</p>
                        </div>
                    </CardFooter>
                </Card>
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
      
      <div className="my-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AdSlot id="ad-dashboard-bottom-1" className="h-full min-h-[220px]" />
            <AdSlot id="ad-dashboard-bottom-2" className="h-full min-h-[220px]" />
        </div>
      </div>

      <div className="mt-16 mb-8 text-center">
        <Button variant="outline" onClick={handleLogout} size="lg">
          <LogOut className="mr-2 h-5 w-5" />
          <span>{t('logout')}</span>
        </Button>
      </div>
       <div className="absolute inset-0 -z-50 pointer-events-none">
          <FallingGifts />
        </div>
    </div>
  );
}
