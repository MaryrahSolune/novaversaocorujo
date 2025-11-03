// src/app/(app)/ogham/page.tsx
'use client';

import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { interpretOghamReading, type InterpretOghamReadingOutput } from '@/ai/flows/interpret-ogham-reading';
import { oghamLetters, type OghamLetterData } from '@/lib/ogham-data';
import { Loader2, BookOpenText, Leaf, Sparkles, BookHeart, TreeDeciduous, RefreshCw, Hand, CreditCard, ArrowLeft, Star as StarIcon } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { saveReading } from '@/services/readingService';
import { OghamIcon } from '@/components/MysticIcons';
import { AdSlot } from '@/components/AdSlot';
import { cn } from '@/lib/utils';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Separator } from '@/components/ui/separator';
import { deductCredit } from '@/services/creditService';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

const READING_COST = 3;

// New component for dynamic leaf animation
const FallingLeaves = ({ 
  count = 20,
  colorClass = 'text-green-400/80',
  shadowColor = '#65f57a'
}) => {
  const [leaves, setLeaves] = useState<any[]>([]);

  useEffect(() => {
    const generateLeaves = () => {
      const newLeaves = Array.from({ length: count }).map((_, i) => ({
        id: i,
        style: {
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          transform: `rotate(${Math.random() * 360}deg) scale(${0.5 + Math.random() * 0.5})`,
          animationDuration: `${5 + Math.random() * 5}s`,
          animationDelay: `${Math.random() * 5}s`,
        },
      }));
      setLeaves(newLeaves);
    };

    generateLeaves();
  }, [count]);

  return (
    <>
      {leaves.map(leaf => (
        <Leaf
          key={leaf.id}
          className={`absolute animate-fall-and-fade pointer-events-none ${colorClass}`}
          style={{ ...leaf.style, filter: `drop-shadow(0 0 4px ${shadowColor})` }}
        />
      ))}
    </>
  );
};


export default function OghamPage() {
  const [query, setQuery] = useState<string>('');
  const [interpretationResult, setInterpretationResult] = useState<InterpretOghamReadingOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { t, locale } = useLanguage();
  const { currentUser, loading: authLoading, refreshUserProfile } = useAuth();
  
  const [readingStarted, setReadingStarted] = useState(false);
  const [selectedStick, setSelectedStick] = useState<OghamLetterData | null>(null);
  const [shuffleCount, setShuffleCount] = useState(0);
  const [isShuffling, setIsShuffling] = useState(false);
  
  const { toast } = useToast();
  const userProfile = currentUser;
  const creditsBalance = userProfile?.credits?.balance ?? 0;
  const hasSufficientCredits = creditsBalance >= READING_COST;

  const shuffledOghams = useMemo(() => {
    return [...oghamLetters].sort(() => 0.5 - Math.random());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shuffleCount]);


  const handleStickClick = (stick: OghamLetterData) => {
    if (isLoading || readingStarted || isShuffling) return;
    setSelectedStick(stick);
  }

  const handleInitiateReading = async () => {
    if (!selectedStick) {
        toast({ title: t('errorGenericTitle'), description: t('chooseOghamStickLabel'), variant: 'destructive' });
        return;
    }
    
    if (!currentUser) {
      toast({ title: t('authErrorTitle'), description: t('mustBeLoggedInToRead'), variant: 'destructive' });
      return;
    }

    if (authLoading) return;

     if (!hasSufficientCredits) {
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

    setIsLoading(true);
    setReadingStarted(true);
    setInterpretationResult(null);
    setError(null);

    try {
      const deductionResult = await deductCredit(currentUser.uid, READING_COST);
      if (!deductionResult.success) {
          toast({
              title: t('insufficientCreditsTitle'),
              description: deductionResult.message || t('creditDeductionFailedError'),
              variant: "destructive",
          });
          setIsLoading(false);
          setReadingStarted(false);
          return;
      }
      await refreshUserProfile();

      const result = await interpretOghamReading({ query, chosenLetter: selectedStick, locale });
      setInterpretationResult(result);
      
      toast({ title: t('interpretationReadyTitle'), description: t('interpretationReadyDescription') });
    } catch (err: any) {
      console.error('Error interpreting Ogham reading:', err);
      const errorMessage = err.message || t('errorGeneratingInterpretationDescription');
      setError(errorMessage);
      setReadingStarted(false); // Allow user to try again
      setSelectedStick(null);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleReset = () => {
    setQuery('');
    setInterpretationResult(null);
    setError(null);
    setReadingStarted(false);
    setSelectedStick(null);
    setIsShuffling(false);
    setShuffleCount(prev => prev + 1);
  };
  
  const handleShuffleClick = () => {
    if (readingStarted || isLoading || isShuffling) return;
    setSelectedStick(null);
    setIsShuffling(true);
    setShuffleCount(prev => prev + 1); // Get a new layout of sticks

    setTimeout(() => {
      setIsShuffling(false);
    }, 1500); // Animation duration
  };

  if (isLoading) {
    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[80vh]">
            <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[400px] w-full max-w-4xl mx-auto">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <p className="font-semibold text-muted-foreground text-center">
                    {t('oghamConsultingTrees')}
                </p>
            </div>
        </div>
    );
  }

  if (error || interpretationResult) {
     return (
          <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-4xl space-y-8">
            <Button asChild variant="outline" size="sm">
                <Link href="/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" /> <span>{t('backToDashboardButton')}</span>
                </Link>
            </Button>
            {error && (
            <div className="max-w-4xl mx-auto mt-8 animated-aurora-background rounded-lg">
                <Card className="relative z-10 bg-destructive/80 dark:bg-destructive/70 backdrop-blur-md shadow-lg border-destructive">
                <CardHeader>
                    <CardTitle className="text-destructive-foreground">{t('errorOccurredCardTitle')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-destructive-foreground">{error}</p>
                    <Button onClick={handleReset} variant="secondary" className="w-full mt-4">
                        <RefreshCw className="mr-2 h-5 w-5" /> Tentar Novamente
                    </Button>
                </CardContent>
                </Card>
            </div>
            )}
            
            {interpretationResult && !isLoading && (
            <div className="max-w-4xl mx-auto mt-8 space-y-8">
                <div className="animated-aurora-background rounded-lg">
                <Card className="shadow-2xl bg-gradient-to-br from-accent/20 via-transparent to-secondary/20 backdrop-blur-md relative z-10">
                    <CardHeader>
                    <CardTitle className="text-2xl font-serif flex items-center">
                        <BookOpenText className="h-7 w-7 mr-3 text-primary" />
                        {t('oghamInterpretationTitle')}
                    </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                    <div className="max-w-md mx-auto animated-aurora-background rounded-lg overflow-hidden shadow-lg border border-primary/20">
                        {interpretationResult.treeImageUri && (
                        <Image
                            src={interpretationResult.treeImageUri}
                            alt={t('oghamTreeImageAlt', { letter: interpretationResult.oghamLetter })}
                            data-ai-hint="enchanted tree tarot card"
                            width={512}
                            height={512}
                            className="w-full h-auto object-cover"
                        />
                        )}
                        <div className="bg-card/80 backdrop-blur-sm p-4 text-center">
                        <h3 className="text-2xl font-bold font-serif text-primary">{interpretationResult.oghamLetter}</h3>
                        <p className="font-sans text-5xl font-black text-amber-200 tracking-widest my-2">{interpretationResult.oghamSymbol}</p>
                        </div>
                    </div>

                    <Separator className="my-6 bg-primary/30" />

                    <div className="prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify">
                        {interpretationResult.interpretation}
                    </div>

                    {interpretationResult.adviceImageUri && (
                        <div className="space-y-4 pt-4">
                            <h3 className="text-xl font-bold font-serif text-primary flex items-center justify-center">
                                <Sparkles className="h-6 w-6 mr-2" />
                                {t('oghamAdviceVisual')}
                            </h3>
                            <div className="animated-aurora-background rounded-lg overflow-hidden shadow-lg">
                                <Image
                                    src={interpretationResult.adviceImageUri}
                                    alt={t('oghamAdviceImageAlt')}
                                    data-ai-hint="mystical advice tarot card"
                                    width={512}
                                    height={512}
                                    className="w-full h-auto object-contain relative z-10 bg-black/10"
                                />
                            </div>
                        </div>
                    )}
                    </CardContent>
                </Card>
                </div>
                <div className="text-center space-y-4 sm:space-y-0 sm:flex sm:justify-center sm:gap-4">
                    <Button onClick={handleReset} variant="outline" size="lg">
                        <RefreshCw className="mr-2 h-5 w-5" /> {t('oghamDoAnotherReading')}
                    </Button>
                    <Button asChild size="lg">
                        <Link href="/dashboard">
                            <ArrowLeft className="mr-2 h-5 w-5" /> Voltar ao Painel
                        </Link>
                    </Button>
                </div>
            </div>
            )}
             <div className="max-w-2xl mx-auto mt-8">
                <AdSlot id="ad-ogham-result-bottom" />
            </div>
          </div>
     )
  }

  return (
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
         <Button asChild variant="outline" size="sm" className="mb-6">
            <Link href="/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" /> <span>{t('backToDashboardButton')}</span>
            </Link>
        </Button>
        
        <div className="max-w-4xl mx-auto animated-aurora-background rounded-xl mb-8">
            <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl">
                <form onSubmit={(e) => { e.preventDefault(); handleInitiateReading(); }}>
                    <CardHeader>
                    <CardTitle className="text-3xl font-serif flex items-center">
                        <OghamIcon className="h-8 w-8 mr-3 text-primary" />
                        {t('oghamOraclePageTitle')}
                    </CardTitle>
                    <CardDescription>
                        {t('oghamOraclePageDescription')}
                    </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="query" className="text-lg">{t('yourQuestionLabel')}</Label>
                            <Textarea
                                id="query"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={t('questionPlaceholder')}
                                rows={3}
                                className="resize-none"
                                disabled={readingStarted}
                            />
                        </div>

                        <div>
                            <Label className="text-2xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary animate-subtle-pulse mb-4 block text-center">
                                {t('chooseOghamStickLabel')}
                            </Label>
                            <div className="relative flex justify-center items-center w-full min-h-[450px]">
                                <div 
                                    className={cn(
                                        "relative w-[400px] h-[400px] sm:w-[450px] sm:h-[450px] rounded-full flex items-center justify-center bg-transparent border-2 border-amber-700/50 shadow-inner",
                                        isShuffling && "animate-gentle-rotate"
                                    )}
                                >
                                     <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <Image 
                                            src="/img/luz.gif" 
                                            alt="Luz Mística" 
                                            width={250} 
                                            height={250} 
                                            unoptimized 
                                            className="opacity-70 mix-blend-screen"
                                            data-ai-hint="mystical light animation"
                                        />
                                    </div>
                                    {shuffledOghams.map((stick, index) => {
                                    const angle = (index / shuffledOghams.length) * 360;
                                    const radius = 200;
                                    const x = radius * Math.cos((angle - 90) * (Math.PI / 180));
                                    const y = radius * Math.sin((angle - 90) * (Math.PI / 180));
                                    const isSelected = selectedStick?.letter === stick.letter;

                                    return (
                                        <button
                                        key={`${shuffleCount}-${stick.letter}`}
                                        type="button"
                                        onClick={() => handleStickClick(stick)}
                                        disabled={readingStarted || isLoading || isShuffling}
                                        style={{
                                            transform: `translate(${x}px, ${y}px) rotate(${angle}deg)`,
                                            transformOrigin: 'center center',
                                        }}
                                        className={cn(
                                            "absolute w-[105px] h-[31.5px] flex items-center justify-center rounded-md transition-all duration-500 ease-in-out group",
                                            !readingStarted && "hover:scale-110 hover:shadow-lg hover:shadow-accent/50 cursor-pointer disabled:cursor-not-allowed",
                                            isSelected && "scale-125 shadow-lg shadow-accent/50 z-10 border-2 border-primary"
                                        )}
                                        aria-label={`Escolher Ogham ${stick.letter}`}
                                        >
                                        <div className="relative w-full h-full bg-gradient-to-r from-amber-900 via-amber-700 to-amber-900 shadow-md rounded-md flex items-center justify-center border border-black">
                                            <OghamIcon className="w-5 h-5 text-amber-300/50" />
                                        </div>
                                        </button>
                                    );
                                    })}
                                </div>
                                <div className="absolute bottom-4 right-4 flex flex-col items-center gap-1">
                                    <Button 
                                        type="button"
                                        variant="ghost" 
                                        size="icon" 
                                        onClick={handleShuffleClick}
                                        disabled={readingStarted || isLoading || isShuffling}
                                        className="rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-sm"
                                        aria-label="Embaralhar galhos"
                                    >
                                        <RefreshCw className="h-5 w-5 text-primary-foreground" />
                                    </Button>
                                    <span className="text-xs text-muted-foreground font-semibold">Embaralhar</span>
                                </div>
                            </div>
                            <div className="text-center text-sm font-semibold text-muted-foreground mt-4">
                                {authLoading ? (
                                <Skeleton className="h-5 w-40 mx-auto" />
                                ) : (
                                t('creditsAvailable', { count: creditsBalance })
                                )}
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button 
                            type="submit"
                            className="w-full text-lg py-6"
                            disabled={isLoading || authLoading || isShuffling || !query.trim() || !selectedStick || !hasSufficientCredits}
                        >
                            {isLoading || authLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    {t('yidamsRevealingButton')}
                                </>
                            ) : (
                                <>
                                    <BookHeart className="mr-2 h-5 w-5" />
                                    {t('getYourOghamReadingButton')} (-{READING_COST} {t('creditsUnit')})
                                </>
                            )}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
        
        <div className="max-w-4xl mx-auto mt-12 w-full">
            <Accordion type="single" collapsible className="w-full animated-aurora-background rounded-xl">
                <AccordionItem value="item-1" className="border-b-0">
                    <AccordionTrigger className="p-4 sm:p-6 hover:no-underline">
                        <div className='flex items-center text-lg font-serif'>
                        <BookHeart className="h-6 w-6 mr-3 text-primary" />
                        Aprenda Sobre o Ogham: O Oráculo das Árvores
                        </div>
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="p-4 sm:p-6 pt-0 space-y-6 text-foreground/90 leading-relaxed text-justify">
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold font-serif text-accent flex items-center"><Leaf className="mr-2 h-5 w-5"/>Ogham: O Oráculo Sagrado das Árvores Celtas</h3>
                                <p>Na antiga tradição celta, onde a natureza era sagrada e cada elemento possuía um espírito e um ensinamento, surgiu um sistema oracular ancestral conhecido como Ogham (pronuncia-se “Ô-gam” ou “Ô-ram”). Esse oráculo, profundamente ligado à sabedoria dos druídas, é mais do que um simples meio de adivinhação: é um canal de conexão com as forças da natureza, com os ciclos da Terra e com os ensinamentos espirituais das árvores.</p>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold font-serif text-accent flex items-center"><TreeDeciduous className="mr-2 h-5 w-5"/>A Origem do Ogham</h3>
                                <p>O Ogham tem suas raízes nos povos celtas que habitaram as Ilhas Britânicas há milhares de anos. É conhecido como a linguagem das árvores, um alfabeto composto por 20 símbolos (e posteriormente 5 adicionais), cada um representando uma árvore ou planta sagrada. A tradição druídica acreditava que cada árvore continha um espírito e um saber único, e que ao nos conectarmos com elas, poderíamos acessar orientações espirituais, curas e visões do destino.</p>
                                <p>O sistema Ogham foi registrado pela primeira vez em pedras, gravado com traços retos ao longo de linhas verticais. Era também entalhado em pedaços de madeira – muitas vezes do próprio tipo de árvore que cada símbolo representava – e usado para rituais, proteção, escrita secreta e adivinhação.</p>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold font-serif text-accent flex items-center"><Sparkles className="mr-2 h-5 w-5"/>Como Funciona a Leitura do Ogham</h3>
                                <p>Na tiragem oracular, os símbolos Ogham são geralmente representados em bastões de madeira, pedras ou cartas. Durante a leitura, o consulente mentaliza uma pergunta ou situação, e os símbolos são sorteados e interpretados de acordo com seus significados espirituais e as energias das árvores que representam.</p>
                                <p>Cada símbolo do Ogham traz consigo uma mensagem arquetípica, uma lição ligada à natureza, ao crescimento pessoal, à transformação e à conexão com o divino. A leitura pode ser feita de várias formas – com uma única peça (resposta direta), três peças (passado, presente e futuro), ou disposições mais complexas, dependendo da profundidade da questão.</p>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold font-serif text-accent flex items-center"><Leaf className="mr-2 h-5 w-5"/>Exemplo de Símbolos e Seus Significados</h3>
                                <ul className="list-disc list-inside space-y-1 pl-2">
                                <li><strong>Beith (Bétula):</strong> Renascimento, novos começos, pureza.</li>
                                <li><strong>Luis (Sorbeteira-brava):</strong> Proteção espiritual, intuição, alerta contra ilusões.</li>
                                <li><strong>Fearn (Amieiro):</strong> Resiliência, superação de obstáculos, força interior.</li>
                                <li><strong>Saille (Salgueiro):</strong> Emoções profundas, conexão com o feminino, ciclos lunares.</li>
                                <li><strong>Duir (Carvalho):</strong> Sabedoria, coragem, portas que se abrem, poder dos ancestrais.</li>
                                </ul>
                                <p>Cada tiragem é única, pois dialoga diretamente com a energia do momento e com a alma do consulente. O Ogham não traz apenas respostas – ele provoca reflexões profundas, alinhadas com os ritmos da Terra e o sussurro das árvores antigas.</p>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold font-serif text-accent flex items-center"><OghamIcon className="mr-2 h-5 w-5"/>Ogham na Coruja Mística</h3>
                                <p>Na Coruja Mística, o Ogham é tratado com o respeito e a reverência que merece. Cada tiragem é feita com intenção, conexão e sabedoria, proporcionando não apenas uma leitura, mas uma verdadeira vivência espiritual com as árvores celtas como guias. Aqui, você poderá descobrir o que a floresta ancestral deseja lhe revelar.</p>
                                <p>Seja bem-vinda(o) ao oráculo das árvores. Que os ramos do Ogham o conduzam à clareza, ao equilíbrio e à ancestral sabedoria da natureza.</p>
                            </div>
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>

        <div className="relative mt-8 flex justify-center">
            <div className="relative z-10 p-2 group w-full max-w-4xl h-auto">
            <img src="/img/arvore.gif" alt={t('oghamMysticalTreeAlt')} className="rounded-lg w-full h-auto" />
            <div className="absolute inset-0 pointer-events-none">
                <FallingLeaves colorClass="text-green-400/80" shadowColor="#65f57a" />
            </div>
            </div>
        </div>

      </div>
  );
}
