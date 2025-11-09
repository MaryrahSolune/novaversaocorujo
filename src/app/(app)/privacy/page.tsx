// src/app/(app)/privacy/page.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, User, Info, Lock, Cookie, Link2, Edit, Mail, Scale, Camera } from 'lucide-react';

export default function PrivacyPolicyPage() {
  const currentYear = new Date().getFullYear();

  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary">Política de Privacidade</h1>
        <p className="mt-2 text-muted-foreground">Última atualização: 26 de Julho de {currentYear}</p>
      </header>

      <div className="prose prose-lg dark:prose-invert max-w-none space-y-6 text-foreground/90 leading-relaxed text-justify">
        <p>
          A sua privacidade é crucial para nós. A política do Coruja Mística é respeitar a sua privacidade em relação a qualquer informação sua que possamos coletar em nossa plataforma.
        </p>

        <h2 className="text-primary flex items-center gap-2"><Info className="h-6 w-6"/>1. Informações que Coletamos:</h2>
        <p>
          Solicitamos informações pessoais apenas quando realmente precisamos delas para lhe fornecer um serviço. Fazemo-lo por meios justos e legais, com o seu conhecimento e consentimento. As informações que coletamos incluem:
        </p>
        <ul>
          <li><strong>Informações de Cadastro:</strong> Ao criar uma conta, coletamos seu nome, endereço de e-mail e senha (armazenada de forma segura e criptografada).</li>
          <li><strong>Dados de Uso:</strong> Informações sobre como você utiliza nossos serviços, como as leituras que realiza e as perguntas que faz.</li>
           <li><strong>Dados de Imagem (Leituras de Cartas):</strong> Ao utilizar a funcionalidade de leitura de cartas por foto, você nos concede acesso à imagem que escolher enviar de sua galeria ou capturar com sua câmera. Esta imagem é processada temporariamente por nossa Inteligência Artificial para gerar a interpretação e, em seguida, é <strong>descartada permanentemente</strong>. Não armazenamos suas fotos em nossos servidores após a análise.</li>
          <li><strong>Informações de Pagamento:</strong> Para a compra de créditos ("Estrelas"), utilizamos processadores de pagamento de terceiros (Stripe). Não armazenamos os detalhes completos do seu cartão de crédito em nossos servidores.</li>
        </ul>

        <h2 className="text-primary flex items-center gap-2"><Lock className="h-6 w-6"/>2. Como Usamos Suas Informações:</h2>
        <p>
          Usamos as informações que coletamos para:
        </p>
        <ul>
          <li>Prover, operar e manter nossa plataforma;</li>
          <li>Melhorar, personalizar e expandir nossos serviços;</li>
          <li>Entender e analisar como você usa nossa plataforma para otimizar a experiência;</li>
          <li>Desenvolver novos produtos, serviços e funcionalidades;</li>
          <li>Comunicar com você para atendimento ao cliente, atualizações e informações sobre o serviço;</li>
          <li>Processar suas transações e prevenir fraudes.</li>
        </ul>

        <h2 className="text-primary flex items-center gap-2"><ShieldCheck className="h-6 w-6"/>3. Segurança dos Dados:</h2>
        <p>
          A segurança dos seus dados é uma prioridade. Retemos as informações coletadas pelo tempo necessário para fornecer o serviço solicitado. Protegemos os dados dentro de meios comercialmente aceitáveis (como criptografia) para evitar perdas e roubos, bem como acesso, divulgação, cópia, uso ou modificação não autorizados.
        </p>

        <h2 className="text-primary flex items-center gap-2"><Cookie className="h-6 w-6"/>4. Cookies:</h2>
        <p>
          Utilizamos cookies essenciais para o funcionamento da plataforma, como manter sua sessão de login ativa e lembrar suas preferências. Não usamos cookies para rastreamento de publicidade de terceiros.
        </p>
        
        <h2 className="text-primary flex items-center gap-2"><User className="h-6 w-6"/>5. Uso por Menores de Idade:</h2>
        <p>
            Nossos serviços não são direcionados a menores de 18 anos. Não coletamos intencionalmente informações de identificação pessoal de menores de 18 anos. Se tomarmos conhecimento de que coletamos dados de um menor sem verificação do consentimento dos pais, tomaremos medidas para remover essas informações de nossos servidores.
        </p>

        <h2 className="text-primary flex items-center gap-2"><Link2 className="h-6 w-6"/>6. Links para Outros Sites:</h2>
        <p>
          Nossa plataforma pode conter links para sites externos que não são operados por nós. Esteja ciente de que não temos controle sobre o conteúdo e práticas desses sites e não podemos aceitar responsabilidade por suas respectivas políticas de privacidade.
        </p>

        <h2 className="text-primary flex items-center gap-2"><Edit className="h-6 w-6"/>7. Alterações a Esta Política de Privacidade:</h2>
        <p>
          Podemos atualizar nossa Política de Privacidade de tempos em tempos. Aconselhamos que você revise esta página periodicamente para quaisquer alterações. Notificaremos sobre quaisquer mudanças, publicando a nova Política de Privacidade nesta página.
        </p>
        
        <h2 className="text-primary flex items-center gap-2"><Scale className="h-6 w-6"/>8. Conformidade com a Lei Geral de Proteção de Dados (LGPD):</h2>
         <p>
            Operamos em conformidade com a Lei nº 13.709/2018 (LGPD). Isso significa que você, como titular dos dados, tem direitos garantidos sobre suas informações pessoais, incluindo:
        </p>
        <ul>
          <li><strong>Acesso aos dados:</strong> Você pode solicitar uma cópia das informações que temos sobre você.</li>
          <li><strong>Correção de dados:</strong> Você pode solicitar a correção de dados incompletos, inexatos ou desatualizados.</li>
          <li><strong>Eliminação dos dados:</strong> Você pode solicitar a exclusão de suas informações pessoais de nossos sistemas, ressalvadas as hipóteses legais de armazenamento.</li>
          <li><strong>Portabilidade dos dados:</strong> Você pode solicitar a transferência de seus dados para outro fornecedor de serviço.</li>
        </ul>
        <p>
            Para exercer qualquer um desses direitos, entre em contato conosco.
        </p>

        <h2 className="text-primary flex items-center gap-2"><Mail className="h-6 w-6"/>9. Contato:</h2>
        <p>
          Se você tiver alguma dúvida sobre como lidamos com dados do usuário e informações pessoais, entre em contato conosco através da nossa página de contato.
        </p>
      </div>
    </div>
  );
}
