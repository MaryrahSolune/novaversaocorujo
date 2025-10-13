
// src/app/(app)/reading/[readingId]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { getReadingById, type ReadingData } from '@/services/readingService';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2, BookOpenText, VenetianMask, BrainCircuit, ArrowLeft, Sparkles, Image as ImageIcon, Library, Flower, Hand, Book, Mic2, Pyramid, PlayCircle, Grid3x3, BookCopy, Download, AlertTriangle, Shell, Star as StarIcon } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { format } from 'date-fns';
import { ptBR, enUS } from 'date-fns/locale';
import { AdSlot } from '@/components/AdSlot';
import { OghamIcon } from '@/components/MysticIcons';
import { generateAudio, type GenerateAudioInput } from '@/ai/flows/generate-audio-flow';
import type { Hexagram } from '@/services/iChingService';
import { useToast } from '@/hooks/use-toast';
import { deductCredit } from '@/services/creditService';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { TestimonialForm } from '@/components/TestimonialForm';

type ReadingWithId = ReadingData & { id: string };
const AUDIO_GENERATION_COST = 1;


/**
 * Helper function to extract all narratable text from a reading object.
 * This keeps the text-gathering logic separate from the component rendering.
 * @param reading The reading object.
 * @returns A single string containing all text to be narrated.
 */
const getTextToNarrate = (reading: ReadingWithId | null): string => {
    if (!reading) return "";
  
    let textToNarrate = '';
  
    switch (reading.type) {
      case 'tarot':
      case 'cigano':
        textToNarrate = `Consulta sobre: ${reading.query}. Interpretação: ${reading.interpretationText}`;
        break;
      case 'dream':
        textToNarrate = `Sonho sobre: ${reading.dreamDescription}. Interpretação do dicionário: ${reading.dictionaryInterpretation}. Interpretação profética: ${reading.interpretationSegments.filter(s => s.type === 'text').map(s => s.content).join('\n\n')}`;
        break;
      case 'ogham':
        textToNarrate = `Consulta sobre: ${reading.query}. Letra sorteada: ${reading.oghamLetter}. Interpretação: ${reading.interpretationText}`;
        break;
      case 'yidams':
        textToNarrate = [
          `Consulta sobre: ${reading.query}.`,
          `Divindade revelada: ${reading.deityName}.`,
          reading.introduction,
          (reading as any).legendOfAwakening, // Add the new field here
          reading.storyAndElement,
          reading.connectionToQuery,
          reading.adviceAndMudra,
          `Mantra: ${reading.mantra}. ${reading.mantraPronunciation}.`,
          `Conselho da Mandala: ${reading.mandalaCouncil}`
        ].filter(Boolean).join('\n\n'); // filter(Boolean) removes empty strings
        break;
       case 'buzios':
         textToNarrate = [
          `Consulta sobre: ${reading.query}.`,
          `Odu principal: ${reading.mainOdu}.`,
          `Odus complementares: ${reading.complementaryOdus.join(', ')}.`,
          `Interpretação: ${reading.interpretation}.`,
          reading.complementaryInterpretation ? `Interpretação complementar: ${reading.complementaryInterpretation}` : '',
          `Mensagem final: ${reading.finalMessage}`
        ].filter(Boolean).join('\n\n');
        break;
      case 'mesa_real':
        textToNarrate = `Consulta sobre: ${reading.query}. Interpretações da Mesa Real: ` + reading.interpretations.map(i => `Casa ${i.position}, ${i.house.name}, com a carta ${i.card.name}: ${i.interpretation}`).join('\n\n');
        break;
      case 'i-ching':
        textToNarrate = [
          `Consulta sobre: ${reading.query}.`,
          `Hexagrama: ${reading.hexagram.name_portuguese}.`,
          `Julgamento: ${reading.hexagram.judgment}.`,
          `Interpretação: ${reading.interpretation}.`,
          `Conselho: ${reading.advice}`,
          reading.changingLinesInterpretation ? `Linhas Mutáveis: ${reading.changingLinesInterpretation}` : '',
          reading.meditationVerse ? `Verso de Meditação: ${reading.meditationVerse}` : ''
        ].filter(Boolean).join('\n\n');
        break;
      default:
        textToNarrate = "Não há texto disponível para narração para este tipo de leitura.";
    }
    
    return textToNarrate.trim();
  };


export default function ViewReadingPage() {
  const params = useParams();
  const readingId = params.readingId as string;
  const { currentUser, refreshCredits, userCredits } = useAuth();
  const { t, locale } = useLanguage();
  const { toast } = useToast();

  const [reading, setReading] = useState<ReadingWithId | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const getDateFnsLocale = () => (locale === 'pt-BR' ? ptBR : enUS);

  useEffect(() => {
    if (currentUser?.uid && readingId) {
      setLoading(true);
      getReadingById(currentUser.uid, readingId)
        .then((data) => {
          if (data) {
            setReading(data);
          } else {
            setError(t('readingNotFoundError'));
          }
        })
        .catch((err) => {
          console.error("Error fetching reading:", err);
          setError(t('errorFetchingReading'));
        })
        .finally(() => {
          setLoading(false);
        });
    } else if (!currentUser) {
        setLoading(false);
        setError(t('mustBeLoggedInToViewReading'));
    }
  }, [currentUser, readingId, t, locale]);
  
  const handleGenerateAudio = async () => {
    if (!reading || !currentUser) return;

    if ((userCredits?.balance ?? 0) < AUDIO_GENERATION_COST) {
        toast({
            title: t('insufficientCreditsTitle'),
            description: `Você precisa de pelo menos ${AUDIO_GENERATION_COST} estrela para gerar o áudio.`,
            variant: "destructive",
            action: <Button asChild><Link href="/credits">{t('purchaseMoreCreditsButton')}</Link></Button>,
        });
        return;
    }

    setIsGeneratingAudio(true);
    setAudioUrl(null);
    setAudioError(null);

    try {
        const textToNarrate = getTextToNarrate(reading);

        if (!textToNarrate.trim() || textToNarrate.startsWith("Não há texto")) {
            setAudioError("Não há texto para narrar.");
            setIsGeneratingAudio(false);
            return;
        }

        const deductionResult = await deductCredit(currentUser.uid, AUDIO_GENERATION_COST);
        if (!deductionResult.success) {
            throw new Error(deductionResult.message || "Falha ao deduzir estrela.");
        }
        await refreshCredits();
        
        const input: GenerateAudioInput = { textToNarrate };
        const result = await generateAudio(input);
        if(result.audioDataUri){
            setAudioUrl(result.audioDataUri);
        } else {
            throw new Error("A narração não foi gerada corretamente.");
        }
    } catch (err: any) {
        console.error("Error generating audio:", err);
        setAudioError(err.message || "Falha ao gerar o áudio. Tente novamente.");
        toast({ title: "Erro na Geração de Áudio", description: err.message, variant: "destructive"});
    } finally {
        setIsGeneratingAudio(false);
    }
  };


  if (loading) {
    return (
      <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-3xl">
        <div className="flex items-center justify-center min-h-[60vh]">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-3xl text-center">
        <Card className="mt-8 shadow-lg animated-aurora-background">
            <div className="relative z-10 bg-destructive/80 dark:bg-destructive/70 backdrop-blur-md">
                <CardHeader>
                    <CardTitle className="text-destructive-foreground">{t('errorOccurredCardTitle')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-destructive-foreground font-semibold">{error}</p>
                    <Button asChild variant="secondary" className="mt-6">
                    <Link href="/dashboard">
                        <ArrowLeft className="mr-2 h-4 w-4" /> {t('backToDashboardButton')}
                    </Link>
                    </Button>
                </CardContent>
            </div>
        </Card>
      </div>
    );
  }

  if (!reading) {
    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-3xl text-center">
             <p className="font-semibold">{t('readingNotFound')}</p>
             <Button asChild variant="link" className="mt-4">
                <Link href="/dashboard"><span>{t('backToDashboardButton')}</span></Link>
            </Button>
        </div>
    );
  }

  const formatTimestamp = (timestamp: number | object) => {
    // Firebase server timestamp is initially an object, then a number.
    if (typeof timestamp !== 'number') return t('timestampProcessing');
    // The timestamp might be in milliseconds from the server.
    return format(new Date(timestamp), 'PPP p', { locale: getDateFnsLocale() });
  };
  
  let pageTitle = '';
  let PageIcon = BookOpenText;

  if (reading.type === 'tarot' || reading.type === 'cigano') {
    pageTitle = t('tarotReadingDetailsTitle');
    PageIcon = VenetianMask;
  } else if (reading.type === 'dream') {
    pageTitle = t('dreamInterpretationDetailsTitle');
    PageIcon = BrainCircuit;
  } else if (reading.type === 'ogham') {
    pageTitle = t('oghamReadingType');
    PageIcon = OghamIcon;
  } else if (reading.type === 'yidams') {
    pageTitle = t('yidamsPathTitle');
    PageIcon = Flower;
  } else if (reading.type === 'buzios') {
    pageTitle = t('buziosOracle');
    PageIcon = Shell;
  } else if (reading.type === 'mesa_real') {
    pageTitle = t('mesaRealTitle');
    PageIcon = Grid3x3;
  } else if (reading.type === 'i-ching') {
    pageTitle = t('iChingOracle');
    PageIcon = BookCopy;
  }


  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-3xl space-y-8">
        <Button asChild variant="outline" size="sm" className="mb-6">
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" /> <span>{t('backToDashboardButton')}</span>
          </Link>
        </Button>

      <div className="animated-aurora-background rounded-xl">
        <Card className="shadow-2xl bg-gradient-to-br from-primary/20 via-transparent to-accent/20 backdrop-blur-md relative z-10">
          <CardHeader>
            <div className="flex items-center mb-2">
                <PageIcon className="h-8 w-8 mr-3 text-primary" />
                <CardTitle className="text-3xl font-serif">{pageTitle}</CardTitle>
            </div>
            {reading.interpretationTimestamp && (
              <CardDescription className="text-sm">
                {t('readingPerformedOn', { date: formatTimestamp(reading.interpretationTimestamp) })}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-8">
            {(reading.type === 'tarot' || reading.type === 'cigano') && (
              <>
                <div>
                  <h3 className="text-xl font-bold font-serif mb-2 text-accent">{t('yourQuestionLabel')}</h3>
                  <blockquote className="mt-2 border-l-4 border-accent pl-4 italic text-foreground/80 whitespace-pre-wrap">
                    {reading.query}
                  </blockquote>
                </div>

                {reading.cardSpreadImageUri && (
                  <div className="my-4">
                    <h3 className="text-xl font-bold font-serif mb-3 text-accent flex items-center">
                        <ImageIcon className="mr-2 h-5 w-5"/> {t('cardSpreadImageTitle')}
                    </h3>
                    <div className="animated-aurora-background rounded-lg overflow-hidden shadow-lg">
                        <Image
                        src={reading.cardSpreadImageUri}
                        alt={t('cardSpreadPreviewAlt')}
                        data-ai-hint="tarot card spread user upload"
                        width={500}
                        height={350}
                        className="w-full h-auto object-contain relative z-10 bg-black/10"
                        />
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-xl font-bold font-serif mb-2 text-accent flex items-center">
                    <BookOpenText className="mr-2 h-5 w-5"/> {t('interpretationTitle')}
                  </h3>
                  <div className="prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify font-medium">
                    {reading.interpretationText}
                  </div>
                </div>

                {reading.mandalaImageUri && (
                    <div className="my-6">
                        <h3 className="text-xl font-bold font-serif mb-3 text-accent flex items-center">
                            <Sparkles className="mr-2 h-5 w-5"/> {t('yourVisualBlessingTitle')}
                        </h3>
                        <div className="animated-aurora-background rounded-lg overflow-hidden shadow-lg">
                            <Image
                            src={reading.mandalaImageUri}
                            alt={t('summaryImageAlt')}
                            data-ai-hint="spiritual guidance orixa blessing"
                            width={512}
                            height={512}
                            className="w-full h-auto object-contain relative z-10 bg-black/10"
                            />
                        </div>
                    </div>
                )}
              </>
            )}

            {reading.type === 'dream' && (
              <>
                <div>
                  <h3 className="text-xl font-bold font-serif mb-2 text-accent">{t('yourDreamLabel')}</h3>
                  <blockquote className="mt-2 border-l-4 border-accent pl-4 italic text-foreground/80 whitespace-pre-wrap">
                    {reading.dreamDescription}
                  </blockquote>
                </div>

                {reading.dictionaryInterpretation && (
                  <div>
                    <h3 className="text-xl font-bold font-serif mb-4 text-accent flex items-center">
                      <Library className="mr-2 h-5 w-5"/> {t('dreamDictionaryInterpretationTitle')}
                    </h3>
                    <div className="prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify font-medium">
                      {reading.dictionaryInterpretation}
                    </div>
                  </div>
                )}
                
                {reading.interpretationSegments && reading.interpretationSegments.length > 0 && (
                  <div>
                    <h3 className="text-xl font-bold font-serif mb-4 text-accent flex items-center">
                      <BookOpenText className="mr-2 h-5 w-5"/> {t('interpretationTitle')}
                    </h3>
                    <div className="space-y-4">
                      {reading.interpretationSegments.map((segment, index) => (
                        <div key={index}>
                          {segment.type === 'text' && segment.content && (
                            <p className="prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify font-medium">
                              {segment.content}
                            </p>
                          )}
                          {segment.type === 'image' && segment.dataUri && (
                              <div className="my-4 animated-aurora-background rounded-lg overflow-hidden shadow-lg">
                                  <Image
                                  src={segment.dataUri}
                                  alt={t('dreamIllustrationAlt', { number: index + 1 })+`: ${segment.alt || 'Dream illustration'}`}
                                  width={500}
                                  height={300}
                                  className="w-full h-auto object-contain relative z-10 bg-black/10"
                                  data-ai-hint="dream scene abstract"
                                  />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

             {reading.type === 'buzios' && (
              <>
                <div>
                  <h3 className="text-xl font-bold font-serif mb-2 text-accent">{t('yourQuestionLabel')}</h3>
                  <blockquote className="mt-2 border-l-4 border-accent pl-4 italic text-foreground/80 whitespace-pre-wrap">
                    {reading.query}
                  </blockquote>
                </div>
                 {reading.imageUri && (
                    <div className="animated-aurora-background rounded-lg overflow-hidden shadow-lg">
                        <Image
                            src={reading.imageUri}
                            alt="Imagem mística representando a tiragem de búzios"
                            data-ai-hint="orixa energy spiritual art"
                            width={512}
                            height={512}
                            className="w-full h-auto object-contain relative z-10 bg-black/10"
                        />
                    </div>
                )}
                 <div className="text-center bg-card/50 p-4 rounded-lg">
                    <p className="text-muted-foreground font-semibold">Odu Principal Revelado:</p>
                    <p className="text-2xl font-bold text-accent font-serif">{reading.mainOdu}</p>
                    {reading.complementaryOdus.length > 0 && (
                        <>
                            <p className="text-muted-foreground font-semibold mt-2">Com o conselho de:</p>
                            <p className="text-lg font-semibold text-accent/90">{reading.complementaryOdus.join(', ')}</p>
                        </>
                    )}
                  </div>
                <div className="prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify space-y-4">
                      <h3 className="text-xl font-bold font-serif text-primary">Interpretação do Odu Principal</h3>
                      <p>{reading.interpretation}</p>
                      
                      {reading.complementaryInterpretation && (
                        <>
                          <h3 className="text-xl font-bold font-serif text-primary">Conselho dos Odus Complementares</h3>
                          <p>{reading.complementaryInterpretation}</p>
                        </>
                      )}
                      <h3 className="text-xl font-bold font-serif text-primary">Mensagem Final dos Orixás</h3>
                      <blockquote className="border-l-4 border-accent pl-4 italic">
                        {reading.finalMessage}
                      </blockquote>
                  </div>
              </>
            )}

            {reading.type === 'ogham' && (
              <>
                <div>
                  <h3 className="text-xl font-bold font-serif mb-2 text-accent">{t('yourQuestionLabel')}</h3>
                  <blockquote className="mt-2 border-l-4 border-accent pl-4 italic text-foreground/80 whitespace-pre-wrap">
                    {reading.query}
                  </blockquote>
                </div>
                 {reading.treeImageUri && (
                  <div className="my-4">
                    <h3 className="text-xl font-bold font-serif mb-3 text-accent flex items-center">
                        <ImageIcon className="mr-2 h-5 w-5"/> Imagem da Árvore
                    </h3>
                    <div className="animated-aurora-background rounded-lg overflow-hidden shadow-lg">
                        <Image
                            src={reading.treeImageUri}
                            alt={`Imagem da árvore ${reading.oghamLetter}`}
                            data-ai-hint="enchanted tree tarot card"
                            width={512}
                            height={512}
                            className="w-full h-full object-cover relative z-10 bg-black/10"
                        />
                    </div>
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-bold font-serif mb-2 text-accent flex items-center">
                    <BookOpenText className="mr-2 h-5 w-5"/> {t('interpretationTitle')}
                  </h3>
                   <p className="mb-4 text-lg text-foreground font-semibold">
                    Letra Sorteada: {reading.oghamLetter} ({reading.oghamSymbol})
                  </p>
                  <div className="prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify font-medium">
                    {reading.interpretationText}
                  </div>
                </div>
                 {reading.adviceImageUri && (
                    <div className="my-6">
                        <h3 className="text-xl font-bold font-serif mb-3 text-accent flex items-center">
                            <Sparkles className="mr-2 h-5 w-5"/> O Conselho de Merlin
                        </h3>
                        <div className="animated-aurora-background rounded-lg overflow-hidden shadow-lg">
                            <Image
                            src={reading.adviceImageUri}
                            alt="Imagem representando o conselho de Merlin"
                            data-ai-hint="mystical advice tarot card"
                            width={512}
                            height={512}
                            className="w-full h-auto object-contain relative z-10 bg-black/10"
                            />
                        </div>
                    </div>
                )}
              </>
            )}
             {reading.type === 'yidams' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold font-serif mb-2 text-accent">{t('yourQuestionLabel')}</h3>
                  <blockquote className="mt-2 border-l-4 border-accent pl-4 italic text-foreground/80 whitespace-pre-wrap">
                    {reading.query}
                  </blockquote>
                </div>

                <div className="text-center">
                  <p className="text-muted-foreground">{t('yidamsYourDeityIs')}</p>
                  <p className="text-3xl font-bold text-primary font-serif">{reading.deityName}</p>
                </div>

                {reading.yidamImageUri && (
                  <div className="animated-aurora-background rounded-lg overflow-hidden shadow-lg">
                    <Image
                      src={reading.yidamImageUri}
                      alt={t('yidamsImageAlt', { name: reading.deityName })}
                      data-ai-hint="deity thangka painting"
                      width={512}
                      height={512}
                      className="w-full h-auto object-contain relative z-10 bg-black/10"
                    />
                  </div>
                )}
                
                 <div className="prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify space-y-4">
                    {reading.introduction && <p>{reading.introduction}</p>}
                    {(reading as any).legendOfAwakening && <p>{(reading as any).legendOfAwakening}</p>}
                    {reading.storyAndElement && <p>{reading.storyAndElement}</p>}
                    {reading.connectionToQuery && <p>{reading.connectionToQuery}</p>}
                    {reading.adviceAndMudra && <p>{reading.adviceAndMudra}</p>}
                </div>

                {reading.mandalaImageUri && (
                  <div className="my-6">
                      <h3 className="text-xl font-bold font-serif mb-3 text-accent flex items-center justify-center">
                          <Sparkles className="mr-2 h-5 w-5"/> Mandala de Cura
                      </h3>
                      {reading.mandalaCouncil && (
                         <blockquote className="text-center italic text-muted-foreground border-none p-4 mb-4">
                          "{reading.mandalaCouncil}"
                        </blockquote>
                      )}
                      <div className="flex justify-center">
                                <Image
                                src={reading.mandalaImageUri}
                                alt="Mandala de cura gerada para a leitura"
                                data-ai-hint="healing energy mandala"
                                width={1024}
                                height={1024}
                                className="w-full max-w-full h-auto object-contain"
                                />
                            </div>
                        </div>
                    )}

                <div className="space-y-4 pt-4">
                    <h3 className="text-xl font-bold font-serif text-accent flex items-center"><Mic2 className="mr-2 h-5 w-5"/>{t('yidamsMantraLabel')}</h3>
                    <blockquote className="border-l-4 border-accent pl-4 text-foreground/90">
                    <p className="text-lg italic font-semibold">{reading.mantra}</p>
                    {reading.mantraPronunciation && (
                        <div className="mt-3 flex items-start text-sm text-muted-foreground">
                        <strong>Pronúncia:</strong>&nbsp;{reading.mantraPronunciation}
                        </div>
                    )}
                    {reading.mantraTranslation && (
                        <div className="mt-2 flex items-start text-sm text-muted-foreground">
                        <strong>Tradução:</strong>&nbsp;{reading.mantraTranslation}
                        </div>
                    )}
                    </blockquote>
                </div>
              </div>
            )}
             {reading.type === 'mesa_real' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold font-serif mb-2 text-accent">{t('yourQuestionLabel')}</h3>
                  <blockquote className="mt-2 border-l-4 border-accent pl-4 italic text-foreground/80 whitespace-pre-wrap">
                    {reading.query}
                  </blockquote>
                </div>
                 <div>
                    <h3 className="text-xl font-bold font-serif mb-4 text-accent flex items-center">
                      <BookOpenText className="mr-2 h-5 w-5"/> Interpretação da Mesa Real
                    </h3>
                    <div className="space-y-4">
                      {reading.interpretations.map(item => (
                          <div key={item.position} className="border-b border-border/50 pb-3 last:border-b-0">
                              <h4 className="font-bold text-primary">
                                  {`Casa ${item.position} (${item.house.name}) + ${item.card.name}`}
                              </h4>
                              <p className="text-foreground/90">{item.interpretation}</p>
                          </div>
                      ))}
                    </div>
                </div>
              </div>
            )}

            {reading.type === 'i-ching' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold font-serif mb-2 text-accent">{t('yourQuestionLabel')}</h3>
                  <blockquote className="mt-2 border-l-4 border-accent pl-4 italic text-foreground/80 whitespace-pre-wrap">
                    {reading.query}
                  </blockquote>
                </div>

                 <div className="text-center">
                    <h2 className="text-2xl font-bold font-serif">{reading.hexagram.number}. {reading.hexagram.name_portuguese} {reading.hexagram.symbol}</h2>
                    {reading.futureHexagram && (
                        <p className="text-muted-foreground font-semibold">Muda para: {reading.futureHexagram.number}. {reading.futureHexagram.name_portuguese} {reading.futureHexagram.symbol}</p>
                    )}
                </div>

                <div className="prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify space-y-4">
                  <h3 className="text-xl font-bold font-serif text-accent flex items-center">
                      <BookOpenText className="mr-2 h-5 w-5"/> Mensagem Geral
                  </h3>
                  <p>{reading.interpretation}</p>
                  <h3 className="text-xl font-bold font-serif text-accent flex items-center">
                      <ImageIcon className="mr-2 h-5 w-5"/> Conselho Espiritual/Prático
                  </h3>
                  <p>{reading.advice}</p>

                  {reading.changingLinesInterpretation && (
                      <>
                          <h3 className="text-xl font-bold font-serif text-accent flex items-center">
                              <Sparkles className="mr-2 h-5 w-5"/> Linhas Mutáveis
                          </h3>
                          <p>{reading.changingLinesInterpretation}</p>
                      </>
                  )}
                </div>

                {reading.imageUri && (
                    <div className="my-6">
                        <h3 className="text-xl font-bold font-serif mb-3 text-accent flex items-center">
                            <Sparkles className="mr-2 h-5 w-5"/> Visão do Oráculo
                        </h3>
                        <div className="animated-aurora-background rounded-lg overflow-hidden shadow-lg">
                            <Image
                                src={reading.imageUri}
                                alt="Imagem mística representando a leitura do I Ching"
                                data-ai-hint="chinese silk painting landscape wisdom"
                                width={512}
                                height={512}
                                className="w-full h-auto object-contain relative z-10 bg-black/10"
                            />
                        </div>
                        {reading.meditationVerse && (
                          <blockquote className="mt-4 text-center italic text-lg text-foreground/90 border-l-4 border-accent bg-muted/20 p-4 rounded-r-lg">
                            {reading.meditationVerse}
                          </blockquote>
                        )}
                    </div>
                )}
              </div>
            )}
            
             <div className="pt-8">
                <AdSlot id="ad-reading-bottom" />
            </div>

          </CardContent>
          <CardFooter className="flex-col sm:flex-row justify-center items-center gap-4 border-t border-border/20 pt-6">
             <div className="space-y-4 p-4 rounded-lg bg-card/50 w-full">
                <Button 
                  onClick={handleGenerateAudio} 
                  disabled={isGeneratingAudio || !reading} 
                  className="w-full" 
                  variant="mystic-glow"
                >
                    {isGeneratingAudio ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlayCircle className="mr-2 h-4 w-4" />}
                    {isGeneratingAudio ? "Gerando narração..." : `Ouvir Leitura (-${AUDIO_GENERATION_COST} ${t('creditsUnit')})`}
                </Button>
                {audioUrl && (
                    <div className="mt-4 space-y-3 animate-fade-in">
                        <Alert>
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Atenção</AlertTitle>
                            <AlertDescription>
                                O áudio gerado é temporário. Salve-o em seu computador (clicando nos três pontos do player e em "Fazer o download") pois ele será perdido se a página for atualizada.
                            </AlertDescription>
                        </Alert>
                        <audio controls src={audioUrl} className="w-full">
                            Seu navegador não suporta o elemento de áudio.
                        </audio>
                        <Button asChild variant="link" size="sm">
                            <a href={audioUrl} download={`leitura_${reading.id}.wav`}>
                                <Download className="mr-2 h-4 w-4"/>
                                Download do Áudio
                            </a>
                        </Button>
                    </div>
                )}
                {audioError && <p className="text-destructive text-sm mt-2">{audioError}</p>}
            </div>
            
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <Link href="/dashboard">
                <ArrowLeft className="mr-2 h-5 w-5" /> Fazer Nova Consulta
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>

       <div className="max-w-3xl mx-auto pt-8">
            <TestimonialForm readingType={reading.type} />
       </div>
    </div>
  );
}
