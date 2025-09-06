
// src/app/(app)/i-ching/page.tsx
'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { interpretIChingReading, type InterpretIChingReadingOutput } from '@/ai/flows/interpret-i-ching-reading';
import { I_CHING_HEXAGRAMS, getHexagramByLines, type Hexagram, type ChangingLine } from '@/services/iChingService';
import { Loader2, Wand2, BookOpenText, Sparkles, RefreshCw, Dices, CreditCard, BookCopy, RotateCcw, ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { saveReading, type IChingReadingData } from '@/services/readingService';
import { deductCredit } from '@/services/creditService';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { AdSlot } from '@/components/AdSlot';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const READING_COST = 3;

// --- Sub-componentes para a Interface ---

// Componente para renderizar uma única linha do hexagrama
const HexagramLine = ({ isYang, isChanging }: { isYang: boolean; isChanging: boolean }) => {
  const lineBaseClass = "h-2 rounded-full";
  const changingStyle = isChanging ? "bg-accent" : "bg-primary-foreground";
  
  return (
    <div className="flex items-center justify-center gap-2 h-4 group">
      {isYang ? (
        <div className={cn(lineBaseClass, "w-24", changingStyle)}></div>
      ) : (
        <div className="flex w-24 justify-between">
          <div className={cn(lineBaseClass, "w-10", changingStyle)}></div>
          <div className={cn(lineBaseClass, "w-10", changingStyle)}></div>
        </div>
      )}
      {isChanging && <Sparkles className="h-4 w-4 text-accent animate-subtle-pulse" />}
    </div>
  );
};

// Componente para a moeda que gira
const Coin = ({ side, isSpinning }: { side: 'YIN' | 'YANG' | null, isSpinning: boolean }) => (
    <div className="w-32 h-32" style={{ perspective: '1000px' }}>
         <motion.div
            className="relative w-full h-full"
            style={{ transformStyle: 'preserve-3d' }}
            animate={{ rotateY: isSpinning ? 1800 : (side === 'YANG' ? 0 : 180) }}
            transition={{ duration: isSpinning ? 2 : 0.8, ease: 'easeInOut' }}
        >
            {/* Face YANG (Amarela/Vermelha) */}
            <div className={cn("absolute w-full h-full rounded-full flex items-center justify-center bg-gradient-to-br from-yellow-500 to-red-600 shadow-lg border-2 border-yellow-300", side === null && "opacity-0")} style={{ backfaceVisibility: 'hidden' }}>
                <span className="font-celtic text-3xl font-bold text-white tracking-wider">YANG</span>
            </div>
            {/* Face YIN (Azul) */}
            <div className={cn("absolute w-full h-full rounded-full flex items-center justify-center bg-gradient-to-br from-blue-700 to-indigo-900 shadow-lg border-2 border-blue-400", side === null && "opacity-0")} style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }}>
                <span className="font-celtic text-3xl font-bold text-white tracking-wider">YIN</span>
            </div>
             {/* Face Neutra (Inicial) */}
             {side === null && !isSpinning && (
                <div className="absolute w-full h-full rounded-full flex items-center justify-center bg-gradient-to-br from-primary/20 via-primary/10 to-primary/20 shadow-lg border-2 border-primary/30">
                     <Dices className="h-16 w-16 text-primary/50" />
                </div>
            )}
        </motion.div>
    </div>
);


export default function IChingPage() {
  const [query, setQuery] = useState('');
  const [lines, setLines] = useState<(7 | 8 | 6 | 9)[]>([]); // 7,9=Yang; 6,8=Yin. 6,9=Changing
  const [lastCoinValue, setLastCoinValue] = useState<'YIN' | 'YANG' | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [readingStarted, setReadingStarted] = useState(false);
  
  const [result, setResult] = useState<InterpretIChingReadingOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { toast } = useToast();
  const { t } = useLanguage();
  const { currentUser, userCredits, creditsLoading, refreshCredits } = useAuth();
  
  const creditsBalance = userCredits?.balance ?? 0;
  const hasSufficientCredits = creditsBalance >= READING_COST;

  const hexagramInfo = useMemo(() => {
    if (lines.length < 6) return null;
    return getHexagramByLines([...lines].reverse());
  }, [lines]);

  // Efeito para disparar a interpretação quando as 6 linhas são lançadas
  useEffect(() => {
    const interpret = async () => {
      if (lines.length === 6 && !isLoading && !result) {
        setIsLoading(true);
        setError(null);
        
        const hexagramData = getHexagramByLines([...lines].reverse());
        if (!hexagramData.hexagram) {
            setError(t('errorGeneratingInterpretationDescription'));
            setIsLoading(false);
            return;
        }

        try {
          if (!currentUser) throw new Error(t('mustBeLoggedInToRead'));
          
          const deductionResult = await deductCredit(currentUser.uid, READING_COST);
          if (!deductionResult.success) {
            throw new Error(deductionResult.message || t('creditDeductionFailedError'));
          }
          await refreshCredits();

          const iChingResult = await interpretIChingReading({ query, hexagram: hexagramData.hexagram, changingLines: hexagramData.changingLines });
          setResult(iChingResult);
          
          const readingToSave: Omit<IChingReadingData, 'interpretationTimestamp'> = {
            type: 'i-ching',
            query,
            hexagram: hexagramData.hexagram,
            futureHexagram: hexagramData.futureHexagram,
            changingLines: hexagramData.changingLines,
            interpretation: iChingResult.interpretation,
            advice: iChingResult.advice,
            changingLinesInterpretation: iChingResult.changingLinesInterpretation,
            imageUri: iChingResult.imageUri,
            meditationVerse: iChingResult.meditationVerse,
          };
          await saveReading(currentUser.uid, readingToSave);
          toast({ title: t('interpretationReadyTitle'), description: t('interpretationReadyDescription') });

        } catch (err: any) {
          console.error('Error in I Ching reading process:', err);
          const errorMessage = err.message || t('errorGeneratingInterpretationDescription');
          setError(errorMessage);
          toast({ title: t('errorGenericTitle'), description: errorMessage, variant: 'destructive' });
        } finally {
          setIsLoading(false);
        }
      }
    };
    if (readingStarted) {
      interpret();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, isLoading, result, readingStarted]);

  const handleCastCoin = () => {
    if (lines.length >= 6 || isSpinning || isLoading) return;

    setIsSpinning(true);
    // Simula 3 moedas, usando o tempo para aumentar a aleatoriedade
    let heads = 0;
    for (let i = 0; i < 3; i++) {
        // Combina Math.random com o timestamp para uma semente mais única
        if ((Math.random() * Date.now()) % 2 < 1) heads++;
    }
    const tails = 3 - heads;
    const value = (heads * 2) + (tails * 3) as (6 | 7 | 8 | 9);

    setTimeout(() => {
        setLines(prev => [...prev, value]);
        setLastCoinValue(value === 7 || value === 9 ? 'YANG' : 'YIN');
        setIsSpinning(false);
    }, 2000); // Duração da animação
  };

  const handleStartReading = () => {
    if (!currentUser) {
        toast({ title: t('authErrorTitle'), description: t('mustBeLoggedInToRead'), variant: 'destructive' });
        return;
    }
     if (!query.trim()) {
      toast({ title: t('noQueryErrorTitle'), description: t('noQueryErrorDescription'), variant: 'destructive' });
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
  };

  const handleReset = () => {
    setQuery('');
    setLines([]);
    setLastCoinValue(null);
    setResult(null);
    setError(null);
    setIsLoading(false);
    setIsSpinning(false);
    setReadingStarted(false);
  };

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
                        <BookCopy className="h-8 w-8 mr-3 text-primary" />
                        Oráculo I Ching
                    </CardTitle>
                    <CardDescription>
                        Consulte o antigo Livro das Mutações para obter sabedoria e orientação para sua jornada.
                    </CardDescription>
                </CardHeader>
                
                <AnimatePresence mode="wait">
                    {!readingStarted ? (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <form onSubmit={(e) => { e.preventDefault(); handleStartReading(); }}>
                                <CardContent className="space-y-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="query" className="text-lg">Sua Consulta</Label>
                                        <Textarea
                                            id="query"
                                            value={query}
                                            onChange={(e) => setQuery(e.target.value)}
                                            placeholder="Qual conselho o I Ching tem para o meu momento profissional?"
                                            rows={3}
                                            className="resize-none"
                                        />
                                    </div>
                                    <div className="text-center text-sm font-semibold text-muted-foreground">
                                        {creditsLoading ? (
                                            <Skeleton className="h-5 w-40 mx-auto" />
                                        ) : (
                                            t('creditsAvailable', { count: creditsBalance })
                                        )}
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button type="submit" className="w-full text-lg py-6" disabled={creditsLoading || !query.trim() || !hasSufficientCredits}>
                                        <Dices className="mr-2 h-5 w-5" />
                                        Iniciar Leitura (-{READING_COST} {t('creditsUnit')})
                                    </Button>
                                </CardFooter>
                            </form>
                        </motion.div>
                    ) : (
                      <motion.div
                          key="reading"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.5 }}
                      >
                          <CardContent className="space-y-8">
                               <div className="text-center">
                                  <p className="text-muted-foreground font-semibold">Sua questão:</p>
                                  <p className="text-lg italic text-primary">"{query}"</p>
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                                  {/* Moeda */}
                                  <div className="md:col-span-1 flex flex-col items-center justify-center gap-4">
                                      <Coin side={lastCoinValue} isSpinning={isSpinning} />
                                      <Button onClick={handleCastCoin} disabled={isSpinning || lines.length >= 6 || isLoading}>
                                          {isSpinning ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Dices className="mr-2 h-4 w-4" />}
                                          {lines.length >= 6 ? 'Hexagrama Completo' : `Lançar Moeda (${lines.length + 1}/6)`}
                                      </Button>
                                  </div>
                                  
                                  {/* Hexagramas */}
                                  <div className="md:col-span-2 flex justify-center items-center gap-8">
                                    <div className='flex flex-col items-center'>
                                      <h3 className="font-semibold text-muted-foreground mb-2">Presente</h3>
                                      <div className="flex flex-col-reverse items-center gap-2 p-4 rounded-lg bg-primary/10">
                                        {Array.from({ length: 6 }).map((_, index) => (
                                            <AnimatePresence key={index}>
                                                {index < lines.length && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: -20 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0 }}
                                                    >
                                                        <HexagramLine 
                                                            isYang={lines[index] === 7 || lines[index] === 9}
                                                            isChanging={lines[index] === 6 || lines[index] === 9}
                                                        />
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        ))}
                                      </div>
                                    </div>
                                    {hexagramInfo?.futureHexagram && (
                                       <div className='flex flex-col items-center'>
                                          <h3 className="font-semibold text-muted-foreground mb-2">Futuro</h3>
                                          <div className="flex flex-col-reverse items-center gap-2 p-4 rounded-lg bg-accent/10">
                                            {hexagramInfo.futureHexagram.lines.map((line, index) => (
                                                <HexagramLine key={`future-${index}`} isYang={line === 1} isChanging={false} />
                                            ))}
                                          </div>
                                      </div>
                                    )}
                                  </div>
                              </div>

                              {(isLoading && lines.length === 6) && (
                                  <div className="flex flex-col items-center justify-center text-center p-8 space-y-4">
                                      <Loader2 className="h-12 w-12 text-primary animate-spin" />
                                      <p className="font-semibold text-muted-foreground">O Livro das Mutações está se revelando...</p>
                                  </div>
                              )}

                              {error && (
                                  <Card className="bg-destructive/80 border-destructive">
                                      <CardHeader><CardTitle className="text-destructive-foreground font-serif">{t('errorOccurredCardTitle')}</CardTitle></CardHeader>
                                      <CardContent><p className="text-destructive-foreground">{error}</p></CardContent>
                                  </Card>
                              )}

                              {result && !isLoading && (
                                  <div className="space-y-6 pt-6">
                                      <div className="text-center">
                                          <h2 className="text-2xl font-bold font-serif">{hexagramInfo?.hexagram.number}. {hexagramInfo?.hexagram.name_portuguese} {hexagramInfo?.hexagram.symbol}</h2>
                                          {hexagramInfo?.futureHexagram && (
                                              <p className="text-muted-foreground font-semibold">Muda para: {hexagramInfo.futureHexagram.number}. {hexagramInfo.futureHexagram.name_portuguese} {hexagramInfo.futureHexagram.symbol}</p>
                                          )}
                                      </div>
                                      <div className="prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify space-y-4">
                                          <h3 className="text-xl font-bold font-serif text-accent flex items-center">
                                              <BookOpenText className="mr-2 h-5 w-5"/> Mensagem Geral
                                          </h3>
                                          <p>{result.interpretation}</p>
                                          <h3 className="text-xl font-bold font-serif text-accent flex items-center">
                                              <Wand2 className="mr-2 h-5 w-5"/> Conselho Espiritual/Prático
                                          </h3>
                                          <p>{result.advice}</p>

                                          {result.changingLinesInterpretation && (
                                              <>
                                                  <h3 className="text-xl font-bold font-serif text-accent flex items-center">
                                                      <Sparkles className="mr-2 h-5 w-5"/> Linhas Mutáveis
                                                  </h3>
                                                  <p>{result.changingLinesInterpretation}</p>
                                              </>
                                          )}
                                      </div>
                                      {result.imageUri && (
                                          <div className="my-6">
                                              <h3 className="text-xl font-bold font-serif mb-3 text-accent flex items-center">
                                                  <Sparkles className="mr-2 h-5 w-5"/> Visão do Oráculo
                                              </h3>
                                              <div className="animated-aurora-background rounded-lg overflow-hidden shadow-lg">
                                                  <Image
                                                      src={result.imageUri}
                                                      alt="Imagem mística representando a leitura do I Ching"
                                                      data-ai-hint="chinese silk painting landscape wisdom"
                                                      width={512}
                                                      height={512}
                                                      className="w-full h-auto object-contain relative z-10 bg-black/10"
                                                  />
                                              </div>
                                              {result.meditationVerse && (
                                                <blockquote className="mt-4 text-center italic text-lg text-foreground/90 border-l-4 border-accent bg-muted/20 p-4 rounded-r-lg">
                                                  {result.meditationVerse}
                                                </blockquote>
                                              )}
                                          </div>
                                      )}
                                  </div>
                              )}
                              
                              <div className="text-center pt-6 space-y-4 sm:space-y-0 sm:flex sm:justify-center sm:gap-4">
                                  <Button onClick={handleReset} variant="outline" size="lg">
                                      <RefreshCw className="mr-2 h-5 w-5" /> Fazer Nova Consulta
                                  </Button>
                                   <Button asChild size="lg">
                                        <Link href="/dashboard">
                                            <ArrowLeft className="mr-2 h-5 w-5" /> Voltar ao Painel
                                        </Link>
                                    </Button>
                              </div>
                          </CardContent>
                      </motion.div>
                    )}
                </AnimatePresence>
            </Card>
        </div>
        
        {!readingStarted && (
            <div className="mt-12 flex justify-center">
                <Image 
                    src="/img/yag.gif" 
                    alt="Yin Yang GIF" 
                    width={500} 
                    height={500} 
                    unoptimized 
                    className="rounded-lg"
                    data-ai-hint="yin yang animation"
                />
            </div>
        )}

        {(readingStarted || result || error) && (
            <div className="mt-12 flex flex-col items-center justify-center text-center space-y-8">
              <Image
                  src="/img/maos coraçao.gif"
                  alt="Animação de mãos formando um coração"
                  data-ai-hint="hands forming heart animation"
                  width={500}
                  height={500}
                  unoptimized
                  className="rounded-lg"
              />
              <div className="w-full max-w-2xl">
                <AdSlot id="ad-iching-bottom" />
              </div>
            </div>
        )}
    </div>
  );
}
