
// src/components/AppHeader.tsx
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import * as React from 'react';
import { Button, buttonVariants } from '@/components/ui/button'; 
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage, type Locale, type TranslationKey } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { LayoutDashboard, ScanLine, UserCircle2, CreditCard, LogOut, Sparkles, Globe, BrainCircuit, ShieldCheck, UserPlus, LogIn, MessageCircle, TreeDeciduous, Flower, Grid3x3, Loader2, BookCopy, Menu, Shell, Star as StarIcon } from 'lucide-react';
import { OghamIcon } from './MysticIcons';
import { IconAvatar } from './IconAvatar';
import Image from 'next/image';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from './ui/skeleton';


const navLinks: { href: string; labelKey: TranslationKey; descriptionKey: TranslationKey; icon: React.ReactNode }[] = [
  { href: '/dashboard', labelKey: 'dashboard', descriptionKey: 'dashboardMenuDescription', icon: <LayoutDashboard className="h-6 w-6 text-primary" /> },
  { href: '/new-reading', labelKey: 'newReading', descriptionKey: 'newReadingMenuDescription', icon: <ScanLine className="h-6 w-6 text-primary" /> },
  { href: '/mesa-real', labelKey: 'mesaRealTitle', descriptionKey: 'mesaRealMenuDescription', icon: <Grid3x3 className="h-6 w-6 text-primary" /> },
  { href: '/dream-interpretation', labelKey: 'dreamInterpretation', descriptionKey: 'dreamInterpretationMenuDescription', icon: <BrainCircuit className="h-6 w-6 text-primary" /> },
  { href: '/i-ching', labelKey: 'iChingOracle', descriptionKey: 'iChingMenuDescription', icon: <BookCopy className="h-6 w-6 text-primary" /> },
  { href: '/ogham', labelKey: 'oghamOracle', descriptionKey: 'oghamMenuDescription', icon: <OghamIcon className="h-6 w-6 text-primary" /> },
  { href: '/yidams', labelKey: 'yidamsPath', descriptionKey: 'yidamsMenuDescription', icon: <Flower className="h-6 w-6 text-primary" /> },
  { href: '/buzios', labelKey: 'buziosOracle', descriptionKey: 'buziosMenuDescription', icon: <Shell className="h-6 w-6 text-primary" /> },
  { href: '/astrology', labelKey: 'astrology', descriptionKey: 'astrologyMenuDescription', icon: <Sparkles className="h-6 w-6 text-primary" /> },
  { href: '/credits', labelKey: 'credits', descriptionKey: 'creditsMenuDescription', icon: <StarIcon className="h-6 w-6 text-primary" /> },
];


export const LanguageSwitcher = () => {
  const { locale, setLocale, t } = useLanguage();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleSwitch = () => {
    const newLocale = locale === 'en' ? 'pt-BR' : 'en';
    setLocale(newLocale);
  };

  if (!mounted) {
    return (
        <Button variant="ghost" aria-label="Language" className="p-2" disabled>
            <Globe className="h-5 w-5 mr-1" />
            <span className="text-xs">--</span>
        </Button>
    );
  }

  return (
    <Button variant="ghost" onClick={handleSwitch} aria-label={t('language')} className="p-2">
      <Globe className="h-5 w-5 mr-1" />
      <span className="text-xs">{locale.toUpperCase()}</span>
    </Button>
  );
};


export default function AppHeader() {
  const { currentUser, logout, loading: authLoading } = useAuth();
  const userProfile = currentUser; // Simplificação
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  const [isClient, setIsClient] = React.useState(false);
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);
  
  const getInitials = (name?: string | null, email?: string | null) => {
    if (name && name.trim()) {
        const parts = name.split(' ');
        if (parts.length > 1) {
            return (parts[0][0] + parts[parts.length -1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    }
    if (email) return email.substring(0, 2).toUpperCase();
    return 'MI';
  };

  const isAdmin = userProfile?.role === 'admin';
  
  // Dynamic logo link logic
  let logoLink = "/"; // Default for logged-out users
  if (currentUser) {
    logoLink = isAdmin ? "/admin" : "/dashboard";
  }
  
  const onAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');
  
  // Logic to show auth links if user is not logged in, regardless of page
  const showAuthLinks = !currentUser;
  const showAppMenu = currentUser && !isAdmin && !onAuthPage;
  
  const creditsBalance = currentUser?.credits?.balance ?? 0;
  const creditsLoading = authLoading;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-24 sm:h-36 max-w-screen-2xl items-center">
        <Link href={logoLink} className="mr-6 flex items-center space-x-2 sm:space-x-4">
          <Image src="/img/simples.png" alt="Coruja Mística Logo" width={100} height={100} className="h-16 w-16 sm:h-24 sm:w-24"/>
          <span className="hidden sm:inline-block text-2xl md:text-3xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow">
            {t('mysticInsights')}
          </span>
        </Link>
        
        <div className="flex-grow"></div>

        <div className="flex items-center gap-2 sm:gap-4">
          {isClient && currentUser && !isAdmin && (
            <div className="hidden sm:flex items-center gap-2">
                <Button variant="outline" asChild>
                    <Link href="/credits" className="flex items-center gap-2">
                    <StarIcon className="h-5 w-5 text-accent"/>
                    {creditsLoading ? (
                    <Skeleton className="h-5 w-8" />
                    ) : (
                    <span className="font-bold text-foreground text-lg">{creditsBalance}</span>
                    )}
                </Link>
                </Button>
                <Button asChild variant="default" size="lg" className="relative overflow-hidden group">
                  <Link href="/credits" className="w-48 h-12">
                    <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-primary/80 via-secondary to-accent/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                    <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-primary/80 via-secondary to-accent/70 animate-button-shine"></span>
                    <div className="relative z-10 flex items-center justify-center w-full h-full">
                       <span className="font-bold text-primary-foreground text-base tracking-wide uppercase mr-4">
                        {t('buyCreditsButton')}
                       </span>
                       <StarIcon className="h-6 w-6 text-yellow-300" style={{filter: 'drop-shadow(0 0 5px rgba(253, 224, 71, 0.7))'}}/>
                    </div>
                  </Link>
                </Button>
            </div>
          )}

          <LanguageSwitcher />

          {/* Mobile Menu Trigger */}
          {isClient && showAppMenu && (
             <div className="md:hidden">
                <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Menu className="h-6 w-6" />
                        <span className="sr-only">Abrir Menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[320px] sm:w-[400px] bg-card/95 backdrop-blur-lg flex flex-col p-0">
                    <SheetHeader className="p-6">
                        <SheetTitle className="text-2xl font-serif text-primary">Nossos Oráculos</SheetTitle>
                        <SheetDescription>
                            Explore as ferramentas de sabedoria para iluminar seu caminho.
                        </SheetDescription>
                    </SheetHeader>
                    <ScrollArea className="flex-1">
                      <div className="py-4 space-y-2 px-6">
                          {navLinks.map((link) => (
                              <Link
                                  key={link.href}
                                  href={link.href}
                                  className={cn(
                                  "flex items-center gap-4 p-3 rounded-lg transition-colors hover:bg-primary/10",
                                  pathname === link.href ? "bg-primary/20" : "bg-transparent"
                                  )}
                                  onClick={() => setIsMenuOpen(false)}
                              >
                                  <div>{link.icon}</div>
                                  <div className="flex-grow">
                                  <p className="font-semibold text-foreground">{t(link.labelKey)}</p>
                                  <p className="text-sm text-muted-foreground">{t(link.descriptionKey)}</p>
                                  </div>
                              </Link>
                          ))}
                      </div>
                    </ScrollArea>
                     <div className="p-4 border-t border-border/20">
                      <Button variant="outline" asChild className="w-full">
                        <Link href="/credits" onClick={() => setIsMenuOpen(false)}>
                            <div className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-2">
                                <StarIcon className="h-5 w-5 text-accent"/>
                                <span className="font-bold">Créditos:</span>
                                </div>
                                {creditsLoading ? (
                                <Skeleton className="h-5 w-8" />
                                ) : (
                                <span className="font-bold text-lg">{creditsBalance}</span>
                                )}
                            </div>
                        </Link>
                        </Button>
                    </div>
                </SheetContent>
                </Sheet>
             </div>
          )}

          {isClient && authLoading && <Loader2 className="h-6 w-6 animate-spin text-primary"/>}
          {isClient && !authLoading && currentUser && (
            <>
              {isAdmin && (
                  <Button asChild variant="outline" size="sm">
                    <Link href="/admin">
                      <ShieldCheck className="mr-2 h-4 w-4" />
                       <span className="hidden md:inline">{t('adminPanel')}</span>
                    </Link>
                  </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      {userProfile?.avatar ? (
                        <IconAvatar iconName={userProfile.avatar.iconName} gradientName={userProfile.avatar.gradient} className="h-full w-full" />
                      ) : (
                        <>
                          <AvatarImage src={userProfile?.photoURL || undefined} alt={userProfile?.displayName || userProfile?.email || 'User'} />
                          <AvatarFallback>{getInitials(userProfile?.displayName, userProfile?.email)}</AvatarFallback>
                        </>
                      )}
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {userProfile?.displayName || userProfile?.email?.split('@')[0]}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {userProfile?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/profile">
                      <UserCircle2 className="mr-2 h-4 w-4" />
                      <span>{t('profile')}</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/credits">
                      <StarIcon className="mr-2 h-4 w-4" />
                      <span>{t('credits')}</span>
                    </Link>
                  </DropdownMenuItem>
                   {!isAdmin && (
                    <DropdownMenuItem asChild>
                        <Link href="/dashboard">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span>{t('dashboard')}</span>
                        </Link>
                    </DropdownMenuItem>
                   )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>{t('logout')}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
          {isClient && showAuthLinks && (
             <div className="flex items-center space-x-1 sm:space-x-2">
                <div className="login-button-aura-wrapper">
                  <Button
                    asChild
                    variant="ghost" 
                    className="login-btn-custom relative z-[1]" 
                  >
                    <Link href="/login">
                      <LogIn className="mr-0 sm:mr-2 h-4 w-4" /> <span className="hidden sm:inline">{t('login')}</span>
                    </Link>
                  </Button>
                </div>
                <div className="login-button-aura-wrapper">
                  <Button
                    asChild
                    variant="ghost" 
                    className="login-btn-custom relative z-[1]"
                  >
                    <Link href="/signup">
                      <UserPlus className="mr-0 sm:mr-2 h-4 w-4" /> <span className="hidden sm:inline">{t('signUp')}</span>
                    </Link>
                  </Button>
                </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
