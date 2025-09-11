
// src/app/(app)/mesa-real/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2, Sparkles, VenetianMask, Shuffle, Camera, CreditCard, ArrowLeft, RefreshCw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { saveReading, type ReadingData, type MesaRealReadingData } from '@/services/readingService';
import { AdSlot } from '@/components/AdSlot';
import { FallingPetals } from '@/components/FallingPetals';
import { cn } from '@/lib/utils';
import { CIGANO_CARDS, type CiganoCard } from '@/lib/cigano-constants';
import { GRANDE_TOMO_CIGANO } from '@/lib/cigano-cards-data';
import { motion, AnimatePresence } from 'framer-motion';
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
import { generateMesaRealInterpretation } from '@/ai/flows/generate-mesareal-interpretation';

// Função para embaralhar o baralho (Fisher-Yates)
function shuffleDeck(): number[] {
  const deck = Array.from({ length: 36 }, (_, i) => i + 1);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export interface MesaRealInterpretation {
  position: number;
  house: CiganoCard;
  card: CiganoCard;
  interpretation: string;
}

// Updated output type to include the new image
export interface MesaRealOutput {
  interpretation: string;
  mandalaImageUri?: string;
  imageUri?: string; // New field for the artistic image
  interpretations: MesaRealInterpretation[];
}

const READING_COST = 3;

// Função para buscar as interpretações no banco de dados
async function getMesaRealInterpretations(shuffledCardIds: number[]): Promise<MesaRealInterpretation[]> {
  const results: MesaRealInterpretation[] = [];

  for (let i = 0; i < shuffledCardIds.length; i++) {
    const position = i + 1; // A Casa (de 1 a 36)
    const cardIdInHouse = shuffledCardIds[i]; // O ID da carta que caiu NAQUELA casa
    
    const houseCard = CIGANO_CARDS.find(c => c.id === position);
    const drawnCard = CIGANO_CARDS.find(c => c.id === cardIdInHouse);

    if (!houseCard || !drawnCard) {
      console.warn(`[Posição ${position}] Carta da casa ou carta sorteada não encontrada. Pulando.`);
      continue;
    }
    
    const cardData = GRANDE_TOMO_CIGANO[cardIdInHouse];
    
    let interpretationText: string;
    if (cardData && cardData.meanings && cardData.meanings.inHouse && cardData.meanings.inHouse[position]) {
        interpretationText = cardData.meanings.inHouse[position];
    } else {
         interpretationText = `A interpretação para a combinação da Casa ${houseCard.name} com a carta ${drawnCard.name} não foi encontrada.`;
    }
    results.push({
        position,
        house: houseCard,
        card: drawnCard,
        interpretation: interpretationText,
    });
  }
  return results;
}


export default function MesaRealPage() {
  const [query, setQuery] = useState<string>('');
  const [interpretationResult, setInterpretationResult] = useState<MesaRealOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [readingStarted, setReadingStarted] = useState(false);
  const { toast } = useToast();
  const { t } = useLanguage();
  const { currentUser, userCredits, creditsLoading, refreshCredits } = useAuth();
  const [shuffledCardIds, setShuffledCardIds] = useState<number[]>([]);
  const [isShuffling, setIsShuffling] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [visibleCardCount, setVisibleCardCount] = useState(0);


  useEffect(() => {
    // Pré-embaralha as cartas ao carregar a página
    setShuffledCardIds(shuffleDeck());
  }, []);

  useEffect(() => {
    if (readingStarted && visibleCardCount < 36) {
      const timer = setTimeout(() => {
        setVisibleCardCount(prevCount => prevCount + 1);
      }, 75); // Intervalo de 75ms para aparecer cada carta
      return () => clearTimeout(timer);
    }
  }, [readingStarted, visibleCardCount]);


  const handleStartReading = () => {
    if (!currentUser) {
      toast({ title: t('authErrorTitle'), description: t('mustBeLoggedInToRead'), variant: 'destructive' });
      return;
    }

    if (creditsLoading) return;

     if (!userCredits || userCredits.balance < READING_COST) {
        toast({
            title: t('insufficientCreditsTitle'),
            description: t('insufficientCreditsDescription', { cost: READING_COST }),
            variant: "destructive",
            action: <Button asChild><Link href="/credits">{t('purchaseMoreCreditsButton')}</Link></Button>,
        });
        return;
    }
    if (!query.trim()) {
      toast({ title: t('noQueryErrorTitle'), description: t('noQueryErrorDescription'), variant: 'destructive' });
      return;
    }
    setReadingStarted(true);
    setVisibleCardCount(1); // Inicia a animação
  };
  
  const handleShuffle = () => {
    setIsShuffling(true);
    setInterpretationResult(null);
    setError(null);
    setVisibleCardCount(0);
    setTimeout(() => {
        setShuffledCardIds(shuffleDeck());
        setIsShuffling(false);
        // Reinicia a animação de "virar" as cartas uma a uma
        const timer = setTimeout(() => {
            setVisibleCardCount(1);
        }, 100);
        return () => clearTimeout(timer);
    }, 1000);
  }

  const handleInterpretation = async () => {
    if (!currentUser) return;
    if (creditsLoading) return;

     if (!userCredits || userCredits.balance < READING_COST) {
        toast({
            title: t('insufficientCreditsTitle'),
            description: t('insufficientCreditsDescription', { cost: READING_COST }),
            variant: "destructive",
            action: <Button asChild><Link href="/credits">{t('purchaseMoreCreditsButton')}</Link></Button>,
        });
        setIsDialogOpen(false);
        return;
    }
    
    setIsLoading(true);
    setInterpretationResult(null);
    setError(null);
    
    try {
        const deductionResult = await deductCredit(currentUser.uid, READING_COST);
        if (!deductionResult.success) {
            toast({
                title: t('insufficientCreditsTitle'),
                description: deductionResult.message || t('creditDeductionFailedError'),
                variant: "destructive",
                action: <Button asChild><Link href="/credits">{t('purchaseMoreCreditsButton')}</Link></Button>,
            });
            setIsLoading(false);
            setIsDialogOpen(false);
            return;
        }
        await refreshCredits();

        // Generate AI interpretation (which now includes image prompts)
        const aiResult = await generateMesaRealInterpretation({ cardSpreadImage: '' }); // We don't use the image, but the flow requires it.
        const localInterpretations = await getMesaRealInterpretations(shuffledCardIds);

        const finalResult: MesaRealOutput = {
            ...aiResult,
            interpretations: localInterpretations,
        };

        setInterpretationResult(finalResult);
        
        const readingToSave: Omit<MesaRealReadingData, 'interpretationTimestamp'> = {
            type: 'mesa_real',
            query: query,
            shuffledCardIds: shuffledCardIds,
            interpretations: localInterpretations,
        };
        await saveReading(currentUser.uid, readingToSave);
        
        toast({ title: t('interpretationReadyTitle'), description: t('interpretationReadyDescription') });

    } catch (err: any) {
        console.error('Error interpreting Mesa Real:', err);
        const errorMessage = err.message || t('errorGeneratingInterpretationDescription');
        setError(errorMessage);
        toast({ title: t('errorGenericTitle'), description: errorMessage, variant: 'destructive' });
    } finally {
        setIsLoading(false);
        setIsDialogOpen(false);
    }
  };
  
  const handleReset = () => {
      setQuery('');
      setInterpretationResult(null);
      setError(null);
      setReadingStarted(false);
      setIsLoading(false);
      setVisibleCardCount(0);
      handleShuffle(); // Re-shuffle for a new reading
  }

  const renderCardInPosition = (position: number) => {
    const cardId = shuffledCardIds[position - 1];
    const card = CIGANO_CARDS.find(c => c.id === cardId);

    if (isShuffling || !card) {
        return <div className="aspect-[2/3] w-full bg-muted rounded-md animate-pulse"></div>;
    }
    
    return (
        <AnimatePresence>
         <motion.div
            className="w-full h-full"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3 }}
            layout
         >
            <Image
                src={card.image}
                alt={card.name}
                width={80}
                height={120}
                className="w-full h-auto object-cover rounded-md shadow-md"
            />
         </motion.div>
        </AnimatePresence>
    )
  }
  
  const creditsBalance = userCredits?.balance ?? 0;
  const hasSufficientCredits = creditsBalance >= READING_COST;

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <Button asChild variant="outline" size="sm" className="mb-6">
        <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" /> <span>{t('backToDashboardButton')}</span>
        </Link>
      </Button>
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
            {!readingStarted ? (
                    <form onSubmit={(e) => { e.preventDefault(); handleStartReading(); }}>
                        <CardContent>
                            <div className="space-y-2">
                                <Label htmlFor="query" className="text-lg">{t('yourQuestionLabel')}</Label>
                                <Textarea
                                    id="query"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Qual a mensagem da Mesa Real para o meu momento de vida?"
                                    rows={3}
                                    className="resize-none"
                                />
                            </div>
                             <div className="text-center text-sm font-semibold text-muted-foreground mt-4">
                                {creditsLoading ? (
                                    <Skeleton className="h-5 w-40 mx-auto" />
                                ) : (
                                    t('creditsAvailable', { count: creditsBalance })
                                )}
                            </div>
                        </CardContent>
                        <CardFooter>
                              <Button type="submit" className="w-full text-lg py-6" disabled={creditsLoading || !query.trim() || !hasSufficientCredits}>
                                <Wand2 className="mr-2 h-5 w-5" />
                                {t('startNewReadingButton')} (-{READING_COST} {t('creditsUnit')})
                            </Button>
                        </CardFooter>
                    </form>
                ) : (
                    <>
                        <CardContent>
                            <div className="text-center mb-6">
                                <p className="text-muted-foreground font-semibold">Sua questão:</p>
                                <p className="text-lg italic text-primary">"{query}"</p>
                            </div>
                            <div className="grid grid-cols-4 sm:grid-cols-9 gap-1 sm:gap-2 w-full">
                            {Array.from({ length: 36 }).map((_, index) => {
                                const position = index + 1;
                                const isVisible = index < visibleCardCount;
                                return (
                                    <div key={`slot-${position}`} className="aspect-[2/3] border border-primary/20 rounded-md flex items-center justify-center relative bg-muted/20">
                                    {isVisible && renderCardInPosition(position)}
                                    <div className="absolute -top-1 -right-1 text-[9px] font-bold bg-background/70 text-foreground rounded-full h-4 w-4 flex items-center justify-center">{position}</div>
                                    </div>
                                )
                            })}
                            </div>
                            <div className="text-center text-sm font-semibold text-muted-foreground mt-4">
                                {creditsLoading ? (
                                    <Skeleton className="h-5 w-40 mx-auto" />
                                ) : (
                                `Custo da leitura: ${READING_COST} créditos | Saldo atual: ${creditsBalance} ${t('creditsUnit')}`
                                )}
                            </div>
                        </CardContent>
                        <CardFooter className="flex-col sm:flex-row justify-center items-center gap-4">
                            <Button onClick={handleShuffle} variant="outline" disabled={isLoading || isShuffling}>
                                <Shuffle className="mr-2 h-4 w-4" /> Embaralhar Novamente
                            </Button>
                            <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                <AlertDialogTrigger asChild>
                                    <Button disabled={isLoading || isShuffling || creditsLoading || !hasSufficientCredits || visibleCardCount < 36}>
                                        <Sparkles className="mr-2 h-4 w-4" />
                                        Ver Interpretação
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>Confirmar Leitura da Mesa Real</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Esta ação usará {READING_COST} créditos. Você tem {creditsBalance} créditos. Deseja continuar?
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel disabled={isLoading}>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleInterpretation} disabled={isLoading}>
                                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Confirmar e Ler
                                    </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </CardFooter>
                    </>
                )}
            </Card>
        </div>
      
      {!readingStarted && (
          <div className="relative flex justify-center -mt-8">
              <div className="relative w-full max-w-xl h-auto pointer-events-none">
                <Image 
                  src="/img/rosa.gif" 
                  alt="Rosa Mística" 
                  width={480} 
                  height={480} 
                  unoptimized 
                  className={cn("w-full h-auto", "transform scale-80")} 
                  data-ai-hint="mystical rose animation"
                />
                <div className="absolute inset-0">
                    <FallingPetals colorClass="text-pink-400/80" shadowColor="#f472b6" />
                </div>
              </div>
          </div>
      )}


      {error && (
        <div className="max-w-4xl mx-auto mt-8 animated-aurora-background rounded-lg">
          <Card className="relative z-10 bg-destructive/80 dark:bg-destructive/70 backdrop-blur-md shadow-lg border-destructive">
            <CardHeader><CardTitle className="text-destructive-foreground font-serif">{t('errorOccurredCardTitle')}</CardTitle></CardHeader>
            <CardContent><p className="text-destructive-foreground">{error}</p></CardContent>
          </Card>
        </div>
      )}

      {interpretationResult && !isLoading && (
        <div className="space-y-6 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="lg:col-span-1">
              <Card className="shadow-2xl bg-gradient-to-br from-primary/20 via-transparent to-accent/20 backdrop-blur-md relative z-10 h-full">
                <CardHeader>
                  <CardTitle className="text-2xl font-serif flex items-center">
                    <VenetianMask className="h-7 w-7 mr-3 text-accent" />
                    Sua Leitura da Mesa Real
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 max-h-[80vh] overflow-y-auto">
                  {interpretationResult.interpretations.map(item => (
                    <div key={item.position} className="border-b border-border/50 pb-3 last:border-b-0">
                      <h3 className="font-bold text-primary">
                        {`Casa ${item.position} (${item.house.name}) + ${item.card.name}`}
                      </h3>
                      <p className="text-foreground/90">{item.interpretation}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-1">
              {interpretationResult.imageUri && (
                <div className="animated-aurora-background rounded-lg overflow-hidden shadow-lg sticky top-28">
                   <Image
                      src={interpretationResult.imageUri}
                      alt="Imagem artística refletindo a tiragem"
                      width={1024}
                      height={1024}
                      className="w-full h-auto object-contain relative z-10 bg-black/10"
                    />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {(isLoading || interpretationResult) && (
        <>
            <div className="text-center mt-8 space-y-4 sm:space-y-0 sm:flex sm:justify-center sm:gap-4">
                <Button onClick={handleReset} variant="outline" size="lg">
                    <RefreshCw className="mr-2 h-5 w-5" /> Fazer Nova Consulta
                </Button>
                <Button asChild size="lg">
                    <Link href="/dashboard">
                        <ArrowLeft className="mr-2 h-5 w-5" /> Voltar ao Painel
                    </Link>
                </Button>
            </div>
            <div className="max-w-2xl mx-auto mt-8">
                <AdSlot id="ad-mesa-real-bottom" />
            </div>
            <div className="mt-12 flex justify-center">
                 <Image
                    src="/img/fogueira.gif"
                    alt="Animação Mística Decorativa de Fogueira"
                    data-ai-hint="mystical animation bonfire"
                    width={420}
                    height={280}
                    unoptimized={true}
                    className="rounded-lg shadow-lg"
                 />
            </div>
        </>
      )}

    </div>
  );
}
