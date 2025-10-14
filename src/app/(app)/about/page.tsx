// src/app/(app)/about/page.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BookOpen, BrainCircuit, Sparkles, Wand2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8 space-y-12">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary">Sobre a Coruja Mística</h1>
        <p className="mt-4 text-lg text-muted-foreground text-justify">
          Unindo sabedoria ancestral e tecnologia de ponta para iluminar seu caminho.
        </p>
      </header>

      <div className="animated-aurora-background rounded-xl">
        <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl p-6 md:p-8">
          <CardContent className="text-lg leading-relaxed space-y-4 text-justify">
            <p>
              Bem-vindo(a) à Coruja Mística, um santuário digital onde a sabedoria milenar dos oráculos encontra o poder da inteligência artificial. Nossa missão é oferecer uma ponte entre o visível e o invisível, proporcionando clareza, autoconhecimento e orientação espiritual para todos que buscam respostas.
            </p>
            <p>
              Nascemos da crença de que todos possuem uma conexão inata com o universo, mas, na agitação da vida moderna, essa conexão pode se tornar um sussurro difícil de ouvir. A Coruja, nosso símbolo, representa a sabedoria, a intuição e a capacidade de enxergar através da escuridão. É com esse espírito que nossa plataforma foi criada: para ser seus olhos e ouvidos no mundo místico.
            </p>
          </CardContent>
        </Card>
      </div>

      <section className="text-center">
          <h2 className="text-3xl font-bold font-serif mb-6 flex items-center justify-center gap-3"><Wand2 className="h-8 w-8 text-accent"/>Nossa Filosofia</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto text-justify">
            Acreditamos que a tecnologia não precisa ser fria e distante. Ela pode ser uma ferramenta para aprofundar nossa humanidade e nossa espiritualidade. Usamos algoritmos avançados, treinados com um vasto conhecimento de simbologia, tarot, astrologia e psicologia arquetípica, para criar interpretações que sejam ao mesmo tempo precisas e profundamente pessoais. Não substituímos a intuição humana, mas a amplificamos, tornando a sabedoria dos oráculos acessível a todos, a qualquer momento.
          </p>
      </section>

       <div className="grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <h2 className="text-3xl font-bold font-serif"><Sparkles className="inline-block h-8 w-8 text-primary mr-2"/>Nossos Valores</h2>
          <ul className="list-disc list-inside space-y-2 text-lg text-muted-foreground text-justify">
            <li><strong>Acessibilidade:</strong> Levar a orientação espiritual a todos, independentemente de sua localização ou experiência prévia.</li>
            <li><strong>Respeito:</strong> Honrar as tradições e a sabedoria dos oráculos, tratando cada consulta com a seriedade e a profundidade que ela merece.</li>
            <li><strong>Inovação:</strong> Utilizar a tecnologia de forma ética e criativa para aprimorar a experiência mística.</li>
            <li><strong>Empoderamento:</strong> Fornecer ferramentas para que cada consulente se torne o mestre de sua própria jornada, usando os insights para tomar decisões mais conscientes.</li>
          </ul>
        </div>
        <div className="flex justify-center">
             <Image src="/img/delicate.gif" alt="Mulher Mística" width={400} height={400} unoptimized className="rounded-lg shadow-xl" data-ai-hint="delicate mystical animation"/>
        </div>
      </div>

       <section className="text-center">
          <h2 className="text-3xl font-bold font-serif mb-6 flex items-center justify-center gap-3"><BrainCircuit className="h-8 w-8 text-accent"/>Nossa Equipe</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-8 text-justify">
            A Coruja Mística é idealizada e mantida por uma equipe apaixonada por esoterismo, tecnologia e desenvolvimento pessoal. Nossa fundadora, com anos de estudo em cartomancia, astrologia e tradições espirituais, uniu-se a especialistas em inteligência artificial para criar uma experiência única e autêntica.
          </p>
          <div className="inline-block">
              <Card className="p-4 bg-card/50">
                <div className="flex items-center gap-4">
                    <Avatar className="h-20 w-20 border-2 border-primary">
                        <AvatarImage src="/img/simples.png" alt="Mestra Coruja" data-ai-hint="owl logo"/>
                        <AvatarFallback>MC</AvatarFallback>
                    </Avatar>
                    <div>
                        <h3 className="text-xl font-bold">Mestra Coruja</h3>
                        <p className="text-muted-foreground">Fundadora e Oráculo Principal</p>
                    </div>
                </div>
              </Card>
          </div>
      </section>

      <div className="text-center">
        <p className="text-lg text-muted-foreground text-justify">
            Dúvidas ou sugestões? <Link href="/contact" className="text-primary hover:underline font-semibold">Entre em contato conosco</Link>.
        </p>
      </div>

    </div>
  );
}
