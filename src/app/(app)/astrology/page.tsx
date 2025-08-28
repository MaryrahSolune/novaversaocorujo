// src/app/(app)/astrology/page.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sun, Moon, Sparkles, Save, Edit, MapPin, Calendar, Clock, BookOpenText, Star, Shield, Wand2, Info, User, Atom, Heart, Bot, BrainCircuit, Waves, Wind, Mountain } from 'lucide-react';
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

// --- Dados de Mapa Natal Personalizados ---
const personalizedPlanetDataSets = [
    // Conjunto 0 (Ano terminado em 0)
    [
        { planet: "Sol", sign: "Capricórnio", description: "Energia estruturada, ambição", icon: <Sun className="h-5 w-5 text-yellow-500" /> },
        { planet: "Lua", sign: "Touro", description: "Emoções estáveis, busca por segurança", icon: <Moon className="h-5 w-5 text-slate-400" /> },
        { planet: "Ascendente", sign: "Virgem", description: "Analítico, perfeccionista, reservado", icon: <Star className="h-5 w-5 text-fuchsia-400" /> },
    ],
    // Conjunto 1 (Ano terminado em 1)
    [
        { planet: "Sol", sign: "Aquário", description: "Originalidade, idealismo", icon: <Sun className="h-5 w-5 text-yellow-500" /> },
        { planet: "Lua", sign: "Gêmeos", description: "Emoções comunicativas, curiosidade", icon: <Moon className="h-5 w-5 text-slate-400" /> },
        { planet: "Ascendente", sign: "Libra", description: "Diplomacia, busca por harmonia", icon: <Star className="h-5 w-5 text-fuchsia-400" /> },
    ],
    // Conjunto 2 (Ano terminado em 2)
     [
        { planet: "Sol", sign: "Áries", description: "Energia vital, identidade", icon: <Sun className="h-5 w-5 text-yellow-500" /> },
        { planet: "Lua", sign: "Leão", description: "Emoções intensas, expressivas", icon: <Moon className="h-5 w-5 text-slate-400" /> },
        { planet: "Ascendente", sign: "Câncer", description: "Sensibilidade, acolhimento, forte intuição", icon: <Star className="h-5 w-5 text-fuchsia-400" /> },
    ],
    // Conjunto 3 (Ano terminado em 3)
    [
        { planet: "Sol", sign: "Touro", description: "Determinação, apreço pela beleza", icon: <Sun className="h-5 w-5 text-yellow-500" /> },
        { planet: "Lua", sign: "Virgem", description: "Emoções práticas, necessidade de ordem", icon: <Moon className="h-5 w-5 text-slate-400" /> },
        { planet: "Ascendente", sign: "Escorpião", description: "Intensidade, magnetismo, mistério", icon: <Star className="h-5 w-5 text-fuchsia-400" /> },
    ],
    // Conjunto 4 (Ano terminado em 4)
    [
        { planet: "Sol", sign: "Gêmeos", description: "Comunicação, versatilidade", icon: <Sun className="h-5 w-5 text-yellow-500" /> },
        { planet: "Lua", sign: "Libra", description: "Emoções equilibradas, necessidade de parceria", icon: <Moon className="h-5 w-5 text-slate-400" /> },
        { planet: "Ascendente", sign: "Sagitário", description: "Otimismo, busca por conhecimento", icon: <Star className="h-5 w-5 text-fuchsia-400" /> },
    ],
    // Conjunto 5 (Ano terminado em 5)
    [
        { planet: "Sol", sign: "Câncer", description: "Sensibilidade, forte ligação com a família", icon: <Sun className="h-5 w-5 text-yellow-500" /> },
        { planet: "Lua", sign: "Escorpião", description: "Emoções profundas, intensidade", icon: <Moon className="h-5 w-5 text-slate-400" /> },
        { planet: "Ascendente", sign: "Capricórnio", description: "Seriedade, responsabilidade, ambição", icon: <Star className="h-5 w-5 text-fuchsia-400" /> },
    ],
    // Conjunto 6 (Ano terminado em 6)
    [
        { planet: "Sol", sign: "Leão", description: "Criatividade, nobreza, liderança", icon: <Sun className="h-5 w-5 text-yellow-500" /> },
        { planet: "Lua", sign: "Sagitário", description: "Emoções otimistas, necessidade de liberdade", icon: <Moon className="h-5 w-5 text-slate-400" /> },
        { planet: "Ascendente", sign: "Aquário", description: "Independência, originalidade", icon: <Star className="h-5 w-5 text-fuchsia-400" /> },
    ],
    // Conjunto 7 (Ano terminado em 7)
    [
        { planet: "Sol", sign: "Virgem", description: "Organização, atenção aos detalhes", icon: <Sun className="h-5 w-5 text-yellow-500" /> },
        { planet: "Lua", sign: "Capricórnio", description: "Emoções controladas, praticidade", icon: <Moon className="h-5 w-5 text-slate-400" /> },
        { planet: "Ascendente", sign: "Peixes", description: "Sensibilidade, compaixão, intuição artística", icon: <Star className="h-5 w-5 text-fuchsia-400" /> },
    ],
    // Conjunto 8 (Ano terminado em 8)
    [
        { planet: "Sol", sign: "Libra", description: "Busca por equilíbrio, justiça", icon: <Sun className="h-5 w-5 text-yellow-500" /> },
        { planet: "Lua", sign: "Aquário", description: "Emoções fraternas, necessidade de inovação", icon: <Moon className="h-5 w-5 text-slate-400" /> },
        { planet: "Ascendente", sign: "Áries", description: "Iniciativa, coragem, impulsividade", icon: <Star className="h-5 w-5 text-fuchsia-400" /> },
    ],
    // Conjunto 9 (Ano terminado em 9)
    [
        { planet: "Sol", sign: "Escorpião", description: "Intensidade, poder de transformação", icon: <Sun className="h-5 w-5 text-yellow-500" /> },
        { planet: "Lua", sign: "Peixes", description: "Emoções sonhadoras, empatia profunda", icon: <Moon className="h-5 w-5 text-slate-400" /> },
        { planet: "Ascendente", sign: "Touro", description: "Estabilidade, sensualidade, persistência", icon: <Star className="h-5 w-5 text-fuchsia-400" /> },
    ],
];

// --- Dados de Análise Técnica Personalizados ---
const personalizedAnalysisDataSets = [
    // Conjunto para dias 1, 11, 21, 31
    {
        summary: ["Sol em Leão passando pela Casa 5 (Criatividade)", "Lua em Touro formando trígono com Plutão natal", "Vênus em Gêmeos em oposição a Saturno natal"],
        influences: ["Momento de brilhar e expressar sua criatividade.", "Emoções intensas, mas com poder de transformação profunda.", "Relações podem passar por testes de realidade e responsabilidade."],
        suggestion: "Use sua criatividade para resolver problemas. Abrace transformações emocionais e seja claro em seus compromissos."
    },
    // Conjunto para dias 2, 12, 22
    {
        summary: ["Marte em Câncer na Casa 1 (Identidade)", "Júpiter em Peixes formando conjunção com Netuno natal", "Mercúrio em Libra em quadratura com seu Sol natal"],
        influences: ["Energia para defender seu espaço pessoal, mas cuidado com a reatividade.", "Expansão da espiritualidade, sonhos e intuição.", "Dificuldades na comunicação podem surgir; revise acordos."],
        suggestion: "Canalize sua energia para proteger seus projetos. Confie na sua intuição, mas tenha cuidado extra com a comunicação hoje."
    },
     // Conjunto para dias 3, 13, 23
    {
        summary: ["Sol em Touro passando pela sua Casa 2 (Finanças)", "Saturno em Aquário em trígono com seu Mercúrio natal", "Urano em Touro em conjunção com sua Vênus natal"],
        influences: ["Foco em segurança material e valores pessoais.", "Pensamento estruturado favorece planejamento de longo prazo.", "Mudanças súbitas e excitantes em relacionamentos ou gostos pessoais."],
        suggestion: "Excelente dia para organizar suas finanças. Mudanças inesperadas no amor podem ser positivas se você se adaptar."
    },
    // Conjunto para dias 4, 14, 24
    {
        summary: ["Sol em Virgem está passando pela sua Casa 7 (relacionamentos)", "A Lua em Sagitário forma uma quadratura com seu Vênus natal", "Marte em Gêmeos está em conjunção com seu Mercúrio natal"],
        influences: ["A Lua em quadratura com Vênus pode trazer desafios emocionais em relações.", "Marte conjunto a Mercúrio favorece conversas diretas, mas pode gerar discussões.", "O trânsito do Sol pela Casa 7 ilumina a área de parcerias e relacionamentos."],
        suggestion: "Procure equilibrar emoção e razão antes de tomar decisões importantes hoje. Boa fase para revisar contratos ou acordos existentes, mas evite iniciar novas discussões impulsivas."
    },
    // Conjunto para dias 5, 15, 25
    {
        summary: ["Lua em Escorpião na Casa 4 (Lar e Família)", "Vênus em Câncer em oposição a Plutão natal", "Júpiter em Áries em trígono com seu Sol natal"],
        influences: ["Emoções profundas relacionadas ao passado e à família.", "Relações de poder e intensidade nos relacionamentos.", "Confiança e otimismo em alta, favorecendo a autoexpressão."],
        suggestion: "Permita-se sentir e processar emoções familiares. Evite lutas de poder no amor. Aproveite a autoconfiança para iniciar projetos."
    },
    // Conjunto para dias 6, 16, 26
    {
        summary: ["Sol em Libra na Casa 9 (Filosofia e Viagens)", "Mercúrio retrógrado em Libra", "Marte em Touro em quadratura com seu Saturno natal"],
        influences: ["Busca por equilíbrio e justiça em suas crenças.", "Revisão de comunicações e acordos passados.", "Ações podem encontrar resistência ou frustração. Paciência é necessária."],
        suggestion: "É um bom momento para reavaliar suas metas de longo prazo. Evite assinar contratos importantes. Seja paciente com obstáculos."
    },
    // Conjunto para dias 7, 17, 27
    {
        summary: ["Vênus em Virgem na Casa 6 (Trabalho e Saúde)", "Sol em Leão em conjunção com seu Júpiter natal", "Lua em Aquário em quadratura com Urano natal"],
        influences: ["Desejo de harmonia e perfeição na rotina diária.", "Grande oportunidade de expansão e reconhecimento.", "Sentimentos de inquietação e desejo por liberdade emocional."],
        suggestion: "Foque em organizar sua rotina de trabalho. Aproveite a maré de sorte para se destacar. Dê a si mesmo espaço para respirar."
    },
    // Conjunto para dias 8, 18, 28
    {
        summary: ["Marte em Sagitário na Casa 11 (Amigos e Grupos)", "Saturno em Peixes em oposição ao seu Sol natal", "Mercúrio em Virgem em trígono com Plutão natal"],
        influences: ["Energia para interagir com grupos e lutar por causas sociais.", "Teste de realidade e maturidade em sua identidade.", "Comunicação profunda e investigativa, poder de persuasão."],
        suggestion: "Colabore com amigos em projetos. Encare responsabilidades com seriedade. Use sua comunicação para transformar situações."
    },
    // Conjunto para dias 9, 19, 29
    {
        summary: ["Júpiter em Touro na Casa 12 (Inconsciente)", "Lua em Gêmeos em quadratura com Netuno natal", "Sol em Câncer em trígono com sua Lua natal"],
        influences: ["Crescimento espiritual através da introspecção.", "Confusão entre lógica e intuição.", "Harmonia emocional e sensação de bem-estar interior."],
        suggestion: "Meditação e práticas espirituais são favorecidas. Cuidado com mal-entendidos. Confie em seus sentimentos hoje."
    },
    // Conjunto para dias 10, 20, 30
    {
        summary: ["Urano em Gêmeos na Casa 3 (Comunicação)", "Plutão em Aquário em conjunção com seu Ascendente", "Vênus em Leão em quadratura com Marte natal"],
        influences: ["Ideias inovadoras e repentinas. Comunicação original.", "Profunda transformação pessoal e na forma como se apresenta ao mundo.", "Tensão entre o desejo de prazer e a ação, pode gerar conflitos."],
        suggestion: "Anote suas ideias brilhantes. Esteja aberto a mudanças profundas em sua identidade. Evite reações impulsivas em relacionamentos."
    }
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
        setIsEditing(true); 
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

  const { personalizedPlanetData, personalizedAnalysisData } = useMemo(() => {
    if (!birthChart.birthDate) {
      // Se não houver data, use o dia atual para a análise e o primeiro conjunto para o mapa natal
      const dayOfMonth = new Date().getDate();
      const analysisIndex = (dayOfMonth - 1) % 10;
      return { 
        personalizedPlanetData: personalizedPlanetDataSets[0], 
        personalizedAnalysisData: personalizedAnalysisDataSets[analysisIndex] 
      };
    }
    
    // Lógica para Mapa Natal (baseado no ano de nascimento)
    const year = new Date(birthChart.birthDate).getFullYear();
    const planetIndex = isNaN(year) ? 0 : year % 10;

    // Lógica para Análise Técnica (baseado no dia do mês atual para simular mudança diária)
    const dayOfMonth = new Date().getDate();
    const analysisIndex = (dayOfMonth - 1) % 10;
    
    return { 
        personalizedPlanetData: personalizedPlanetDataSets[planetIndex],
        personalizedAnalysisData: personalizedAnalysisDataSets[analysisIndex]
    };
  }, [birthChart.birthDate]);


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
                    <h2 className="text-3xl font-serif text-foreground">Análise Astral para {birthChart.name}</h2>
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
                 <div className="lg:col-span-1 space-y-8">
                     <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle className="text-xl font-bold flex items-center">
                                <User className="mr-2 h-5 w-5 text-accent"/> Mapa Astral Natal
                            </CardTitle>
                            <CardDescription>Sua configuração planetária de nascimento.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-3">
                                {personalizedPlanetData.map(planet => (
                                    <li key={planet.planet} className="text-sm font-medium">
                                        <div className="flex justify-between items-center">
                                            <span className="text-muted-foreground flex items-center gap-2">{planet.icon}{planet.planet}</span>
                                            <span className="text-primary font-semibold">{planet.sign}</span>
                                        </div>
                                        <p className="text-xs text-muted-foreground/80 pl-7">{planet.description}</p>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>

                     <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle className="text-xl font-bold flex items-center">
                                <Sun className="mr-2 h-5 w-5 text-accent"/> Trânsitos de Hoje
                            </CardTitle>
                            <CardDescription>
                                As posições planetárias atuais. Cada signo possui 30 graus, e a posição de um planeta indica o quão avançado ele está em sua jornada por aquele signo.
                            </CardDescription>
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
                                                {transit.planet === 'Mercúrio' && <BrainCircuit className="mr-2 h-4 w-4 text-cyan-400" />}
                                                {transit.planet === 'Vênus' && <Heart className="mr-2 h-4 w-4 text-pink-400" />}
                                                {transit.planet === 'Marte' && <Bot className="mr-2 h-4 w-4 text-red-500" />}
                                                {transit.planet === 'Júpiter' && <Atom className="mr-2 h-4 w-4 text-purple-400" />}
                                                {transit.planet === 'Saturno' && <Shield className="mr-2 h-4 w-4 text-amber-600" />}
                                                {transit.planet === 'Urano' && <Wind className="mr-2 h-4 w-4 text-sky-400" />}
                                                {transit.planet === 'Netuno' && <Waves className="mr-2 h-4 w-4 text-blue-400" />}
                                                {transit.planet === 'Plutão' && <Mountain className="mr-2 h-4 w-4 text-gray-500" />}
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
                            <CardTitle className="text-xl font-bold flex items-center"><BookOpenText className="mr-2 h-5 w-5 text-accent"/>Análise Técnica</CardTitle>
                            <CardDescription>Esta é a interpretação de como os trânsitos atuais interagem com seu mapa natal. A combinação dessas energias molda as tendências do dia.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            
                            <div>
                                <h3 className="font-semibold text-primary mb-2">Resumo dos Trânsitos Atuais</h3>
                                <ul className="space-y-1 text-sm list-disc list-inside text-muted-foreground">
                                    {personalizedAnalysisData.summary.map((item, index) => <li key={index}>{item}</li>)}
                                </ul>
                            </div>
                            <Separator/>
                             <div>
                                <h3 className="font-semibold text-primary mb-2">Influências Gerais</h3>
                                <ul className="space-y-1 text-sm list-disc list-inside text-muted-foreground">
                                    {personalizedAnalysisData.influences.map((item, index) => <li key={index}>{item}</li>)}
                                </ul>
                            </div>
                             <Separator/>
                            <div>
                                <h3 className="font-semibold text-primary mb-2 flex items-center"><Info className="mr-2 h-4 w-4"/>Sugestão Prática</h3>
                                <p className="text-sm text-muted-foreground">{personalizedAnalysisData.suggestion}</p>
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
