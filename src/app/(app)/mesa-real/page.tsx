// src/app/(app)/mesa-real/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2, Sparkles, VenetianMask, Shuffle, Camera } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { saveReading, type ReadingData, type MesaRealReadingData } from '@/services/readingService';
import { AdSlot } from '@/components/AdSlot';
import { FallingPetals } from '@/components/FallingPetals';
import { cn } from '@/lib/utils';
import { CIGANO_CARDS, type CiganoCard } from '@/lib/cigano-constants';
import { motion, AnimatePresence } from 'framer-motion';
import { get, ref } from 'firebase/database';
import { rtdb } from '@/lib/firebase';
import { deductCredit } from '@/services/creditService';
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

// Função para buscar as interpretações no banco de dados
async function getMesaRealInterpretations(shuffledCardIds: number[]): Promise<MesaRealInterpretation[]> {
  const db = rtdb;
  const results: MesaRealInterpretation[] = [];

  for (let i = 0; i < shuffledCardIds.length; i++) {
    const position = i + 1; // Casa de 1 a 36
    const cardId = shuffledCardIds[i]; // ID da carta que caiu na casa
    
    // A carta que representa a casa é baseada na posição
    const houseCard = CIGANO_CARDS.find(c => c.id === position);
    // A carta que foi sorteada para aquela posição
    const drawnCard = CIGANO_CARDS.find(c => c.id === cardId);

    if (!houseCard || !drawnCard) continue;

    // A chave para a interpretação é o ID da CASA (position).
    // Dentro dela, buscamos a interpretação para a CARTA que caiu (cardId).
    const interpretationRef = ref(db, `cigano-cards/${houseCard.id}/meanings/inHouse/${cardId}`);
    
    try {
        const snapshot = await get(interpretationRef);
        let interpretationText = `Interpretação para a combinação da Casa ${houseCard.name} com a carta ${drawnCard.name} não foi encontrada.`;
        if (snapshot.exists()) {
            interpretationText = snapshot.val();
        }
        results.push({
            position,
            house: houseCard,
            card: drawnCard,
            interpretation: interpretationText,
        });

    } catch (error) {
        console.error(`Erro ao buscar interpretação para casa ${position} com carta ${cardId}:`, error);
         results.push({
            position,
            house: houseCard,
            card: drawnCard,
            interpretation: `Erro ao carregar interpretação.`
        });
    }
  }
  return results;
}


export default function MesaRealPage() {
  const [query, setQuery] = useState<string>('');
  const [interpretationResult, setInterpretationResult] = useState<MesaRealInterpretation[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [readingStarted, setReadingStarted] = useState(false);
  const { toast } = useToast();
  const { t } = useLanguage();
  const { currentUser, userCredits, refreshCredits } = useAuth();
  const [shuffledCardIds, setShuffledCardIds] = useState<number[]>([]);
  const [isShuffling, setIsShuffling] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);


  useEffect(() => {
    // Pré-embaralha as cartas ao carregar a página
    setShuffledCardIds(shuffleDeck());
  }, []);


  const handleStartReading = () => {
    if (!currentUser) {
      toast({ title: t('authErrorTitle'), description: t('mustBeLoggedInToRead'), variant: 'destructive' });
      return;
    }
    // if ((userCredits?.balance ?? 0) < 1) {
    //     toast({ title: t('insufficientCreditsTitle'), description: t('insufficientCreditsDescription'), variant: 'destructive' });
    //     return;
    // }
    if (!query.trim()) {
      toast({ title: t('noQueryErrorTitle'), description: t('noQueryErrorDescription'), variant: 'destructive' });
      return;
    }
    setIsDialogOpen(true);
  };
  
  const handleShuffle = () => {
    setIsShuffling(true);
    setInterpretationResult(null);
    setError(null);
    setTimeout(() => {
        setShuffledCardIds(shuffleDeck());
        setIsShuffling(false);
    }, 1000);
  }

  const handleInterpretation = async () => {
    if (!currentUser) return;

    setIsDialogOpen(false);
    
    // if ((userCredits?.balance ?? 0) < 1) {
    //     toast({ title: t('insufficientCreditsTitle'), description: t('insufficientCreditsDescription'), variant: 'destructive' });
    //     return;
    // }

    setIsLoading(true);
    setInterpretationResult(null);
    setError(null);
    
    try {
        // const creditResult = await deductCredit(currentUser.uid, 1);
        // if (!creditResult.success) {
        //     setError(creditResult.message || t('creditDeductionFailedError'));
        //     toast({ title: t('errorGenericTitle'), description: creditResult.message || t('creditDeductionFailedError'), variant: 'destructive' });
        //     setIsLoading(false);
        //     return;
        // }
        // refreshCredits();

        const results = await getMesaRealInterpretations(shuffledCardIds);
        setInterpretationResult(results);
        setReadingStarted(true);
        
        const readingToSave: Omit<MesaRealReadingData, 'interpretationTimestamp'> = {
            type: 'mesa_real',
            query: query,
            shuffledCardIds: shuffledCardIds,
            interpretations: results,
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
    }
  };
  
  const handleReset = () => {
      setQuery('');
      setInterpretationResult(null);
      setError(null);
      setReadingStarted(false);
      setIsLoading(false);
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

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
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
                        </CardContent>
                        <CardFooter>
                              <Button type="submit" className="w-full text-lg py-6" disabled={!query.trim()}>
                                <Wand2 className="mr-2 h-5 w-5" />
                                Iniciar Leitura
                            </Button>
                        </CardFooter>
                    </form>
                ) : (
                    <CardContent>
                         <div className="text-center mb-6">
                            <p className="text-muted-foreground font-semibold">Sua questão:</p>
                            <p className="text-lg italic text-primary">"{query}"</p>
                        </div>
                        <div className="grid grid-cols-9 gap-1 sm:gap-2 w-full">
                         {Array.from({ length: 36 }).map((_, index) => {
                            const position = index + 1;
                            return (
                                <div key={`slot-${position}`} className="aspect-[2/3] border border-primary/20 rounded-md flex items-center justify-center relative bg-muted/20">
                                   {renderCardInPosition(position)}
                                   <div className="absolute -top-1 -right-1 text-[9px] font-bold bg-background/70 text-foreground rounded-full h-4 w-4 flex items-center justify-center">{position}</div>
                                </div>
                            )
                         })}
                        </div>
                        <div className="flex justify-center gap-4 mt-6">
                            <Button onClick={handleShuffle} variant="outline" disabled={isLoading || isShuffling}>
                                <Shuffle className="mr-2 h-4 w-4" /> Embaralhar Novamente
                            </Button>
                             <AlertDialogTrigger asChild>
                                <Button disabled={isLoading || isShuffling}>
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                    Ver Interpretação
                                </Button>
                             </AlertDialogTrigger>
                        </div>
                    </CardContent>
                )}
            </Card>
        </div>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Leitura da Mesa Real</AlertDialogTitle>
            <AlertDialogDescription>
                Isso usará 1 crédito do seu saldo. Você tem {userCredits?.balance ?? 0} créditos. Deseja continuar?
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleInterpretation}>Continuar</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {!readingStarted && (
          <div className="relative flex justify-center -mt-8">
              <div className="relative w-full max-w-xl h-auto">
                <img src="/img/rosa.gif" alt="Rosa Mística" className={cn("w-full h-auto", "transform scale-80")} />
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <FallingPetals />
                </div>
              </div>
          </div>
      )}


      {error && (
        <div className="max-w-2xl mx-auto mt-8 animated-aurora-background rounded-lg">
          <Card className="relative z-10 bg-destructive/80 dark:bg-destructive/70 backdrop-blur-md shadow-lg border-destructive">
            <CardHeader><CardTitle className="text-destructive-foreground font-serif">{t('errorOccurredCardTitle')}</CardTitle></CardHeader>
            <CardContent><p className="text-destructive-foreground">{error}</p></CardContent>
          </Card>
        </div>
      )}

      {interpretationResult && !isLoading && (
        <div className="space-y-6 mt-8">
            <div className="max-w-2xl mx-auto animated-aurora-background rounded-lg">
                <Card className="shadow-2xl bg-gradient-to-br from-primary/20 via-transparent to-accent/20 backdrop-blur-md relative z-10">
                    <CardHeader>
                        <CardTitle className="text-2xl font-serif flex items-center">
                            <VenetianMask className="h-7 w-7 mr-3 text-accent" />
                            Sua Leitura da Mesa Real
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {interpretationResult.map(item => (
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
        </div>
      )}

      {(isLoading || interpretationResult) && (
        <>
            <div className="text-center mt-8">
                <Button onClick={handleReset} variant="outline" size="lg">Fazer Nova Consulta</Button>
                <div className="max-w-2xl mx-auto mt-8">
                    <AdSlot id="ad-mesa-real-bottom" />
                </div>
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
