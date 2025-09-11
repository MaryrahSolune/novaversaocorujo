// src/app/(app)/mesa-real/page.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generateMesaRealInterpretation, type GenerateMesaRealInterpretationOutput } from '@/ai/flows/generate-mesareal-interpretation';
import { Loader2, Wand2, Sparkles, VenetianMask, Shuffle, Camera, CreditCard, ArrowLeft, RefreshCw, BookHeart } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { saveReading, type ReadingData, type MesaRealReadingData } from '@/services/readingService';
import { AdSlot } from '@/components/AdSlot';
import { FallingPetals } from '@/components/FallingPetals';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import Link from 'next/link';
import { deductCredit } from '@/services/creditService';
import { Skeleton } from '@/components/ui/skeleton';
import { CIGANO_CARDS, type CiganoCard } from '@/lib/cigano-constants';

const READING_COST = 5;

export interface MesaRealInterpretation {
  position: number;
  house: { name: string; description: string };
  card: { id: number; name: string };
  interpretation: string;
}

const houses = [
  { name: "O Cavaleiro", description: "A mente, pensamentos, como o consulente se apresenta." },
  { name: "O Trevo", description: "Obstáculos imediatos, sorte pequena." },
  { name: "O Navio", description: "Jornadas, saudades, mudanças lentas." },
  { name: "A Casa", description: "O lar, a família, a estrutura." },
  { name: "A Árvore", description: "Saúde, ancestralidade, crescimento." },
  { name: "As Nuvens", description: "Confusão, dúvidas, instabilidade." },
  { name: "A Serpente", description: "Traição, sabedoria, sexualidade." },
  { name: "O Caixão", description: "Fim de ciclo, transformação." },
  { name: "O Buquê", description: "Alegrias, presentes, beleza." },
  { name: "A Foice", description: "Cortes, decisões, colheita." },
  { name: "O Chicote", description: "Conflitos, repetição, disciplina." },
  { name: "Os Pássaros", description: "Comunicação, encontros, agitação." },
  { name: "A Criança", description: "Novos inícios, inocência, filhos." },
  { name: "A Raposa", description: "Trabalho, estratégia, armadilhas." },
  { name: "O Urso", description: "Força, poder, ciúmes, proteção." },
  { name: "A Estrela", description: "Destino, espiritualidade, sucesso." },
  { name: "A Cegonha", description: "Novidades, mudanças." },
  { name: "O Cão", description: "Amizade, lealdade." },
  { name: "A Torre", description: "Introspecção, isolamento, o eu." },
  { name: "O Jardim", description: "Vida social, público." },
  { name: "A Montanha", description: "Desafios, justiça." },
  { name: "Os Caminhos", description: "Escolhas, decisões." },
  { name: "Os Ratos", description: "Desgaste, perdas, estresse." },
  { name: "O Coração", description: "Amor, sentimentos." },
  { name: "O Anel", description: "Relacionamentos, parcerias." },
  { name: "Os Livros", description: "Segredos, estudos, conhecimento." },
  { name: "A Carta", description: "Notícias, comunicação." },
  { name: "O Homem", description: "O consulente (se homem) ou figura masculina." },
  { name: "A Mulher", description: "A consulente (se mulher) ou figura feminina." },
  { name: "Os Lírios", description: "Paz, maturidade, harmonia." },
  { name: "O Sol", description: "Sucesso, clareza, vitalidade." },
  { name: "A Lua", description: "Reconhecimento, emoções, intuição." },
  { name: "A Chave", description: "Soluções, respostas, sucesso." },
  { name: "Os Peixes", description: "Dinheiro, negócios, prosperidade." },
  { name: "A Âncora", description: "Estabilidade, segurança, trabalho." },
  { name: "A Cruz", description: "Vitória, fardo, destino, fé." }
];

export default function MesaRealPage() {
  const [query, setQuery] = useState('');
  const [interpretationResult, setInterpretationResult] = useState<GenerateMesaRealInterpretationOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { t } = useLanguage();
  const { currentUser, userCredits, creditsLoading, refreshCredits } = useAuth();

  const [shuffledCards, setShuffledCards] = useState<CiganoCard[]>([]);
  const [readingStarted, setReadingStarted] = useState(false);
  const [shuffleCount, setShuffleCount] = useState(0);

  const creditsBalance = userCredits?.balance ?? 0;
  const hasSufficientCredits = creditsBalance >= READING_COST;

  const handleShuffle = () => {
    if (isLoading || readingStarted) return;
    setShuffleCount(prev => prev + 1);
  };

  useEffect(() => {
    setShuffledCards([...CIGANO_CARDS].sort(() => Math.random() - 0.5));
  }, [shuffleCount]);

  const handleInterpretation = async () => {
    if (!query.trim()) {
      toast({ title: t('noQueryErrorTitle'), description: t('noQueryErrorDescription'), variant: 'destructive' });
      return;
    }
    if (!currentUser) {
      toast({ title: t('authErrorTitle'), description: t('mustBeLoggedInToRead'), variant: 'destructive' });
      return;
    }
    if (creditsLoading) return;

    if (!hasSufficientCredits) {
      toast({
        title: t('insufficientCreditsTitle'),
        description: t('insufficientCreditsDescription', { cost: READING_COST }),
        variant: "destructive",
        action: <Button asChild><Link href="/credits">{t('purchaseMoreCreditsButton')}</Link></Button>,
      });
      return;
    }

    setReadingStarted(true);
    setIsLoading(true);
    setInterpretationResult(null);
    setError(null);

    try {
      const deductionResult = await deductCredit(currentUser.uid, READING_COST);
      if (!deductionResult.success) {
        throw new Error(deductionResult.message || t('creditDeductionFailedError'));
      }
      await refreshCredits();

      const result = await generateMesaRealInterpretation({ 
        query, 
        shuffledCardIds: shuffledCards.map(c => c.id) 
      });
      setInterpretationResult(result);

      if (result) {
        const readingToSave: Omit<MesaRealReadingData, 'interpretationTimestamp'> = {
          type: 'mesa_real',
          query: query,
          shuffledCardIds: shuffledCards.map(c => c.id),
          interpretations: result.interpretations,
        };
        await saveReading(currentUser.uid, readingToSave);
      }
      
      toast({ title: t('interpretationReadyTitle'), description: t('interpretationReadyDescription') });

    } catch (err: any) {
      console.error('Error interpreting Mesa Real:', err);
      const errorMessage = err.message || t('errorGeneratingInterpretationDescription');
      setError(errorMessage);
      setReadingStarted(false); // Permite tentar novamente
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setQuery('');
    setInterpretationResult(null);
    setError(null);
    setIsLoading(false);
    setReadingStarted(false);
    handleShuffle();
  };
  
  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <Button asChild variant="outline" size="sm" className="mb-6">
        <Link href="/dashboard">
          <ArrowLeft className="mr-2 h-4 w-4" /> <span>{t('backToDashboardButton')}</span>
        </Link>
      </Button>

      {/* Main Form/Result Card */}
      <div className="max-w-4xl mx-auto animated-aurora-background rounded-xl mb-8">
        <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl">
          <CardHeader>
            <CardTitle className="text-3xl font-serif flex items-center">
              <VenetianMask className="h-8 w-8 mr-3 text-primary" />
              {t('mesaRealTitle')}
            </CardTitle>
            <CardDescription>
              {t('mesaRealDescription')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Card className="bg-destructive/80 border-destructive mb-4">
                <CardHeader><CardTitle className="text-destructive-foreground font-serif">{t('errorOccurredCardTitle')}</CardTitle></CardHeader>
                <CardContent><p className="text-destructive-foreground">{error}</p></CardContent>
              </Card>
            )}
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="query" className="text-lg">{t('yourQuestionLabel')}</Label>
                <Textarea
                  id="query"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Peço clareza sobre meu caminho espiritual e profissional para os próximos seis meses..."
                  rows={3}
                  className="resize-none"
                  disabled={isLoading || readingStarted}
                />
              </div>

              {/* Card Display Area */}
              <div className="bg-muted/30 p-4 rounded-lg border border-border/50">
                  <div className="grid grid-cols-9 gap-1 max-w-full mx-auto">
                      {shuffledCards.map((card, index) => (
                          <div key={card.id} className="aspect-[2/3] relative">
                               <Image
                                src={readingStarted && !isLoading ? card.image : '/img/capa.png'}
                                alt={readingStarted && !isLoading ? card.name : "Carta Cigana Virada"}
                                fill
                                sizes="(max-width: 768px) 10vw, 5vw"
                                className={cn(
                                    "object-cover rounded-sm transition-all duration-700 ease-in-out",
                                    readingStarted ? "animate-fade-in" : ""
                                )}
                                />
                          </div>
                      ))}
                  </div>
              </div>
              <div className="text-center text-sm font-semibold text-muted-foreground mt-4">
                {creditsLoading ? (
                  <Skeleton className="h-5 w-40 mx-auto" />
                ) : (
                  t('creditsAvailable', { count: creditsBalance })
                )}
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex-col sm:flex-row gap-2">
            <Button onClick={handleReset} variant="outline" className="w-full sm:w-auto">
                <RefreshCw className="mr-2 h-4 w-4" /> Nova Consulta
            </Button>
            <Button onClick={handleShuffle} variant="secondary" className="w-full sm:w-auto" disabled={isLoading || readingStarted}>
              <Shuffle className="mr-2 h-4 w-4" /> Embaralhar Novamente
            </Button>
            <Button onClick={handleInterpretation} className="w-full sm:flex-1 text-lg py-6" disabled={isLoading || readingStarted || creditsLoading || !query.trim() || !hasSufficientCredits}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Ver Interpretação (-{READING_COST} {t('creditsUnit')})
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Result Display */}
      {isLoading && (
          <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[300px] max-w-4xl mx-auto">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="font-semibold text-muted-foreground text-center">
              A Mestra Coruja está consultando a grande tapeçaria do destino...
            </p>
          </div>
      )}
      
      {interpretationResult && !isLoading && (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center">
                <p className="text-muted-foreground font-semibold">Para sua questão:</p>
                <p className="text-lg italic text-primary">"{query}"</p>
            </div>
            <div className="animated-aurora-background rounded-xl">
                 <Card className="shadow-2xl bg-gradient-to-br from-primary/20 via-transparent to-accent/20 backdrop-blur-md relative z-10">
                    <CardHeader>
                        <CardTitle className="text-2xl font-serif flex items-center">
                            <BookHeart className="h-7 w-7 mr-3 text-accent" />
                            Sua Leitura da Mesa Real
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {interpretationResult.interpretations.sort((a,b) => a.position - b.position).map(item => (
                          <div key={item.position} className="border-b border-border/50 pb-3 last:border-b-0">
                              <h4 className="font-bold text-primary text-lg">
                                  {`Casa ${item.position}: ${item.house.name} (${item.card.name})`}
                              </h4>
                              <p className="text-foreground/90 text-justify">{item.interpretation}</p>
                          </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {interpretationResult.imageUri && (
                     <Card className="shadow-2xl bg-gradient-to-br from-accent/20 via-transparent to-secondary/20 backdrop-blur-md relative z-10">
                         <CardHeader>
                             <CardTitle className="text-xl font-serif flex items-center">
                                 <Sparkles className="h-6 w-6 mr-3 text-primary" /> 
                                 Visão Artística da Tiragem
                             </CardTitle>
                         </CardHeader>
                         <CardContent className="flex justify-center">
                             <Image
                                 src={interpretationResult.imageUri}
                                 alt={"Imagem artística refletindo a tiragem"}
                                 data-ai-hint="spiritual guidance orixa blessing"
                                 width={512}
                                 height={512}
                                 className="rounded-lg shadow-lg object-contain"
                             />
                         </CardContent>
                     </Card>
                )}
                {interpretationResult.mandalaImageUri && (
                     <Card className="shadow-2xl bg-gradient-to-br from-accent/20 via-transparent to-secondary/20 backdrop-blur-md relative z-10">
                         <CardHeader>
                             <CardTitle className="text-xl font-serif flex items-center">
                                 <Sparkles className="h-6 w-6 mr-3 text-primary" /> 
                                 {t('yourVisualBlessingTitle')}
                             </CardTitle>
                         </CardHeader>
                         <CardContent className="flex justify-center">
                             <Image
                                 src={interpretationResult.mandalaImageUri}
                                 alt={t('summaryImageAlt')}
                                 data-ai-hint="spiritual guidance orixa blessing"
                                 width={512}
                                 height={512}
                                 className="rounded-lg shadow-lg object-contain"
                             />
                         </CardContent>
                     </Card>
                )}
            </div>
            
            <div className="max-w-2xl mx-auto pt-8">
                <AdSlot id="ad-mesa-real-bottom" />
            </div>
            <div className="relative mt-12 flex justify-center">
                <div className="relative z-10">
                 <Image
                    src="/img/rosa.gif"
                    alt="Animação Mística Decorativa de Fogueira"
                    data-ai-hint="mystical animation bonfire"
                    width={420}
                    height={420}
                    unoptimized={true}
                    className="rounded-lg shadow-lg"
                 />
                </div>
                 <div className="absolute inset-0 pointer-events-none">
                    <FallingPetals colorClass="text-red-400/80" shadowColor="#ef4444" />
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
