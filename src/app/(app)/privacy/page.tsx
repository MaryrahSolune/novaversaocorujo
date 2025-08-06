// src/app/(app)/privacy/page.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary">Política de Privacidade</h1>
        <p className="mt-2 text-muted-foreground">Última atualização: 24 de Julho de 2024</p>
      </header>

      <div className="prose prose-lg dark:prose-invert max-w-none space-y-6 text-foreground/90 leading-relaxed text-justify">
        <p>
          A sua privacidade é importante para nós. É política do Coruja Mística respeitar a sua privacidade em relação a qualquer informação sua que possamos coletar no site Coruja Mística, e outros sites que possuímos e operamos.
        </p>

        <h2 className="flex items-center gap-2"><ShieldCheck className="h-6 w-6 text-accent"/>1. Informações que Coletamos</h2>
        <p>
          Solicitamos informações pessoais apenas quando realmente precisamos delas para lhe fornecer um serviço. Fazemo-lo por meios justos e legais, com o seu conhecimento e consentimento. Também informamos por que estamos coletando e como será usado. As informações que coletamos incluem:
        </p>
        <ul>
          <li><strong>Informações de Cadastro:</strong> Quando você cria uma conta, coletamos seu nome, endereço de e-mail e senha.</li>
          <li><strong>Dados de Uso:</strong> Informações sobre como você utiliza nossos serviços, como as leituras que realiza (tarot, sonhos, etc.) e as perguntas que faz. As imagens enviadas para leitura são processadas e descartadas, não sendo armazenadas permanentemente.</li>
          <li><strong>Informações de Pagamento:</strong> Para a compra de créditos, utilizamos processadores de pagamento de terceiros (Stripe, Mercado Pago). Não armazenamos os detalhes completos do seu cartão de crédito em nossos servidores.</li>
        </ul>

        <h2>2. Como Usamos Suas Informações</h2>
        <p>
          Usamos as informações que coletamos de várias maneiras, incluindo para:
        </p>
        <ul>
          <li>Prover, operar e manter nosso site;</li>
          <li>Melhorar, personalizar e expandir nosso site;</li>
          <li>Entender e analisar como você usa nosso site;</li>
          <li>Desenvolver novos produtos, serviços, recursos e funcionalidades;</li>
          <li>Comunicar com você, diretamente ou através de um de nossos parceiros, incluindo para atendimento ao cliente, para fornecer atualizações e outras informações relacionadas ao site e para fins de marketing e promocionais;</li>
          <li>Enviar e-mails;</li>
          <li>Encontrar e prevenir fraudes.</li>
        </ul>

        <h2>3. Segurança dos Dados</h2>
        <p>
          A segurança dos seus dados é uma prioridade. Retemos as informações coletadas pelo tempo necessário para fornecer o serviço solicitado. Quando armazenamos dados, protegemos dentro de meios comercialmente aceitáveis para evitar perdas e roubos, bem como acesso, divulgação, cópia, uso ou modificação não autorizados.
        </p>

        <h2>4. Cookies</h2>
        <p>
          Utilizamos cookies para melhorar a experiência do usuário. Um cookie é um pequeno arquivo de texto que um site armazena no seu computador ou dispositivo móvel quando você visita o site. Ele permite que o site se lembre de suas ações e preferências (como login, idioma, tamanho da fonte e outras preferências de exibição) por um período de tempo.
        </p>

        <h2>5. Direitos do Usuário</h2>
        <p>
          Você tem o direito de recusar nossa solicitação de informações pessoais, entendendo que talvez não possamos fornecer alguns dos serviços desejados. Você também tem o direito de acessar, corrigir ou excluir suas informações pessoais a qualquer momento através das configurações do seu perfil ou entrando em contato conosco.
        </p>

        <h2>6. Links para Outros Sites</h2>
        <p>
          O nosso site pode ter links para sites externos que não são operados por nós. Esteja ciente de que não temos controle sobre o conteúdo e práticas desses sites e não podemos aceitar responsabilidade por suas respectivas políticas de privacidade.
        </p>

        <h2>7. Alterações a Esta Política de Privacidade</h2>
        <p>
          Podemos atualizar nossa Política de Privacidade de tempos em tempos. Aconselhamos que você revise esta página periodicamente para quaisquer alterações. Notificaremos sobre quaisquer alterações, publicando a nova Política de Privacidade nesta página.
        </p>

        <h2>8. Contato</h2>
        <p>
          Se você tiver alguma dúvida sobre como lidamos com dados do usuário e informações pessoais, entre em contato conosco através da nossa página de contato.
        </p>
      </div>
    </div>
  );
}
