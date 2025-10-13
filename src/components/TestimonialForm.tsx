
// src/components/TestimonialForm.tsx
'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, Send } from 'lucide-react';
import { addTestimonial } from '@/services/testimonialService';

interface TestimonialFormProps {
  readingType: string;
}

export function TestimonialForm({ readingType }: TestimonialFormProps) {
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!currentUser) {
      toast({ title: 'Erro', description: 'Você precisa estar logado para enviar um depoimento.', variant: 'destructive' });
      return;
    }
    if (comment.trim().length < 10) {
      toast({ title: 'Comentário muito curto', description: 'Por favor, escreva pelo menos 10 caracteres.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      await addTestimonial({
        userId: currentUser.uid,
        userName: currentUser.displayName || 'Anônimo',
        userAvatar: currentUser.avatar || null,
        comment,
        readingType,
      });
      setSubmitted(true);
      toast({ title: 'Obrigado!', description: 'Seu depoimento foi enviado com sucesso.' });
    } catch (error) {
      console.error('Failed to submit testimonial:', error);
      toast({ title: 'Erro', description: 'Não foi possível enviar seu depoimento. Tente novamente.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (submitted) {
    return (
      <Card className="animated-aurora-background">
        <div className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 text-center">
            <CardTitle>Obrigado pelo seu feedback!</CardTitle>
            <CardDescription className="mt-2">Sua opinião é muito importante para nós.</CardDescription>
        </div>
      </Card>
    );
  }

  return (
    <Card className="animated-aurora-background">
      <div className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Gostou da sua leitura?</CardTitle>
          <CardDescription>Deixe seu comentário para que outras pessoas possam conhecer o poder da Coruja Mística.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid w-full gap-2">
            <Label htmlFor="testimonial-comment">Seu Comentário</Label>
            <Textarea
              id="testimonial-comment"
              placeholder="Escreva sua opinião aqui..."
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleSubmit} disabled={isSubmitting || comment.trim().length < 10} className="w-full">
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Enviar Depoimento
          </Button>
        </CardFooter>
      </div>
    </Card>
  );
}
