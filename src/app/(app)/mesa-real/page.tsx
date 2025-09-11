// src/app/(app)/mesa-real/page.tsx
'use client';

import { useState, useEffect, type ChangeEvent } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { generateMesaRealInterpretation, type GenerateMesaRealInterpretationOutput } from '@/ai/flows/generate-mesareal-interpretation';
import { Loader2, Wand2, Sparkles, VenetianMask, Shuffle, Camera, CreditCard, ArrowLeft, RefreshCw } from 'lucide-react';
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

const READING_COST = 3;

export default function MesaRealPage() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const [imageContentType, setImageContentType] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  
  const [interpretationResult, setInterpretationResult] = useState<GenerateMesaRealInterpretationOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { t } = useLanguage();
  const { currentUser, userCredits, creditsLoading, refreshCredits } = useAuth();
  
  const creditsBalance = userCredits?.balance ?? 0;
  const hasSufficientCredits = creditsBalance >= READING_COST;
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleInterpretation = async () => {
    if (!imageDataUri || !imageContentType) {
      toast({ title: t('noImageErrorTitle'), description: t('noImageErrorDescription'), variant: 'destructive' });
      return;
    }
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

        const result = await generateMesaRealInterpretation({ cardSpreadImage: imageDataUri, cardSpreadImageContentType: imageContentType });
        setInterpretationResult(result);
        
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

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        toast({
          title: t('imageTooLargeTitle'),
          description: t('imageTooLargeDescription'),
          variant: "destructive",
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUri = reader.result as string;
        setFileName(file.name);
        setImageDataUri(dataUri);
        setImageContentType(file.type); // Store the content type
        setImagePreview(dataUri);
        setInterpretationResult(null); 
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReset = () => {
      setInterpretationResult(null);
      setError(null);
      setImagePreview(null);
      setImageDataUri(null);
      setFileName(null);
      setImageContentType(null);
      setIsLoading(false);
  }

  if (interpretationResult || error) {
     return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-4xl space-y-8">
             <Button asChild variant="outline" size="sm" className="mb-6">
                <Link href="/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" /> <span>{t('backToDashboardButton')}</span>
                </Link>
            </Button>
            {error && (
                <Card className="relative z-10 bg-destructive/80 dark:bg-destructive/70 backdrop-blur-md shadow-lg border-destructive">
                    <CardHeader><CardTitle className="text-destructive-foreground font-serif">{t('errorOccurredCardTitle')}</CardTitle></CardHeader>
                    <CardContent><p className="text-destructive-foreground">{error}</p></CardContent>
                </Card>
            )}
            {interpretationResult?.interpretation && (
                 <Card className="shadow-2xl bg-gradient-to-br from-primary/20 via-transparent to-accent/20 backdrop-blur-md relative z-10">
                    <CardHeader>
                        <CardTitle className="text-2xl font-serif flex items-center">
                            <VenetianMask className="h-7 w-7 mr-3 text-accent" />
                            Sua Leitura da Mesa Real
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify">
                            {interpretationResult.interpretation}
                        </div>
                    </CardContent>
                </Card>
            )}
             {(interpretationResult?.mandalaImageUri || interpretationResult?.imageUri) && (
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
             )}
            <div className="text-center space-y-4 sm:space-y-0 sm:flex sm:justify-center sm:gap-4">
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
        <div className="max-w-2xl mx-auto animated-aurora-background rounded-xl mb-8">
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
                      <div className="space-y-2">
                        <Label className="text-lg">{t('uploadCardSpreadImageLabel')}</Label>
                        <div className="flex items-center gap-4">
                            <Input
                                id="image-upload"
                                type="file"
                                accept="image/png, image/jpeg, image/webp"
                                onChange={handleImageChange}
                                className="hidden"
                                disabled={isLoading}
                            />
                            <Label
                                htmlFor="image-upload"
                                className={cn(buttonVariants({ variant: 'outline' }), 'cursor-pointer')}
                            >
                                <Camera className="mr-2 h-4 w-4" />
                                {t('chooseFileButton')}
                            </Label>
                            <span className="text-sm text-muted-foreground truncate">
                                {fileName || t('noFileChosenText')}
                            </span>
                        </div>
                        {imagePreview && (
                            <div className="mt-4 border rounded-lg p-2 bg-muted/50 flex justify-center">
                                <Image
                                src={imagePreview} alt={t('cardSpreadPreviewAlt')} data-ai-hint="tarot card spread user upload"
                                width={400} height={300} className="rounded-md object-contain max-h-[300px]"
                                />
                            </div>
                        )}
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
                    <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <AlertDialogTrigger asChild>
                            <Button className="w-full text-lg py-6" disabled={isLoading || creditsLoading || !imageDataUri || !hasSufficientCredits}>
                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                Ver Interpretação (-{READING_COST} {t('creditsUnit')})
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
            </Card>
        </div>
      
      {!isLoading && !interpretationResult && (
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
    </div>
  );
}
