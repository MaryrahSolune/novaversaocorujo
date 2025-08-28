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
import { Loader2, Sun, Moon, Sparkles, Save, Edit, MapPin, Calendar, Clock, BookOpenText, Star, Shield, Wand2, Info, User, Atom, Heart, Bot, BrainCircuit, Waves, Wind, Mountain, Diamond } from 'lucide-react';
import { updateUserProfile, type UserProfileData } from '@/services/userService';
import { getTodayTransits, type PlanetTransit } from '@/services/astrologyService';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { generateAstralBlessing, type GenerateAstralBlessingOutput } from '@/ai/flows/generate-astral-blessing';
import Image from 'next/image';
import { AdSlot } from '@/components/AdSlot';
import { SunIcon as CustomSunIcon, MoonIcon as CustomMoonIcon } from '@/components/MysticIcons';

interface BirthChartData {
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
}

export default function AstrologyPage() {
  const { userProfile, refreshUserProfile, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [birthChart, setBirthChart] = useState<BirthChartData>({
    name: '',
    birthDate: '',
    birthTime: '',
    birthLocation: 'SÃO PAULO / SP',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [transits, setTransits] = useState<PlanetTransit[]>([]);
  const [isLoadingTransits, setIsLoadingTransits] = useState(true);
  const [astralImage, setAstralImage] = useState<GenerateAstralBlessingOutput | null>(null);
  const [isLoadingImage, setIsLoadingImage] = useState(false);


  useEffect(() => {
    if (userProfile) {
      if (userProfile.birthChart) {
        setBirthChart(userProfile.birthChart);
        setIsEditing(false);
      } else {
        setIsEditing(true); 
      }
      if (userProfile.displayName && !userProfile.birthChart?.name) {
        setBirthChart(prev => ({ ...prev, name: userProfile.displayName! }));
      }
    }
  }, [userProfile]);

  const { personalizedPlanetData } = useMemo(() => {
    const dataSets: Record<string, { planet: string; sign: string }[]> = {
        '0': [{ planet: 'Sol', sign: 'Capricórnio' }, { planet: 'Lua', sign: 'Touro' }, { planet: 'Ascendente', sign: 'Virgem' }],
        '1': [{ planet: 'Sol', sign: 'Aquário' }, { planet: 'Lua', sign: 'Gêmeos' }, { planet: 'Ascendente', sign: 'Libra' }],
        '2': [{ planet: 'Sol', sign: 'Áries' }, { planet: 'Lua', sign: 'Leão' }, { planet: 'Ascendente', sign: 'Câncer' }],
        '3': [{ planet: 'Sol', sign: 'Touro' }, { planet: 'Lua', sign: 'Virgem' }, { planet: 'Ascendente', sign: 'Escorpião' }],
        '4': [{ planet: 'Sol', sign: 'Gêmeos' }, { planet: 'Lua', sign: 'Libra' }, { planet: 'Ascendente', sign: 'Sagitário' }],
        '5': [{ planet: 'Sol', sign: 'Câncer' }, { planet: 'Lua', sign: 'Escorpião' }, { planet: 'Ascendente', sign: 'Capricórnio' }],
        '6': [{ planet: 'Sol', sign: 'Leão' }, { planet: 'Lua', sign: 'Sagitário' }, { planet: 'Ascendente', sign: 'Aquário' }],
        '7': [{ planet: 'Sol', sign: 'Virgem' }, { planet: 'Lua', sign: 'Capricórnio' }, { planet: 'Ascendente', sign: 'Peixes' }],
        '8': [{ planet: 'Sol', sign: 'Libra' }, { planet: 'Lua', sign: 'Aquário' }, { planet: 'Ascendente', sign: 'Áries' }],
        '9': [{ planet: 'Sol', sign: 'Escorpião' }, { planet: 'Lua', sign: 'Peixes' }, { planet: 'Ascendente', sign: 'Touro' }],
    };

    if (!birthChart.birthDate) {
      return { personalizedPlanetData: dataSets['0'] };
    }
    const year = new Date(birthChart.birthDate).getFullYear();
    const lastDigit = String(year % 10);
    return { personalizedPlanetData: dataSets[lastDigit] || dataSets['0'] };
  }, [birthChart.birthDate]);

  useEffect(() => {
    const fetchTransits = async () => {
      setIsLoadingTransits(true);
      try {
        const todayTransits = await getTodayTransits();
        setTransits(todayTransits);
      } catch (error) {
        console.error("Error fetching transits:", error);
        toast({ title: "Erro", description: "Não foi possível carregar os trânsitos planetários.", variant: 'destructive' });
      } finally {
        setIsLoadingTransits(false);
      }
    };
    fetchTransits();
  }, [toast]);
  

  useEffect(() => {
    const generateImage = async () => {
      if (personalizedPlanetData && personalizedPlanetData.length >= 3 && !isEditing) {
        setIsLoadingImage(true);
        try {
          const sun = personalizedPlanetData.find(p => p.planet === 'Sol')?.sign;
          const moon = personalizedPlanetData.find(p => p.planet === 'Lua')?.sign;
          const ascendant = personalizedPlanetData.find(p => p.planet === 'Ascendente')?.sign;

          if (sun && moon && ascendant) {
            const result = await generateAstralBlessing({ sunSign: sun, moonSign: moon, ascendantSign: ascendant });
            setAstralImage(result);
          }
        } catch (error: any) {
            if (String(error.message || '').includes('503')) {
                console.warn("Astral blessing generation failed due to model overload, will retry.", error);
                 try {
                     await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s
                     const sun = personalizedPlanetData.find(p => p.planet === 'Sol')?.sign;
                     const moon = personalizedPlanetData.find(p => p.planet === 'Lua')?.sign;
                     const ascendant = personalizedPlanetData.find(p => p.planet === 'Ascendente')?.sign;
                     if(sun && moon && ascendant) {
                        const result = await generateAstralBlessing({ sunSign: sun, moonSign: moon, ascendantSign: ascendant });
                        setAstralImage(result);
                     }
                 } catch (retryError) {
                    console.error("Error on astral image generation retry:", retryError);
                 }
            } else {
                 console.error("Error generating astral image:", error);
            }
        } finally {
          setIsLoadingImage(false);
        }
      }
    };
    
    if (!isEditing && userProfile?.birthChart) {
      generateImage();
    }
  }, [personalizedPlanetData, isEditing, userProfile?.birthChart]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Special handling for birthLocation to make it uppercase
    if (name === 'birthLocation') {
      setBirthChart(prev => ({ ...prev, [name]: value.toUpperCase() }));
    } else {
      setBirthChart(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;

    if (!birthChart.name || !birthChart.birthDate || !birthChart.birthTime || !birthChart.birthLocation) {
        toast({
            title: t('errorGenericTitle'),
            description: "Por favor, preencha todos os campos do mapa astral.",
            variant: 'destructive',
        });
        return;
    }

    setIsSaving(true);
    try {
      await updateUserProfile(userProfile.uid, { birthChart });
      await refreshUserProfile();
      toast({
        title: "Mapa Astral Salvo",
        description: "Suas informações foram guardadas com sucesso.",
      });
      setIsEditing(false);
    } catch (error: any) {
      console.error('Failed to save birth chart:', error);
      toast({
        title: t('errorGenericTitle'),
        description: error.message || "Não foi possível salvar seu mapa astral.",
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getPlanetIcon = (planetName: string) => {
    const iconMap: { [key: string]: React.ReactNode } = {
        'Sol': <CustomSunIcon className="h-5 w-5 text-yellow-400" />,
        'Lua': <CustomMoonIcon className="h-5 w-5 text-gray-300" />,
        'Mercúrio': <Bot className="h-5 w-5 text-gray-400" />,
        'Vênus': <Heart className="h-5 w-5 text-pink-400" />,
        'Marte': <Shield className="h-5 w-5 text-red-500" />,
        'Júpiter': <Star className="h-5 w-5 text-orange-400" />,
        'Saturno': <Wand2 className="h-5 w-5 text-amber-500" />,
        'Urano': <Atom className="h-5 w-5 text-cyan-400" />,
        'Netuno': <Waves className="h-5 w-5 text-blue-400" />,
        'Plutão': <BrainCircuit className="h-5 w-5 text-purple-400" />,
        'Ascendente': <User className="h-5 w-5 text-green-400" />,
    };
    return iconMap[planetName] || <Star className="h-5 w-5" />;
  }
  
  if (authLoading) {
    return (
        <div className="container mx-auto p-8 flex justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl p-4 sm:p-6 lg:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary flex items-center justify-center gap-3">
          <Sparkles className="h-10 w-10" />
          Seu Oráculo Astral
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Cadastre seus dados e receba insights diários baseados nos trânsitos dos astros.
        </p>
      </header>

      {isEditing ? (
         <div className="max-w-2xl mx-auto animated-aurora-background rounded-xl">
            <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl p-6 md:p-8">
                <form onSubmit={handleSubmit}>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold">Cadastre seus Dados</CardTitle>
                    <CardDescription>Insira suas informações de nascimento para gerar seu mapa.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                    <Label htmlFor="name">Nome Completo</Label>
                    <Input id="name" name="name" value={birthChart.name} onChange={handleInputChange} placeholder="Ex: Maria da Silva" disabled={isSaving} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="birthDate">Data de Nascimento</Label>
                    <Input id="birthDate" name="birthDate" type="date" value={birthChart.birthDate} onChange={handleInputChange} disabled={isSaving} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="birthTime">Hora de Nascimento</Label>
                    <Input id="birthTime" name="birthTime" type="time" value={birthChart.birthTime} onChange={handleInputChange} disabled={isSaving} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="birthLocation">Cidade e Estado de Nascimento</Label>
                    <Input id="birthLocation" name="birthLocation" value={birthChart.birthLocation} onChange={handleInputChange} placeholder="SÃO PAULO / SP" disabled={isSaving} />
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                    {userProfile?.birthChart && <Button variant="ghost" onClick={() => setIsEditing(false)} disabled={isSaving}>Cancelar</Button>}
                    <Button type="submit" disabled={isSaving}>
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Salvar Mapa Astral
                    </Button>
                </CardFooter>
                </form>
            </Card>
        </div>
      ) : (
        <div className="space-y-8">
            <div className="text-center">
                <div className="flex justify-center items-center gap-4">
                    <h2 className="text-3xl font-serif text-foreground">Análise Astral para {birthChart.name}</h2>
                    <Button variant="outline" size="icon" onClick={() => setIsEditing(true)}>
                        <Edit className="h-4 w-4" />
                    </Button>
                </div>
                <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 mt-2 text-muted-foreground font-semibold">
                    <div className="flex items-center gap-2"><Calendar className="h-4 w-4"/> {birthChart.birthDate ? new Date(birthChart.birthDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'N/A'}</div>
                    <div className="flex items-center gap-2"><Clock className="h-4 w-4"/> {birthChart.birthTime || 'N/A'}</div>
                    <div className="flex items-center gap-2"><MapPin className="h-4 w-4"/> {birthChart.birthLocation || 'N/A'}</div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                 <div className="lg:col-span-1 space-y-8">
                     <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle className="text-xl font-bold flex items-center"><Info className="mr-2 h-5 w-5 text-blue-400"/>Trânsitos de Hoje</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {isLoadingTransits ? (
                                <div className="space-y-3">
                                    {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-5 w-full" />)}
                                </div>
                            ) : (
                                <ul className="space-y-3">
                                    {transits.map(transit => (
                                        <li key={transit.planet} className="flex items-center gap-3">
                                            {getPlanetIcon(transit.planet)}
                                            <span className="font-semibold w-20">{transit.planet}</span>
                                            <span className="text-muted-foreground">{transit.position}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>

                    <div className="mt-4 flex justify-center">
                        <Image
                            src="/img/CORE ASTROL.gif"
                            alt="Ornamento místico do núcleo astral"
                            width={300}
                            height={300}
                            unoptimized
                            data-ai-hint="astrology core ornament"
                        />
                    </div>
                 </div>
                 <div className="lg:col-span-2">
                     <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                            <CardHeader>
                                <CardTitle className="text-2xl font-bold font-serif flex items-center gap-3 text-primary">
                                    <BookOpenText className="h-6 w-6"/> Sua Configuração Astral
                                </CardTitle>
                                <CardDescription>Uma análise da sua configuração astrológica natal, baseada no seu ano de nascimento. A interpretação abaixo é uma simulação de como os trânsitos planetários atuais interagem com esta configuração.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div>
                                    <ul className="space-y-2 text-sm text-foreground/90">
                                        {personalizedPlanetData.map(p => (
                                            <li key={p.planet} className='flex items-center gap-3'>
                                                {getPlanetIcon(p.planet)}
                                                <span className="font-bold w-24">{p.planet}:</span> {p.sign}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <Separator />
                                <div>
                                    <h3 className="text-lg font-semibold text-accent mb-3 flex items-center"><Diamond className="h-5 w-5 mr-2" /> Interpretação</h3>
                                    <p className="text-sm text-foreground/90 italic text-justify">Você é a personificação da ambição disciplinada (Sol em Capricórnio) com uma alma que anseia por segurança tangível e prazeres sensoriais (Lua em Touro). Sua forma de interagir com o mundo é metódica e precisa (Ascendente em Virgem). Você constrói seus sonhos tijolo por tijolo, com uma paciência que poucos possuem. Seu desafio é evitar a rigidez e o pessimismo, aprendendo a fluir com o inesperado. Sua jornada espiritual consiste em encontrar o sagrado na estrutura, na ordem e no trabalho bem-feito. A terra é seu elemento de poder. Práticas como jardinagem, cerâmica ou longas caminhadas na natureza podem ancorar sua energia. Permita que sua busca por verdades suavize sua natureza, e que seu desejo por um amor livre o ensine a equilibrar responsabilidade com espontaneidade. Seu maior poder reside em construir catedrais, tanto no mundo material quanto no espiritual.</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="mt-8 space-y-4">
                         {isLoadingImage ? (
                            <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[300px]">
                                <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                                <p className="font-semibold text-muted-foreground">Canalizando sua bênção astral...</p>
                            </div>
                        ) : astralImage?.imageUri ? (
                            <div className="animated-aurora-background rounded-xl overflow-hidden shadow-lg">
                            <Image
                                    src={astralImage.imageUri}
                                    alt={`Bênção astral para ${birthChart.name}`}
                                    data-ai-hint="astral blessing zodiac energy"
                                    width={512}
                                    height={512}
                                    className="w-full h-auto object-contain relative z-10 bg-black/10"
                                />
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[300px]">
                                <Sparkles className="h-10 w-10 text-primary/50 mb-4" />
                                <p className="font-semibold text-muted-foreground text-center">Sua bênção astral aparecerá aqui.</p>
                            </div>
                        )}
                        <AdSlot id="ad-astrology-bottom" />
                    </div>
                 </div>
            </div>
        </div>
      )}
    </div>
  );
}
