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
import { Loader2, Sun, Moon, Sparkles, Save, Edit } from 'lucide-react';
import { updateUserProfile, type UserProfileData } from '@/services/userService';
import Image from 'next/image';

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
    birthLocation: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setBirthChart(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;

    // Validação simples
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
                        <CardTitle className="text-2xl font-bold">Seu Dashboard Astral</CardTitle>
                        <Button variant="outline" size="icon" onClick={() => setIsEditing(true)}>
                            <Edit className="h-4 w-4" />
                        </Button>
                    </div>
                    <CardDescription>Olá, {birthChart.name}! Aqui estão seus insights para hoje.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Placeholder for real-time chart */}
                  <div className="w-full aspect-square bg-black/20 rounded-full mx-auto max-w-sm flex items-center justify-center relative shadow-inner">
                     <Image src="/img/zodiaco.gif" layout="fill" alt="Roda do Zodíaco" className="rounded-full opacity-70" unoptimized/>
                     <div className="relative text-center z-10 p-4 bg-background/50 rounded-lg backdrop-blur-sm">
                        <h4 className="font-bold text-lg text-primary">Mapa em Processamento</h4>
                        <p className="text-sm text-muted-foreground">Em breve, a posição dos seus planetas aqui.</p>
                     </div>
                  </div>

                  {/* Placeholder for daily prediction */}
                  <Card className="bg-primary/10 border-primary/20">
                    <CardHeader className="flex flex-row items-center gap-4">
                      <Sun className="h-8 w-8 text-yellow-400" />
                      <div>
                        <CardTitle className="text-primary">Sua Mensagem do Dia</CardTitle>
                        <CardDescription className="font-semibold">24 de Julho de 2024</CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-foreground/90">
                        Hoje, com a Lua em Gêmeos e Marte em Peixes, sua energia estará mais comunicativa e sensível. É um ótimo dia para expressar suas ideias com gentileza e empatia. Evite tomar decisões impulsivas baseadas em emoções passageiras.
                        <br/><br/>
                        <strong>✨ Dica do dia:</strong> respire fundo antes de falar algo importante. Sua intuição está afiada, confie nela.
                      </p>
                    </CardContent>
                  </Card>
                </CardContent>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
