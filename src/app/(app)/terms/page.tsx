// src/app/(app)/terms/page.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Shield, User, Star, Camera } from 'lucide-react';
import Link from 'next/link';

export default function TermsOfServicePage() {
  const currentYear = new Date().getFullYear();

  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary">Termos de Serviço</h1>
        <p className="mt-2 text-muted-foreground">Última atualização: 26 de Julho de {currentYear}</p>
      </header>

      <div className="prose prose-lg dark:prose-invert max-w-none space-y-6 text-foreground/90 leading-relaxed text-justify">
        <p>
          Ao acessar e utilizar a plataforma <Link href="/">Coruja Mística</Link> ("Plataforma"), você concorda em cumprir estes termos de serviço, todas as leis e regulamentos aplicáveis. Se você não concordar com algum destes termos, está proibido de usar ou acessar este site.
        </p>
        
        <h2 className="flex items-center gap-2 text-primary"><User className="h-6 w-6"/>1. Elegibilidade e Contas de Usuário:</h2>
        <ol>
          <li>
            <strong>Você deve ter pelo menos 18 anos de idade para criar uma conta e utilizar nossos serviços.</strong> Ao criar uma conta, você declara e garante que tem a idade legal para formar um contrato vinculativo.
          </li>
          <li>
            Para acessar certas funcionalidades da Plataforma, você deve se registrar. Você é responsável por manter a confidencialidade de sua senha e por todas as atividades que ocorrem em sua conta. Você concorda em nos notificar imediatamente sobre qualquer uso não autorizado.
          </li>
        </ol>

        <h2 className="flex items-center gap-2 text-primary"><Star className="h-6 w-6"/>2. Uso de Créditos ("Estrelas"):</h2>
        <p>
          A Plataforma utiliza um sistema de créditos, denominados "Estrelas", para acessar serviços de interpretação. As Estrelas podem ser adquiridas através de pacotes pagos ou obtidas gratuitamente através de promoções. As Estrelas adquiridas não são reembolsáveis e não possuem valor monetário fora da Plataforma.
        </p>

        <h2 className="flex items-center gap-2 text-primary"><FileText className="h-6 w-6"/>3. Licença de Uso e Conteúdo do Usuário:</h2>
        <p>
          É concedida permissão para usar os serviços da Plataforma para fins pessoais e não comerciais. Esta é a concessão de uma licença, não uma transferência de título. Sob esta licença, você não pode:
        </p>
        <ol>
          <li>Modificar, copiar ou criar trabalhos derivados dos materiais ou interpretações para fins comerciais;</li>
          <li>Usar os materiais para qualquer finalidade comercial ou para exibição pública sem permissão;</li>
          <li>Tentar descompilar ou fazer engenharia reversa de qualquer software ou algoritmo contido na Plataforma;</li>
          <li>Utilizar a Plataforma para qualquer propósito ilegal ou para assediar, abusar ou prejudicar outra pessoa;</li>
          <li>Tentar contornar o sistema de créditos ou acessar funcionalidades pagas sem a devida aquisição de Estrelas;</li>
          <li>Remover quaisquer direitos autorais ou outras notações de propriedade dos materiais.</li>
        </ol>
        <p>
          Ao enviar conteúdo para a Plataforma, como imagens de suas tiragens de cartas, você nos concede uma licença mundial, não exclusiva, isenta de royalties e limitada, para usar, reproduzir e processar tal conteúdo <strong>única e exclusivamente com o propósito de fornecer o serviço de interpretação solicitado</strong>. Conforme nossa Política de Privacidade, este conteúdo não é armazenado permanentemente. Você declara e garante que possui todos os direitos necessários sobre o conteúdo que envia.
        </p>
        <p>
         <strong>Esta licença será automaticamente rescindida se você violar alguma destas restrições. Reservamo-nos o direito de suspender ou cancelar sua conta, sem aviso prévio, caso seja detectada qualquer violação destes termos ou comportamento desrespeitoso para com a plataforma ou outros usuários.</strong>
        </p>
        
        <h2 className="flex items-center gap-2 text-primary"><Shield className="h-6 w-6"/>4. Isenção de Responsabilidade:</h2>
        <ol>
          <li>
            Os serviços e materiais na Plataforma Coruja Mística são fornecidos "como estão". As interpretações geradas por nossa inteligência artificial são destinadas exclusivamente para fins de <strong>entretenimento e autoconhecimento</strong>.
          </li>
          <li>
            <strong>As leituras não substituem, e não devem ser usadas como substitutas para, aconselhamento profissional de áreas como medicina, psicologia, direito, finanças ou qualquer outro campo profissional.</strong> As decisões que você toma com base nas informações obtidas em nossa Plataforma são de sua exclusiva responsabilidade.
          </li>
          <li>
            Coruja Mística não garante a precisão, os resultados prováveis ou a confiabilidade das interpretações. A natureza dos oráculos e da IA implica que as leituras são subjetivas e abertas à interpretação pessoal. Não garantimos que a Plataforma estará sempre disponível, ininterrupta ou livre de erros.
          </li>
        </ol>

        <h2 className="flex items-center gap-2 text-primary">5. Limitações de Responsabilidade:</h2>
        <p>
          Em nenhum caso o Coruja Mística ou seus fornecedores serão responsáveis por quaisquer danos (incluindo, sem limitação, danos por perda de dados, lucro, ou devido a interrupção dos negócios) decorrentes do uso, ou da incapacidade de usar, os materiais e serviços na Plataforma Coruja Mística.
        </p>

        <h2 className="flex items-center gap-2 text-primary">6. Links Externos:</h2>
        <p>
          A Plataforma pode conter links para sites externos que não são operados por nós. Esteja ciente de que não temos controle sobre o conteúdo e práticas desses sites e não podemos aceitar responsabilidade por suas respectivas políticas de privacidade.
        </p>

        <h2 className="flex items-center gap-2 text-primary">7. Modificações nos Termos:</h2>
        <p>
          O Coruja Mística pode revisar estes termos de serviço a qualquer momento, sem aviso prévio. Ao usar esta Plataforma, você concorda em ficar vinculado à versão atual destes termos de serviço.
        </p>

        <h2 className="flex items-center gap-2 text-primary">8. Lei Aplicável:</h2>
        <p>
          Estes termos e condições são regidos e interpretados de acordo com as leis do Brasil, e você se submete irrevogavelmente à jurisdição exclusiva dos tribunais naquele estado ou localidade.
        </p>
      </div>
    </div>
  );
}
