// src/app/(app)/buzios/page.tsx
'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { interpretBuziosReading, type InterpretBuziosReadingOutput } from '@/ai/flows/interpret-buzios-reading';
import { Loader2, Wand2, Sparkles, RefreshCw, CreditCard, Shell, Dices } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { saveReading } from '@/services/readingService';
import { deductCredit } from '@/services/creditService';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { AdSlot } from '@/components/AdSlot';
import { Separator } from '@/components/ui/separator';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';


const READING_COST = 3;

interface Buzio {
    id: number;
    isOpen: boolean;
    position: {
        x: number;
        y: number;
        rotate: number;
    };
}

const generateBuzios = (): Buzio[] => {
    return Array.from({ length: 16 }, (_, i) => ({
        id: i,
        isOpen: Math.random() > 0.5,
        position: {
            x: Math.random() * 200 - 100, // from -100 to 100
            y: Math.random() * 200 - 100,
            rotate: Math.random() * 360,
        },
    }));
};


export default function BuziosPage() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<InterpretBuziosReadingOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [readingStarted, setReadingStarted] = useState(false);
  
  const [buzios, setBuzios] = useState<Buzio[]>([]);
  const [isCasting, setIsCasting] = useState(false);
  
  const { toast } = useToast();
  const { t } = useLanguage();
  const { currentUser, userCredits, creditsLoading, refreshCredits } = useAuth();
  
  const creditsBalance = userCredits?.balance ?? 0;
  const hasSufficientCredits = creditsBalance >= READING_COST;

  const handleStartReading = async () => {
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
    setIsCasting(true);
    setBuzios(generateBuzios());

    setTimeout(async () => {
        setIsCasting(false);
        setIsLoading(true);
        setResult(null);
        setError(null);
        
        try {
            const deductionResult = await deductCredit(currentUser.uid, READING_COST);
            if (!deductionResult.success) {
              throw new Error(deductionResult.message || t('creditDeductionFailedError'));
            }
            await refreshCredits();

            const buziosResult = await interpretBuziosReading({ query });
            setResult(buziosResult);

            // This would be where you save the reading if you had a BuziosReadingData type
            // const readingToSave: Omit<ReadingData, 'interpretationTimestamp'> = {
            //     type: 'buzios',
            //     // ... fill with relevant data from buziosResult
            // };
            // await saveReading(currentUser.uid, readingToSave);

            toast({ title: "Tiragem Realizada!", description: "Os búzios revelaram sua mensagem." });

        } catch (err: any) {
            console.error("Error in Búzios reading process:", err);
            const errorMessage = err.message || t('errorGeneratingInterpretationDescription');
            setError(errorMessage);
            toast({ title: t('errorGenericTitle'), description: errorMessage, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    }, 2500); // Animation duration
  };

  const handleReset = () => {
    setQuery('');
    setResult(null);
    setError(null);
    setIsLoading(false);
    setReadingStarted(false);
    setIsCasting(false);
    setBuzios([]);
  };

  if (result || error) {
    return (
      <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-2xl space-y-8">
        <div className="animated-aurora-background rounded-xl">
          <Card className="shadow-2xl bg-gradient-to-br from-primary/20 via-transparent to-accent/20 backdrop-blur-md relative z-10 p-6">
            <CardHeader className="text-center p-0 mb-6">
              <Shell className="h-10 w-10 mx-auto text-primary mb-3" />
              <CardTitle className="text-3xl font-serif">A Mensagem dos Búzios</CardTitle>
              <CardDescription>Para sua questão: <span className="italic text-primary">"{query}"</span></CardDescription>
            </CardHeader>

            {error ? (
                 <Card className="bg-destructive/80 border-destructive">
                    <CardHeader><CardTitle className="text-destructive-foreground font-serif">{t('errorOccurredCardTitle')}</CardTitle></CardHeader>
                    <CardContent><p className="text-destructive-foreground">{error}</p></CardContent>
                </Card>
            ) : result && (
                <CardContent className="space-y-6">
                  <div className="text-center bg-card/50 p-4 rounded-lg">
                    <p className="text-muted-foreground font-semibold">Odu Principal Revelado:</p>
                    <p className="text-2xl font-bold text-accent font-serif">{result.mainOdu}</p>
                    {result.complementaryOdus.length > 0 && (
                        <>
                            <p className="text-muted-foreground font-semibold mt-2">Com o conselho de:</p>
                            <p className="text-lg font-semibold text-accent/90">{result.complementaryOdus.join(', ')}</p>
                        </>
                    )}
                  </div>

                  {result.imageUri && (
                      <div className="animated-aurora-background rounded-lg overflow-hidden shadow-lg">
                          <Image
                              src={result.imageUri}
                              alt="Imagem mística representando a tiragem de búzios"
                              data-ai-hint="orixa energy spiritual art"
                              width={512}
                              height={512}
                              className="w-full h-auto object-contain relative z-10 bg-black/10"
                          />
                      </div>
                  )}
                  
                  <div className="prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify space-y-4">
                      <h3 className="text-xl font-bold font-serif text-primary">Interpretação do Odu Principal</h3>
                      <p>{result.interpretation}</p>
                      
                      {result.complementaryInterpretation && (
                        <>
                          <Separator className="my-4 bg-primary/30" />
                          <h3 className="text-xl font-bold font-serif text-primary">Conselho dos Odus Complementares</h3>
                          <p>{result.complementaryInterpretation}</p>
                        </>
                      )}

                      <Separator className="my-4 bg-primary/30" />
                      <h3 className="text-xl font-bold font-serif text-primary">Mensagem Final dos Orixás</h3>
                      <blockquote className="border-l-4 border-accent pl-4 italic">
                        {result.finalMessage}
                      </blockquote>
                  </div>
                </CardContent>
            )}
            
            <CardFooter>
              <Button onClick={handleReset} variant="outline" size="lg" className="w-full">
                <RefreshCw className="mr-2 h-5 w-5" /> Fazer Nova Consulta
              </Button>
            </CardFooter>
          </Card>
        </div>
         <div className="max-w-2xl mx-auto mt-8">
            <AdSlot id="ad-buzios-bottom" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <AnimatePresence mode="wait">
        {!readingStarted ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <div className="max-w-2xl mx-auto animated-aurora-background rounded-xl mb-8">
                <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl">
                    <form onSubmit={(e) => { e.preventDefault(); handleStartReading(); }}>
                        <CardHeader>
                            <CardTitle className="text-3xl font-serif flex items-center">
                                <Shell className="h-8 w-8 mr-3 text-primary" />
                                Oráculo de Búzios
                            </CardTitle>
                            <CardDescription>
                                Concentre-se, faça sua pergunta ao sagrado e receba a orientação dos Orixás.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="query" className="text-lg">{t('yourQuestionLabel')}</Label>
                                <Textarea
                                    id="query"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Peço aos Orixás um conselho sobre meu caminho profissional..."
                                    rows={4}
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
                            <Button 
                                type="submit"
                                className="w-full text-lg py-6" 
                                disabled={isLoading || isCasting || creditsLoading || !query.trim() || !hasSufficientCredits || readingStarted}
                            >
                                <Dices className="mr-2 h-5 w-5" />
                                Jogar Búzios (-{READING_COST} créditos)
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
             <div className="mt-12 flex justify-center">
                <Image 
                    src="/img/buzios.gif" 
                    alt="Animação de búzios caindo" 
                    width={500} 
                    height={500} 
                    unoptimized 
                    className="rounded-lg"
                    data-ai-hint="cowrie shells falling animation"
                />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="casting"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="max-w-2xl mx-auto animated-aurora-background rounded-xl mb-8">
                <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl">
                     <CardContent className="p-6">
                        <div className="text-center mb-6">
                           <p className="text-muted-foreground font-semibold">Sua questão:</p>
                           <p className="text-lg italic text-primary">"{query}"</p>
                        </div>
                        
                        <div 
                            className="relative w-full h-[300px] flex items-center justify-center bg-center bg-cover rounded-full"
                            style={{backgroundImage: "url('/img/cesta-de-palha.png')"}}
                            data-ai-hint="straw basket texture"
                        >
                          <AnimatePresence>
                            {isCasting && buzios.map((buzio) => (
                             <motion.div
                                  key={buzio.id}
                                  className="absolute"
                                  initial={{ x: 0, y: 0, rotate: 0, opacity: 0 }}
                                  animate={{ 
                                      x: buzio.position.x, 
                                      y: buzio.position.y,
                                      rotate: buzio.position.rotate,
                                      opacity: 1
                                  }}
                                  transition={{
                                      type: 'spring',
                                      stiffness: 50,
                                      damping: 10,
                                      delay: Math.random() * 0.5,
                                  }}
                              >
                                  <Image
                                      src={buzio.isOpen ? "/img/buzio-aberto.png" : "/img/buzio-fechado.png"}
                                      alt={buzio.isOpen ? "Búzio Aberto" : "Búzio Fechado"}
                                      width={40}
                                      height={40}
                                      className="drop-shadow-lg"
                                      data-ai-hint="cowrie shell"
                                  />
                              </motion.div>
                           ))}
                         </AnimatePresence>
                         {isLoading && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30 rounded-full">
                                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                <p className="text-primary-foreground font-semibold mt-2">Interpretando o Axé...</p>
                            </div>
                         )}
                       </div>
                    </CardContent>
                </Card>
            </div>
             <div className="mt-12 flex justify-center">
                <Image
                    src="/img/maos coraçao.gif"
                    alt="Animação de mãos formando um coração"
                    data-ai-hint="hands forming heart animation"
                    width={500}
                    height={500}
                    unoptimized
                    className="rounded-lg"
                />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
