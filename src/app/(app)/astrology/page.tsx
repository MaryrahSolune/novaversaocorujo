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
import { 
  SunIcon as CustomSunIcon, 
  MoonIcon as CustomMoonIcon,
  MercuryIcon,
  VenusIcon,
  MarsIcon,
  JupiterIcon,
  SaturnIcon,
  UranusIcon,
  NeptuneIcon,
  PlutoIcon
} from '@/components/MysticIcons';

interface BirthChartData {
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
}

interface PersonalizedPlanet {
  planet: string;
  sign: string;
  characteristic: string;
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
    const planetDataSets: Record<string, PersonalizedPlanet[]> = {
        '0': [
            { planet: 'Sol', sign: 'Capricórnio', characteristic: 'Rege a essência e a força de vontade.' },
            { planet: 'Lua', sign: 'Touro', characteristic: 'Modela as emoções e a alma.' },
            { planet: 'Ascendente', sign: 'Virgem', characteristic: 'Define a personalidade e o caminho da vida.' },
            { planet: 'Mercúrio', sign: 'Sagitário', characteristic: 'Governa a mente e a comunicação.' },
            { planet: 'Vênus', sign: 'Aquário', characteristic: 'Influencia o amor e os valores.' },
            { planet: 'Marte', sign: 'Peixes', characteristic: 'Comanda a ação e o desejo.' },
            { planet: 'Júpiter', sign: 'Leão', characteristic: 'Traz a expansão e a sorte.' },
            { planet: 'Saturno', sign: 'Câncer', characteristic: 'Impõe a estrutura e os limites.' },
            { planet: 'Urano', sign: 'Peixes', characteristic: 'Inspira a revolução e a originalidade.' },
            { planet: 'Netuno', sign: 'Aquário', characteristic: 'Cuida da intuição e das ilusões.' },
            { planet: 'Plutão', sign: 'Sagitário', characteristic: 'Promove a transformação e o poder.' }
        ],
        '1': [
            { planet: 'Sol', sign: 'Aquário', characteristic: 'Rege a essência e a força de vontade.' },
            { planet: 'Lua', sign: 'Gêmeos', characteristic: 'Modela as emoções e a alma.' },
            { planet: 'Ascendente', sign: 'Libra', characteristic: 'Define a personalidade e o caminho da vida.' },
            { planet: 'Mercúrio', sign: 'Capricórnio', characteristic: 'Governa a mente e a comunicação.' },
            { planet: 'Vênus', sign: 'Peixes', characteristic: 'Influencia o amor e os valores.' },
            { planet: 'Marte', sign: 'Áries', characteristic: 'Comanda a ação e o desejo.' },
            { planet: 'Júpiter', sign: 'Virgem', characteristic: 'Traz a expansão e a sorte.' },
            { planet: 'Saturno', sign: 'Leão', characteristic: 'Impõe a estrutura e os limites.' },
            { planet: 'Urano', sign: 'Peixes', characteristic: 'Inspira a revolução e a originalidade.' },
            { planet: 'Netuno', sign: 'Aquário', characteristic: 'Cuida da intuição e das ilusões.' },
            { planet: 'Plutão', sign: 'Sagitário', characteristic: 'Promove a transformação e o poder.' }
        ],
        '2': [
            { planet: 'Sol', sign: 'Áries', characteristic: 'Rege a essência e a força de vontade.' },
            { planet: 'Lua', sign: 'Leão', characteristic: 'Modela as emoções e a alma.' },
            { planet: 'Ascendente', sign: 'Câncer', characteristic: 'Define a personalidade e o caminho da vida.' },
            { planet: 'Mercúrio', sign: 'Touro', characteristic: 'Governa a mente e a comunicação.' },
            { planet: 'Vênus', sign: 'Gêmeos', characteristic: 'Influencia o amor e os valores.' },
            { planet: 'Marte', sign: 'Câncer', characteristic: 'Comanda a ação e o desejo.' },
            { planet: 'Júpiter', sign: 'Libra', characteristic: 'Traz a expansão e a sorte.' },
            { planet: 'Saturno', sign: 'Virgem', characteristic: 'Impõe a estrutura e os limites.' },
            { planet: 'Urano', sign: 'Peixes', characteristic: 'Inspira a revolução e a originalidade.' },
            { planet: 'Netuno', sign: 'Aquário', characteristic: 'Cuida da intuição e das ilusões.' },
            { planet: 'Plutão', sign: 'Sagitário', characteristic: 'Promove a transformação e o poder.' }
        ],
        '3': [
            { planet: 'Sol', sign: 'Touro', characteristic: 'Rege a essência e a força de vontade.' },
            { planet: 'Lua', sign: 'Virgem', characteristic: 'Modela as emoções e a alma.' },
            { planet: 'Ascendente', sign: 'Escorpião', characteristic: 'Define a personalidade e o caminho da vida.' },
            { planet: 'Mercúrio', sign: 'Gêmeos', characteristic: 'Governa a mente e a comunicação.' },
            { planet: 'Vênus', sign: 'Câncer', characteristic: 'Influencia o amor e os valores.' },
            { planet: 'Marte', sign: 'Leão', characteristic: 'Comanda a ação e o desejo.' },
            { planet: 'Júpiter', sign: 'Escorpião', characteristic: 'Traz a expansão e a sorte.' },
            { planet: 'Saturno', sign: 'Libra', characteristic: 'Impõe a estrutura e os limites.' },
            { planet: 'Urano', sign: 'Peixes', characteristic: 'Inspira a revolução e a originalidade.' },
            { planet: 'Netuno', sign: 'Aquário', characteristic: 'Cuida da intuição e das ilusões.' },
            { planet: 'Plutão', sign: 'Sagitário', characteristic: 'Promove a transformação e o poder.' }
        ],
        '4': [
            { planet: 'Sol', sign: 'Gêmeos', characteristic: 'Rege a essência e a força de vontade.' },
            { planet: 'Lua', sign: 'Libra', characteristic: 'Modela as emoções e a alma.' },
            { planet: 'Ascendente', sign: 'Sagitário', characteristic: 'Define a personalidade e o caminho da vida.' },
            { planet: 'Mercúrio', sign: 'Câncer', characteristic: 'Governa a mente e a comunicação.' },
            { planet: 'Vênus', sign: 'Leão', characteristic: 'Influencia o amor e os valores.' },
            { planet: 'Marte', sign: 'Virgem', characteristic: 'Comanda a ação e o desejo.' },
            { planet: 'Júpiter', sign: 'Sagitário', characteristic: 'Traz a expansão e a sorte.' },
            { planet: 'Saturno', sign: 'Escorpião', characteristic: 'Impõe a estrutura e os limites.' },
            { planet: 'Urano', sign: 'Peixes', characteristic: 'Inspira a revolução e a originalidade.' },
            { planet: 'Netuno', sign: 'Aquário', characteristic: 'Cuida da intuição e das ilusões.' },
            { planet: 'Plutão', sign: 'Sagitário', characteristic: 'Promove a transformação e o poder.' }
        ],
        '5': [
            { planet: 'Sol', sign: 'Câncer', characteristic: 'Rege a essência e a força de vontade.' },
            { planet: 'Lua', sign: 'Escorpião', characteristic: 'Modela as emoções e a alma.' },
            { planet: 'Ascendente', sign: 'Capricórnio', characteristic: 'Define a personalidade e o caminho da vida.' },
            { planet: 'Mercúrio', sign: 'Leão', characteristic: 'Governa a mente e a comunicação.' },
            { planet: 'Vênus', sign: 'Virgem', characteristic: 'Influencia o amor e os valores.' },
            { planet: 'Marte', sign: 'Libra', characteristic: 'Comanda a ação e o desejo.' },
            { planet: 'Júpiter', sign: 'Capricórnio', characteristic: 'Traz a expansão e a sorte.' },
            { planet: 'Saturno', sign: 'Sagitário', characteristic: 'Impõe a estrutura e os limites.' },
            { planet: 'Urano', sign: 'Peixes', characteristic: 'Inspira a revolução e a originalidade.' },
            { planet: 'Netuno', sign: 'Aquário', characteristic: 'Cuida da intuição e das ilusões.' },
            { planet: 'Plutão', sign: 'Sagitário', characteristic: 'Promove a transformação e o poder.' }
        ],
        '6': [
            { planet: 'Sol', sign: 'Leão', characteristic: 'Rege a essência e a força de vontade.' },
            { planet: 'Lua', sign: 'Sagitário', characteristic: 'Modela as emoções e a alma.' },
            { planet: 'Ascendente', sign: 'Aquário', characteristic: 'Define a personalidade e o caminho da vida.' },
            { planet: 'Mercúrio', sign: 'Virgem', characteristic: 'Governa a mente e a comunicação.' },
            { planet: 'Vênus', sign: 'Libra', characteristic: 'Influencia o amor e os valores.' },
            { planet: 'Marte', sign: 'Escorpião', characteristic: 'Comanda a ação e o desejo.' },
            { planet: 'Júpiter', sign: 'Aquário', characteristic: 'Traz a expansão e a sorte.' },
            { planet: 'Saturno', sign: 'Capricórnio', characteristic: 'Impõe a estrutura e os limites.' },
            { planet: 'Urano', sign: 'Peixes', characteristic: 'Inspira a revolução e a originalidade.' },
            { planet: 'Netuno', sign: 'Aquário', characteristic: 'Cuida da intuição e das ilusões.' },
            { planet: 'Plutão', sign: 'Sagitário', characteristic: 'Promove a transformação e o poder.' }
        ],
        '7': [
            { planet: 'Sol', sign: 'Virgem', characteristic: 'Rege a essência e a força de vontade.' },
            { planet: 'Lua', sign: 'Capricórnio', characteristic: 'Modela as emoções e a alma.' },
            { planet: 'Ascendente', sign: 'Peixes', characteristic: 'Define a personalidade e o caminho da vida.' },
            { planet: 'Mercúrio', sign: 'Libra', characteristic: 'Governa a mente e a comunicação.' },
            { planet: 'Vênus', sign: 'Escorpião', characteristic: 'Influencia o amor e os valores.' },
            { planet: 'Marte', sign: 'Sagitário', characteristic: 'Comanda a ação e o desejo.' },
            { planet: 'Júpiter', sign: 'Peixes', characteristic: 'Traz a expansão e a sorte.' },
            { planet: 'Saturno', sign: 'Aquário', characteristic: 'Impõe a estrutura e os limites.' },
            { planet: 'Urano', sign: 'Peixes', characteristic: 'Inspira a revolução e a originalidade.' },
            { planet: 'Netuno', sign: 'Aquário', characteristic: 'Cuida da intuição e das ilusões.' },
            { planet: 'Plutão', sign: 'Sagitário', characteristic: 'Promove a transformação e o poder.' }
        ],
        '8': [
            { planet: 'Sol', sign: 'Libra', characteristic: 'Rege a essência e a força de vontade.' },
            { planet: 'Lua', sign: 'Aquário', characteristic: 'Modela as emoções e a alma.' },
            { planet: 'Ascendente', sign: 'Áries', characteristic: 'Define a personalidade e o caminho da vida.' },
            { planet: 'Mercúrio', sign: 'Escorpião', characteristic: 'Governa a mente e a comunicação.' },
            { planet: 'Vênus', sign: 'Sagitário', characteristic: 'Influencia o amor e os valores.' },
            { planet: 'Marte', sign: 'Capricórnio', characteristic: 'Comanda a ação e o desejo.' },
            { planet: 'Júpiter', sign: 'Áries', characteristic: 'Traz a expansão e a sorte.' },
            { planet: 'Saturno', sign: 'Peixes', characteristic: 'Impõe a estrutura e os limites.' },
            { planet: 'Urano', sign: 'Peixes', characteristic: 'Inspira a revolução e a originalidade.' },
            { planet: 'Netuno', sign: 'Aquário', characteristic: 'Cuida da intuição e das ilusões.' },
            { planet: 'Plutão', sign: 'Sagitário', characteristic: 'Promove a transformação e o poder.' }
        ],
        '9': [
            { planet: 'Sol', sign: 'Escorpião', characteristic: 'Rege a essência e a força de vontade.' },
            { planet: 'Lua', sign: 'Peixes', characteristic: 'Modela as emoções e a alma.' },
            { planet: 'Ascendente', sign: 'Touro', characteristic: 'Define a personalidade e o caminho da vida.' },
            { planet: 'Mercúrio', sign: 'Sagitário', characteristic: 'Governa a mente e a comunicação.' },
            { planet: 'Vênus', sign: 'Capricórnio', characteristic: 'Influencia o amor e os valores.' },
            { planet: 'Marte', sign: 'Aquário', characteristic: 'Comanda a ação e o desejo.' },
            { planet: 'Júpiter', sign: 'Touro', characteristic: 'Traz a expansão e a sorte.' },
            { planet: 'Saturno', sign: 'Áries', characteristic: 'Impõe a estrutura e os limites.' },
            { planet: 'Urano', sign: 'Peixes', characteristic: 'Inspira a revolução e a originalidade.' },
            { planet: 'Netuno', sign: 'Aquário', characteristic: 'Cuida da intuição e das ilusões.' },
            { planet: 'Plutão', sign: 'Sagitário', characteristic: 'Promove a transformação e o poder.' }
        ]
    };

    const personalizedAnalysisDataSets: Record<string, { summary: string; talents: string[]; challenges: string[]; advice: string; }> = {
        '0': {
          summary: "Você é a personificação da ambição disciplinada (Sol em Capricórnio) com uma alma que anseia por segurança tangível e prazeres sensoriais (Lua em Touro). Sua forma de interagir com o mundo é metódica e precisa (Ascendente em Virgem). Você constrói seus sonhos tijolo por tijolo, com uma paciência que poucos possuem.",
          talents: [
              "Planejamento e Execução: Sua mente é um instrumento de precisão. Você transforma ideias abstratas em planos concretos e os executa com uma eficiência notável. Nada é deixado ao acaso.",
              "Confiabilidade e Lealdade: É um pilar de força para aqueles que ama. Sua lealdade é inabalável e sua palavra é um contrato sagrado, o que o torna um amigo e parceiro extremamente valioso.",
              "Resiliência e Persistência: Obstáculos são vistos não como barreiras, mas como degraus. Você possui uma capacidade extraordinária de perseverar diante das adversidades, com uma força interior que surpreende a todos.",
              "Apreço pela Qualidade: Você tem um olho para o que é duradouro e de valor. Seja em relacionamentos, objetos ou experiências, você busca a qualidade e a substância, rejeitando o que é superficial.",
          ],
          challenges: [
              "Rigidez e Teimosia: A mesma determinação que o impulsiona pode se transformar em inflexibilidade. Aprender a se adaptar e a ouvir outras perspectivas é um desafio constante.",
              "Pessimismo e Autocrítica: Sua natureza prática pode, às vezes, descambar para o pessimismo. Você tende a focar nos possíveis problemas e a ser excessivamente duro consigo mesmo.",
              "Dificuldade em Delegar: A crença de que 'se você quer algo bem feito, faça você mesmo' é forte, o que pode levar à sobrecarga e a dificuldade em confiar no trabalho dos outros.",
          ],
          advice: "Sua jornada espiritual consiste em encontrar o sagrado na estrutura, na ordem e no trabalho bem-feito. A terra é seu elemento de poder. Práticas como jardinagem, cerâmica ou longas caminhadas na natureza podem ancorar sua energia e conectar você com a paciência e a resiliência do seu núcleo astrológico."
      },
      '1': {
        summary: "Com o Sol em Aquário, sua essência é a de um visionário, sempre à frente do seu tempo. Sua Lua em Gêmeos lhe dá uma mente ágil e uma necessidade de comunicação, enquanto o Ascendente em Libra o torna um mediador charmoso e sociável. Você é a cola que une diferentes grupos de pessoas.",
        talents: [
            "Inovação e Originalidade: Você enxerga o mundo de uma perspectiva única, encontrando soluções que ninguém mais vê. Sua mente é um terreno fértil para ideias revolucionárias e conceitos humanitários.",
            "Comunicação e Sociabilidade: Você transita entre diferentes grupos com uma facilidade impressionante. Sua habilidade de conversar sobre qualquer assunto e seu charme natural o tornam um ponto de conexão entre pessoas e ideias.",
            "Senso de Justiça e Diplomacia: Com um forte senso de igualdade e justiça, você é um mediador natural. Sabe como equilibrar diferentes pontos de vista e encontrar soluções que beneficiem a todos.",
            "Independência e Humanitarismo: Você valoriza sua liberdade acima de tudo, mas a usa para lutar por causas maiores. Seu coração se inclina para o bem-estar da comunidade e do planeta."
        ],
        challenges: [
            "Distanciamento Emocional: Sua mente lógica e focada no coletivo pode, às vezes, criar uma barreira para a intimidade emocional. Expressar sentimentos de forma vulnerável pode ser um desafio.",
            "Dispersão e Inconstância: A curiosidade da Lua em Gêmeos e a visão ampla de Aquário podem fazer com que você comece muitos projetos, mas tenha dificuldade em finalizá-los.",
            "Teimosia Intelectual: Quando acredita em uma ideia, pode ser difícil convencê-lo do contrário. Sua convicção pode, por vezes, se transformar em uma forma de teimosia intelectual.",
        ],
        advice: "Sua missão espiritual é ser a ponte entre o futuro e o presente. Conecte pessoas e ideias, mas cuidado para não se perder na superficialidade. A meditação pode ajudar a acalmar sua mente geminiana. Encontre causas que ressoem com seu espírito humanitário para dar propósito à sua sociabilidade."
      },
       '2': {
          summary: "Você é uma força da natureza. Sua essência é pura iniciativa e coragem (Sol em Áries), suas emoções são expansivas e dramáticas (Lua em Leão), e sua persona pública é protetora e sensível (Ascendente em Câncer). Você lidera com o coração e defende os seus com unhas e dentes.",
          talents: [
              "Liderança Carismática: Sua energia é contagiante. Você naturalmente assume a frente das situações com uma confiança que inspira os outros a segui-lo. Não espera que as coisas aconteçam, você as faz acontecer.",
              "Coragem e Iniciativa: Você não tem medo de desbravar o desconhecido. É o pioneiro, aquele que dá o primeiro passo e enfrenta os desafios de frente, com uma audácia admirável.",
              "Generosidade e Lealdade: Seu coração é tão grande quanto sua coragem. Você é extremamente leal à sua 'tribo' (família e amigos) e os protege com uma ferocidade protetora, compartilhando seus sucessos sem hesitar.",
              "Criatividade e Paixão: Há um fogo criativo que arde dentro de você. Seja nas artes, nos negócios ou na vida, você coloca uma paixão e um drama que tornam tudo mais vibrante e emocionante."
          ],
          challenges: [
              "Impaciência e Impulsividade: Sua energia de fogo pode torná-lo impaciente. Você quer tudo para 'ontem' e pode agir sem pensar nas consequências a longo prazo.",
              "Suscetibilidade Emocional: Por trás da armadura de Áries, há um coração sensível de Câncer. Críticas ou a sensação de não ser valorizado podem feri-lo profundamente, embora nem sempre demonstre.",
              "Necessidade de Controle: O desejo de proteger pode se transformar em uma necessidade de controlar as situações e as pessoas ao seu redor. Aprender a confiar e a deixar ir é uma lição importante.",
          ],
          advice: "Seu propósito é ser um 'líder-guardião', aquele que usa sua força para proteger e nutrir. A espiritualidade é seu porto seguro. Práticas que conectem você com o elemento água, como meditar perto de um rio ou do mar, podem acalmar seu fogo interior. Aprender a diferenciar proteção de controle é sua grande lição."
      },
      '3': {
          summary: "Sua essência é estável e sensual, com um profundo apreço pela beleza e segurança do mundo material (Sol em Touro). Suas emoções são regidas pela praticidade e uma necessidade de ordem (Lua em Virgem), o que faz de você alguém que demonstra afeto através de atos de serviço. Contudo, sua persona pública é magnética, intensa e misteriosa (Ascendente em Escorpião), escondendo uma profundidade que poucos conseguem acessar.",
          talents: [
              "Determinação e Confiabilidade: Quando você se compromete com algo, vai até o fim. Sua persistência é uma força da natureza, e as pessoas sabem que podem contar com você para construir bases sólidas e seguras.",
              "Percepção Profunda: Seu ascendente em Escorpião lhe dá uma visão de raio-x. Você enxerga além das aparências, percebe as motivações ocultas e tem um talento natural para a investigação e a psicologia.",
              "Praticidade e Eficiência: Você sabe como transformar o caos em ordem. Sua Lua em Virgem lhe confere uma habilidade inata para organizar, analisar e otimizar, tornando-o extremamente eficaz na resolução de problemas práticos.",
              "Lealdade Intensa: Sua lealdade não é superficial. Quando você se conecta com alguém, é em um nível profundo de alma. Você é um guardião de segredos e um pilar de apoio para aqueles que ganham sua confiança."
          ],
          challenges: [
              "Resistência à Mudança: A combinação de Touro e Virgem pode torná-lo avesso a mudanças. Você encontra conforto no que é familiar e pode resistir a novas ideias ou situações, mesmo que sejam para o seu bem.",
              "Intensidade e Desconfiança: O lado escorpiano pode torná-lo desconfiado e, por vezes, possessivo. Você precisa aprender a equilibrar sua necessidade de controle com a fé nos outros e na vida.",
              "Preocupação Excessiva: Sua mente virginiana tende a focar nos detalhes e nos possíveis erros, o que pode levar a um estado de preocupação e ansiedade constantes. Aprender a relaxar e a confiar que tudo dará certo é fundamental.",
          ],
          advice: "Seu caminho espiritual envolve aprender a confiar na intuição (Escorpião) e a se desapegar do controle excessivo (Touro/Virgem). Você tem um talento natural para transformar o caos em ordem. Práticas como a meditação ou o yoga podem ajudar a conectar sua mente prática com sua alma profunda. Não tema a intensidade; é nela que reside seu maior poder."
      },
      '4': {
          summary: "Sua essência é curiosa, comunicativa e adaptável (Sol em Gêmeos). Suas emoções buscam harmonia e justiça (Lua em Libra), e sua persona pública é otimista e expansiva (Ascendente em Sagitário). Você é um eterno estudante e professor, alguém que anseia por liberdade e por compartilhar conhecimento.",
          talents: [
              "Comunicação Versátil: Você tem o dom da palavra. Consegue absorver informações complexas e traduzi-las de forma clara e envolvente para diferentes públicos. Sua mente é ágil e sua curiosidade, insaciável.",
              "Otimismo e Visão Ampla: Seu ascendente em Sagitário lhe dá uma perspectiva filosófica e otimista sobre a vida. Você enxerga o 'quadro geral' e inspira os outros a acreditarem em um futuro melhor e a buscarem seus próprios horizontes.",
              "Sociabilidade e Charme: A combinação de Gêmeos e Libra o torna uma pessoa extremamente sociável e charmosa. Você sabe como criar conexões, mediar conflitos e construir pontes entre as pessoas com diplomacia e inteligência.",
              "Amor pela Liberdade e Conhecimento: Você é um espírito livre que precisa de espaço para explorar o mundo e as ideias. Sua maior alegria está em aprender e, em seguida, compartilhar esse conhecimento com os outros, seja através do ensino, da escrita ou de conversas inspiradoras."
          ],
          challenges: [
              "Dispersão de Energia: Com tantos interesses e uma mente tão ativa, seu maior desafio é o foco. Você pode começar muitos projetos e ter dificuldade em aprofundar ou concluir alguns deles.",
              "Indecisão: A necessidade de pesar todos os lados (Libra) combinada com a dualidade de Gêmeos pode levar a uma paralisia na hora de tomar decisões importantes. Você teme fazer a escolha 'errada'.",
              "Aversão ao Conflito e à Rotina: Você preza tanto a harmonia que pode evitar confrontos necessários. Além disso, a rotina e as tarefas mundanas podem parecer uma prisão para seu espírito aventureiro."
          ],
          advice: "Sua missão é traduzir grandes filosofias (Sagitário) em linguagem acessível (Gêmeos). Seu desafio é encontrar foco em meio a tantos interesses. Práticas de 'mindfulness' podem ajudar a ancorar sua mente inquieta, permitindo que você compartilhe sua sabedoria sem se dispersar."
      },
      '5': {
          summary: "Protetor, sensível e emocionalmente profundo, você é a personificação do cuidador. Seu Sol em Câncer lhe dá uma forte conexão com a família e o lar, sua Lua em Escorpião intensifica suas emoções, dando-lhe uma intuição poderosa e uma natureza apaixonada, e seu Ascendente em Capricórnio o apresenta ao mundo com uma fachada séria e responsável.",
          talents: [
              "Intuição Poderosa: Você sente as coisas em um nível profundo. Sua combinação de Câncer e Escorpião lhe dá uma intuição quase psíquica, permitindo que você perceba as emoções e as intenções não ditas das pessoas ao seu redor.",
              "Lealdade e Proteção: Sua lealdade é feroz e inabalável. Para aqueles que você considera 'família', você é um porto seguro, um protetor que construirá muralhas para garantir sua segurança e bem-estar.",
              "Resiliência e Ambição: Apesar de sua sensibilidade, seu ascendente em Capricórnio lhe confere uma força e uma ambição impressionantes. Você é capaz de suportar grandes dificuldades e de trabalhar incansavelmente para construir um futuro seguro e estável.",
              "Profundidade Emocional: Você não vive na superfície. Busca conexões de alma, e sua capacidade de amar e de se importar é imensa. Você tem um dom natural para a cura e para ajudar os outros a processarem suas emoções mais difíceis."
          ],
          challenges: [
              "Vulnerabilidade Oculta: Você se apresenta ao mundo como alguém forte e controlado (Capricórnio), mas por dentro existe um oceano de emoções. Seu maior desafio é aprender a mostrar essa vulnerabilidade e a pedir ajuda quando precisa.",
              "Apego ao Passado: A energia de Câncer pode prendê-lo a memórias e mágoas do passado. Aprender a perdoar e a deixar ir é uma lição crucial para sua paz de espírito.",
              "Ciúme e Possessividade: A intensidade de Escorpião, se não for bem gerenciada, pode se manifestar como ciúme ou uma necessidade de controlar as pessoas que ama, por medo de perdê-las.",
          ],
          advice: "Sob sua aparência reservada de Capricórnio, existe um oceano de emoções. Seu caminho é aprender a expressar essa profundidade sem medo de ser vulnerável. Você tem o dom natural de criar espaços seguros para os outros. Use essa habilidade para curar e transformar, tanto a si mesmo quanto o mundo ao seu redor."
      },
      '6': {
          summary: "Seu espírito é generoso, criativo e otimista. Com o Sol em Leão, você nasceu para brilhar. Sua Lua em Sagitário anseia por aventura, liberdade e conhecimento, e seu Ascendente em Aquário o torna um indivíduo único, humanitário e um pouco excêntrico. Você é o líder carismático que inspira o grupo a buscar um futuro melhor.",
          talents: [
              "Liderança Inspiradora: Você possui um carisma natural que atrai e inspira as pessoas. Não lidera pela força, mas pelo exemplo, pela generosidade e por uma visão de futuro que contagia a todos.",
              "Criatividade e Autoexpressão: Você tem uma necessidade inata de se expressar de forma criativa. Seja nas artes, no trabalho ou na vida, você deixa sua marca única e brilhante em tudo o que faz.",
              "Otimismo e Fé na Vida: Sua Lua em Sagitário lhe dá uma fé inabalável no futuro e um otimismo que o ajuda a superar qualquer obstáculo. Você acredita no melhor das pessoas e nas possibilidades infinitas da vida.",
              "Idealismo e Originalidade: Você não se contenta com o status quo. Seu lado aquariano o impulsiona a buscar soluções inovadoras para problemas antigos e a lutar por um mundo mais justo e igualitário para todos."
          ],
          challenges: [
              "Necessidade de Reconhecimento: A energia de Leão precisa de aplausos e reconhecimento. Seu desafio é não deixar que sua autoestima dependa da aprovação externa, encontrando validação em sua própria integridade.",
              "Impaciência com o Mundano: A combinação de Sagitário e Aquário pode torná-lo avesso a detalhes, rotinas e tarefas administrativas. Você prefere pensar no 'grande quadro' e pode negligenciar os pequenos passos necessários para chegar lá.",
              "Rebeldia e Distanciamento: Sua necessidade de ser único e diferente pode, às vezes, levá-lo a se distanciar ou a se rebelar sem uma causa justa, apenas para afirmar sua individualidade.",
          ],
          advice: "Sua jornada é equilibrar seu desejo de reconhecimento pessoal (Leão) com seu anseio de contribuir com a comunidade (Aquário). Use seu palco para dar voz a causas importantes. Sua fé e otimismo (Sagitário) são contagiantes. Não tema ser diferente; sua originalidade é sua maior força."
      },
      '7': {
          summary: "Preciso, analítico e com um forte senso de dever (Sol em Virgem), você tem uma alma ambiciosa e resiliente (Lua em Capricórnio). No entanto, você se apresenta ao mundo com uma aura sonhadora, compassiva e artística (Ascendente em Peixes). Você é o curador que busca trazer ordem e cura ao caos do mundo, combinando pragmatismo com uma profunda empatia.",
          talents: [
              "Pragmatismo com Empatia: Você possui uma habilidade rara de unir a lógica com a intuição. Consegue analisar problemas de forma prática e detalhada, sem nunca perder de vista o impacto humano de suas decisões.",
              "Dedicação e Confiabilidade: Você é extremamente trabalhador e responsável. Quando assume uma tarefa, pode-se confiar que ela será executada com a máxima perfeição e atenção aos detalhes.",
              "Sensibilidade Artística e Espiritual: Seu ascendente em Peixes lhe confere uma profunda sensibilidade para a arte, a música e o espiritual. Você tem um dom natural para a cura e para compreender as dores do mundo.",
              "Resiliência e Paciência: A combinação de Virgem e Capricórnio lhe dá uma incrível capacidade de trabalhar duro e de forma consistente em direção a seus objetivos, superando obstáculos com paciência e determinação."
          ],
          challenges: [
              "Perfeccionismo e Autocrítica: Sua maior força pode ser também sua maior fraqueza. A busca incessante pela perfeição pode levar à ansiedade, ao estresse e a uma autocrítica paralisante.",
              "Tendência ao Sacrifício: Sua natureza compassiva (Peixes) e seu senso de dever (Virgem) podem levá-lo a se sacrificar em excesso pelos outros, esquecendo-se de suas próprias necessidades.",
              "Preocupação e Pessimismo: A combinação de Virgem e Capricórnio pode criar uma tendência a se preocupar excessivamente com o futuro e a enxergar o pior cenário possível em cada situação.",
          ],
          advice: "Seu desafio é integrar sua naturezapráctica com sua sensibilidade espiritual. Não deixe o perfeccionismo virginiano sufocar a intuição pisciana. Meditação, arte e serviço voluntário são caminhos poderosos para você. Sua missão é encontrar a magia no mundano e a ordem no divino."
      },
      '8': {
          summary: "Você é o diplomata social com uma alma revolucionária. Seu Sol em Libra lhe dá um amor pela harmonia, beleza e justiça. Sua Lua em Aquário o torna um idealista que valoriza a amizade e a comunidade, e seu Ascendente em Áries o apresenta como alguém enérgico, direto e pioneiro. Você luta pela justiça social com charme e coragem.",
          talents: [
              "Diplomacia e Senso de Justiça: Você tem uma capacidade inata de ver todos os lados de uma questão e de encontrar soluções justas e equilibradas. Seu charme libriano e sua mente lógica o tornam um excelente mediador e estrategista.",
              "Iniciativa e Coragem: Embora ame a paz, seu ascendente em Áries não teme o conflito quando uma injustiça precisa ser corrigida. Você tem a coragem de ser o primeiro a se levantar e a lutar pelo que acredita ser certo.",
              "Idealismo e Visão de Futuro: Você não apenas busca a harmonia no presente, mas também sonha com um futuro melhor e mais justo para todos. Sua Lua em Aquário lhe dá uma mentalidade progressista e humanitária.",
              "Sociabilidade e Liderança: Você é uma pessoa extremamente social que constrói pontes entre diferentes grupos. Sua capacidade de unir pessoas em torno de um ideal comum faz de você um líder comunitário natural.",
          ],
          challenges: [
              "Indecisão e Aversão ao Confronto: Sua necessidade de agradar e de manter a harmonia (Libra) pode, por vezes, entrar em conflito com sua necessidade de agir (Áries), gerando indecisão. Você pode adiar decisões difíceis para evitar conflitos.",
              "Impaciência com a Injustiça: Sua energia ariana pode explodir com impaciência quando confrontada com lentidão ou injustiça, minando sua própria habilidade diplomática.",
              "Racionalização dos Sentimentos: Você tende a analisar as emoções de forma lógica e distanciada (Libra/Aquário), o que pode dificultar a conexão com seus próprios sentimentos e os dos outros em um nível mais profundo."
          ],
          advice: "Seu caminho é aprender a ser um guerreiro pela paz. Use sua energia de Áries não para criar conflito, mas para defender a harmonia de Libra. Sua mente inovadora (Aquário) pode encontrar soluções únicas para velhos problemas. Lidere com seu carisma, não apenas com sua força."
      },
      '9': {
          summary: "Intenso, magnético e profundamente intuitivo. Seu Sol em Escorpião lhe dá uma paixão pela verdade e pela transformação. Sua Lua em Peixes amplifica sua sensibilidade, tornando-o um sonhador empático com uma forte conexão espiritual. Seu Ascendente em Touro, no entanto, o ancora, dando-lhe uma aparência calma, estável e apreciadora dos prazeres terrenos.",
          talents: [
              "Profundidade e Poder de Transformação: Você não vive na superfície. Possui uma incrível capacidade de mergulhar fundo nas emoções e nos mistérios da vida, emergindo transformado e ajudando outros a fazer o mesmo.",
              "Intuição e Empatia: Sua combinação de Escorpião e Peixes lhe confere uma intuição quase mediúnica. Você sente a dor e a alegria dos outros como se fossem suas, o que lhe dá um grande poder de cura.",
              "Força e Resiliência: Por trás de sua aparência calma de Touro, existe uma força inabalável. Você é capaz de suportar as mais intensas tempestades emocionais e de se reconstruir a partir das cinzas.",
              "Lealdade e Conexão de Alma: Quando você ama, é com todo o seu ser. Busca por fusão e conexões que transcendem o físico. Sua lealdade é absoluta para aqueles que conquistam seu coração e sua confiança."
          ],
          challenges: [
              "Intensidade Emocional: Você sente tudo com uma intensidade avassaladora, o que pode ser exaustivo para você e para os outros. Aprender a gerenciar suas emoções sem reprimi-las é sua grande lição.",
              "Apego e Possessividade: O medo da perda, uma sombra de Escorpião, pode se manifestar como ciúme ou possessividade. Você precisa aprender a confiar e a entender que o verdadeiro amor floresce na liberdade.",
              "Tendência ao Isolamento: Quando ferido, sua primeira reação pode ser a de se retirar para seu mundo interior, construindo muros que são difíceis de derrubar. Aprender a se abrir novamente é um ato de coragem.",
          ],
          advice: "Você é uma ponte entre o mundo material (Touro) e o espiritual (Escorpião/Peixes). Sua missão é encontrar segurança na transformação e mostrar aos outros que a verdadeira estabilidade vem da profundidade emocional, não apenas de bens materiais. A arte, a música e a natureza são seus canais de cura."
      }
    };
    
    // Simula a personalização baseada na data de nascimento
    if (!birthChart.birthDate) {
      // Retorna dados padrão se a data não estiver definida
      return { personalizedPlanetData: planetDataSets['0'], personalizedAnalysisData: personalizedAnalysisDataSets['0'] };
    }
    const year = new Date(birthChart.birthDate).getFullYear();
    const lastDigit = String(year % 10);
    
    return { 
        personalizedPlanetData: planetDataSets[lastDigit] || planetDataSets['0'], 
        personalizedAnalysisData: personalizedAnalysisDataSets[lastDigit] || personalizedAnalysisDataSets['0'] 
    };
  }, [birthChart.birthDate]);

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
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
        'Mercúrio': <MercuryIcon className="h-5 w-5 text-gray-400" />,
        'Vênus': <VenusIcon className="h-5 w-5 text-pink-400" />,
        'Marte': <MarsIcon className="h-5 w-5 text-red-500" />,
        'Júpiter': <JupiterIcon className="h-5 w-5 text-orange-400" />,
        'Saturno': <SaturnIcon className="h-5 w-5 text-amber-500" />,
        'Urano': <UranusIcon className="h-5 w-5 text-cyan-400" />,
        'Netuno': <NeptuneIcon className="h-5 w-5 text-blue-400" />,
        'Plutão': <PlutoIcon className="h-5 w-5 text-purple-400" />,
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
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary flex items-center justify-center gap-3">
          <Sparkles className="h-10 w-10" />
          Seu Oráculo Astral
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Cadastre seus dados e receba insights diários baseados na sua configuração astral natal.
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
            
            <div className="animated-aurora-background rounded-xl">
                <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold font-serif flex items-center gap-3 text-primary">
                            <BookOpenText className="h-6 w-6"/> Sua Configuração Astral (Simulada)
                        </CardTitle>
                        <CardDescription>Uma análise da sua configuração astrológica natal, baseada no seu ano de nascimento.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <ul className="space-y-3 text-foreground/90 font-medium">
                                {personalizedPlanetData.map(p => (
                                    <li key={p.planet} className='flex items-center gap-3'>
                                        {getPlanetIcon(p.planet)}
                                        <span className="font-bold w-24">{p.planet}</span> 
                                        <span className="font-semibold w-24">{p.sign}</span>
                                        <span className="text-sm text-muted-foreground">{p.characteristic}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <Separator />
                        <div>
                             <h3 className="text-xl font-bold font-serif text-accent mb-3 flex items-center"><Diamond className="h-5 w-5 mr-2" /> Interpretação</h3>
                             <p className="text-foreground/90 italic text-justify">{personalizedAnalysisData.summary}</p>
                        </div>
                        <div>
                           <h4 className="text-lg font-semibold text-primary mb-2">Talentos e Pontos Fortes</h4>
                            <ul className="list-disc list-inside space-y-1 text-foreground/80 text-justify">
                                {personalizedAnalysisData.talents.map((item, index) => <li key={`talent-${index}`}>{item}</li>)}
                            </ul>
                        </div>
                        <div>
                           <h4 className="text-lg font-semibold text-primary mb-2">Desafios e Lição de Vida</h4>
                            <ul className="list-disc list-inside space-y-1 text-foreground/80 text-justify">
                                {personalizedAnalysisData.challenges.map((item, index) => <li key={`challenge-${index}`}>{item}</li>)}
                            </ul>
                        </div>
                         <div>
                             <h3 className="text-xl font-bold font-serif text-accent mb-3 flex items-center"><Wand2 className="h-5 w-5 mr-2" /> Conselho Espiritual</h3>
                             <p className="text-foreground/90 italic text-justify">{personalizedAnalysisData.advice}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="mt-12 flex justify-center">
                <Image 
                    src="/img/arvore-cosmo.gif" 
                    alt="Árvore do Cosmo" 
                    width={500} 
                    height={500} 
                    unoptimized 
                    className="rounded-lg"
                    data-ai-hint="cosmic tree animation"
                />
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
      )}
    </div>
  );
}
