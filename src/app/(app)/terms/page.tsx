// src/app/(app)/terms/page.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText } from 'lucide-react';
import Link from 'next/link';

export default function TermsOfServicePage() {
  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary">Termos de Serviço</h1>
        <p className="mt-2 text-muted-foreground">Última atualização: 24 de Julho de 2024</p>
      </header>

      <div className="prose prose-lg dark:prose-invert max-w-none space-y-6 text-foreground/90 leading-relaxed text-justify">
        <h2 className="text-primary">1. Termos:</h2>
        <p>
          Ao acessar ao site <Link href="/">Coruja Mística</Link>, concorda em cumprir estes termos de serviço, todas as leis e regulamentos aplicáveis ​​e concorda que é responsável pelo cumprimento de todas as leis locais aplicáveis. Se você não concordar com algum desses termos, está proibido de usar ou acessar este site. Os materiais contidos neste site são protegidos pelas leis de direitos autorais e marcas comerciais aplicáveis.
        </p>

        <h2 className="text-primary">2. Uso de Licença:</h2>
        <p>
          É concedida permissão para baixar temporariamente uma cópia dos materiais (informações ou software) no site Coruja Mística, apenas para visualização transitória pessoal e não comercial. Esta é a concessão de uma licença, não uma transferência de título e, sob esta licença, você não pode:
        </p>
        <ol>
          <li>modificar ou copiar os materiais;</li>
          <li>usar os materiais para qualquer finalidade comercial ou para exibição pública (comercial ou não comercial);</li>
          <li>tentar descompilar ou fazer engenharia reversa de qualquer software contido no site Coruja Mística;</li>
          <li>remover quaisquer direitos autorais ou outras notações de propriedade dos materiais; ou</li>
          <li>transferir os materiais para outra pessoa ou 'espelhe' os materiais em qualquer outro servidor.</li>
        </ol>
        <p>
          Esta licença será automaticamente rescindida se você violar alguma dessas restrições e poderá ser rescindida por Coruja Mística a qualquer momento. Ao encerrar a visualização desses materiais ou após o término desta licença, você deve apagar todos os materiais baixados em sua posse, seja em formato eletrônico ou impresso.
        </p>
        
        <h2 className="text-primary">3. Isenção de Responsabilidade:</h2>
        <ol>
          <li>Os materiais no site da Coruja Mística são fornecidos 'como estão'. Coruja Mística não oferece garantias, expressas ou implícitas, e, por este meio, isenta e nega todas as outras garantias, incluindo, sem limitação, garantias implícitas ou condições de comercialização, adequação a um fim específico ou não violação de propriedade intelectual ou outra violação de direitos.</li>
          <li>Além disso, o Coruja Mística não garante ou faz qualquer representação relativa à precisão, aos resultados prováveis ​​ou à confiabilidade do uso dos materiais em seu site ou de outra forma relacionado a esses materiais ou em sites vinculados a este site.</li>
          <li>As interpretações fornecidas por nossa plataforma são geradas por inteligência artificial e destinam-se a fins de entretenimento, autoconhecimento e orientação espiritual. Elas não substituem o aconselhamento profissional (médico, legal, financeiro, etc.). As decisões tomadas com base nas informações deste site são de sua exclusiva responsabilidade.</li>
        </ol>

        <h2 className="text-primary">4. Limitações:</h2>
        <p>
          Em nenhum caso o Coruja Mística ou seus fornecedores serão responsáveis ​​por quaisquer danos (incluindo, sem limitação, danos por perda de dados ou lucro ou devido a interrupção dos negócios) decorrentes do uso ou da incapacidade de usar os materiais em Coruja Mística, mesmo que Coruja Mística ou um representante autorizado da Coruja Mística tenha sido notificado oralmente ou por escrito da possibilidade de tais danos. Como algumas jurisdições não permitem limitações em garantias implícitas, ou limitações de responsabilidade por danos consequentes ou incidentais, essas limitações podem não se aplicar a você.
        </p>

        <h2 className="text-primary">5. Precisão dos Materiais:</h2>
        <p>
          Os materiais exibidos no site da Coruja Mística podem incluir erros técnicos, tipográficos ou fotográficos. Coruja Mística não garante que qualquer material em seu site seja preciso, completo ou atual. Coruja Mística pode fazer alterações nos materiais contidos em seu site a qualquer momento, sem aviso prévio. No entanto, Coruja Mística não se compromete a atualizar os materiais.
        </p>

        <h2 className="text-primary">6. Links:</h2>
        <p>
          O Coruja Mística não analisou todos os sites vinculados ao seu site e não é responsável pelo conteúdo de nenhum site vinculado. A inclusão de qualquer link não implica endosso por Coruja Mística do site. O uso de qualquer site vinculado é por conta e risco do usuário.
        </p>

        <h3 className="text-primary">Modificações:</h3>
        <p>
          O Coruja Mística pode revisar estes termos de serviço do site a qualquer momento, sem aviso prévio. Ao usar este site, você concorda em ficar vinculado à versão atual desses termos de serviço.
        </p>

        <h3 className="text-primary">Lei Aplicável:</h3>
        <p>
          Estes termos e condições são regidos e interpretados de acordo com as leis do Brasil e você se submete irrevogavelmente à jurisdição exclusiva dos tribunais naquele estado ou localidade.
        </p>
      </div>
    </div>
  );
}
