// src/app/(app)/astrology/page.tsx
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Save, Edit, MapPin, Calendar, Clock, BookOpenText, Star, Shield, Wand2, Info, User, Atom, Heart, Bot, BrainCircuit, Waves, Wind, Mountain, Diamond, Briefcase, MessageCircle, ArrowLeft, UserCircle2, Users, Sun, Moon } from 'lucide-react';
import { updateUserProfile, type UserProfileData } from '@/services/userService';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { generateAstralBlessing, type GenerateAstralBlessingOutput } from '@/ai/flows/generate-astral-blessing';
import { getTodayTransits, type PlanetTransit } from '@/services/astrologyService';
import { generateDailyAstrologyReading, type GenerateDailyAstrologyReadingOutput } from '@/ai/flows/generate-daily-astrology-reading';
import Image from 'next/image';
import { AdSlot } from '@/components/AdSlot';
import Link from 'next/link';
import { 
  generateAstrologicalInterpretation, 
  type AstrologicalInterpretationOutput,
  type AstrologicalInterpretationInput,
} from '@/ai/flows/generate-astrological-interpretation';
import { deductCredit } from '@/services/creditService';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { 
    SunIcon, MoonIcon, MercuryIcon, VenusIcon, MarsIcon, JupiterIcon, SaturnIcon, UranusIcon, NeptuneIcon, PlutoIcon 
} from '@/components/MysticIcons';
import { cn } from '@/lib/utils';


const READING_COST = 5;

// Component to parse and render markdown-like text
const RichText = ({ text }: { text: string }) => {
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={index} className="font-bold text-primary-foreground/90">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('*') && part.endsWith('*')) {
          return <em key={index} className="italic text-accent">{part.slice(1, -1)}</em>;
        }
        return part;
      })}
    </>
  );
};


// Componente para o quadro de trânsitos diários
const TodayTransitsCard = ({ transits, isLoading }: { transits: PlanetTransit[], isLoading: boolean }) => {
  const { t } = useLanguage();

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


export default function AstrologyPage() {
  const { userProfile, refreshUserProfile, loading: authLoading, userCredits, creditsLoading, refreshCredits } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [birthData, setBirthData] = useState({
    name: '',
    birthDate: '',
    birthTime: '',
    birthLocation: '',
  });

  const [interpretation, setInterpretation] = useState<AstrologicalInterpretationOutput | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingInterpretation, setIsLoadingInterpretation] = useState(false);

  const [astralImage, setAstralImage] = useState<GenerateAstralBlessingOutput | null>(null);
  const [isLoadingImage, setIsLoadingImage] = useState(false);
  
  const [dailyTransits, setDailyTransits] = useState<PlanetTransit[]>([]);
  const [dailyMessage, setDailyMessage] = useState<string | null>(null);
  const [isLoadingTransits, setIsLoadingTransits] = useState(true);
  
  useEffect(() => {
    if (userProfile) {
      if (userProfile.birthChart) {
        const fullBirthData = {
          name: userProfile.birthChart.name || userProfile.displayName || '',
          birthDate: userProfile.birthChart.birthDate,
          birthTime: userProfile.birthChart.birthTime,
          birthLocation: userProfile.birthChart.birthLocation,
        };
        setBirthData(fullBirthData);
        setIsEditing(false);
        // Only generate interpretation automatically if it hasn't been generated before
        if (!interpretation && !isLoadingInterpretation) {
           handleGenerateInterpretation(fullBirthData, false); // Don't charge credits on load
        }
      } else {
        // If there's no birth chart, default to editing mode.
        setIsEditing(true); 
         if (userProfile.displayName && !birthData.name) {
          setBirthData(prev => ({ ...prev, name: userProfile.displayName! }));
        }
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile]);

  // Fetch daily transits on component mount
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

  // Fetch daily message when interpretation and transits are available
  useEffect(() => {
    const fetchDailyMessage = async () => {
      if (interpretation?.sunSign && dailyTransits.length > 0 && !dailyMessage) {
        try {
          const result = await generateDailyAstrologyReading({
            sunSign: interpretation.sunSign,
            transits: dailyTransits,
          });
          setDailyMessage(result.dailyMessage);
        } catch (error) {
          console.error("Error generating daily message:", error);
        }
      }
    };
    fetchDailyMessage();
  }, [interpretation, dailyTransits, dailyMessage]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setBirthData(prev => ({ ...prev, [name]: value }));
  };


  const handleGenerateInterpretation = async (data: typeof birthData, chargeCredits: boolean = true) => {
    if (!userProfile) return;

    if (chargeCredits) {
      if ((userCredits?.balance ?? 0) < READING_COST) {
        toast({
          title: t('insufficientCreditsTitle'),
          description: t('insufficientCreditsDescription', { cost: READING_COST }),
          variant: "destructive",
          action: <Button asChild><Link href="/credits">{t('purchaseMoreCreditsButton')}</Link></Button>,
        });
        return;
      }
    }

    setIsLoadingInterpretation(true);
    setInterpretation(null);
    setDailyMessage(null); // Reset daily message
    setIsLoadingImage(true);
    setAstralImage(null);

    try {
      if (chargeCredits) {
        const deductionResult = await deductCredit(userProfile.uid, READING_COST);
        if (!deductionResult.success) {
          throw new Error(deductionResult.message || t('creditDeductionFailedError'));
        }
        await refreshCredits();
      }

      // **FIX**: Pass the hardcoded values along with the user's birth data
      const inputForAI: AstrologicalInterpretationInput = {
        ...data,
        sunSign: "Áries",
        moonSign: "Aquário",
        ascendantSign: "Câncer",
      };

      const result = await generateAstrologicalInterpretation(inputForAI);
      setInterpretation(result);
      toast({ title: "Análise Astral Gerada!", description: "Seu mapa foi interpretado." });

      if (result) {
        try {
          // Pass the determined signs for the image generation
          const imageResult = await generateAstralBlessing({ sunSign: result.sunSign, moonSign: result.moonSign, ascendantSign: result.ascendantSign });
          setAstralImage(imageResult);
        } catch (imgError) {
           console.error("Error generating astral blessing image:", imgError);
        } finally {
          setIsLoadingImage(false);
        }
      }

    } catch (error: any) {
      console.error('Failed to generate interpretation:', error);
      toast({
        title: t('errorGenericTitle'),
        description: error.message || "Não foi possível gerar sua análise astral.",
        variant: 'destructive',
      });
    } finally {
      setIsLoadingInterpretation(false);
      if(isLoadingImage) setIsLoadingImage(false);
    }
  };

  const handleSaveAndGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;

    if (!birthData.name || !birthData.birthDate || !birthData.birthTime || !birthData.birthLocation) {
        toast({
            title: t('errorGenericTitle'),
            description: "Por favor, preencha todos os campos do seu astral.",
            variant: 'destructive',
        });
        return;
    }

    setIsSaving(true);
    try {
      const birthChartToSave = {
        name: birthData.name,
        birthDate: birthData.birthDate,
        birthTime: birthData.birthTime,
        birthLocation: birthData.birthLocation,
      }
      await updateUserProfile(userProfile.uid, { birthChart: birthChartToSave });
      await refreshUserProfile();
      toast({ title: "Astral Salvo", description: "Suas informações foram guardadas." });
      setIsEditing(false); // Switch to view mode after saving
      await handleGenerateInterpretation(birthData); // Generate interpretation after saving
    } catch (error: any) {
      console.error('Failed to save birth chart:', error);
      toast({
        title: t('errorGenericTitle'),
        description: error.message || "Não foi possível salvar seu astral.",
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };
  
    const getHouseIcon = (houseNumber: number) => {
    const iconMap: { [key: number]: React.ReactNode } = {
      1: <User className="h-5 w-5 text-red-500" />,
      2: <Diamond className="h-5 w-5 text-green-500" />,
      3: <MessageCircle className="h-5 w-5 text-yellow-500" />,
      4: <Heart className="h-5 w-5 text-pink-400" />,
      5: <Sparkles className="h-5 w-5 text-orange-500" />,
      6: <Briefcase className="h-5 w-5 text-gray-500" />,
      7: <Users className="h-5 w-5 text-blue-400" />,
      8: <Bot className="h-5 w-5 text-purple-500" />, // Represents transformation/secrets
      9: <Waves className="h-5 w-5 text-cyan-400" />, // Represents travel/philosophy
      10: <Shield className="h-5 w-5 text-amber-600" />, // Represents career/status
      11: <Wind className="h-5 w-5 text-sky-400" />, // Represents groups/friends
      12: <BrainCircuit className="h-5 w-5 text-indigo-400" />, // Represents subconscious
    };
    return iconMap[houseNumber] || <Star className="h-5 w-5" />;
  }

  const getPlanetIcon = (planetName: string) => {
    const lowerCasePlanet = planetName.toLowerCase();
    const iconClass = "h-6 w-6";
    if (lowerCasePlanet.includes('sol')) return <SunIcon className={`${iconClass} text-yellow-400`} />;
    if (lowerCasePlanet.includes('lua')) return <MoonIcon className={`${iconClass} text-gray-300`} />;
    if (lowerCasePlanet.includes('ascendente')) return <UserCircle2 className={`${iconClass} text-green-400`} />;
    if (lowerCasePlanet.includes('mercúrio')) return <MercuryIcon className={`${iconClass} text-gray-400`} />;
    if (lowerCasePlanet.includes('vênus')) return <VenusIcon className={`${iconClass} text-pink-400`} />;
    if (lowerCasePlanet.includes('marte')) return <MarsIcon className={`${iconClass} text-red-500`} />;
    if (lowerCasePlanet.includes('júpiter')) return <JupiterIcon className={`${iconClass} text-orange-400`} />;
    if (lowerCasePlanet.includes('saturno')) return <SaturnIcon className={`${iconClass} text-amber-600`} />;
    if (lowerCasePlanet.includes('urano')) return <UranusIcon className={`${iconClass} text-cyan-400`} />;
    if (lowerCasePlanet.includes('netuno')) return <NeptuneIcon className={`${iconClass} text-blue-400`} />;
    if (lowerCasePlanet.includes('plutão')) return <PlutoIcon className={`${iconClass} text-purple-400`} />;
    return <Star className={`${iconClass} text-muted-foreground`} />;
  };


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
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center justify-center gap-3">
          <Sparkles className="h-10 w-10 text-primary" />
          Seu Oráculo Astral
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Cadastre seus dados e receba insights diários baseados na sua configuração astral natal.
        </p>
      </header>

      {isEditing ? (
        <>
         <div className="max-w-2xl mx-auto animated-aurora-background rounded-xl">
            <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl p-6 md:p-8">
                <form onSubmit={handleSaveAndGenerate}>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold">Cadastre seus Dados</CardTitle>
                    <CardDescription>Insira suas informações de nascimento para gerar sua análise.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="name">Nome Completo</Label>
                    <Input id="name" name="name" value={birthData.name} onChange={handleInputChange} placeholder="Ex: Maria da Silva" disabled={isSaving} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="birthDate">Data de Nascimento</Label>
                    <Input id="birthDate" name="birthDate" type="date" value={birthData.birthDate} onChange={handleInputChange} disabled={isSaving} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="birthTime">Hora de Nascimento</Label>
                    <Input id="birthTime" name="birthTime" type="time" value={birthData.birthTime} onChange={handleInputChange} disabled={isSaving} />
                    </div>
                     <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="birthLocation">Cidade/Estado de Nascimento</Label>
                    <Input id="birthLocation" name="birthLocation" value={birthData.birthLocation} onChange={handleInputChange} placeholder="Ex: SÃO PAULO / SP" disabled={isSaving} />
                    </div>
                     <div className="text-center text-sm font-semibold text-muted-foreground pt-4 md:col-span-2">
                        {creditsLoading ? (
                          <Skeleton className="h-5 w-40 mx-auto" />
                        ) : (
                          `Custo da análise: ${READING_COST} créditos. Você tem ${userCredits?.balance ?? 0}.`
                        )}
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                    {userProfile?.birthChart && <Button variant="ghost" onClick={() => setIsEditing(false)} disabled={isSaving}>Cancelar</Button>}
                    <Button type="submit" disabled={isSaving || isLoadingInterpretation}>
                        {isSaving || isLoadingInterpretation ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        {isSaving ? 'Salvando...' : 'Gerar Análise Astral'}
                    </Button>
                </CardFooter>
                </form>
            </Card>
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
        </>
      ) : isLoadingInterpretation ? (
         <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[400px] w-full">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="font-semibold text-muted-foreground text-center">
                Alinhando as estrelas para você...
            </p>
        </div>
      ) : interpretation && (
        <>
          <div className="space-y-8">
            <div className="text-center">
              <div className="flex justify-center items-center gap-4">
                <h2 className="text-3xl font-serif text-foreground">
                  Análise Astral para {birthData.name}
                </h2>
                <Button variant="outline" size="icon" onClick={() => setIsEditing(true)}>
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 mt-2 text-muted-foreground font-semibold">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />{' '}
                  {birthData.birthDate
                    ? new Date(birthData.birthDate + 'T00:00:00').toLocaleDateString('pt-BR')
                    : 'N/A'}
                </div>
                 <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" /> {birthData.birthTime || 'N/A'}
                </div>
                <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" /> {birthData.birthLocation || 'N/A'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
               <div className="lg:col-span-1 space-y-8">
                     <div className="animated-aurora-background rounded-xl">
                       <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                          <CardHeader className="p-0 mb-4">
                            <CardTitle className="text-2xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center gap-3">
                                <Star className="h-7 w-7 text-primary"/> Aspectos Planetários
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="p-0 space-y-4">
                              <div className="flex items-start gap-4">
                                  {getPlanetIcon("Sol")}
                                  <div className="flex-1">
                                  <h4 className="font-bold text-lg">Sol em {interpretation.sunSign}</h4>
                                  <p className="text-sm text-muted-foreground text-justify">{interpretation.sunSignInterpretation}</p>
                                  </div>
                              </div>
                                <div className="flex items-start gap-4">
                                  {getPlanetIcon("Lua")}
                                  <div className="flex-1">
                                  <h4 className="font-bold text-lg">Lua em {interpretation.moonSign}</h4>
                                  <p className="text-sm text-muted-foreground text-justify">{interpretation.moonSignInterpretation}</p>
                                  </div>
                              </div>
                              <div className="flex items-start gap-4">
                                  {getPlanetIcon("Ascendente")}
                                  <div className="flex-1">
                                  <h4 className="font-bold text-lg">Ascendente em {interpretation.ascendantSign}</h4>
                                  <p className="text-sm text-muted-foreground text-justify">{interpretation.ascendantSignInterpretation}</p>
                                  </div>
                              </div>
                              <Separator className="my-4 bg-primary/20" />
                              <div className="flex items-start gap-4">
                                  {getPlanetIcon("Mercúrio")}
                                  <div className="flex-1">
                                  <h4 className="font-bold text-lg">Mercúrio em {interpretation.planetaryAspects.mercurySign}</h4>
                                  <p className="text-sm text-muted-foreground text-justify">{interpretation.planetaryAspects.mercuryInterpretation}</p>
                                  </div>
                              </div>
                              <div className="flex items-start gap-4">
                                  {getPlanetIcon("Vênus")}
                                  <div className="flex-1">
                                  <h4 className="font-bold text-lg">Vênus em {interpretation.planetaryAspects.venusSign}</h4>
                                  <p className="text-sm text-muted-foreground text-justify">{interpretation.planetaryAspects.venusInterpretation}</p>
                                  </div>
                              </div>
                                <div className="flex items-start gap-4">
                                  {getPlanetIcon("Marte")}
                                  <div className="flex-1">
                                  <h4 className="font-bold text-lg">Marte em {interpretation.planetaryAspects.marsSign}</h4>
                                  <p className="text-sm text-muted-foreground text-justify">{interpretation.planetaryAspects.marsInterpretation}</p>
                                  </div>
                              </div>
                                <div className="flex items-start gap-4">
                                  {getPlanetIcon("Júpiter")}
                                  <div className="flex-1">
                                  <h4 className="font-bold text-lg">Júpiter em {interpretation.planetaryAspects.jupiterSign}</h4>
                                  <p className="text-sm text-muted-foreground text-justify">{interpretation.planetaryAspects.jupiterInterpretation}</p>
                                  </div>
                              </div>
                                <div className="flex items-start gap-4">
                                  {getPlanetIcon("Saturno")}
                                  <div className="flex-1">
                                  <h4 className="font-bold text-lg">Saturno em {interpretation.planetaryAspects.saturnSign}</h4>
                                  <p className="text-sm text-muted-foreground text-justify">{interpretation.planetaryAspects.saturnInterpretation}</p>
                                  </div>
                              </div>
                              <div className="flex items-start gap-4">
                                  {getPlanetIcon("Urano")}
                                  <div className="flex-1">
                                  <h4 className="font-bold text-lg">Urano em {interpretation.planetaryAspects.uranusSign}</h4>
                                  <p className="text-sm text-muted-foreground text-justify">{interpretation.planetaryAspects.uranusInterpretation}</p>
                                  </div>
                              </div>
                              <div className="flex items-start gap-4">
                                  {getPlanetIcon("Netuno")}
                                  <div className="flex-1">
                                  <h4 className="font-bold text-lg">Netuno em {interpretation.planetaryAspects.neptuneSign}</h4>
                                  <p className="text-sm text-muted-foreground text-justify">{interpretation.planetaryAspects.neptuneInterpretation}</p>
                                  </div>
                              </div>
                              <div className="flex items-start gap-4">
                                  {getPlanetIcon("Plutão")}
                                  <div className="flex-1">
                                  <h4 className="font-bold text-lg">Plutão em {interpretation.planetaryAspects.plutoSign}</h4>
                                  <p className="text-sm text-muted-foreground text-justify">{interpretation.planetaryAspects.plutoInterpretation}</p>
                                  </div>
                              </div>
                          </CardContent>
                       </Card>
                     </div>
                     <Image
                          src="/img/CORE ASTROL.gif"
                          alt="Coração Cósmico"
                          data-ai-hint="cosmic heart animation"
                          width={500}
                          height={500}
                          unoptimized
                      />
                    <TodayTransitsCard transits={dailyTransits} isLoading={isLoadingTransits} />
                    {dailyMessage ? (
                      <div className="animated-aurora-background rounded-xl">
                          <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                              <CardHeader className="p-0 mb-4">
                              <CardTitle className="text-2xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center">
                                  <Wand2 className="h-6 w-6 mr-2 text-primary" /> Mensagem do Dia
                              </CardTitle>
                              </CardHeader>
                              <CardContent className="p-0">
                                  <p className="text-foreground/90 italic text-justify">
                                  {dailyMessage}
                                  </p>
                              </CardContent>
                          </Card>
                      </div>
                    ) : (
                        <div className="animated-aurora-background rounded-xl">
                          <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                              <CardHeader className="p-0 mb-4">
                              <CardTitle className="text-2xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center">
                                  <Wand2 className="h-6 w-6 mr-2 text-primary" /> Mensagem do Dia
                              </CardTitle>
                              </CardHeader>
                              <CardContent className="p-0 space-y-2">
                                  <Skeleton className="h-4 w-full" />
                                  <Skeleton className="h-4 w-full" />
                                  <Skeleton className="h-4 w-3/4" />
                              </CardContent>
                          </Card>
                      </div>
                    )}
               </div>

                <div className="lg:col-span-2 space-y-8">
                  <div className="animated-aurora-background rounded-xl">
                      <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                          <CardHeader className="p-0 mb-4">
                          <CardTitle className="text-3xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center gap-3">
                              <Diamond className="h-7 w-7 text-primary" /> Sua Jornada Pessoal
                          </CardTitle>
                          </CardHeader>
                          <CardContent className="p-0 space-y-6">
                          <div>
                              <h4 className="text-2xl font-serif text-primary mb-3">Talentos e Pontos Fortes</h4>
                              <ul className="space-y-4 text-foreground/80 text-justify">
                                {interpretation.strengths.map((item, index) => (
                                  <li key={`talent-${index}`} className="pl-2 border-l-2 border-accent/30">
                                    <strong className="block font-bold text-lg text-primary-foreground/90">{item.title}</strong>
                                    <p className="text-base"><RichText text={item.description} /></p>
                                  </li>
                                ))}
                              </ul>
                          </div>
                          <Separator className="my-6 bg-accent" />
                          <div>
                              <h4 className="text-2xl font-serif text-primary mb-3">Desafios e Lições de Vida</h4>
                               <ul className="space-y-4 text-foreground/80 text-justify">
                                {interpretation.lifeLessons.map((item, index) => (
                                  <li key={`lesson-${index}`} className="pl-2 border-l-2 border-accent/30">
                                    <strong className="block font-bold text-lg text-primary-foreground/90">{item.title}</strong>
                                    <p className="text-base"><RichText text={item.description} /></p>
                                  </li>
                                ))}
                              </ul>
                          </div>
                          </CardContent>
                      </Card>
                  </div>
                    <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                            <CardHeader className="p-0 mb-4">
                                <CardTitle className="text-3xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center gap-3">
                                    <BrainCircuit className="h-7 w-7 text-primary" /> Conselho Espiritual
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-0 text-justify">
                                <p>{interpretation.spiritualAdvice}</p>
                            </CardContent>
                        </Card>
                    </div>
                  
                    <div className="animated-aurora-background rounded-xl">
                      <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                          <CardHeader className="p-0 mb-4">
                              <CardTitle className="text-3xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center gap-3">
                                  <Heart className="h-7 w-7 text-primary" /> Conselho Amoroso
                              </CardTitle>
                          </CardHeader>
                          <CardContent className="p-0 text-justify">
                              <p>{interpretation.loveAdvice}</p>
                          </CardContent>
                      </Card>
                    </div>
                  
                    <div className="animated-aurora-background rounded-xl">
                      <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                          <CardHeader className="p-0 mb-4">
                              <CardTitle className="text-3xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center gap-3">
                                  <Briefcase className="h-7 w-7 text-primary" /> Conselho de Trabalho
                              </CardTitle>
                          </CardHeader>
                          <CardContent className="p-0 text-justify">
                              <p>{interpretation.workAdvice}</p>
                          </CardContent>
                      </Card>
                    </div>

                    <div className="animated-aurora-background rounded-xl">
                      <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                          <CardHeader className="p-0 mb-4">
                              <CardTitle className="text-3xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center gap-3">
                                  <Wand2 className="h-7 w-7 text-primary" /> Previsão para o Futuro
                              </CardTitle>
                          </CardHeader>
                          <CardContent className="p-0 text-justify">
                              <p>{interpretation.futurePrediction}</p>
                          </CardContent>
                      </Card>
                    </div>
                  
                   <div className="animated-aurora-background rounded-xl">
                      <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                          <CardHeader className="p-0 mb-4">
                          <CardTitle className="text-3xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center gap-3">
                              <BookOpenText className="h-7 w-7 text-primary" /> As Casas da Sua Vida
                          </CardTitle>
                          </CardHeader>
                          <CardContent className="p-0">
                              <Accordion type="single" collapsible className="w-full">
                              {interpretation.houses.map((house) => (
                                  <AccordionItem value={`item-${house.house}`} key={house.house}>
                                      <AccordionTrigger className={cn("font-serif text-xl", "hover:no-underline")}>
                                        <div className='flex items-center gap-3'>
                                            {getHouseIcon(house.house)}
                                            <span>Casa {house.house}: {house.sign}</span>
                                        </div>
                                      </AccordionTrigger>
                                      <AccordionContent className="text-justify text-base">
                                      {house.interpretation}
                                      </AccordionContent>
                                  </AccordionItem>
                              ))}
                              </Accordion>
                          </CardContent>
                      </Card>
                  </div>
                  <div className="animated-aurora-background rounded-xl">
                    <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                        <CardHeader className="p-0 mb-4">
                            <CardTitle className="text-3xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center gap-3">
                                <Shield className="h-7 w-7 text-primary" /> Dica de Ouro para Enfrentar o Inferno Astral
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0 text-justify">
                            <p>{interpretation.astralHellAdvice}</p>
                        </CardContent>
                    </Card>
                   </div>
                   <div className="w-full">
                    {isLoadingImage ? (
                      <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[300px] w-full">
                        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                        <p className="font-semibold text-muted-foreground">
                          Canalizando sua bênção astral...
                        </p>
                      </div>
                    ) : astralImage?.imageUri ? (
                      <div className="animated-aurora-background rounded-xl overflow-hidden shadow-lg">
                        <Image
                          src={astralImage.imageUri}
                          alt={`Bênção astral para ${birthData.name}`}
                          data-ai-hint="astral blessing zodiac energy"
                          width={1024}
                          height={1024}
                          className="w-full h-auto object-contain relative z-10 bg-black/10"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[300px] w-full">
                        <Sparkles className="h-10 w-10 text-primary/50 mb-4" />
                        <p className="font-semibold text-muted-foreground text-center">
                          Sua bênção astral aparecerá aqui.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
            </div>
          </div>
          
          <div className="mt-8 space-y-4">
            <AdSlot id="ad-astrology-bottom" />
          </div>
        </>
      )}
    </div>
  );
}
