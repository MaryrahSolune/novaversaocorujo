
'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { interpretIChingReading, type InterpretIChingReadingOutput } from '@/ai/flows/interpret-i-ching-reading';
import { getRandomHexagramWithChangingLines, getHexagramByNumber, type Hexagram, type ChangingLine } from '@/services/iChingService';
import { Loader2, Wand2, BookOpenText, Sparkles, RefreshCw, Dices, CreditCard, BookCopy } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { saveReading, type ReadingData } from '@/services/readingService';
import { deductCredit } from '@/services/creditService';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { AdSlot } from '@/components/AdSlot';

const READING_COST = 2;

// Helper component to render a single hexagram line
const HexagramLine = ({ isYang, isChanging }: { isYang: boolean; isChanging: boolean }) => {
  const lineClass = "h-2 w-24 rounded-full";
  const changingStyle = isChanging ? "bg-accent" : "bg-primary-foreground";
  return (
    <div className="flex items-center justify-center gap-2 h-4">
      {isYang ? (
        <div className={`${lineClass} ${changingStyle}`}></div>
      ) : (
        <>
          <div className={`${lineClass} w-10 ${changingStyle}`}></div>
          <div className={`${lineClass} w-10 ${changingStyle}`}></div>
        </>
      )}
      {isChanging && <Sparkles className="h-4 w-4 text-accent animate-subtle-pulse" />}
    </div>
  );
};


export default function IChingPage() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<InterpretIChingReadingOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [readingStarted, setReadingStarted] = useState(false);
  const [castHexagram, setCastHexagram] = useState<Hexagram | null>(null);
  const [changingLines, setChangingLines] = useState<ChangingLine[]>([]);
  const [futureHexagram, setFutureHexagram] = useState<Hexagram | null>(null);
  
  const { toast } = useToast();
  const { t } = useLanguage();
  const { currentUser, userCredits, creditsLoading, refreshCredits } = useAuth();
  
  const handleCastCoins = async () => {
    if (!currentUser) {
      toast({ title: t('authErrorTitle'), description: t('mustBeLoggedInToRead'), variant: 'destructive' });
      return;
    }
     if (!query.trim()) {
      toast({ title: "Consulta Vazia", description: "Por favor, insira sua pergunta ou o tema da sua consulta.", variant: 'destructive' });
      return;
    }
     if (!hasSufficientCredits) {
        toast({
            title: t('insufficientCreditsTitle'),
            description: t('insufficientCreditsDescription', { cost: READING_COST }),
            variant: "destructive",
            action: <Button asChild><Link href="/credits">{t('purchaseMoreCreditsButton')}</Link></Button>,
        });
        return;
    }
    
    setIsLoading(true);
    setReadingStarted(true);
    setResult(null);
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
            setReadingStarted(false);
            return;
        }
        await refreshCredits();

        const { hexagram, futureHexagram, changingLines: newChangingLines } = await getRandomHexagramWithChangingLines();
        setCastHexagram(hexagram);
        setFutureHexagram(futureHexagram);
        setChangingLines(newChangingLines);
        
        const iChingResult = await interpretIChingReading({ query, hexagram, changingLines: newChangingLines });
        setResult(iChingResult);
        
        // TODO: Save to RTDB
    } catch (err: any) {
         console.error('Error interpreting I Ching reading:', err);
         const errorMessage = err.message || t('errorGeneratingInterpretationDescription');
         setError(errorMessage);
    } finally {
        setIsLoading(false);
    }

  };

  const handleReset = () => {
    setQuery('');
    setResult(null);
    setError(null);
    setReadingStarted(false);
    setCastHexagram(null);
    setChangingLines([]);
    setFutureHexagram(null);
  };
  
  const creditsBalance = userCredits?.balance ?? 0;
  const hasSufficientCredits = creditsBalance >= READING_COST;

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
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
                {!readingStarted && (
                    <form onSubmit={(e) => { e.preventDefault(); handleCastCoins(); }}>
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
                            <Button type="submit" className="w-full text-lg py-6" disabled={isLoading || creditsLoading || !query.trim() || !hasSufficientCredits}>
                                {isLoading ? (
                                     <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                ) : (
                                    <Dices className="mr-2 h-5 w-5" />
                                )}
                                {isLoading ? "Consultando o oráculo..." : `Lançar Moedas (-${READING_COST} ${t('creditsUnit')})`}
                            </Button>
                        </CardFooter>
                    </form>
                )}

                 {readingStarted && (
                    <CardContent className="space-y-8">
                         {isLoading && (
                            <div className="flex flex-col items-center justify-center text-center p-8 space-y-4">
                                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                                <p className="font-semibold text-muted-foreground">O Livro das Mutações está se revelando...</p>
                            </div>
                         )}

                         {!isLoading && castHexagram && (
                            <div className="space-y-8">
                                <div className="text-center">
                                    <p className="text-muted-foreground font-semibold">Sua questão:</p>
                                    <p className="text-lg italic text-primary">"{query}"</p>
                                </div>
                                
                                <div className="flex justify-center items-start gap-4 sm:gap-8">
                                    {/* Hexagrama Presente */}
                                    <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-primary/10">
                                        <div className="space-y-1 mb-2">
                                            {castHexagram.lines.map((line, index) => (
                                                <HexagramLine key={index} isYang={line} isChanging={changingLines.some(l => l.line === (6 - index))} />
                                            ))}
                                        </div>
                                        <p className="text-sm font-bold text-primary">Presente</p>
                                        <p className="font-serif text-xl">{castHexagram.number}. {castHexagram.name_portuguese}</p>
                                        <p className="text-2xl">{castHexagram.symbol}</p>
                                    </div>

                                    {/* Hexagrama Futuro (se houver) */}
                                    {futureHexagram && (
                                         <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-accent/10">
                                            <div className="space-y-1 mb-2">
                                                {futureHexagram.lines.map((line, index) => (
                                                    <HexagramLine key={index} isYang={line} isChanging={false} />
                                                ))}
                                            </div>
                                            <p className="text-sm font-bold text-accent">Futuro</p>
                                            <p className="font-serif text-xl">{futureHexagram.number}. {futureHexagram.name_portuguese}</p>
                                            <p className="text-2xl">{futureHexagram.symbol}</p>
                                        </div>
                                    )}
                                </div>
                                
                                {/* Resultados da IA */}
                                {result && (
                                    <div className="space-y-6 pt-6">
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
                                            </div>
                                        )}
                                    </div>
                                )}
                                 <div className="text-center pt-6">
                                    <Button onClick={handleReset} variant="outline" size="lg">
                                        <RefreshCw className="mr-2 h-5 w-5" /> Fazer Nova Consulta
                                    </Button>
                                </div>
                            </div>
                         )}
                    </CardContent>
                 )}
            </Card>
        </div>
        
         <div className="max-w-2xl mx-auto mt-8">
            <AdSlot id="ad-iching-bottom" />
        </div>

        <div className="mt-12 flex justify-center">
            <Image
                src="/img/dragao.gif"
                alt="Animação de um dragão chinês"
                data-ai-hint="chinese dragon animation"
                width={500}
                height={500}
                unoptimized
                className="rounded-lg"
            />
        </div>
    </div>
  );
}
