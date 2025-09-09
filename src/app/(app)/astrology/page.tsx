// src/app/(app)/astrology/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Loader2, Sparkles, Wand2, Star, ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { getTodayTransits, type PlanetTransit } from '@/services/astrologyService';
import { generateDailyAstrologyReading, type GenerateDailyAstrologyReadingOutput } from '@/ai/flows/generate-daily-astrology-reading';
import Image from 'next/image';
import { AdSlot } from '@/components/AdSlot';
import Link from 'next/link';
import { 
    SunIcon, MoonIcon, MercuryIcon, VenusIcon, MarsIcon, JupiterIcon, SaturnIcon, UranusIcon, NeptuneIcon, PlutoIcon 
} from '@/components/MysticIcons';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

// Componente para o quadro de trânsitos diários
const TodayTransitsCard = ({ transits, isLoading }: { transits: PlanetTransit[], isLoading: boolean }) => {
  const getPlanetIcon = (planetName: string) => {
    const lowerCasePlanet = planetName.toLowerCase();
    const iconClass = "h-5 w-5 text-primary";
    if (lowerCasePlanet.includes('sol')) return <SunIcon className={iconClass} />;
    if (lowerCasePlanet.includes('lua')) return <MoonIcon className={iconClass} />;
    if (lowerCasePlanet.includes('mercúrio')) return <MercuryIcon className={iconClass} />;
    if (lowerCasePlanet.includes('vênus')) return <VenusIcon className={iconClass} />;
    if (lowerCasePlanet.includes('marte')) return <MarsIcon className={iconClass} />;
    if (lowerCasePlanet.includes('júpiter')) return <JupiterIcon className={iconClass} />;
    if (lowerCasePlanet.includes('saturno')) return <SaturnIcon className={iconClass} />;
    if (lowerCasePlanet.includes('urano')) return <UranusIcon className={iconClass} />;
    if (lowerCasePlanet.includes('netuno')) return <NeptuneIcon className={iconClass} />;
    if (lowerCasePlanet.includes('plutão')) return <PlutoIcon className={iconClass} />;
    return <Star className={iconClass} />;
  };

  return (
    <div className="animated-aurora-background rounded-xl">
      <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8 h-full">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="text-2xl font-bold font-serif flex items-center gap-3 text-primary">
            Trânsitos de Hoje
          </CardTitle>
          <CardDescription>As posições planetárias atuais.</CardDescription>
          <Separator className="mt-3 bg-accent" />
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(10)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
            </div>
          ) : (
            <ul className="space-y-3">
              {transits.map((transit, index) => (
                <li key={index} className="flex justify-between items-center text-foreground/90 font-medium">
                  <span className="flex items-center gap-2">
                    {getPlanetIcon(transit.planet)}
                    {transit.planet}
                  </span>
                  <span className="font-semibold text-right">{transit.position}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

const sunSigns = [
    'Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem',
    'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'
];

export default function AstrologyPage() {
  const { loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [dailyTransits, setDailyTransits] = useState<PlanetTransit[]>([]);
  const [isLoadingTransits, setIsLoadingTransits] = useState(true);
  
  const [selectedSunSign, setSelectedSunSign] = useState<string>('');
  const [dailyMessage, setDailyMessage] = useState<string | null>(null);
  const [isLoadingMessage, setIsLoadingMessage] = useState(false);

  useEffect(() => {
    const fetchTransits = async () => {
      try {
        setIsLoadingTransits(true);
        const transits = await getTodayTransits();
        setDailyTransits(transits);
      } catch (error) {
        console.error("Error fetching daily transits:", error);
      } finally {
        setIsLoadingTransits(false);
      }
    };
    fetchTransits();
  }, []);
  
  const handleGenerateMessage = useCallback(async () => {
    if (!selectedSunSign || dailyTransits.length === 0) {
      toast({
        title: "Seleção Necessária",
        description: "Por favor, selecione seu signo solar para receber a mensagem do dia.",
        variant: "destructive"
      });
      return;
    }
    setIsLoadingMessage(true);
    setDailyMessage(null);
    try {
      const result = await generateDailyAstrologyReading({
        sunSign: selectedSunSign,
        transits: dailyTransits,
      });
      setDailyMessage(result.dailyMessage);
    } catch (error) {
      console.error("Error generating daily message:", error);
      toast({
        title: "Erro ao Gerar Mensagem",
        description: "Não foi possível buscar sua mensagem do dia. Tente novamente mais tarde.",
        variant: "destructive"
      });
    } finally {
      setIsLoadingMessage(false);
    }
  }, [selectedSunSign, dailyTransits, toast]);

  if (authLoading) {
    return (
        <div className="container mx-auto p-8 flex justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }
  
  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-8">
      <Button asChild variant="outline" size="sm" className="mb-6">
        <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" /> <span>{t('backToDashboardButton')}</span>
        </Link>
      </Button>

      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary flex items-center justify-center gap-3">
          <Sparkles className="h-10 w-10" />
          Oráculo dos Trânsitos Diários
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Acompanhe as energias do dia e receba uma mensagem dos astros para o seu signo solar.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-1">
          <TodayTransitsCard transits={dailyTransits} isLoading={isLoadingTransits} />
        </div>

        <div className="lg:col-span-2 space-y-8">
            <div className="animated-aurora-background rounded-xl">
                <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                    <CardHeader className="p-0 mb-4">
                        <CardTitle className="text-3xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center gap-3">
                            <Wand2 className="h-7 w-7 text-primary" /> Mensagem do Dia
                        </CardTitle>
                        <CardDescription>Selecione seu signo solar para receber uma orientação diária.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 space-y-4">
                        <div>
                            <Label htmlFor="sun-sign-select">Seu Signo Solar</Label>
                             <Select value={selectedSunSign} onValueChange={setSelectedSunSign}>
                                <SelectTrigger id="sun-sign-select" className="w-full mt-2">
                                <SelectValue placeholder="Selecione seu signo..." />
                                </SelectTrigger>
                                <SelectContent>
                                {sunSigns.map((sign) => (
                                    <SelectItem key={sign} value={sign}>{sign}</SelectItem>
                                ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <Button onClick={handleGenerateMessage} disabled={isLoadingMessage || !selectedSunSign} className="w-full">
                            {isLoadingMessage && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Gerar Mensagem
                        </Button>
                    </CardContent>
                </Card>
            </div>
            
            {isLoadingMessage ? (
                 <div className="animated-aurora-background rounded-xl">
                    <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8 min-h-[150px]">
                        <CardContent className="p-0 space-y-2 flex flex-col items-center justify-center h-full">
                           <Loader2 className="h-8 w-8 animate-spin text-primary" />
                           <p className="font-semibold text-muted-foreground mt-2">Canalizando a mensagem dos astros...</p>
                        </CardContent>
                    </Card>
                </div>
            ) : dailyMessage && (
                <div className="animated-aurora-background rounded-xl">
                    <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                        <CardHeader className="p-0 mb-4">
                            <CardTitle className="text-2xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow">
                                Para {selectedSunSign}:
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <p className="text-foreground/90 italic text-justify text-lg">
                            {dailyMessage}
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
      </div>
      
      <div className="mt-8 space-y-4">
        <AdSlot id="ad-astrology-bottom" />
      </div>
       <div className="flex justify-center mt-8">
            <Image 
                src="/img/delicate.gif"
                alt="Delicate Místico"
                width={480}
                height={480}
                unoptimized
                className="rounded-lg"
                data-ai-hint="delicate mystical animation"
            />
        </div>
    </div>
  );
}
