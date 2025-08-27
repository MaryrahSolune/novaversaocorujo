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
import { Loader2, Sun, Moon, Sparkles, Save, Edit, MapPin, Calendar, Clock, BookOpenText, Star, Shield, Wand2 } from 'lucide-react';
import { updateUserProfile, type UserProfileData } from '@/services/userService';
import { getTodayTransits, type PlanetTransit } from '@/services/astrologyService';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';

interface BirthChartData {
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
}

// Placeholder data for planets in signs. In a real app, this would be calculated.
const planetData = [
    { planet: "Sol", sign: "Áries", description: "Energia vital, identidade" },
    { planet: "Lua", sign: "Leão", description: "Emoções intensas, expressivas" },
    { planet: "Ascendente", sign: "Câncer", description: "Sensibilidade, acolhimento, forte intuição" },
    { planet: "Mercúrio", sign: "Touro", description: "Comunicação prática, consistente" },
    { planet: "Vênus", sign: "Gêmeos", description: "Amor pela troca intelectual" },
    { planet: "Marte", sign: "Câncer", description: "Ação protetora, movida pelas emoções" },
    { planet: "Júpiter", sign: "Escorpião", description: "Expansão através de transformações" },
    { planet: "Saturno", sign: "Libra", description: "Disciplina em relacionamentos" },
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
            </Card>
        </div>
      ) : (
        <div className="space-y-8">
            <div className="text-center">
                <div className="flex justify-center items-center gap-4">
                    <h2 className="text-3xl font-serif text-foreground">Mapa Astral de {birthChart.name}</h2>
                    <Button variant="outline" size="icon" onClick={() => setIsEditing(true)}>
                        <Edit className="h-4 w-4" />
                    </Button>
                </div>
                <div className="flex justify-center items-center gap-4 mt-2 text-muted-foreground font-semibold">
                    <div className="flex items-center gap-2"><Calendar className="h-4 w-4"/> {birthChart.birthDate ? new Date(birthChart.birthDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'N/A'}</div>
                    <div className="flex items-center gap-2"><Clock className="h-4 w-4"/> {birthChart.birthTime || 'N/A'}</div>
                    <div className="flex items-center gap-2"><MapPin className="h-4 w-4"/> {birthChart.birthLocation || 'N/A'}</div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                 <div className="lg:col-span-1">
                     <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle className="text-xl font-bold flex items-center">
                                <Sun className="mr-2 h-5 w-5 text-accent"/> Trânsitos de Hoje
                            </CardTitle>
                            <CardDescription>As posições planetárias atuais.</CardDescription>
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
                                            <span className="text-muted-foreground flex items-center">
                                                {transit.planet === 'Sol' && <Sun className="mr-2 h-4 w-4 text-yellow-500"/>}
                                                {transit.planet === 'Lua' && <Moon className="mr-2 h-4 w-4 text-slate-400"/>}
                                                {transit.planet !== 'Sol' && transit.planet !== 'Lua' && <div className="w-4 h-4 mr-2" />}
                                                {transit.planet}
                                            </span>
                                            <span className="text-primary font-semibold">{transit.position}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                 </div>
                 <div className="lg:col-span-2">
                    <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle className="text-xl font-bold flex items-center"><BookOpenText className="mr-2 h-5 w-5 text-accent"/>Interpretação do Mapa</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                             <div>
                                <h3 className="font-semibold text-primary mb-2">Configuração Planetária</h3>
                                <ul className="space-y-1 text-sm list-disc list-inside">
                                    {planetData.map(p => (
                                        <li key={p.planet}>
                                            <span className="font-bold">{p.planet}:</span> {p.sign} <span className="text-muted-foreground">({p.description})</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <Separator/>
                            <div>
                                <h3 className="font-semibold text-primary mb-2">Mensagem Geral</h3>
                                <p className="text-sm text-muted-foreground">Você é uma pessoa de ação e intensidade (Sol em Áries), mas com profunda sensibilidade e intuição (Ascendente em Câncer). Sua vida é marcada por uma necessidade de se afirmar no mundo com coragem, mas sem perder o lado acolhedor e protetor.</p>
                            </div>
                             <Separator/>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="font-semibold text-primary mb-2 flex items-center"><Star className="mr-2 h-4 w-4"/>Talentos e Pontos Fortes</h3>
                                    <ul className="space-y-1 text-sm list-disc list-inside text-muted-foreground">
                                        <li>Capacidade de liderança</li>
                                        <li>Sensibilidade e empatia</li>
                                        <li>Facilidade em lidar com ideias</li>
                                        <li>Grande poder de regeneração</li>
                                    </ul>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-primary mb-2 flex items-center"><Shield className="mr-2 h-4 w-4"/>Desafios e Lição de Vida</h3>
                                    <ul className="space-y-1 text-sm list-disc list-inside text-muted-foreground">
                                        <li>Evitar agir apenas pela emoção</li>
                                        <li>Encontrar equilíbrio nos relacionamentos</li>
                                        <li>Cultivar disciplina</li>
                                    </ul>
                                </div>
                             </div>
                              <Separator/>
                            <div>
                                <h3 className="font-semibold text-primary mb-2 flex items-center"><Wand2 className="mr-2 h-4 w-4"/>Conselho Espiritual</h3>
                                <p className="text-sm text-muted-foreground">Seu mapa mostra que você é chamada a unir coragem e acolhimento. A espiritualidade é um eixo central: rituais, meditação e expansão de consciência são caminhos para equilibrar sua energia de liderança com sua alma compassiva.</p>
                            </div>
                        </CardContent>
                    </Card>
                 </div>
            </div>
        </div>
      )}
    </div>
  );
}
