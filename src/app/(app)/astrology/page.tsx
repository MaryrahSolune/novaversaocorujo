// src/app/(app)/astrology/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sun, Moon, Sparkles, Save, Edit, MapPin, Calendar, Clock } from 'lucide-react';
import { updateUserProfile, type UserProfileData } from '@/services/userService';
import { getTodayTransits, type PlanetTransit } from '@/services/astrologyService';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';

interface BirthChartData {
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
}

// Placeholder data - in a real scenario, this would be calculated
const planetData = [
  { planet: 'Sol', position: 45, sign: 'Touro' },
  { planet: 'Lua', position: 125, sign: 'Câncer' },
  { planet: 'Mercúrio', position: 25, sign: 'Áries' },
  { planet: 'Vênus', position: 70, sign: 'Gêmeos' },
  { planet: 'Marte', position: 280, sign: 'Sagitário' },
  { planet: 'Júpiter', position: 150, sign: 'Leão' },
  { planet: 'Saturno', position: 210, sign: 'Libra' },
];

const zodiacSigns = [
  { sign: 'Áries', angle: 0 }, { sign: 'Touro', angle: 30 }, { sign: 'Gêmeos', angle: 60 },
  { sign: 'Câncer', angle: 90 }, { sign: 'Leão', angle: 120 }, { sign: 'Virgem', angle: 150 },
  { sign: 'Libra', angle: 180 }, { sign: 'Escorpião', angle: 210 }, { sign: 'Sagitário', angle: 240 },
  { sign: 'Capricórnio', angle: 270 }, { sign: 'Aquário', angle: 300 }, { sign: 'Peixes', angle: 330 },
];

export default function AstrologyPage() {
  const { userProfile, refreshUserProfile, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [birthChart, setBirthChart] = useState<BirthChartData>({
    name: '',
    birthDate: '',
    birthTime: '',
    birthLocation: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [transits, setTransits] = useState<PlanetTransit[]>([]);
  const [isLoadingTransits, setIsLoadingTransits] = useState(true);


  useEffect(() => {
    if (userProfile) {
      if (userProfile.birthChart) {
        setBirthChart(userProfile.birthChart);
        setIsEditing(false);
      } else {
        setIsEditing(true); // Se não houver dados, começa no modo de edição
      }
      if (userProfile.displayName && !userProfile.birthChart?.name) {
        setBirthChart(prev => ({ ...prev, name: userProfile.displayName! }));
      }
    }
  }, [userProfile]);

  useEffect(() => {
    async function fetchTransits() {
      try {
        setIsLoadingTransits(true);
        const todayTransits = await getTodayTransits();
        setTransits(todayTransits);
      } catch (error) {
        console.error("Failed to fetch transits:", error);
        toast({ title: "Erro ao buscar trânsitos", description: "Não foi possível carregar os trânsitos planetários de hoje.", variant: "destructive" });
      } finally {
        setIsLoadingTransits(false);
      }
    }
    fetchTransits();
  }, [toast]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setBirthChart(prev => ({ ...prev, [name]: value }));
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
  
  if (authLoading) {
    return (
        <div className="container mx-auto p-8 flex justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary flex items-center justify-center gap-3">
          <Sparkles className="h-10 w-10" />
          Seu Oráculo Astral
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Cadastre seus dados e receba insights diários baseados nos trânsitos dos astros.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="animated-aurora-background rounded-xl">
              <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl p-6 md:p-8">
                {isEditing ? (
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
                        <Input id="birthLocation" name="birthLocation" value={birthChart.birthLocation} onChange={handleInputChange} placeholder="Ex: São Paulo, SP" disabled={isSaving} />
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
                ) : (
                  <div>
                      <CardHeader>
                          <div className="flex justify-between items-center">
                              <CardTitle className="text-2xl font-bold">Seu Mapa Astral</CardTitle>
                              <Button variant="outline" size="icon" onClick={() => setIsEditing(true)}>
                                  <Edit className="h-4 w-4" />
                              </Button>
                          </div>
                          <CardDescription>Olá, {birthChart.name}! Este é o seu universo pessoal.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="w-full aspect-square bg-black/20 rounded-full mx-auto max-w-sm flex items-center justify-center relative shadow-inner p-4">
                           <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={zodiacSigns}>
                              <PolarGrid stroke="hsl(var(--border) / 0.5)" />
                              <PolarAngleAxis dataKey="sign" tick={{ fill: 'hsl(var(--foreground) / 0.8)', fontSize: 10 }} />
                              <Radar name="Planetas" dataKey="angle" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.2)" fillOpacity={0.6} data={planetData} />
                                <Tooltip contentStyle={{
                                  backgroundColor: 'hsl(var(--card))',
                                  borderColor: 'hsl(var(--border))'
                                }}/>
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                        <Card className="bg-primary/10 border-primary/20">
                          <CardHeader>
                            <CardTitle className="text-primary">Seus Dados Natais</CardTitle>
                          </CardHeader>
                          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                              <div className="flex flex-col items-center">
                                  <Calendar className="h-6 w-6 mb-2 text-primary/80"/>
                                  <Label className="text-sm text-muted-foreground">Data</Label>
                                  <p className="font-semibold">{birthChart.birthDate ? new Date(birthChart.birthDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'N/A'}</p>
                              </div>
                              <div className="flex flex-col items-center">
                                  <Clock className="h-6 w-6 mb-2 text-primary/80"/>
                                  <Label className="text-sm text-muted-foreground">Hora</Label>
                                  <p className="font-semibold">{birthChart.birthTime || 'N/A'}</p>
                              </div>
                              <div className="flex flex-col items-center">
                                  <MapPin className="h-6 w-6 mb-2 text-primary/80"/>
                                  <Label className="text-sm text-muted-foreground">Local</Label>
                                  <p className="font-semibold">{birthChart.birthLocation || 'N/A'}</p>
                              </div>
                          </CardContent>
                        </Card>
                      </CardContent>
                  </div>
                )}
              </Card>
            </div>
          </div>
           <div className="lg:col-span-1">
             <div className="animated-aurora-background rounded-xl">
                <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-xl font-bold flex items-center">
                            <Sun className="mr-2 h-5 w-5 text-accent"/> Trânsitos de Hoje
                        </CardTitle>
                        <CardDescription>As posições planetárias atuais que influenciam seu dia.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isLoadingTransits ? (
                            <div className="space-y-4">
                                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
                            </div>
                        ) : (
                            <ul className="space-y-3">
                                {transits.map(transit => (
                                    <li key={transit.planet} className="flex justify-between items-center text-sm font-medium">
                                        <span className="text-muted-foreground">{transit.planet}</span>
                                        <span className="text-primary font-semibold">{transit.position}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
          </div>
      </div>
    </div>
  );
}
