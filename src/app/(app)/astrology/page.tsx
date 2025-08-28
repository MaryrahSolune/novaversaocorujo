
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
        { planet: "Sol", sign: "Capricórnio", description: "energia estruturada, ambição" },
        { planet: "Lua", sign: "Touro", description: "emoções estáveis, busca por segurança" },
        { planet: "Ascendente", sign: "Virgem", description: "analítico, perfeccionista, reservado" },
        { planet: "Mercúrio", sign: "Sagitário", description: "comunicação direta, busca por verdades" },
        { planet: "Vênus", sign: "Aquário", description: "amor à liberdade, relações não convencionais" },
        { planet: "Marte", sign: "Libra", description: "ação diplomática, dificuldade em decidir" },
    ],
    // Conjunto 1 (Ano terminado em 1)
    [
        { planet: "Sol", sign: "Aquário", description: "originalidade, idealismo" },
        { planet: "Lua", sign: "Gêmeos", description: "emoções comunicativas, curiosidade" },
        { planet: "Ascendente", sign: "Libra", description: "diplomacia, busca por harmonia" },
        { planet: "Mercúrio", sign: "Capricórnio", description: "pensamento prático, comunicação séria" },
        { planet: "Vênus", sign: "Peixes", description: "amor romântico, compaixão" },
        { planet: "Marte", sign: "Escorpião", description: "ação intensa, poder de transformação" },
    ],
    // Conjunto 2 (Ano terminado em 2)
     [
        { planet: "Sol", sign: "Áries", description: "energia vital, identidade" },
        { planet: "Lua", sign: "Leão", description: "emoções intensas, expressivas" },
        { planet: "Ascendente", sign: "Câncer", description: "sensibilidade, acolhimento, forte intuição" },
        { planet: "Mercúrio", sign: "Touro", description: "comunicação prática, consistência" },
        { planet: "Vênus", sign: "Gêmeos", description: "amor pela troca intelectual, diálogo" },
        { planet: "Marte", sign: "Câncer", description: "ação protetora, movida pelas emoções" },
    ],
    // Conjunto 3 (Ano terminado em 3)
    [
        { planet: "Sol", sign: "Touro", description: "determinação, apreço pela beleza" },
        { planet: "Lua", sign: "Virgem", description: "emoções práticas, necessidade de ordem" },
        { planet: "Ascendente", sign: "Escorpião", description: "intensidade, magnetismo, mistério" },
        { planet: "Mercúrio", sign: "Gêmeos", description: "mente ágil, comunicação versátil" },
        { planet: "Vênus", sign: "Câncer", description: "afeto protetor, amor ao lar" },
        { planet: "Marte", sign: "Leão", description: "ação criativa, liderança" },
    ],
    // Conjunto 4 (Ano terminado em 4)
    [
        { planet: "Sol", sign: "Gêmeos", description: "comunicação, versatilidade" },
        { planet: "Lua", sign: "Libra", description: "emoções equilibradas, necessidade de parceria" },
        { planet: "Ascendente", sign: "Sagitário", description: "otimismo, busca por conhecimento" },
        { planet: "Mercúrio", sign: "Câncer", description: "comunicação sensível, memória" },
        { planet: "Vênus", sign: "Leão", description: "amor expressivo, generosidade" },
        { planet: "Marte", sign: "Virgem", description: "ação metódica, perfeccionismo" },
    ],
    // Conjunto 5 (Ano terminado em 5)
    [
        { planet: "Sol", sign: "Câncer", description: "sensibilidade, forte ligação com a família" },
        { planet: "Lua", sign: "Escorpião", description: "emoções profundas, intensidade" },
        { planet: "Ascendente", sign: "Capricórnio", description: "seriedade, responsabilidade, ambição" },
        { planet: "Mercúrio", sign: "Leão", description: "comunicação dramática, liderança" },
        { planet: "Vênus", sign: "Virgem", description: "amor prático, atenção aos detalhes" },
        { planet: "Marte", sign: "Libra", description: "ação justa, busca por equilíbrio" },
    ],
    // Conjunto 6 (Ano terminado em 6)
    [
        { planet: "Sol", sign: "Leão", description: "criatividade, nobreza, liderança" },
        { planet: "Lua", sign: "Sagitário", description: "emoções otimistas, necessidade de liberdade" },
        { planet: "Ascendente", sign: "Aquário", description: "independência, originalidade" },
        { planet: "Mercúrio", sign: "Virgem", description: "mente analítica, comunicação precisa" },
        { planet: "Vênus", sign: "Libra", description: "amor pela harmonia, diplomacia" },
        { planet: "Marte", sign: "Escorpião", description: "ação estratégica, intensidade" },
    ],
    // Conjunto 7 (Ano terminado em 7)
    [
        { planet: "Sol", sign: "Virgem", description: "organização, atenção aos detalhes" },
        { planet: "Lua", sign: "Capricórnio", description: "emoções controladas, praticidade" },
        { planet: "Ascendente", sign: "Peixes", description: "sensibilidade, compaixão, intuição artística" },
        { planet: "Mercúrio", sign: "Libra", description: "comunicação diplomática, busca por justiça" },
        { planet: "Vênus", sign: "Escorpião", description: "amor intenso, paixão transformadora" },
        { planet: "Marte", sign: "Sagitário", description: "ação expansiva, busca por aventura" },
    ],
    // Conjunto 8 (Ano terminado em 8)
    [
        { planet: "Sol", sign: "Libra", description: "busca por equilíbrio, justiça" },
        { planet: "Lua", sign: "Aquário", description: "emoções fraternas, necessidade de inovação" },
        { planet: "Ascendente", sign: "Áries", description: "iniciativa, coragem, impulsividade" },
        { planet: "Mercúrio", sign: "Escorpião", description: "comunicação profunda, investigativa" },
        { planet: "Vênus", sign: "Sagitário", description: "amor à liberdade, otimismo nos relacionamentos" },
        { planet: "Marte", sign: "Capricórnio", description: "ação ambiciosa, disciplina" },
    ],
    // Conjunto 9 (Ano terminado em 9)
    [
        { planet: "Sol", sign: "Escorpião", description: "intensidade, poder de transformação" },
        { planet: "Lua", sign: "Peixes", description: "emoções sonhadoras, empatia profunda" },
        { planet: "Ascendente", sign: "Touro", description: "estabilidade, sensualidade, persistência" },
        { planet: "Mercúrio", sign: "Sagitário", description: "comunicação filosófica, busca por sentido" },
        { planet: "Vênus", sign: "Capricórnio", description: "amor sério, lealdade" },
        { planet: "Marte", sign: "Aquário", description: "ação original, mental" },
    ],
];

// --- Dados de Análise Técnica Personalizados ---
const personalizedAnalysisDataSets = [
    // Conjunto 0 (Ano terminado em 0) - Corresponde a Sol em Capricórnio, etc.
    {
        summary: "Você é uma pessoa de ação e disciplina (Sol em Capricórnio), mas com uma necessidade de se expressar com segurança e estabilidade (Lua em Touro). Sua vida é marcada por uma busca constante por resultados concretos, sem perder a atenção aos detalhes (Ascendente em Virgem).",
        talents: ["Capacidade de planejamento a longo prazo.", "Resiliência e paciência para construir.", "Habilidade para organizar e aperfeiçoar."],
        challenges: ["Evitar o pessimismo e a rigidez excessiva.", "Aprender a lidar com o inesperado.", "Equilibrar o trabalho com o prazer."],
        advice: "Sua jornada espiritual envolve encontrar a beleza na ordem e no trabalho bem-feito. A natureza e rituais que conectam com a terra são fontes de poder para você."
    },
    // Conjunto 1 (Ano terminado em 1) - Corresponde a Sol em Aquário, etc.
    {
        summary: "Você possui uma mente original e voltada para o futuro (Sol em Aquário), com emoções que precisam de estímulo intelectual e variedade (Lua em Gêmeos). Sua forma de se apresentar ao mundo é através da diplomacia e da busca por harmonia (Ascendente em Libra).",
        talents: ["Inovação e pensamento progressista.", "Grande habilidade de comunicação e socialização.", "Senso de justiça e capacidade de mediar conflitos."],
        challenges: ["Evitar a dispersão de energia em muitas ideias.", "Lidar com a profundidade das emoções.", "Tomar decisões firmes sem temer desagradar."],
        advice: "Seu caminho espiritual é o da conexão humana e da troca de ideias. Meditações em grupo e o estudo de filosofias diversas podem equilibrar sua necessidade de liberdade com seu anseio por conexão."
    },
    // Conjunto 2 (Ano terminado em 2) - Corresponde a Sol em Áries, etc.
    {
        summary: "Você é uma pessoa de ação e intensidade (Sol em Áries), mas com profunda sensibilidade e intuição (Ascendente em Câncer). Sua vida é marcada por uma necessidade de se afirmar no mundo com coragem, mas sem perder o lado acolhedor e protetor.",
        talents: ["Capacidade de liderança (Sol em Áries + Lua em Leão).", "Sensibilidade e empatia (Ascendente Câncer).", "Facilidade em lidar com ideias e comunicação (Vênus em Gêmeos)."],
        challenges: ["Evitar agir apenas pela emoção (Marte em Câncer).", "Encontrar equilíbrio entre independência e relacionamentos.", "Cultivar disciplina para sustentar a energia criativa e espiritual."],
        advice: "Seu mapa mostra que você é chamada a unir coragem e acolhimento. A espiritualidade é um eixo central: rituais, meditação e expansão de consciência são caminhos para equilibrar sua energia."
    },
    // Conjunto 3 (Ano terminado em 3) - Corresponde a Sol em Touro, etc.
    {
        summary: "Sua essência é estável e aprecia a segurança (Sol em Touro), com uma necessidade emocional de ordem e praticidade (Lua em Virgem). Você se apresenta ao mundo de forma intensa e magnética (Ascendente em Escorpião).",
        talents: ["Determinação e persistência para realizar.", "Capacidade de analisar e organizar.", "Profundidade emocional e poder de transformação."],
        challenges: ["Lidar com a teimosia e a resistência à mudança.", "Evitar o criticismo excessivo (consigo e com os outros).", "Aprender a confiar e a não controlar tudo."],
        advice: "Seu caminho envolve transformar o mundo material através de uma profunda conexão espiritual. Práticas que unem corpo e alma, como yoga ou tantra, são muito benéficas."
    },
    // Conjunto 4 (Ano terminado em 4) - Corresponde a Sol em Gêmeos, etc.
    {
        summary: "Sua identidade é multifacetada e comunicativa (Sol em Gêmeos), com uma alma que busca o equilíbrio e a beleza nas relações (Lua em Libra). Você se lança no mundo com otimismo e sede de aventura (Ascendente em Sagitário).",
        talents: ["Grande versatilidade e capacidade de aprendizado.", "Sociabilidade e charme natural.", "Visão ampla e busca por significado."],
        challenges: ["Manter o foco e a profundidade em um único tema.", "Superar a indecisão e o medo de conflitos.", "Evitar a impulsividade e o excesso de otimismo."],
        advice: "Sua jornada espiritual é a da 'mente superior'. O estudo, as viagens e a filosofia são seus portais para o divino. Conectar-se com diferentes culturas expande sua alma."
    },
    // Conjunto 5 (Ano terminado em 5) - Corresponde a Sol em Câncer, etc.
    {
        summary: "Você é uma pessoa profundamente sensível e ligada às suas raízes (Sol em Câncer), com emoções poderosas e transformadoras (Lua em Escorpião). Sua abordagem da vida é prática, ambiciosa e responsável (Ascendente em Capricórnio).",
        talents: ["Intuição e capacidade de nutrir os outros.", "Força emocional e resiliência.", "Habilidade para construir e administrar com eficiência."],
        challenges: ["Superar apegos ao passado e mágoas.", "Não se deixar consumir por emoções intensas.", "Equilibrar a vida profissional com as necessidades emocionais."],
        advice: "Seu caminho é o do 'curador poderoso'. Você tem a capacidade de transformar a dor em sabedoria, tanto para si quanto para os outros. Terapias de regressão ou constelação familiar podem ser muito reveladoras."
    },
    // Conjunto 6 (Ano terminado em 6) - Corresponde a Sol em Leão, etc.
    {
        summary: "Sua essência é criativa, expressiva e nobre (Sol em Leão), com um espírito aventureiro e otimista (Lua em Sagitário). Você se apresenta ao mundo de forma original e com um forte desejo de liberdade (Ascendente em Aquário).",
        talents: ["Liderança natural e grande carisma.", "Fé na vida e capacidade de inspirar.", "Mente inovadora e visão humanitária."],
        challenges: ["Lidar com o orgulho e a necessidade de aplauso.", "Manter o compromisso quando o entusiasmo inicial passa.", "Conciliar a necessidade de ser único com a de pertencer a um grupo."],
        advice: "Sua jornada é a do 'líder visionário'. Você está aqui para inspirar os outros a sonhar mais alto. Causas sociais e projetos criativos que beneficiem a comunidade são seu campo de realização espiritual."
    },
    // Conjunto 7 (Ano terminado em 7) - Corresponde a Sol em Virgem, etc.
    {
        summary: "Sua identidade é construída sobre a ordem, o serviço e o aperfeiçoamento (Sol em Virgem), com uma base emocional que preza pela responsabilidade (Lua em Capricórnio). Você se conecta com o mundo através de uma imensa compaixão e sensibilidade (Ascendente em Peixes).",
        talents: ["Capacidade de análise e atenção aos detalhes.", "Disciplina e confiabilidade.", "Empatia, intuição e talento artístico."],
        challenges: ["Superar o perfeccionismo e a autocrítica.", "Evitar a rigidez e o controle emocional.", "Aprender a colocar limites saudáveis para não se 'dissolver' nos problemas alheios."],
        advice: "Seu caminho é o do 'serviço sagrado'. Você tem o dom de curar através do trabalho prático e da compaixão. Terapias energéticas, arte e voluntariado são canais para sua alma."
    },
    // Conjunto 8 (Ano terminado em 8) - Corresponde a Sol em Libra, etc.
    {
        summary: "Você busca harmonia e justiça em todas as suas relações (Sol em Libra), com uma mente aberta e fraterna (Lua em Aquário). Sua primeira reação ao mundo é de coragem e iniciativa (Ascendente em Áries).",
        talents: ["Diplomacia e grande senso estético.", "Visão social e capacidade de inovar em grupos.", "Pioneirismo e energia para começar projetos."],
        challenges: ["Superar a indecisão e a dependência da aprovação alheia.", "Conciliar a necessidade de liberdade com a de parceria.", "Controlar a impulsividade e a impaciência."],
        advice: "Sua jornada é a de ser uma 'ponte entre mundos'. Você está aqui para trazer novas ideias para as relações humanas. Projetos que envolvam arte, justiça social e tecnologia são seu campo de expressão."
    },
    // Conjunto 9 (Ano terminado em 9)
    [
        { planet: "Sol", sign: "Escorpião", description: "intensidade, poder de transformação" },
        { planet: "Lua", sign: "Peixes", description: "emoções sonhadoras, empatia profunda" },
        { planet: "Ascendente", sign: "Touro", description: "estabilidade, sensualidade, persistência" },
        { planet: "Mercúrio", sign: "Sagitário", description: "comunicação filosófica, busca por sentido" },
        { planet: "Vênus", sign: "Capricórnio", description: "amor sério, lealdade" },
        { planet: "Marte", sign: "Aquário", description: "ação original, mental" },
    ],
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
      const defaultIndex = new Date().getFullYear() % 10;
      return { 
        personalizedPlanetData: personalizedPlanetDataSets[defaultIndex], 
        personalizedAnalysisData: personalizedAnalysisDataSets[defaultIndex] 
      };
    }
    
    const year = new Date(birthChart.birthDate).getFullYear();
    const dataIndex = isNaN(year) ? 0 : year % 10;
    
    return { 
        personalizedPlanetData: personalizedPlanetDataSets[dataIndex],
        personalizedAnalysisData: personalizedAnalysisDataSets[dataIndex]
    };
  }, [birthChart.birthDate]);

  // Efeito para gerar a imagem astral quando os dados personalizados estiverem prontos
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
        } catch (error) {
          console.error("Error generating astral image:", error);
          // Não mostra toast de erro para não poluir, mas registra no console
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
                 </div>
            </div>

            {/* Nova Seção de Interpretação Personalizada */}
             <div className="animated-aurora-background rounded-xl">
                <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold font-serif flex items-center gap-3 text-primary">
                            <Diamond className="h-6 w-6"/> Interpretação do seu Mapa
                        </CardTitle>
                        <CardDescription>Uma análise da sua configuração astrológica natal.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h3 className="text-lg font-semibold text-accent mb-3">✦ Configuração Planetária (aproximada)</h3>
                            <ul className="space-y-2 text-sm text-foreground/90">
                                {personalizedPlanetData.map(p => (
                                    <li key={p.planet}>
                                        <span className="font-bold">{p.planet}:</span> {p.sign} (
                                        <span className="italic text-muted-foreground">{p.description}</span>)
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <Separator />
                        <div>
                            <h3 className="text-lg font-semibold text-accent mb-3">✦ Interpretação</h3>
                            <div className="space-y-4 text-sm text-foreground/90">
                                <div>
                                    <h4 className="font-bold mb-1">Mensagem geral:</h4>
                                    <p className="italic text-muted-foreground">{personalizedAnalysisData.summary}</p>
                                </div>
                                <div>
                                    <h4 className="font-bold mb-1">Talentos e Pontos Fortes:</h4>
                                    <ul className="list-disc list-inside space-y-1">
                                        {personalizedAnalysisData.talents.map((item, index) => <li key={index} className="text-muted-foreground">{item}</li>)}
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-bold mb-1">Desafios e Lição de Vida:</h4>
                                     <ul className="list-disc list-inside space-y-1">
                                        {personalizedAnalysisData.challenges.map((item, index) => <li key={index} className="text-muted-foreground">{item}</li>)}
                                    </ul>
                                </div>
                                 <div>
                                    <h4 className="font-bold mb-1">Conselho Espiritual:</h4>
                                    <p className="italic text-muted-foreground">{personalizedAnalysisData.advice}</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
             </div>


        </div>
      )}
    </div>
  );
}

