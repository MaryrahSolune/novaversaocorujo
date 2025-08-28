
// src/app/(app)/astrology/page.tsx
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sun, Moon, Sparkles, Save, Edit, MapPin, Calendar, Clock, BookOpenText, Star, Shield, Wand2, Info, User, Atom, Heart, Bot, BrainCircuit, Waves, Wind, Mountain, Diamond } from 'lucide-react';
import { updateUserProfile, type UserProfileData } from '@/services/userService';
import { getTodayTransits, type PlanetTransit } from '@/services/astrologyService';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { generateAstralBlessing, type GenerateAstralBlessingOutput } from '@/ai/flows/generate-astral-blessing';
import Image from 'next/image';
import { AdSlot } from '@/components/AdSlot';
import { SunIcon as CustomSunIcon, MoonIcon as CustomMoonIcon } from '@/components/MysticIcons';

interface BirthChartData {
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
}

export default function AstrologyPage() {
  const { userProfile, refreshUserProfile, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [birthChart, setBirthChart] = useState<BirthChartData>({
    name: '',
    birthDate: '',
    birthTime: '',
    birthLocation: 'SÃO PAULO / SP',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [transits, setTransits] = useState<PlanetTransit[]>([]);
  const [isLoadingTransits, setIsLoadingTransits] = useState(true);
  const [astralImage, setAstralImage] = useState<GenerateAstralBlessingOutput | null>(null);
  const [isLoadingImage, setIsLoadingImage] = useState(false);


  useEffect(() => {
    if (userProfile) {
      if (userProfile.birthChart) {
        setBirthChart(userProfile.birthChart);
        setIsEditing(false);
      } else {
        setIsEditing(true); 
      }
      if (userProfile.displayName && !userProfile.birthChart?.name) {
        setBirthChart(prev => ({ ...prev, name: userProfile.displayName! }));
      }
    }
  }, [userProfile]);

  const { personalizedPlanetData, personalizedAnalysisData } = useMemo(() => {
    const dataSets: Record<string, { planet: string; sign: string }[]> = {
        '0': [{ planet: 'Sol', sign: 'Capricórnio' }, { planet: 'Lua', sign: 'Touro' }, { planet: 'Ascendente', sign: 'Virgem' }],
        '1': [{ planet: 'Sol', sign: 'Aquário' }, { planet: 'Lua', sign: 'Gêmeos' }, { planet: 'Ascendente', sign: 'Libra' }],
        '2': [{ planet: 'Sol', sign: 'Áries' }, { planet: 'Lua', sign: 'Leão' }, { planet: 'Ascendente', sign: 'Câncer' }],
        '3': [{ planet: 'Sol', sign: 'Touro' }, { planet: 'Lua', sign: 'Virgem' }, { planet: 'Ascendente', sign: 'Escorpião' }],
        '4': [{ planet: 'Sol', sign: 'Gêmeos' }, { planet: 'Lua', sign: 'Libra' }, { planet: 'Ascendente', sign: 'Sagitário' }],
        '5': [{ planet: 'Sol', sign: 'Câncer' }, { planet: 'Lua', sign: 'Escorpião' }, { planet: 'Ascendente', sign: 'Capricórnio' }],
        '6': [{ planet: 'Sol', sign: 'Leão' }, { planet: 'Lua', sign: 'Sagitário' }, { planet: 'Ascendente', sign: 'Aquário' }],
        '7': [{ planet: 'Sol', sign: 'Virgem' }, { planet: 'Lua', sign: 'Capricórnio' }, { planet: 'Ascendente', sign: 'Peixes' }],
        '8': [{ planet: 'Sol', sign: 'Libra' }, { planet: 'Lua', sign: 'Aquário' }, { planet: 'Ascendente', sign: 'Áries' }],
        '9': [{ planet: 'Sol', sign: 'Escorpião' }, { planet: 'Lua', sign: 'Peixes' }, { planet: 'Ascendente', sign: 'Touro' }],
    };

    const personalizedAnalysisDataSets: Record<string, { summary: string; advice: string; loveAdvice: string; workAdvice: string; starsAdvice: string; spiritualAdvice: string; }> = {
      '0': {
        summary: "Você é a personificação da ambição disciplinada (Sol em Capricórnio) com uma alma que anseia por segurança tangível e prazeres sensoriais (Lua em Touro). Sua forma de interagir com o mundo é metódica e precisa (Ascendente em Virgem). Você constrói seus sonhos tijolo por tijolo, com uma paciência que poucos possuem.",
        advice: "Seu maior desafio é evitar a rigidez e o pessimismo, aprendendo a fluir com o inesperado. Sua jornada espiritual consiste em encontrar o sagrado na estrutura, na ordem e no trabalho bem-feito. A terra é seu elemento de poder. Práticas como jardinagem, cerâmica ou longas caminhadas na natureza podem ancorar sua energia.",
        loveAdvice: "Você busca um amor que seja um porto seguro. A lealdade (Touro) e a praticidade (Virgem) são inegociáveis. Mostre seu afeto através de atos de serviço, mas não se esqueça de verbalizar. Permita que a vulnerabilidade apareça; nem tudo precisa ser perfeito para ser real.",
        workAdvice: "Sua ética de trabalho é impecável. Você prospera em ambientes que valorizam a estrutura e recompensam o esforço a longo prazo. Posições de gestão, planejamento e finanças são naturais para você. Lembre-se de delegar e confiar nos outros; você não precisa fazer tudo sozinho.",
        starsAdvice: "A Lua em Virgem hoje ativa seu lado mais crítico e detalhista. Previsão: Use essa energia para organizar suas finanças ou planejar os próximos passos de um projeto. Um detalhe que você notar hoje pode se provar crucial para o sucesso futuro. Evite a autocrítica excessiva.",
        spiritualAdvice: "Sua jornada espiritual consiste em encontrar o sagrado na estrutura, na ordem e no trabalho bem-feito. A terra é seu elemento de poder. Práticas como jardinagem, cerâmica ou longas caminhadas na natureza podem ancorar sua energia e conectar você com a paciência e a resiliência do seu núcleo astrológico."
      },
      '1': {
          summary: "Com o Sol em Aquário, sua essência é a de um visionário, sempre à frente do seu tempo. Sua Lua em Gêmeos lhe dá uma mente ágil e uma necessidade de comunicação, enquanto o Ascendente em Libra o torna um mediador charmoso e sociável. Você é a cola que une diferentes grupos de pessoas.",
          advice: "Sua missão é conectar pessoas e ideias, mas cuidado para não se perder na superficialidade. A meditação pode ajudar a acalmar sua mente geminiana. Encontre causas que ressoem com seu espírito humanitário aquariano para dar propósito à sua sociabilidade libriana.",
          loveAdvice: "Você precisa de um parceiro que estimule sua mente. Conversas inteligentes são o seu afrodisíaco. Seu charme libriano atrai muitos, mas sua necessidade de liberdade aquariana pode dificultar o compromisso. Busque alguém que seja seu melhor amigo e respeite seu espaço.",
          workAdvice: "Você brilha em carreiras que envolvem comunicação, tecnologia, causas sociais e networking. Sua capacidade de ver 'o todo' e de conectar pessoas o torna um excelente líder de equipe ou estrategista. A rotina pode ser sua maior inimiga; busque projetos dinâmicos.",
          starsAdvice: "Mercúrio, seu regente lunar, faz um aspecto harmonioso com Júpiter. Previsão: Um dia excelente para negociações, apresentações ou para ter aquela conversa importante. Suas palavras terão peso e sua capacidade de persuasão estará em alta. Uma boa notícia pode chegar por e-mail ou mensagem.",
          spiritualAdvice: "Sua missão espiritual é ser a ponte entre o futuro e o presente. Conecte pessoas e ideias, mas cuidado para não se perder na superficialidade. A meditação pode ajudar a acalmar sua mente geminiana. Encontre causas que ressoem com seu espírito humanitário para dar propósito à sua sociabilidade."
      },
      '2': {
          summary: "Você é uma força da natureza. Sua essência é pura iniciativa e coragem (Sol em Áries), suas emoções são expansivas e dramáticas (Lua em Leão), e sua persona pública é protetora e sensível (Ascendente em Câncer). Você lidera com o coração e defende os seus com unhas e dentes.",
          advice: "Seu propósito é ser um 'líder-guardião', aquele que usa sua força para proteger e nutrir. A espiritualidade é seu porto seguro. Práticas que conectem você com o elemento água, como meditar perto de um rio ou do mar, podem acalmar seu fogo interior. Aprender a diferenciar proteção de controle é uma de suas grandes lições. Ao canalizar sua imensa energia criativa para projetos que beneficiem sua 'tribo' (família, amigos, comunidade), você encontrará sua maior realização.",
          loveAdvice: "Sua necessidade de atenção (Lua em Leão) e seu desejo por diálogo (Vênus em Gêmeos) pedem um parceiro que seja seu fã número um e seu melhor amigo. A sensibilidade do seu ascendente em Câncer precisa de segurança. Seja claro sobre suas necessidades emocionais. O amor florescerá quando seu parceiro admirar sua força (Áries) e acolher sua vulnerabilidade (Câncer).",
          workAdvice: "Use sua coragem ariana para iniciar projetos. Sua comunicação taurina lhe dá a persistência para levá-los até o fim. Posições de liderança são naturais para você. Apenas tome cuidado para não agir de forma protetora demais com sua equipe (Marte em Câncer), dando-lhes espaço para crescer.",
          starsAdvice: "A Lua em Sagitário hoje faz um belo trígono com seu Sol em Áries e sua Lua em Leão, criando um dia de grande energia, otimismo e criatividade. É um dos melhores dias do mês para você. Previsão: Uma porta se abrirá no trabalho ou em um projeto pessoal. Sua confiança estará em alta e sua capacidade de liderança será notada. Avance sem medo.",
          spiritualAdvice: "Seu propósito é ser um 'líder-guardião', aquele que usa sua força para proteger e nutrir. A espiritualidade é seu porto seguro. Práticas que conectem você com o elemento água, como meditar perto de um rio ou do mar, podem acalmar seu fogo interior. Aprender a diferenciar proteção de controle é sua grande lição."
      },
      '3': {
          summary: "Sua essência é estável e sensual, com um profundo apreço pela beleza e segurança do mundo material (Sol em Touro). Suas emoções são regidas pela praticidade e uma necessidade de ordem (Lua em Virgem), o que faz de você alguém que demonstra afeto através de atos de serviço. Contudo, sua persona pública é magnética, intensa e misteriosa (Ascendente em Escorpião), escondendo uma profundidade que poucos conseguem acessar. Sua mente é ágil e versátil (Mercúrio em Gêmeos), e seu coração busca um amor protetor e familiar (Vênus em Câncer).",
          advice: "Seu caminho espiritual envolve aprender a confiar na intuição (Escorpião) e a se desapegar do controle excessivo (Touro/Virgem). Você tem um talento natural para transformar o caos em ordem. Práticas como a meditação ou o yoga podem ajudar a conectar sua mente prática com sua alma profunda. Não tema a intensidade; é nela que reside seu maior poder.",
          loveAdvice: "Você busca um amor que seja ao mesmo tempo um porto seguro (Touro) e uma conexão de alma profunda (Escorpião). Lealdade não é negociável. Você pode parecer reservado no início, mas sua intensidade e paixão são incomparáveis. Permita-se ser vulnerável com quem conquista sua confiança.",
          workAdvice: "Você é excelente em funções que exigem análise detalhada, estratégia e gestão de recursos. Finanças, pesquisa, e áreas de cura ou investigação são campos férteis. Sua capacidade de ver o que está oculto (Escorpião) e de construir com solidez (Touro) é sua maior vantagem competitiva.",
          starsAdvice: "Hoje, o Sol em Touro forma uma oposição a Netuno. Previsão: Cuidado com enganos ou mal-entendidos, especialmente em questões financeiras ou de trabalho. Confie em fatos, não em promessas vagas. Um bom dia para atividades criativas, mas não para tomar decisões importantes baseadas apenas na intuição.",
          spiritualAdvice: "Seu caminho espiritual envolve aprender a confiar na intuição (Escorpião) e a se desapegar do controle excessivo (Touro/Virgem). Você tem um talento natural para transformar o caos em ordem. Práticas como a meditação ou o yoga podem ajudar a conectar sua mente prática com sua alma profunda. Não tema a intensidade; é nela que reside seu maior poder."
      },
      '4': {
          summary: "Sua essência é curiosa, comunicativa e adaptável (Sol em Gêmeos). Suas emoções buscam harmonia e justiça (Lua em Libra), e sua persona pública é otimista e expansiva (Ascendente em Sagitário). Você é um eterno estudante e professor, alguém que anseia por liberdade e por compartilhar conhecimento. Sua mente é seu maior patrimônio.",
          advice: "Seu desafio é encontrar foco em meio a tantos interesses. A energia de Sagitário o impulsiona para grandes jornadas, mas a dualidade de Gêmeos pode dispersar sua energia. Defina metas claras. Práticas de 'mindfulness' podem ajudar a ancorar sua mente inquieta. Sua missão é traduzir grandes filosofias (Sagitário) em linguagem acessível (Gêmeos).",
          loveAdvice: "O diálogo é a base de seus relacionamentos. Você se apaixona por mentes brilhantes e espíritos livres. A parceria ideal é aquela que combina amizade, aventura e debates estimulantes. Cuidado para não racionalizar demais os sentimentos; permita que seu coração libriano guie algumas decisões.",
          workAdvice: "Carreiras em educação, comunicação, direito, turismo e marketing são perfeitas para você. Você precisa de um trabalho que ofereça variedade e a oportunidade de aprender constantemente. Ambientes muito rígidos ou repetitivos podem sufocar sua criatividade.",
          starsAdvice: "Júpiter, seu regente de ascendente, está bem aspectado. Previsão: Um dia de sorte e expansão. Uma oportunidade de viagem, estudo ou um novo projeto pode surgir. Sua visão otimista contagiará os outros. Acredite na sua intuição e diga 'sim' para uma nova aventura.",
          spiritualAdvice: "Sua missão é traduzir grandes filosofias (Sagitário) em linguagem acessível (Gêmeos). Seu desafio é encontrar foco em meio a tantos interesses. Práticas de 'mindfulness' podem ajudar a ancorar sua mente inquieta, permitindo que você compartilhe sua sabedoria sem se dispersar."
      },
      '5': {
          summary: "Protetor, sensível e emocionalmente profundo, você é a personificação do cuidador. Seu Sol em Câncer lhe dá uma forte conexão com a família e o lar, sua Lua em Escorpião intensifica suas emoções, dando-lhe uma intuição poderosa e uma natureza apaixonada, e seu Ascendente em Capricórnio o apresenta ao mundo com uma fachada séria e responsável.",
          advice: "Sob sua aparência reservada (Capricórnio) existe um oceano de emoções (Câncer/Escorpião). Seu caminho é aprender a expressar essa profundidade sem medo de ser vulnerável. A lealdade é seu valor mais sagrado. Você tem um dom natural para criar espaços seguros e nutritivos para os outros. Use essa habilidade para curar e transformar.",
          loveAdvice: "Você não busca um amor passageiro, mas uma conexão de alma. A segurança e a lealdade são fundamentais. Você é extremamente protetor e devotado, mas precisa ter cuidado com o ciúme e a possessividade (Escorpião). Um parceiro que entenda sua necessidade de segurança e não tema sua intensidade emocional será o ideal.",
          workAdvice: "Você se destaca em áreas que exigem responsabilidade e cuidado, como gestão, saúde, setor imobiliário e finanças. Sua intuição escorpiana lhe dá um talento para a investigação e para descobrir o que está oculto. Você constrói impérios para proteger quem ama.",
          starsAdvice: "A Lua, seu regente solar, está em um aspecto tenso com Saturno. Previsão: Você pode se sentir mais sobrecarregado ou melancólico hoje. Responsabilidades familiares ou profissionais podem parecer mais pesadas. Seja gentil consigo mesmo. É um bom dia para introspecção, não para grandes decisões emocionais.",
          spiritualAdvice: "Sob sua aparência reservada de Capricórnio, existe um oceano de emoções. Seu caminho é aprender a expressar essa profundidade sem medo de ser vulnerável. Você tem o dom natural de criar espaços seguros para os outros. Use essa habilidade para curar e transformar, tanto a si mesmo quanto o mundo ao seu redor."
      },
      '6': {
          summary: "Seu espírito é generoso, criativo e otimista. Com o Sol em Leão, você nasceu para brilhar. Sua Lua em Sagitário anseia por aventura, liberdade e conhecimento, e seu Ascendente em Aquário o torna um indivíduo único, humanitário e um pouco excêntrico. Você é o líder carismático que inspira o grupo a buscar um futuro melhor.",
          advice: "Sua jornada é sobre equilibrar seu desejo por reconhecimento pessoal (Leão) com seu anseio por contribuir com a comunidade (Aquário). Use seu palco para dar voz a causas importantes. Sua fé e otimismo (Sagitário) são contagiantes. Não tema ser diferente; sua originalidade é sua maior força.",
          loveAdvice: "Você precisa de um parceiro que admire seu brilho, mas que também lhe dê liberdade para explorar. Um relacionamento que pareça uma aventura constante é o ideal. A amizade é a base de seus melhores romances. Busque alguém que compartilhe de seus ideais e de sua visão de futuro.",
          workAdvice: "Carreiras nas artes, entretenimento, liderança, tecnologia e em causas humanitárias são perfeitas para você. Você precisa de um trabalho onde possa ser criativo e inovador. Sua capacidade de inspirar e motivar os outros o torna um líder natural.",
          starsAdvice: "O Sol em Leão está em harmonia com Urano hoje. Previsão: Espere o inesperado! Uma oportunidade súbita ou uma ideia brilhante pode mudar o rumo do seu dia. Abrace a mudança e sua criatividade estará em alta. Excelente dia para brainstorming e para tentar algo novo.",
          spiritualAdvice: "Sua jornada é equilibrar seu desejo de reconhecimento pessoal (Leão) com seu anseio de contribuir com a comunidade (Aquário). Use seu palco para dar voz a causas importantes. Sua fé e otimismo (Sagitário) são contagiantes. Não tema ser diferente; sua originalidade é sua maior força."
      },
      '7': {
          summary: "Preciso, analítico e com um forte senso de dever (Sol em Virgem), você tem uma alma ambiciosa e resiliente (Lua em Capricórnio). No entanto, você se apresenta ao mundo com uma aura sonhadora, compassiva e artística (Ascendente em Peixes). Você é o curador que busca trazer ordem e cura ao caos do mundo, combinando pragmatismo com uma profunda empatia.",
          advice: "Seu desafio é integrar sua natureza prática com sua sensibilidade espiritual. Não deixe que o perfeccionismo de Virgem sufoque a intuição de Peixes. Meditação, arte e serviço voluntário são caminhos poderosos para você. Sua missão é encontrar a magia no mundano e a ordem no divino.",
          loveAdvice: "Você é um parceiro devotado e leal, que demonstra amor através de atos de serviço e cuidado prático. No entanto, você precisa de alguém que entenda e nutra sua alma sensível e sonhadora. Um relacionamento baseado em apoio mútuo, onde a praticidade e o sonho possam coexistir, é o seu ideal.",
          workAdvice: "Você é excelente em qualquer área que exija precisão, análise e um toque de compaixão. Saúde, pesquisa, finanças, e artes curativas são campos ideais. Sua capacidade de ver os detalhes (Virgem) e de construir estruturas duradouras (Capricórnio) o torna extremamente confiável.",
          starsAdvice: "Hoje há uma conjunção entre a Lua e Plutão em Capricórnio. Previsão: Emoções intensas e transformadoras podem vir à tona. É um dia poderoso para eliminar velhos hábitos ou padrões. Um insight profundo sobre sua carreira ou suas ambições de longo prazo pode ocorrer. Abrace a transformação.",
          spiritualAdvice: "Seu desafio é integrar sua natureza prática com sua sensibilidade espiritual. Não deixe o perfeccionismo virginiano sufocar a intuição pisciana. Meditação, arte e serviço voluntário são caminhos poderosos para você. Sua missão é encontrar a magia no mundano e a ordem no divino."
      },
      '8': {
          summary: "Você é o diplomata social com uma alma revolucionária. Seu Sol em Libra lhe dá um amor pela harmonia, beleza e justiça. Sua Lua em Aquário o torna um idealista que valoriza a amizade e a comunidade, e seu Ascendente em Áries o apresenta como alguém enérgico, direto e pioneiro. Você luta pela justiça social com charme e coragem.",
          advice: "Seu caminho é aprender a ser um guerreiro pela paz. Use sua energia de Áries não para criar conflito, mas para defender a harmonia de Libra. Sua mente inovadora (Aquário) pode encontrar soluções únicas para velhos problemas. Lidere com seu carisma, não apenas com sua força.",
          loveAdvice: "Você busca uma parceria que seja uma união de iguais, baseada em amizade, respeito e ideais compartilhados. A comunicação é fundamental. Seu charme libriano é irresistível, mas sua necessidade de independência (Áries/Aquário) é forte. O equilíbrio é a chave.",
          workAdvice: "Direito, política, artes, design, tecnologia e ativismo social são áreas onde você pode brilhar. Você trabalha melhor em equipe e tem um talento natural para a mediação. Sua coragem para iniciar novos projetos (Áries) é complementada por sua habilidade de criar consenso (Libra).",
          starsAdvice: "Vênus, seu regente solar, está em um aspecto positivo com o seu Ascendente. Previsão: Um excelente dia para socializar e fazer novas conexões. Seu charme estará em alta e você pode atrair oportunidades através de outras pessoas. Bom dia para negociações ou para resolver um conflito de forma diplomática.",
          spiritualAdvice: "Seu caminho é aprender a ser um guerreiro pela paz. Use sua energia de Áries não para criar conflito, mas para defender a harmonia de Libra. Sua mente inovadora (Aquário) pode encontrar soluções únicas para velhos problemas. Lidere com seu carisma, não apenas com sua força."
      },
      '9': {
          summary: "Intenso, magnético e profundamente intuitivo. Seu Sol em Escorpião lhe dá uma paixão pela verdade e pela transformação. Sua Lua em Peixes amplifica sua sensibilidade, tornando-o um sonhador empático com uma forte conexão espiritual. Seu Ascendente em Touro, no entanto, o ancora, dando-lhe uma aparência calma, estável e apreciadora dos prazeres terrenos.",
          advice: "Você é uma ponte entre o mundo material (Touro) e o espiritual (Escorpião/Peixes). Sua missão é encontrar segurança na transformação e mostrar aos outros que a verdadeira estabilidade vem da profundidade emocional, não apenas de bens materiais. A arte, a música e a natureza são seus canais de cura.",
          loveAdvice: "Você busca uma fusão de almas, um amor que seja ao mesmo tempo terreno e transcendental. Lealdade e profundidade emocional são tudo para você. Sua aparência calma de Touro esconde um vulcão de paixão e devoção. Quando você se entrega, é para sempre.",
          workAdvice: "Áreas que envolvem cura, psicologia, investigação, finanças e artes são ideais para você. Sua capacidade de perceber o que está oculto (Escorpião) combinada com sua paciência e determinação (Touro) o torna extremamente poderoso em qualquer campo que escolher.",
          starsAdvice: "Plutão, seu regente solar, está ativo hoje. Previsão: Um dia de intensidade emocional e potenciais revelações. Um segredo pode vir à tona ou você pode ter um insight profundo sobre uma situação. É um dia poderoso para terapia, cura ou para se livrar de algo que não lhe serve mais.",
          spiritualAdvice: "Você é uma ponte entre o mundo material (Touro) e o espiritual (Escorpião/Peixes). Sua missão é encontrar segurança na transformação e mostrar aos outros que a verdadeira estabilidade vem da profundidade emocional, não apenas de bens materiais. A arte, a música e a natureza são seus canais de cura."
      }
    };

    if (!birthChart.birthDate) {
      return { personalizedPlanetData: dataSets['0'], personalizedAnalysisData: personalizedAnalysisDataSets['0'] };
    }
    const year = new Date(birthChart.birthDate).getFullYear();
    const lastDigit = String(year % 10);
    return { personalizedPlanetData: dataSets[lastDigit] || dataSets['0'], personalizedAnalysisData: personalizedAnalysisDataSets[lastDigit] || personalizedAnalysisDataSets['0'] };
  }, [birthChart.birthDate]);

  useEffect(() => {
    const fetchTransits = async () => {
      setIsLoadingTransits(true);
      try {
        const todayTransits = await getTodayTransits();
        setTransits(todayTransits);
      } catch (error) {
        console.error("Error fetching transits:", error);
        toast({ title: "Erro", description: "Não foi possível carregar os trânsitos planetários.", variant: 'destructive' });
      } finally {
        setIsLoadingTransits(false);
      }
    };
    fetchTransits();
  }, [toast]);
  

  useEffect(() => {
    const generateImage = async () => {
      if (personalizedPlanetData && personalizedPlanetData.length >= 3 && !isEditing) {
        setIsLoadingImage(true);
        try {
          const sun = personalizedPlanetData.find(p => p.planet === 'Sol')?.sign;
          const moon = personalizedPlanetData.find(p => p.planet === 'Lua')?.sign;
          const ascendant = personalizedPlanetData.find(p => p.planet === 'Ascendente')?.sign;

          if (sun && moon && ascendant) {
            const result = await generateAstralBlessing({ sunSign: sun, moonSign: moon, ascendantSign: ascendant });
            setAstralImage(result);
          }
        } catch (error: any) {
            if (String(error.message || '').includes('503')) {
                console.warn("Astral blessing generation failed due to model overload, will retry.", error);
                 try {
                     await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s
                     const sun = personalizedPlanetData.find(p => p.planet === 'Sol')?.sign;
                     const moon = personalizedPlanetData.find(p => p.planet === 'Lua')?.sign;
                     const ascendant = personalizedPlanetData.find(p => p.planet === 'Ascendente')?.sign;
                     if(sun && moon && ascendant) {
                        const result = await generateAstralBlessing({ sunSign: sun, moonSign: moon, ascendantSign: ascendant });
                        setAstralImage(result);
                     }
                 } catch (retryError) {
                    console.error("Error on astral image generation retry:", retryError);
                 }
            } else {
                 console.error("Error generating astral image:", error);
            }
        } finally {
          setIsLoadingImage(false);
        }
      }
    };
    
    if (!isEditing && userProfile?.birthChart) {
      generateImage();
    }
  }, [personalizedPlanetData, isEditing, userProfile?.birthChart]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Special handling for birthLocation to make it uppercase
    if (name === 'birthLocation') {
      setBirthChart(prev => ({ ...prev, [name]: value.toUpperCase() }));
    } else {
      setBirthChart(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;

    if (!birthChart.name || !birthChart.birthDate || !birthChart.birthTime || !birthChart.birthLocation) {
        toast({
            title: t('errorGenericTitle'),
            description: "Por favor, preencha todos os campos do mapa astral.",
            variant: 'destructive',
        });
        return;
    }

    setIsSaving(true);
    try {
      await updateUserProfile(userProfile.uid, { birthChart });
      await refreshUserProfile();
      toast({
        title: "Mapa Astral Salvo",
        description: "Suas informações foram guardadas com sucesso.",
      });
      setIsEditing(false);
    } catch (error: any) {
      console.error('Failed to save birth chart:', error);
      toast({
        title: t('errorGenericTitle'),
        description: error.message || "Não foi possível salvar seu mapa astral.",
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getPlanetIcon = (planetName: string) => {
    const iconMap: { [key: string]: React.ReactNode } = {
        'Sol': <CustomSunIcon className="h-5 w-5 text-yellow-400" />,
        'Lua': <CustomMoonIcon className="h-5 w-5 text-gray-300" />,
        'Mercúrio': <Bot className="h-5 w-5 text-gray-400" />,
        'Vênus': <Heart className="h-5 w-5 text-pink-400" />,
        'Marte': <Shield className="h-5 w-5 text-red-500" />,
        'Júpiter': <Star className="h-5 w-5 text-orange-400" />,
        'Saturno': <Wand2 className="h-5 w-5 text-amber-500" />,
        'Urano': <Atom className="h-5 w-5 text-cyan-400" />,
        'Netuno': <Waves className="h-5 w-5 text-blue-400" />,
        'Plutão': <BrainCircuit className="h-5 w-5 text-purple-400" />,
        'Ascendente': <User className="h-5 w-5 text-green-400" />,
    };
    return iconMap[planetName] || <Star className="h-5 w-5" />;
  }
  
  if (authLoading) {
    return (
        <div className="container mx-auto p-8 flex justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl p-4 sm:p-6 lg:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary flex items-center justify-center gap-3">
          <Sparkles className="h-10 w-10" />
          Seu Oráculo Astral
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Cadastre seus dados e receba insights diários baseados nos trânsitos dos astros.
        </p>
      </header>

      {isEditing ? (
         <div className="max-w-2xl mx-auto animated-aurora-background rounded-xl">
            <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl p-6 md:p-8">
                <form onSubmit={handleSubmit}>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold">Cadastre seus Dados</CardTitle>
                    <CardDescription>Insira suas informações de nascimento para gerar seu mapa.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                    <Label htmlFor="name">Nome Completo</Label>
                    <Input id="name" name="name" value={birthChart.name} onChange={handleInputChange} placeholder="Ex: Maria da Silva" disabled={isSaving} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="birthDate">Data de Nascimento</Label>
                    <Input id="birthDate" name="birthDate" type="date" value={birthChart.birthDate} onChange={handleInputChange} disabled={isSaving} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="birthTime">Hora de Nascimento</Label>
                    <Input id="birthTime" name="birthTime" type="time" value={birthChart.birthTime} onChange={handleInputChange} disabled={isSaving} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="birthLocation">Cidade e Estado de Nascimento</Label>
                    <Input id="birthLocation" name="birthLocation" value={birthChart.birthLocation} onChange={handleInputChange} placeholder="SÃO PAULO / SP" disabled={isSaving} />
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                    {userProfile?.birthChart && <Button variant="ghost" onClick={() => setIsEditing(false)} disabled={isSaving}>Cancelar</Button>}
                    <Button type="submit" disabled={isSaving}>
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Salvar Mapa Astral
                    </Button>
                </CardFooter>
                </form>
            </Card>
        </div>
      ) : (
        <div className="space-y-8">
            <div className="text-center">
                <div className="flex justify-center items-center gap-4">
                    <h2 className="text-3xl font-serif text-foreground">Análise Astral para {birthChart.name}</h2>
                    <Button variant="outline" size="icon" onClick={() => setIsEditing(true)}>
                        <Edit className="h-4 w-4" />
                    </Button>
                </div>
                <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 mt-2 text-muted-foreground font-semibold">
                    <div className="flex items-center gap-2"><Calendar className="h-4 w-4"/> {birthChart.birthDate ? new Date(birthChart.birthDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'N/A'}</div>
                    <div className="flex items-center gap-2"><Clock className="h-4 w-4"/> {birthChart.birthTime || 'N/A'}</div>
                    <div className="flex items-center gap-2"><MapPin className="h-4 w-4"/> {birthChart.birthLocation || 'N/A'}</div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                 <div className="lg:col-span-1 space-y-8">
                     <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle className="text-xl font-bold flex items-center"><Info className="mr-2 h-5 w-5 text-blue-400"/>Trânsitos de Hoje</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {isLoadingTransits ? (
                                <div className="space-y-3">
                                    {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-5 w-full" />)}
                                </div>
                            ) : (
                                <ul className="space-y-3">
                                    {transits.map(transit => (
                                        <li key={transit.planet} className="flex items-center gap-3">
                                            {getPlanetIcon(transit.planet)}
                                            <span className="font-semibold w-20">{transit.planet}</span>
                                            <span className="text-muted-foreground">{transit.position}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                    <Card className="bg-card/70">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2"><Heart className="text-pink-400"/>Conselho Amoroso</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-foreground/80 text-justify">{personalizedAnalysisData.loveAdvice}</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-card/70">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2"><Shield className="text-red-500"/>Conselho de Trabalho</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-foreground/80 text-justify">{personalizedAnalysisData.workAdvice}</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-card/70">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2"><Star className="text-yellow-400"/>Conselho das Estrelas</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-foreground/80 text-justify">{personalizedAnalysisData.starsAdvice}</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-card/70">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2"><Wand2 className="text-purple-400"/>Conselho Espiritual</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-foreground/80 text-justify">{personalizedAnalysisData.spiritualAdvice}</p>
                        </CardContent>
                    </Card>
                 </div>
                 <div className="lg:col-span-2">
                     <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                            <CardHeader>
                                <CardTitle className="text-2xl font-bold font-serif flex items-center gap-3 text-primary">
                                    <BookOpenText className="h-6 w-6"/> Sua Configuração Astral
                                </CardTitle>
                                <CardDescription>Uma análise da sua configuração astrológica natal, baseada no seu ano de nascimento. A interpretação abaixo é uma simulação de como os trânsitos planetários atuais interagem com esta configuração.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div>
                                    <ul className="space-y-2 text-sm text-foreground/90">
                                        {personalizedPlanetData.map(p => (
                                            <li key={p.planet} className='flex items-center gap-3'>
                                                {getPlanetIcon(p.planet)}
                                                <span className="font-bold w-24">{p.planet}:</span> {p.sign}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <Separator />
                                <div>
                                    <h3 className="text-lg font-semibold text-accent mb-3 flex items-center"><Diamond className="h-5 w-5 mr-2" /> Interpretação</h3>
                                    <p className="text-sm text-foreground/90 italic text-justify">{personalizedAnalysisData.summary}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="mt-8 space-y-4">
                         {isLoadingImage ? (
                            <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[300px]">
                                <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                                <p className="font-semibold text-muted-foreground">Canalizando sua bênção astral...</p>
                            </div>
                        ) : astralImage?.imageUri ? (
                            <div className="animated-aurora-background rounded-xl overflow-hidden shadow-lg">
                            <Image
                                    src={astralImage.imageUri}
                                    alt={`Bênção astral para ${birthChart.name}`}
                                    data-ai-hint="astral blessing zodiac energy"
                                    width={512}
                                    height={512}
                                    className="w-full h-auto object-contain relative z-10 bg-black/10"
                                />
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[300px]">
                                <Sparkles className="h-10 w-10 text-primary/50 mb-4" />
                                <p className="font-semibold text-muted-foreground text-center">Sua bênção astral aparecerá aqui.</p>
                            </div>
                        )}
                        <AdSlot id="ad-astrology-bottom" />
                    </div>
                 </div>
            </div>
        </div>
      )}
    </div>
  );
}



    