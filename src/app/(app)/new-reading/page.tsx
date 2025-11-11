// src/app/(app)/new-reading/page.tsx
'use client';

import { useState, type ChangeEvent, type FormEvent, useEffect } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generateTarotInterpretation, type GenerateTarotInterpretationOutput } from '@/ai/flows/generate-tarot-interpretation';
import { generateCiganoInterpretation, type GenerateCiganoInterpretationOutput } from '@/ai/flows/generate-cigano-interpretation';
import Image from 'next/image';
import { Loader2, UploadCloud, Wand2, VenetianMask, Sparkles, BookHeart, Library, ArrowLeft, ImageUp, RefreshCw, CreditCard, Star as StarIcon, Camera } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { AdSlot } from '@/components/AdSlot';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';


type ReadingType = 'tarot' | 'cigano';
type InterpretationResult = GenerateTarotInterpretationOutput | GenerateCiganoInterpretationOutput;

const READING_COST = 10;
const MAX_IMAGE_DIMENSION = 1920; // Max width/height of 1920px

// Component to render the interpretation with styled titles
const InterpretationDisplay = ({ text }: { text: string }) => {
  const paragraphs = text.split('\n').filter(p => p.trim() !== '');

  const renderContent = (content: string) => {
    // Regex to find **text**
    const parts = content.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <span key={index} className="font-signature text-2xl text-yellow-400 font-bold tracking-wide">
            {part.slice(2, -2)}
          </span>
        );
      }
      return part;
    });
  };

  const interpretationTitles = [
    "Cartas Identificadas:",
    "Análise das Combinações Horizontais",
    "Análise das Combinações Verticais",
    "Análise dos Naipes",
    "Conselho dos Orixás",
    "Síntese e Aconselhamento Final",
    "Análise Posicional",
    "Análise das Energias (Arcanos e Orixás)",
    "Conclusão",
    "Conselho Chave"
  ];

  return (
    <div className="prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify space-y-4">
      {paragraphs.map((p, index) => {
        const isTitle = interpretationTitles.some(title => p.includes(title));
        if (isTitle) {
          return <h3 key={index} className="text-xl font-bold font-serif text-accent">{p}</h3>;
        }
        return <p key={index}>{renderContent(p)}</p>;
      })}
    </div>
  );
};

export default function NewReadingPage() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const [imageContentType, setImageContentType] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [query, setQuery] = useState<string>('');
  const [readingType, setReadingType] = useState<ReadingType>('tarot');
  
  const [interpretationResult, setInterpretationResult] = useState<InterpretationResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const { toast } = useToast();
  const { t } = useLanguage();
  const { currentUser, loading: authLoading, refreshUserProfile } = useAuth();

  // On page load, check for a saved image in localStorage
  useEffect(() => {
    try {
      const savedImage = localStorage.getItem('savedCardSpreadImage');
      const savedContentType = localStorage.getItem('savedCardSpreadContentType');
      if (savedImage && savedContentType) {
        setImageDataUri(savedImage);
        setImagePreview(savedImage);
        setImageContentType(savedContentType);
        setFileName('Imagem salva anteriormente');
      }
    } catch (e) {
      console.error("Could not access localStorage:", e);
    }
  }, []);


  const handleReadingTypeChange = (value: string) => {
    setReadingType(value as ReadingType);
    resetForm();
  };

  const resetForm = () => {
    // Clear state but keep the image from localStorage
    setQuery('');
    setInterpretationResult(null);
    setError(null);
    setIsLoading(false);
  }
  
  const clearImage = () => {
    try {
      localStorage.removeItem('savedCardSpreadImage');
      localStorage.removeItem('savedCardSpreadContentType');
    } catch (e) {
      console.error("Could not access localStorage:", e);
    }
    setImagePreview(null);
    setImageDataUri(null);
    setFileName(null);
    setImageContentType(null);
  }

  const creditsBalance = currentUser?.credits?.balance ?? 0;
  
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!currentUser) {
      toast({ title: t('authErrorTitle'), description: t('mustBeLoggedInToRead'), variant: 'destructive' }); 
      return;
    }
    
    if (authLoading) {
        toast({ title: "Aguarde", description: "Aguardando a confirmação do seu saldo de estrelas...", variant: "default"});
        return;
    }

    if (!imageDataUri || !imageContentType) {
      toast({ title: t('noImageErrorTitle'), description: t('noImageErrorDescription'), variant: 'destructive' });
      return;
    }
    if (!query.trim()) {
      toast({ title: t('noQueryErrorTitle'), description: t('noQueryErrorDescription'), variant: 'destructive' });
      return;
    }
     if (creditsBalance < READING_COST) {
        toast({
            title: t('insufficientCreditsTitle'),
            description: t('insufficientCreditsDescription', { cost: READING_COST }),
            variant: "destructive",
            action: <Button asChild><Link href="/credits">{t('purchaseMoreCreditsButton')}</Link></Button>,
        });
        return;
    }

    setIsLoading(true);
    setInterpretationResult(null);

    try {
      const input = { userId: currentUser.uid, cardSpreadImage: imageDataUri, cardSpreadImageContentType: imageContentType, query };
      let result: InterpretationResult;

      if (readingType === 'tarot') {
        result = await generateTarotInterpretation(input);
      } else {
        result = await generateCiganoInterpretation(input);
      }
      
      setInterpretationResult(result);
      await refreshUserProfile();

      toast({ title: t('interpretationReadyTitle'), description: t('interpretationReadyDescription') });
    } catch (err: any) {
      console.error('Error in reading process:', err);
      const errorMessage = err.message || t('errorGeneratingInterpretationDescription');
      setError(errorMessage);
      toast({ title: t('errorGenericTitle'), description: errorMessage, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = document.createElement('img');
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;

          if (width > height) {
            if (width > MAX_IMAGE_DIMENSION) {
              height *= MAX_IMAGE_DIMENSION / width;
              width = MAX_IMAGE_DIMENSION;
            }
          } else {
            if (height > MAX_IMAGE_DIMENSION) {
              width *= MAX_IMAGE_DIMENSION / height;
              height = MAX_IMAGE_DIMENSION;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          const dataUri = canvas.toDataURL('image/webp', 0.9);
          const finalDataUri = dataUri.length > 10 ? dataUri : canvas.toDataURL('image/jpeg', 0.9);
          const finalContentType = dataUri.length > 10 ? 'image/webp' : 'image/jpeg';
          
          try {
            localStorage.setItem('savedCardSpreadImage', finalDataUri);
            localStorage.setItem('savedCardSpreadContentType', finalContentType);
          } catch(err) {
            console.error("Could not save image to localStorage:", err);
            toast({
                title: "Erro ao salvar imagem",
                description: "Não foi possível salvar a imagem no seu navegador. A leitura ainda pode ser feita, mas a imagem não será recarregada automaticamente.",
                variant: 'destructive',
            });
          }

          setFileName(file.name);
          setImageDataUri(finalDataUri);
          setImageContentType(finalContentType);
          setImagePreview(finalDataUri);
          setInterpretationResult(null);
          setError(null);
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
    event.target.value = '';
  };
  
  if (interpretationResult || error) {
     return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-2xl space-y-8">
            {error && (
                <Card className="relative z-10 bg-destructive/80 dark:bg-destructive/70 backdrop-blur-md shadow-lg border-destructive">
                    <CardHeader><CardTitle className="text-destructive-foreground font-serif">{t('errorOccurredCardTitle')}</CardTitle></CardHeader>
                    <CardContent><p className="text-destructive-foreground">{error}</p></CardContent>
                </Card>
            )}
            {imageDataUri && (
                <div className="my-4">
                    <h3 className="text-xl font-bold font-serif mb-3 text-accent flex items-center">
                        <ImageUp className="mr-2 h-5 w-5"/> Sua Tiragem
                    </h3>
                    <div className="animated-aurora-background rounded-lg overflow-hidden shadow-lg">
                        <Image
                            src={imageDataUri}
                            alt={t('cardSpreadPreviewAlt')}
                            data-ai-hint="tarot card spread user upload"
                            width={500}
                            height={350}
                            className="w-full h-auto object-contain relative z-10 bg-black/10"
                        />
                    </div>
                </div>
            )}
            {interpretationResult?.interpretation && (
                 <Card className="shadow-2xl bg-gradient-to-br from-primary/20 via-transparent to-accent/20 backdrop-blur-md relative z-10">
                    <CardHeader>
                        <CardTitle className="text-2xl font-serif flex items-center">
                            <VenetianMask className="mr-2 h-5 w-5"/> {t('yourMysticalInterpretationTitle')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                       <InterpretationDisplay text={interpretationResult.interpretation} />
                    </CardContent>
                </Card>
            )}
             {interpretationResult?.mandalaImageUri && (
                <Card className="shadow-2xl bg-gradient-to-br from-accent/20 via-transparent to-secondary/20 backdrop-blur-md relative z-10">
                    <CardHeader>
                        <CardTitle className="text-2xl font-serif flex items-center">
                            <Sparkles className="mr-2 h-5 w-5"/> {t('yourVisualBlessingTitle')}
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
            <div className="text-center space-y-4 sm:space-y-0 sm:flex sm:justify-center sm:gap-4">
                <Button onClick={resetForm} variant="outline" size="lg">
                    <RefreshCw className="mr-2 h-5 w-5" /> Fazer Nova Consulta
                </Button>
                <Button asChild size="lg">
                    <Link href="/dashboard">
                        <ArrowLeft className="mr-2 h-5 w-5" /> Voltar ao Painel
                    </Link>
                </Button>
            </div>
        </div>
     )
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8 space-y-12">
       <Button asChild variant="outline" size="sm" className="mb-6">
        <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" /> <span>{t('backToDashboardButton')}</span>
        </Link>
      </Button>
      <div className="max-w-2xl mx-auto animated-aurora-background rounded-xl">
        <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl">
          <Tabs value={readingType} onValueChange={handleReadingTypeChange} className="w-full">
            <CardHeader>
                <CardTitle className="text-3xl font-serif flex items-center">
                  <BookHeart className="h-8 w-8 mr-3 text-primary" />
                   Leitura de Cartas
                </CardTitle>
                 <CardDescription>
                    Selecione o oráculo, envie sua imagem e faça sua pergunta para receber uma interpretação.
                </CardDescription>
                <TabsList className="grid w-full grid-cols-2 mt-4">
                  <TabsTrigger value="tarot">
                    <Wand2 className="mr-2 h-4 w-4" /> Tarô Tradicional
                  </TabsTrigger>
                  <TabsTrigger value="cigano">
                    <Library className="mr-2 h-4 w-4" /> Baralho Cigano
                  </TabsTrigger>
                </TabsList>
            </CardHeader>

            <form onSubmit={handleSubmit}>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label className="text-lg">{t('uploadCardSpreadImageLabel')}</Label>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                            {/* Hidden input for file upload */}
                            <Input
                                id="image-upload"
                                type="file"
                                accept="image/png, image/jpeg, image/webp"
                                onChange={handleImageChange}
                                className="hidden"
                                disabled={isLoading}
                            />
                            {/* Hidden input for camera capture */}
                            <Input
                                id="camera-upload"
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={handleImageChange}
                                className="hidden"
                                disabled={isLoading}
                            />
                            <Label
                                htmlFor="image-upload"
                                className={cn(buttonVariants({ variant: 'outline' }), 'cursor-pointer w-full sm:w-auto', isLoading && 'cursor-not-allowed opacity-50')}
                            >
                                <UploadCloud className="mr-2 h-4 w-4" />
                                {t('chooseFileButton')}
                            </Label>
                            <Label
                                htmlFor="camera-upload"
                                className={cn(buttonVariants({ variant: 'outline' }), 'cursor-pointer w-full sm:w-auto', isLoading && 'cursor-not-allowed opacity-50')}
                            >
                                <Camera className="mr-2 h-4 w-4" />
                                Tirar Foto
                            </Label>
                             {imagePreview && (
                                <Button onClick={clearImage} variant="destructive" size="sm" className="w-full sm:w-auto">
                                    Remover Imagem
                                </Button>
                            )}
                        </div>
                         <p className="text-sm text-muted-foreground truncate pt-2">
                            {fileName || t('noFileChosenText')}
                        </p>
                        <p className="text-xs text-muted-foreground pt-1">Atenção: A interpretação está limitada a um máximo de 13 cartas por foto.</p>
                        <p className="text-xs text-primary pt-1 font-semibold">Dica: Garanta que a carta apareça inteira na foto. Cortes na imagem podem levar a falhas na leitura.</p>
                        <p className="text-xs text-muted-foreground pt-1">Dica: use fundo neutro.</p>
                        {imagePreview ? (
                            <div className="mt-4 border rounded-lg p-2 bg-muted/50 flex justify-center">
                                <Image
                                src={imagePreview} alt={t('cardSpreadPreviewAlt')} data-ai-hint="tarot card spread user upload"
                                width={400} height={300} className="rounded-md object-contain max-h-[300px]"
                                />
                            </div>
                        ) : (
                            <div className="mt-4 border-2 border-dashed rounded-lg p-8 bg-muted/30 flex flex-col items-center justify-center text-center text-muted-foreground">
                                <ImageUp className="h-10 w-10 mb-2" />
                                <p>A pré-visualização da sua imagem aparecerá aqui.</p>
                            </div>
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="query" className="text-lg">{t('yourQuestionLabel')}</Label>
                        <Textarea
                        id="query" value={query} onChange={(e) => setQuery(e.target.value)}
                        placeholder={t('questionPlaceholder')} rows={4} className="resize-none" disabled={isLoading}
                        />
                    </div>
                     <div className="text-center text-sm font-semibold text-muted-foreground">
                        {authLoading ? (
                           <Skeleton className="h-5 w-40 mx-auto" />
                        ) : (
                           t('creditsAvailable', { count: creditsBalance })
                        )}
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="submit" className="w-full text-lg py-6" disabled={isLoading || authLoading || !imageDataUri || !query.trim()}>
                        {isLoading || authLoading ? (
                            <><Loader2 className="mr-2 h-5 w-5 animate-spin" />{t('generatingInterpretationButton')}</>
                        ) : (
                            <>
                                <BookHeart className="mr-2 h-5 w-5" />
                                {t('getYourReadingButton')} (-{READING_COST} {t('creditsUnit')})
                            </>
                        )}
                    </Button>
                </CardFooter>
            </form>
          </Tabs>
        </Card>
      </div>

      {(isLoading || interpretationResult) && (
        <div className="max-w-2xl mx-auto mt-8">
            <AdSlot id="ad-new-reading-bottom" />
        </div>
      )}

      <div className="mt-12 flex justify-center">
        <Image
          src="/img/coruja.gif"
          alt="Animação Mística Decorativa de Fogueira"
          data-ai-hint="mystical animation bonfire"
          width={420}
          height={280}
          unoptimized={true}
          className="rounded-lg shadow-lg"
        />
      </div>
    </div>
  );
}
