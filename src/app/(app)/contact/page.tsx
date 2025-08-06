// src/app/(app)/contact/page.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Mail, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ContactPage() {
  const { toast } = useToast();
  const email = 'suportecorujamistica@gmail.com';

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    toast({
      title: 'E-mail Copiado!',
      description: 'O endereço de e-mail foi copiado para a área de transferência.',
    });
  };

  return (
    <div className="container mx-auto max-w-2xl p-4 sm:p-6 lg:p-8">
      <div className="animated-aurora-background rounded-xl">
        <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl">
          <CardHeader className="text-center">
            <Mail className="h-12 w-12 text-primary mx-auto mb-4" />
            <CardTitle className="text-4xl font-serif">Entre em Contato</CardTitle>
            <CardDescription className="text-lg">
              Tem alguma dúvida, sugestão ou feedback? Adoraríamos ouvir você.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-6 py-8">
              <p className="text-muted-foreground text-lg">
                Para qualquer questão, envie-nos uma mensagem diretamente para o e-mail abaixo:
              </p>
              <div className="group relative inline-block">
                <div 
                  className="absolute -inset-1 rounded-lg bg-gradient-to-r from-primary via-accent to-secondary opacity-75 blur transition duration-500 group-hover:opacity-100 group-hover:duration-200"
                ></div>
                <div className="relative rounded-lg bg-background px-6 py-4 text-2xl font-semibold text-foreground">
                  <a href={`mailto:${email}`} className="hover:text-primary transition-colors">
                    {email}
                  </a>
                </div>
              </div>
              <div>
                <Button onClick={handleCopyEmail} variant="outline">
                  <Copy className="mr-2 h-4 w-4" />
                  Copiar E-mail
                </Button>
              </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
