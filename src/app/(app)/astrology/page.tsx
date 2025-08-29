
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
import { Loader2, Sun, Moon, Sparkles, Save, Edit, MapPin, Calendar, Clock, BookOpenText, Star, Shield, Wand2, Info, User, Atom, Heart, Bot, BrainCircuit, Waves, Wind, Mountain, Diamond, Briefcase, MessageCircle } from 'lucide-react';
import { updateUserProfile, type UserProfileData } from '@/services/userService';
import { getTodayTransits, type PlanetTransit } from '@/services/astrologyService';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { generateAstralBlessing, type GenerateAstralBlessingOutput } from '@/ai/flows/generate-astral-blessing';
import Image from 'next/image';
import { AdSlot } from '@/components/AdSlot';
import Link from 'next/link';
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

// Helper function to get the correct sign index based on birth date.
const getZodiacSignIndex = (birthDate: string): number => {
    if (!birthDate) return 0; // Default to Capricorn
    
    try {
        const date = new Date(birthDate + 'T00:00:00'); // Ensure timezone consistency
        const day = date.getDate();
        const month = date.getMonth() + 1; // getMonth is 0-indexed

        if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 1; // Aquarius
        if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 11; // Pisces (Index 11 in our data)
        if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 2; // Aries
        if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 3; // Taurus
        if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 4; // Gemini
        if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 5; // Cancer
        if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 6; // Leo
        if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 7; // Virgo
        if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 8; // Libra
        if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 9; // Scorpio
        if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 10; // Sagittarius (Index 10)
        return 0; // Capricorn
    } catch(e) {
        console.error("Error parsing birth date:", e);
        return 0;
    }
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
            { planet: 'Sol em Capricórnio', sign: '', characteristic: 'Sua essência é ambiciosa e disciplinada, com um foco incansável em construir segurança e legado.' },
            { planet: 'Lua em Touro', sign: '', characteristic: 'Sua alma busca conforto e estabilidade, encontrando segurança nos prazeres tangíveis e na lealdade.' },
            { planet: 'Ascendente em Virgem', sign: '', characteristic: 'Você se apresenta ao mundo de forma prática, analítica e prestativa, buscando sempre a ordem e a melhoria.' },
            { planet: 'Mercúrio em Sagitário', sign: '', characteristic: 'Sua mente é expansiva e filosófica, comunicando-se com otimismo e uma busca pela verdade.' },
            { planet: 'Vênus em Aquário', sign: '', characteristic: 'No amor, você valoriza a amizade, a liberdade e as conexões intelectuais, com um toque original e humanitário.' },
            { planet: 'Marte em Peixes', sign: '', characteristic: 'Sua ação é movida pela intuição e compaixão, agindo de forma fluida e, por vezes, indireta.' },
            { planet: 'Júpiter em Leão', sign: '', characteristic: 'Sua sorte se expande através da criatividade, da generosidade e da autoexpressão confiante.' },
            { planet: 'Saturno em Câncer', sign: '', characteristic: 'Sua estrutura e seus maiores desafios estão ligados à família, às emoções e à criação de um porto seguro.' },
            { planet: 'Urano em Sagitário', sign: '', characteristic: 'Vivencia revoluções através da filosofia, das viagens e da expansão de crenças.' },
            { planet: 'Netuno em Sagitário', sign: '', characteristic: 'Compartilha um sonho de expansão de fronteiras, otimismo e busca por um sentido filosófico para a vida.' },
            { planet: 'Plutão em Libra', sign: '', characteristic: 'Tem o poder de transformar os relacionamentos, a justiça e a busca por equilíbrio nas parcerias.' }
        ],
        '1': [
            { planet: 'Sol em Aquário', sign: '', characteristic: 'Sua essência é inovadora e humanitária, com uma mente voltada para o futuro e para o bem coletivo.' },
            { planet: 'Lua em Gêmeos', sign: '', characteristic: 'Sua alma é curiosa e comunicativa, precisando de estímulo mental e troca constante de ideias para se nutrir.' },
            { planet: 'Ascendente em Libra', sign: '', characteristic: 'Você se apresenta ao mundo com charme, diplomacia e uma busca incessante por harmonia e justiça nas relações.' },
            { planet: 'Mercúrio em Capricórnio', sign: '', characteristic: 'Sua mente é estruturada e prática, comunicando-se com seriedade, autoridade e foco em resultados.' },
            { planet: 'Vênus em Peixes', sign: '', characteristic: 'No amor, você é romântico, empático e idealista, buscando uma conexão de alma que transcende o material.' },
            { planet: 'Marte em Áries', sign: '', characteristic: 'Sua ação é direta, corajosa e impulsiva, um pioneiro que não hesita em tomar a iniciativa.' },
            { planet: 'Júpiter em Virgem', sign: '', characteristic: 'Sua sorte se expande através do trabalho diligente, da atenção aos detalhes e do desejo de servir e ser útil.' },
            { planet: 'Saturno em Leão', sign: '', characteristic: 'Sua estrutura e seus maiores desafios estão ligados à autoexpressão, à criatividade e ao medo de não ser reconhecido.' },
            { planet: 'Urano em Sagitário', sign: '', characteristic: 'Vivencia revoluções através da filosofia, das viagens e da expansão de crenças.' },
            { planet: 'Netuno em Sagitário', sign: '', characteristic: 'Compartilha um sonho de expansão de fronteiras, otimismo e busca por um sentido filosófico para a vida.' },
            { planet: 'Plutão em Libra', sign: '', characteristic: 'Tem o poder de transformar os relacionamentos, a justiça e a busca por equilíbrio nas parcerias.' }
        ],
        '2': [
            { planet: 'Sol em Áries', sign: '', characteristic: 'Sua essência é pioneira, corajosa e cheia de iniciativa, sempre pronta para começar algo novo e desbravar caminhos.' },
            { planet: 'Lua em Leão', sign: '', characteristic: 'Sua alma anseia por reconhecimento e autoexpressão, sentindo-se nutrida pela criatividade e pelo drama.' },
            { planet: 'Ascendente em Câncer', sign: '', characteristic: 'Você se apresenta ao mundo com uma natureza protetora, sensível e ligada às raízes e à família.' },
            { planet: 'Mercúrio em Touro', sign: '', characteristic: 'Sua mente é prática e ponderada, comunicando-se de forma calma, determinada e focada na realidade tangível.' },
            { planet: 'Vênus em Gêmeos', sign: '', characteristic: 'No amor, você valoriza a comunicação, a inteligência e a variedade, buscando um parceiro que estimule sua mente.' },
            { planet: 'Marte em Câncer', sign: '', characteristic: 'Sua ação é motivada pela emoção e pela necessidade de proteger os seus, agindo de forma defensiva e tenaz.' },
            { planet: 'Júpiter em Libra', sign: '', characteristic: 'Sua sorte se expande através de parcerias justas, da diplomacia e da busca pela beleza e harmonia.' },
            { planet: 'Saturno em Virgem', sign: '', characteristic: 'Sua estrutura e seus maiores desafios estão ligados ao perfeccionismo, ao trabalho e à necessidade de ser útil e eficiente.' },
            { planet: 'Urano em Sagitário', sign: '', characteristic: 'Vivencia revoluções através da filosofia, das viagens e da expansão de crenças.' },
            { planet: 'Netuno em Sagitário', sign: '', characteristic: 'Compartilha um sonho de liberdade, espiritualidade e busca por verdades universais.' },
            { planet: 'Plutão em Libra', sign: '', characteristic: 'Tem o poder de transformar os relacionamentos, a justiça e a busca por equilíbrio nas parcerias.' }
        ],
        '3': [
            { planet: 'Sol em Touro', sign: '', characteristic: 'Sua essência é estável, sensual e determinada, buscando segurança e prazer no mundo material.' },
            { planet: 'Lua em Virgem', sign: '', characteristic: 'Sua alma encontra segurança na ordem, na rotina e no serviço, expressando cuidado através de atos práticos.' },
            { planet: 'Ascendente em Escorpião', sign: '', characteristic: 'Você se apresenta ao mundo com uma aura magnética, intensa e misteriosa, escondendo uma grande profundidade.' },
            { planet: 'Mercúrio em Gêmeos', sign: '', characteristic: 'Sua mente é ágil, curiosa e versátil, comunicando-se com rapidez e habilidade para conectar ideias.' },
            { planet: 'Vênus em Câncer', sign: '', characteristic: 'No amor, você busca segurança emocional, cuidado e intimidade, valorizando a família e a conexão profunda.' },
            { planet: 'Marte em Leão', sign: '', characteristic: 'Sua ação é dramática, confiante e criativa, buscando sempre deixar sua marca pessoal e ser o centro das atenções.' },
            { planet: 'Júpiter em Escorpião', sign: '', characteristic: 'Sua sorte se expande ao mergulhar fundo nos mistérios, nas transformações e no poder compartilhado.' },
            { planet: 'Saturno em Libra', sign: '', characteristic: 'Sua estrutura e seus maiores desafios estão ligados aos relacionamentos, à justiça e à dificuldade de tomar decisões.' },
            { planet: 'Urano em Sagitário', sign: '', characteristic: 'Vivencia revoluções através da filosofia, das viagens e da expansão de crenças.' },
            { planet: 'Netuno em Sagitário', sign: '', characteristic: 'Compartilha um sonho de liberdade, espiritualidade e busca por verdades universais.' },
            { planet: 'Plutão em Libra', sign: '', characteristic: 'Tem o poder de transformar os relacionamentos, a justiça e a busca por equilíbrio nas parcerias.' }
        ],
        '4': [
            { planet: 'Sol em Gêmeos', sign: '', characteristic: 'Sua essência é comunicativa, curiosa e adaptável, sempre em busca de novas informações e conexões.' },
            { planet: 'Lua em Libra', sign: '', characteristic: 'Sua alma anseia por harmonia, beleza e justiça nos relacionamentos, sentindo-se nutrida pela paz e pelo equilíbrio.' },
            { planet: 'Ascendente em Sagitário', sign: '', characteristic: 'Você se apresenta ao mundo com otimismo, expansividade e uma visão filosófica da vida, sempre em busca de aventura.' },
            { planet: 'Mercúrio em Câncer', sign: '', characteristic: 'Sua mente é intuitiva e emocional, comunicando-se com sensibilidade e uma forte conexão com o passado.' },
            { planet: 'Vênus em Leão', sign: '', characteristic: 'No amor, você é generoso, dramático e leal, buscando um parceiro que o admire e que brilhe ao seu lado.' },
            { planet: 'Marte em Virgem', sign: '', characteristic: 'Sua ação é metódica, precisa e eficiente, focada em aperfeiçoar e servir com diligência.' },
            { planet: 'Júpiter em Sagitário', sign: '', characteristic: 'Sua sorte se expande através de viagens, estudos superiores e da busca por um propósito maior e pela verdade.' },
            { planet: 'Saturno em Escorpião', sign: '', characteristic: 'Sua estrutura e seus maiores desafios estão ligados ao poder, à intimidade e ao medo de perdas e transformações.' },
            { planet: 'Urano em Sagitário', sign: '', characteristic: 'Vivencia revoluções através da filosofia, das viagens e da expansão de crenças.' },
            { planet: 'Netuno em Sagitário', sign: '', characteristic: 'Compartilha um sonho de liberdade, espiritualidade e busca por verdades universais.' },
            { planet: 'Plutão em Libra', sign: '', characteristic: 'Tem o poder de transformar os relacionamentos, a justiça e a busca por equilíbrio nas parcerias.' }
        ],
        '5': [
            { planet: 'Sol em Câncer', sign: '', characteristic: 'Sua essência é protetora, sensível e profundamente ligada às emoções, à família e ao passado.' },
            { planet: 'Lua em Escorpião', sign: '', characteristic: 'Sua alma é intensa, apaixonada e busca por fusão emocional, com uma intuição poderosa e transformadora.' },
            { planet: 'Ascendente em Capricórnio', sign: '', characteristic: 'Você se apresenta ao mundo com uma fachada séria, responsável e ambiciosa, buscando construir bases sólidas.' },
            { planet: 'Mercúrio em Leão', sign: '', characteristic: 'Sua mente é criativa e expressiva, comunicando-se com confiança, drama e um toque de liderança.' },
            { planet: 'Vênus em Virgem', sign: '', characteristic: 'No amor, você demonstra afeto através de atos de serviço e da busca pela perfeição, sendo prático e dedicado.' },
            { planet: 'Marte em Libra', sign: '', characteristic: 'Sua ação é motivada pela busca por justiça e harmonia, agindo com diplomacia mas hesitando em confrontos diretos.' },
            { planet: 'Júpiter em Capricórnio', sign: '', characteristic: 'Sua sorte se expande através da disciplina, do trabalho árduo e da construção de estruturas duradouras.' },
            { planet: 'Saturno em Sagitário', sign: '', characteristic: 'Sua estrutura e seus maiores desafios estão ligados às suas crenças, à busca pela verdade e ao medo de se sentir limitado.' },
            { planet: 'Urano em Sagitário', sign: '', characteristic: 'Vivencia revoluções através da filosofia, das viagens e da expansão de crenças.' },
            { planet: 'Netuno em Sagitário', sign: '', characteristic: 'Compartilha um sonho de liberdade, espiritualidade e busca por verdades universais.' },
            { planet: 'Plutão em Libra', sign: '', characteristic: 'Tem o poder de transformar os relacionamentos, a justiça e a busca por equilíbrio nas parcerias.' }
        ],
        '6': [
            { planet: 'Sol em Leão', sign: '', characteristic: 'Sua essência é criativa, generosa e confiante, com uma necessidade inata de brilhar e ser reconhecido.' },
            { planet: 'Lua em Sagitário', sign: '', characteristic: 'Sua alma é otimista e aventureira, buscando liberdade, conhecimento e um sentido maior para a vida.' },
            { planet: 'Ascendente em Aquário', sign: '', characteristic: 'Você se apresenta ao mundo de forma original, independente e humanitária, com um toque de excentricidade.' },
            { planet: 'Mercúrio em Virgem', sign: '', characteristic: 'Sua mente é analítica, prática e detalhista, comunicando-se de forma precisa e com foco na utilidade.' },
            { planet: 'Vênus em Libra', sign: '', characteristic: 'No amor, você busca harmonia, beleza e igualdade, valorizando a parceria e a diplomacia.' },
            { planet: 'Marte em Escorpião', sign: '', characteristic: 'Sua ação é intensa, estratégica e poderosa, movida por paixões profundas e um desejo de controle.' },
            { planet: 'Júpiter em Aquário', sign: '', characteristic: 'Sua sorte se expande através de grupos, amizades e da busca por ideais humanitários e inovadores.' },
            { planet: 'Saturno em Capricórnio', sign: '', characteristic: 'Sua estrutura e seus maiores desafios estão ligados à ambição, à responsabilidade e ao medo do fracasso.' },
            { planet: 'Urano em Sagitário', sign: '', characteristic: 'Vivencia revoluções através da filosofia, das viagens e da expansão de crenças.' },
            { planet: 'Netuno em Sagitário', sign: '', characteristic: 'Compartilha um sonho de liberdade, espiritualidade e busca por verdades universais.' },
            { planet: 'Plutão em Libra', sign: '', characteristic: 'Tem o poder de transformar os relacionamentos, a justiça e a busca por equilíbrio nas parcerias.' }
        ],
        '7': [
            { planet: 'Sol em Virgem', sign: '', characteristic: 'Sua essência é prática, analítica e dedicada, com um forte desejo de servir, aperfeiçoar e trazer ordem ao caos.' },
            { planet: 'Lua em Capricórnio', sign: '', characteristic: 'Sua alma busca segurança através da realização e do controle, encontrando conforto na disciplina e na ambição.' },
            { planet: 'Ascendente em Peixes', sign: '', characteristic: 'Você se apresenta ao mundo com uma aura sonhadora, compassiva e artística, com grande sensibilidade ao ambiente.' },
            { planet: 'Mercúrio em Libra', sign: '', characteristic: 'Sua mente é diplomática e justa, comunicando-se com charme e uma habilidade natural para ver todos os lados de uma questão.' },
            { planet: 'Vênus em Escorpião', sign: '', characteristic: 'No amor, você busca intensidade, profundidade e fusão, com sentimentos passionais e um toque de possessividade.' },
            { planet: 'Marte em Sagitário', sign: '', characteristic: 'Sua ação é movida por ideais e pela busca da verdade, agindo com otimismo, franqueza e um desejo de aventura.' },
            { planet: 'Júpiter em Peixes', sign: '', characteristic: 'Sua sorte se expande através da compaixão, da espiritualidade e da conexão com o todo, com grande fé e intuição.' },
            { planet: 'Saturno em Aquário', sign: '', characteristic: 'Sua estrutura e seus maiores desafios estão ligados aos grupos, à amizade e ao equilíbrio entre individualidade e coletivo.' },
            { planet: 'Urano em Sagitário', sign: '', characteristic: 'Vivencia revoluções através da filosofia, das viagens e da expansão de crenças.' },
            { planet: 'Netuno em Sagitário', sign: '', characteristic: 'Compartilha um sonho de liberdade, espiritualidade e busca por verdades universais.' },
            { planet: 'Plutão em Libra', sign: '', characteristic: 'Tem o poder de transformar os relacionamentos, a justiça e a busca por equilíbrio nas parcerias.' }
        ],
        '8': [
            { planet: 'Sol em Libra', sign: '', characteristic: 'Sua essência busca harmonia, justiça e beleza, com um forte foco nos relacionamentos e na cooperação.' },
            { planet: 'Lua em Aquário', sign: '', characteristic: 'Sua alma é idealista e valoriza a amizade, buscando liberdade emocional e conexões baseadas em ideais comuns.' },
            { planet: 'Ascendente em Áries', sign: '', characteristic: 'Você se apresenta ao mundo de forma direta, corajosa e independente, com uma energia de pioneirismo.' },
            { planet: 'Mercúrio em Escorpião', sign: '', characteristic: 'Sua mente é investigativa e profunda, comunicando-se com intensidade e um desejo de descobrir a verdade oculta.' },
            { planet: 'Vênus em Sagitário', sign: '', characteristic: 'No amor, você busca aventura, liberdade e um parceiro que compartilhe de suas crenças e sede por conhecimento.' },
            { planet: 'Marte em Capricórnio', sign: '', characteristic: 'Sua ação é disciplinada, estratégica e ambiciosa, com um foco incansável em atingir seus objetivos.' },
            { planet: 'Júpiter em Áries', sign: '', characteristic: 'Sua sorte se expande através da coragem, da iniciativa e da liderança, ao desbravar novos caminhos.' },
            { planet: 'Saturno em Peixes', sign: '', characteristic: 'Sua estrutura e seus maiores desafios estão ligados aos seus medos, ao inconsciente e à necessidade de dissolver limites.' },
            { planet: 'Urano em Capricórnio', sign: '', characteristic: 'Vivencia revoluções através da reestruturação de governos, ambição e praticidade.' },
            { planet: 'Netuno em Capricórnio', sign: '', characteristic: 'Compartilha um sonho de materializar ideais, trazendo a espiritualidade para o mundo prático.' },
            { planet: 'Plutão em Escorpião', sign: '', characteristic: 'Tem o poder de transformar as estruturas de poder, a sexualidade e os segredos da psique.' }
        ],
        '9': [
            { planet: 'Sol em Escorpião', sign: '', characteristic: 'Sua essência é intensa, magnética e transformadora, com uma paixão por desvendar mistérios e ir fundo na alma.' },
            { planet: 'Lua em Peixes', sign: '', characteristic: 'Sua alma é sonhadora, compassiva e altamente intuitiva, com uma forte conexão com o mundo espiritual e artístico.' },
            { planet: 'Ascendente em Touro', sign: '', characteristic: 'Você se apresenta ao mundo com uma aparência calma, estável e apreciadora dos prazeres terrenos, com grande determinação.' },
            { planet: 'Mercúrio em Sagitário', sign: '', characteristic: 'Sua mente é expansiva e filosófica, comunicando-se com otimismo e uma busca pela verdade.' },
            { planet: 'Vênus em Capricórnio', sign: '', characteristic: 'No amor, você busca segurança, lealdade e um parceiro ambicioso, demonstrando afeto de forma prática e responsável.' },
            { planet: 'Marte em Aquário', sign: '', characteristic: 'Sua ação é movida por ideais e pela busca por inovação, agindo de forma original, independente e, por vezes, rebelde.' },
            { planet: 'Júpiter em Touro', sign: '', characteristic: 'Sua sorte se expande através da paciência, da construção de valores sólidos e da conexão com a natureza.' },
            { planet: 'Saturno em Áries', sign: '', characteristic: 'Sua estrutura e seus maiores desafios estão ligados à iniciativa, à impaciência e ao medo de não conseguir ser o primeiro.' },
            { planet: 'Urano em Capricórnio', sign: '', characteristic: 'Vivencia revoluções através da reestruturação de governos, ambição e praticidade.' },
            { planet: 'Netuno em Capricórnio', sign: '', characteristic: 'Compartilha um sonho de materializar ideais, trazendo a espiritualidade para o mundo prático.' },
            { planet: 'Plutão em Escorpião', sign: '', characteristic: 'Tem o poder de transformar as estruturas de poder, a sexualidade e os segredos da psique.' }
        ],
        '10': [ // Sagittarius
            { planet: 'Sol em Sagitário', sign: '', characteristic: 'Sua essência é otimista, filosófica e amante da liberdade, sempre em busca de aventura e conhecimento.' },
            { planet: 'Lua em Áries', sign: '', characteristic: 'Sua alma é corajosa e independente, encontrando segurança na ação e na conquista de novos desafios.' },
            { planet: 'Ascendente em Gêmeos', sign: '', characteristic: 'Você se apresenta ao mundo de forma curiosa, comunicativa e versátil, com uma mente sempre ativa.' },
            { planet: 'Mercúrio em Escorpião', sign: '', characteristic: 'Sua mente é profunda e investigativa, comunicando-se com intensidade e um desejo de ir além da superfície.' },
            { planet: 'Vênus em Libra', sign: '', characteristic: 'No amor, você busca harmonia, beleza e uma parceria intelectual, valorizando a justiça e a diplomacia.' },
            { planet: 'Marte em Virgem', sign: '', characteristic: 'Sua ação é metódica, precisa e eficiente, focada em aperfeiçoar e servir com diligência.' },
            { planet: 'Júpiter em Touro', sign: '', characteristic: 'Sua sorte se expande através da paciência, da construção de valores sólidos e da conexão com a natureza.' },
            { planet: 'Saturno em Gêmeos', sign: '', characteristic: 'Sua estrutura e seus maiores desafios estão ligados à comunicação, ao aprendizado e ao medo da superficialidade.' },
            { planet: 'Urano em Libra', sign: '', characteristic: 'Vivencia revoluções através dos relacionamentos, da arte e da busca por novas formas de justiça.' },
            { planet: 'Netuno em Virgem', sign: '', characteristic: 'Compartilha um sonho de purificação, serviço e busca pela ordem em meio ao caos.' },
            { planet: 'Plutão em Leão', sign: '', characteristic: 'Tem o poder de transformar a criatividade, a liderança e a forma como a autoexpressão é percebida.' }
        ],
         '11': [ // Pisces
            { planet: 'Sol em Peixes', sign: '', characteristic: 'Sua essência é compassiva, sonhadora e artística, com uma profunda conexão com o mundo espiritual e o inconsciente coletivo.' },
            { planet: 'Lua em Câncer', sign: '', characteristic: 'Sua alma é protetora e sensível, encontrando segurança nos laços familiares, na intimidade e no cuidado emocional.' },
            { planet: 'Ascendente em Escorpião', sign: '', characteristic: 'Você se apresenta ao mundo com uma aura magnética, intensa e misteriosa, escondendo uma grande profundidade.' },
            { planet: 'Mercúrio em Aquário', sign: '', characteristic: 'Sua mente é inovadora e humanitária, comunicando-se de forma original e com foco em ideias progressistas.' },
            { planet: 'Vênus em Touro', sign: '', characteristic: 'No amor, você busca segurança, estabilidade e prazer sensorial, valorizando a lealdade e a construção de um relacionamento sólido.' },
            { planet: 'Marte em Gêmeos', sign: '', characteristic: 'Sua ação é versátil e mental, agindo através da comunicação, da curiosidade e da adaptação a diferentes situações.' },
            { planet: 'Júpiter em Leão', sign: '', characteristic: 'Sua sorte se expande através da criatividade, da generosidade e da autoexpressão confiante.' },
            { planet: 'Saturno em Câncer', sign: '', characteristic: 'Sua estrutura e seus maiores desafios estão ligados à família, às emoções e à criação de um porto seguro.' },
            { planet: 'Urano em Libra', sign: '', characteristic: 'Vivencia revoluções através dos relacionamentos, da arte e da busca por novas formas de justiça.' },
            { planet: 'Netuno em Virgem', sign: '', characteristic: 'Compartilha um sonho de purificação, serviço e busca pela ordem em meio ao caos.' },
            { planet: 'Plutão em Leão', sign: '', characteristic: 'Tem o poder de transformar a criatividade, a liderança e a forma como a autoexpressão é percebida.' }
        ]
    };

    const personalizedAnalysisDataSets: Record<string, { summary: string; talents: string[]; challenges: string[]; advice: string; loveAdvice: string; workAdvice: string; futurePrediction: string; }> = {
        '0': {
          summary: "Você é a personificação da ambição disciplinada (Sol em Capricórnio) com uma alma que anseia por segurança tangível e prazeres sensoriais (Lua em Touro). Sua forma de interagir com o mundo é metódica e precisa (Ascendente em Virgem). Sua mente é expansiva e filosófica (Mercúrio em Sagitário), seus valores são originais e humanitários (Vênus em Aquário) e sua ação é movida pela intuição e compaixão (Marte em Peixes). Você constrói seus sonhos tijolo por tijolo, com uma paciência que poucos possuem.",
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
          advice: "Sua jornada espiritual consiste em encontrar o sagrado na estrutura, na ordem e no trabalho bem-feito. A terra é seu elemento de poder. Práticas como jardinagem, cerâmica ou longas caminhadas na natureza podem ancorar sua energia e conectar você com a paciência e a resiliência do seu núcleo astrológico.",
          loveAdvice: "No amor, sua lealdade é um tesouro, mas permita-se ser vulnerável. Sua Vênus em Aquário anseia por amizade e liberdade na relação; encontre um parceiro que seja seu melhor amigo e respeite seu espaço. Evite controlar excessivamente por medo da instabilidade. A verdadeira segurança afetiva vem da confiança mútua, não da posse.",
          workAdvice: "Sua disciplina capricorniana e seu olhar virginiano para detalhes o tornam um profissional excepcional. Canalize sua ambição para projetos que tenham significado e impacto a longo prazo. Aprenda a delegar para não se sobrecarregar. Sua maior contribuição está na construção de estruturas sólidas e na execução impecável.",
          futurePrediction: "O futuro reserva a colheita dos frutos de sua paciência e trabalho duro. Grandes realizações materiais e a construção de um legado sólido estão em seu caminho, mas o verdadeiro sucesso virá ao equilibrar sua ambição com a compaixão e a conexão humana. Uma grande estrutura, seja uma família ou uma empresa, florescerá sob sua liderança."
        },
      '1': {
        summary: "Com o Sol em Aquário, sua essência é a de um visionário, sempre à frente do seu tempo. Sua Lua em Gêmeos lhe dá uma mente ágil e uma necessidade de comunicação, enquanto o Ascendente em Libra o torna um mediador charmoso e sociável. Sua mente é estruturada (Mercúrio em Capricórnio), seu amor é idealista (Vênus em Peixes) e sua ação é corajosa (Marte em Áries). Você é a cola que une diferentes grupos de pessoas.",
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
        advice: "Sua missão espiritual é ser a ponte entre o futuro e o presente. Conecte pessoas e ideias, mas cuidado para não se perder na superficialidade. A meditação pode ajudar a acalmar sua mente geminiana. Encontre causas que ressoem com seu espírito humanitário para dar propósito à sua sociabilidade.",
        loveAdvice: "No amor, você precisa de um parceiro que seja, antes de tudo, um amigo e um estímulo intelectual. Sua Vênus em Peixes busca uma conexão de alma, mas seu Sol em Aquário exige liberdade. A chave é encontrar um equilíbrio onde a união não sufoque a individualidade. A comunicação é seu superpoder nos relacionamentos.",
        workAdvice: "Sua carreira floresce em ambientes inovadores, colaborativos e que visam o bem comum. Você é um excelente líder de equipe, capaz de unir pessoas em torno de um ideal. Use sua coragem ariana para iniciar projetos, mas aprenda a manter o foco para levá-los até o fim. Áreas como tecnologia, causas sociais e comunicação são muito favoráveis.",
        futurePrediction: "Seu futuro está ligado à sua capacidade de inovar e conectar. Você liderará ou fará parte de um movimento ou projeto que terá um impacto significativo na comunidade. O desafio será manter os pés no chão e o coração aberto enquanto sua mente voa alto. Uma grande amizade pode se transformar na parceria mais importante da sua vida."
      },
       '2': {
          summary: "Você é uma força da natureza. Sua essência é pura iniciativa e coragem (Sol em Áries), suas emoções são expansivas e dramáticas (Lua em Leão), e sua persona pública é protetora e sensível (Ascendente em Câncer). Sua mente é prática (Mercúrio em Touro), seu amor é curioso (Vênus em Gêmeos) e sua ação é defensiva (Marte em Câncer). Você lidera com o coração e defende os seus com unhas e dentes.",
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
          advice: "Seu propósito é ser um 'líder-guardião', aquele que usa sua força para proteger e nutrir. A espiritualidade é seu porto seguro. Práticas que conectem você com o elemento água, como meditar perto de um rio ou do mar, podem acalmar seu fogo interior. Aprender a diferenciar proteção de controle é sua grande lição.",
          loveAdvice: "Você ama com paixão e protege com ferocidade. Sua Lua em Leão precisa de admiração, enquanto seu ascendente em Câncer busca segurança. Procure um parceiro que o admire, mas que também ofereça um porto seguro emocional. Sua Vênus em Gêmeos indica que a comunicação e a novidade são essenciais para manter a chama acesa.",
          workAdvice: "Você nasceu para liderar e empreender. Sua coragem ariana o impulsiona a iniciar projetos, e sua mente taurina lhe dá a praticidade para construí-los. Canalize sua energia para cargos de liderança ou para o seu próprio negócio. O desafio é não deixar que as emoções (Marte em Câncer) interfiram nas decisões profissionais.",
          futurePrediction: "O futuro lhe reserva uma posição de grande destaque e liderança, provavelmente ligada à proteção de um grupo ou à criação de algo novo e ousado. Sua jornada envolverá aprender a equilibrar sua força impulsiva com sua necessidade de segurança emocional. Uma grande conquista criativa ou familiar marcará seu caminho."
        },
      '3': {
          summary: "Sua essência é estável e sensual (Sol em Touro), e suas emoções são regidas pela praticidade (Lua em Virgem). Contudo, sua persona pública é magnética e misteriosa (Ascendente em Escorpião). Sua mente é ágil (Mercúrio em Gêmeos), seu amor é protetor (Vênus em Câncer) e sua ação é confiante (Marte em Leão). Você é alguém que demonstra afeto através de atos de serviço, escondendo uma profundidade que poucos conseguem acessar.",
          talents: [
              "Você é uma rocha de determinação e confiabilidade. Quando se compromete com um objetivo ou uma pessoa, sua persistência é uma força da natureza. As pessoas sabem que podem contar com você para construir bases sólidas e seguras, pois sua palavra é seu vínculo. Sua lealdade não é superficial; é uma conexão de alma, tornando-o um guardião de segredos e um pilar de apoio para aqueles que ganham sua confiança."
          ],
          challenges: [
              "Resistência à Mudança: A combinação de Touro e Virgem pode torná-lo avesso a mudanças. Você encontra conforto no que é familiar e pode resistir a novas ideias ou situações, mesmo que sejam para o seu bem.",
              "Intensidade e Desconfiança: O lado escorpiano pode torná-lo desconfiado e, por vezes, possessivo. Você precisa aprender a equilibrar sua necessidade de controle com a fé nos outros e na vida.",
              "Preocupação Excessiva: Sua mente virginiana tende a focar nos detalhes e nos possíveis erros, o que pode levar a um estado de preocupação e ansiedade constantes. Aprender a relaxar e a confiar que tudo dará certo é fundamental.",
          ],
          advice: "Seu caminho espiritual envolve aprender a confiar na intuição (Escorpião) e a se desapegar do controle excessivo (Touro/Virgem). Você tem um talento natural para transformar o caos em ordem. Práticas como a meditação ou o yoga podem ajudar a conectar sua mente prática com sua alma profunda. Não tema a intensidade; é nela que reside seu maior poder.",
          loveAdvice: "No amor, você busca profundidade, segurança e lealdade (Vênus em Câncer). Seu Ascendente em Escorpião adiciona uma camada de intensidade e paixão. Você se entrega por completo, mas pode se tornar possessivo. Encontre um parceiro que entenda sua necessidade de segurança, mas que também o desafie a sair da sua zona de conforto.",
          workAdvice: "Você prospera em carreiras que exigem determinação, praticidade e uma mente analítica. Finanças, gestão, artes e áreas ligadas à cura são favoráveis. Seu Marte em Leão lhe dá um toque de liderança criativa, mas sua essência taurina e virginiana prefere construir com segurança. Não tenha medo de assumir posições de destaque.",
          futurePrediction: "Seu futuro aponta para a construção de um grande poder e segurança material, provavelmente através de um projeto que exige persistência e atenção aos detalhes. A chave será aprender a lidar com as transformações (Escorpião) sem perder sua base (Touro). Um relacionamento profundo e transformador será um marco em sua jornada."
        },
      '4': {
          summary: "Sua essência é comunicativa, curiosa e adaptável (Sol em Gêmeos), com emoções que buscam harmonia (Lua em Libra) e uma persona pública otimista e expansiva (Ascendente em Sagitário). Sua mente é intuitiva (Mercúrio em Câncer), seu amor é generoso (Vênus em Leão) e sua ação é precisa (Marte em Virgem). Você é um eterno estudante e professor, alguém que anseia por liberdade e por compartilhar conhecimento.",
          talents: [
              "Você tem o dom da palavra e da conexão. Consegue absorver informações complexas e traduzi-las de forma clara e envolvente para diferentes públicos. Seu ascendente em Sagitário lhe dá uma perspectiva filosófica e otimista sobre a vida, inspirando os outros a acreditarem em um futuro melhor. A combinação de Gêmeos e Libra o torna uma pessoa extremamente sociável e charmosa, capaz de construir pontes entre as pessoas com diplomacia e inteligência."
          ],
          challenges: [
              "Dispersão de Energia: Com tantos interesses e uma mente tão ativa, seu maior desafio é o foco. Você pode começar muitos projetos e ter dificuldade em aprofundar ou concluir alguns deles.",
              "Indecisão: A necessidade de pesar todos os lados (Libra) combinada com a dualidade de Gêmeos pode levar a uma paralisia na hora de tomar decisões importantes. Você teme fazer a escolha 'errada'.",
              "Aversão ao Conflito e à Rotina: Você preza tanto a harmonia que pode evitar confrontos necessários. Além disso, a rotina e as tarefas mundanas podem parecer uma prisão para seu espírito aventureiro."
          ],
          advice: "Sua missão é traduzir grandes filosofias (Sagitário) em linguagem acessível (Gêmeos). Seu desafio é encontrar foco em meio a tantos interesses. Práticas de 'mindfulness' podem ajudar a ancorar sua mente inquieta, permitindo que você compartilhe sua sabedoria sem se dispersar.",
          loveAdvice: "Você busca um amor que seja uma grande aventura (Sagitário) e uma parceria intelectual (Gêmeos/Libra). Sua Vênus em Leão o torna um parceiro generoso e apaixonado, que adora ser o centro das atenções. Encontre alguém que admire sua inteligência, compartilhe de sua sede por conhecimento e que brilhe ao seu lado.",
          workAdvice: "Carreiras ligadas à comunicação, ensino, viagens, direito e filosofia são extremamente favoráveis. Sua mente é rápida (Gêmeos) e seu Marte em Virgem lhe dá a capacidade de organizar suas ideias de forma eficiente. O maior desafio é manter o foco em um único caminho profissional, pois sua curiosidade é infinita.",
          futurePrediction: "Seu futuro será marcado por uma grande viagem, um projeto educacional ou a publicação de um trabalho que levará sua mensagem a muitas pessoas. Você se tornará uma referência em sua área de conhecimento. A chave para o sucesso será aprender a canalizar sua vasta energia mental em um propósito claro e definido."
        },
      '5': {
          summary: "Protetor, sensível e emocionalmente profundo, você é a personificação do cuidador. Seu Sol em Câncer lhe dá uma forte conexão com o lar, sua Lua em Escorpião intensifica suas emoções e sua paixão, e seu Ascendente em Capricórnio o apresenta com uma fachada séria. Sua mente é criativa (Mercúrio em Leão), seu amor é prático (Vênus em Virgem) e sua ação é diplomática (Marte em Libra).",
          talents: [
              "Você possui uma intuição poderosa e uma lealdade feroz. Sua combinação de Câncer e Escorpião lhe dá uma sensibilidade quase psíquica. Para aqueles que você considera 'família', você é um porto seguro, um protetor que construirá muralhas para garantir sua segurança. Apesar de sua sensibilidade, seu ascendente em Capricórnio lhe confere uma força e uma ambição impressionantes, capaz de suportar grandes dificuldades."
          ],
          challenges: [
              "Vulnerabilidade Oculta: Você se apresenta ao mundo como alguém forte e controlado (Capricórnio), mas por dentro existe um oceano de emoções. Seu maior desafio é aprender a mostrar essa vulnerabilidade e a pedir ajuda quando precisa.",
              "Apego ao Passado: A energia de Câncer pode prendê-lo a memórias e mágoas do passado. Aprender a perdoar e a deixar ir é uma lição crucial para sua paz de espírito.",
              "Ciúme e Possessividade: A intensidade de Escorpião, se não for bem gerenciada, pode se manifestar como ciúme ou uma necessidade de controlar as pessoas que ama, por medo de perdê-las.",
          ],
          advice: "Sob sua aparência reservada de Capricórnio, existe um oceano de emoções. Seu caminho é aprender a expressar essa profundidade sem medo de ser vulnerável. Você tem o dom natural de criar espaços seguros para os outros. Use essa habilidade para curar e transformar, tanto a si mesmo quanto o mundo ao seu redor.",
          loveAdvice: "No amor, você é o parceiro que cuida, nutre e protege. Sua Vênus em Virgem mostra afeto através de atos de serviço. Você anseia por uma conexão profunda e transformadora (Lua em Escorpião), mas sua casca de Capricórnio pode dificultar a demonstração de vulnerabilidade. Permita-se ser cuidado também.",
          workAdvice: "Sua ambição capricorniana, combinada com sua intuição canceriana, o torna um excelente gestor, líder ou cuidador em qualquer área. Carreiras em saúde, imobiliário, gastronomia ou gestão de empresas familiares são muito favoráveis. Você sabe como construir estruturas que dão segurança emocional e material aos outros.",
          futurePrediction: "Seu futuro envolverá a construção de um grande legado, seja através de uma família forte, de um negócio próspero ou de uma obra que traga cura e segurança para muitos. Sua jornada será marcada pelo desafio de equilibrar sua vida pública e sua necessidade de refúgio emocional, culminando em uma posição de grande poder e respeito."
        },
      '6': {
          summary: "Seu espírito é generoso, criativo e otimista. Com o Sol em Leão, você nasceu para brilhar. Sua Lua em Sagitário anseia por aventura e conhecimento, e seu Ascendente em Aquário o torna um indivíduo único e humanitário. Sua mente é analítica (Mercúrio em Virgem), seu amor é harmonioso (Vênus em Libra) e sua ação é intensa (Marte em Escorpião). Você é o líder carismático que inspira o grupo a buscar um futuro melhor.",
          talents: [
              "Você possui um carisma natural que atrai e inspira as pessoas. Não lidera pela força, mas pelo exemplo, pela generosidade e por uma visão de futuro que contagia a todos. Sua Lua em Sagitário lhe dá uma fé inabalável no futuro e um otimismo que o ajuda a superar qualquer obstáculo. Seu lado aquariano o impulsiona a buscar soluções inovadoras e a lutar por um mundo mais justo."
          ],
          challenges: [
              "Necessidade de Reconhecimento: A energia de Leão precisa de aplausos e reconhecimento. Seu desafio é não deixar que sua autoestima dependa da aprovação externa, encontrando validação em sua própria integridade.",
              "Impaciência com o Mundano: A combinação de Sagitário e Aquário pode torná-lo avesso a detalhes, rotinas e tarefas administrativas. Você prefere pensar no 'grande quadro' e pode negligenciar os pequenos passos necessários para chegar lá.",
              "Rebeldia e Distanciamento: Sua necessidade de ser único e diferente pode, às vezes, levá-lo a se distanciar ou a se rebelar sem uma causa justa, apenas para afirmar sua individualidade.",
          ],
          advice: "Sua jornada é equilibrar seu desejo de reconhecimento pessoal (Leão) com seu anseio de contribuir com a comunidade (Aquário). Use seu palco para dar voz a causas importantes. Sua fé e otimismo (Sagitário) são contagiantes. Não tema ser diferente; sua originalidade é sua maior força.",
          loveAdvice: "No amor, você é um parceiro caloroso, justo e idealista (Vênus em Libra). Você precisa de um relacionamento que seja uma parceria de iguais, onde a beleza e a harmonia prevaleçam. Sua Lua em Sagitário anseia por liberdade, então evite relacionamentos que o façam se sentir preso. A chave é uma união que celebre a individualidade de ambos.",
          workAdvice: "Você é um líder natural, feito para o palco. Carreiras nas artes, entretenimento, política, ou como porta-voz de grandes causas são muito favoráveis. Sua mente virginiana lhe dá a capacidade de analisar os detalhes, enquanto seu Sol em Leão lhe dá o carisma para vender a visão. Encontre um trabalho onde possa brilhar e inspirar.",
          futurePrediction: "Seu futuro reserva uma posição de grande visibilidade e influência. Você será reconhecido por sua criatividade, generosidade e por suas ideias inovadoras. O caminho pode envolver a liderança de um grupo ou movimento que busca um ideal maior. Sua maior conquista será usar seu brilho pessoal para iluminar o caminho dos outros."
        },
      '7': {
          summary: "Preciso, analítico e com um forte senso de dever (Sol em Virgem), você tem uma alma ambiciosa e resiliente (Lua em Capricórnio), mas se apresenta ao mundo com uma aura sonhadora e compassiva (Ascendente em Peixes). Sua mente é diplomática (Mercúrio em Libra), seu amor é intenso (Vênus em Escorpião) e sua ação é aventureira (Marte em Sagitário). Você é o curador que busca trazer ordem ao caos.",
          talents: [
              "Você possui uma habilidade rara de unir a lógica com a intuição. Consegue analisar problemas de forma prática e detalhada, sem nunca perder de vista o impacto humano de suas decisões. É extremamente trabalhador e responsável, e seu ascendente em Peixes lhe confere uma profunda sensibilidade para a arte, a música e o espiritual. Você tem um dom natural para a cura e para compreender as dores do mundo."
          ],
          challenges: [
              "Perfeccionismo e Autocrítica: Sua maior força pode ser também sua maior fraqueza. A busca incessante pela perfeição pode levar à ansiedade, ao estresse e a uma autocrítica paralisante.",
              "Tendência ao Sacrifício: Sua natureza compassiva (Peixes) e seu senso de dever (Virgem) podem levá-lo a se sacrificar em excesso pelos outros, esquecendo-se de suas próprias necessidades.",
              "Preocupação e Pessimismo: A combinação de Virgem e Capricórnio pode criar uma tendência a se preocupar excessivamente com o futuro e a enxergar o pior cenário possível em cada situação.",
          ],
          advice: "Seu desafio é integrar sua natureza prática com sua sensibilidade espiritual. Não deixe o perfeccionismo virginiano sufocar a intuição pisciana. Meditação, arte e serviço voluntário são caminhos poderosos para você. Sua missão é encontrar a magia no mundano e a ordem no divino.",
          loveAdvice: "Seu amor é profundo, intenso e transformador (Vênus em Escorpião). Você busca uma fusão de almas, não um relacionamento superficial. No entanto, seu lado virginiano pode torná-lo crítico, e sua Lua em Capricórnio pode ter dificuldade em expressar emoções. A chave é confiar em sua intuição pisciana para se conectar com seu parceiro em um nível mais profundo e vulnerável.",
          workAdvice: "Carreiras que combinam análise e serviço são perfeitas para você: saúde, pesquisa, terapia, contabilidade ou qualquer área que exija precisão e um desejo de ajudar. Seu Marte em Sagitário lhe dá a energia para buscar grandes metas. Evite trabalhos que sejam caóticos ou que não tenham um propósito claro de servir.",
          futurePrediction: "Seu futuro o levará a uma posição de mestria em sua área de atuação, onde seu trabalho meticuloso será reconhecido como uma forma de arte. Você encontrará a realização ao servir a um propósito maior, seja curando pessoas, organizando sistemas complexos ou trazendo beleza ao mundo de forma prática. Uma grande viagem ou estudo poderá ser o catalisador para sua maior obra."
        },
      '8': {
          summary: "Você é o diplomata social com uma alma revolucionária. Seu Sol em Libra lhe dá um amor pela harmonia, sua Lua em Aquário o torna um idealista comunitário, e seu Ascendente em Áries o apresenta como alguém enérgico e pioneiro. Sua mente é profunda (Mercúrio em Escorpião), seu amor é aventureiro (Vênus em Sagitário) e sua ação é ambiciosa (Marte em Capricórnio). Você luta pela justiça social com charme e coragem.",
          talents: [
              "Você tem uma capacidade inata de ver todos os lados de uma questão e de encontrar soluções justas e equilibradas. Embora ame a paz, seu ascendente em Áries não teme o conflito quando uma injustiça precisa ser corrigida. Você tem a coragem de ser o primeiro a se levantar e a lutar pelo que acredita ser certo. Sua Lua em Aquário lhe dá uma mentalidade progressista e humanitária, fazendo de você um líder comunitário natural."
          ],
          challenges: [
              "Indecisão e Aversão ao Confronto: Sua necessidade de agradar e de manter a harmonia (Libra) pode, por vezes, entrar em conflito com sua necessidade de agir (Áries), gerando indecisão. Você pode adiar decisões difíceis para evitar conflitos.",
              "Impaciência com a Injustiça: Sua energia ariana pode explodir com impaciência quando confrontada com lentidão ou injustiça, minando sua própria habilidade diplomática.",
              "Racionalização dos Sentimentos: Você tende a analisar as emoções de forma lógica e distanciada (Libra/Aquário), o que pode dificultar a conexão com seus próprios sentimentos e os dos outros em um nível mais profundo."
          ],
          advice: "Seu caminho é aprender a ser um guerreiro pela paz. Use sua energia de Áries não para criar conflito, mas para defender a harmonia de Libra. Sua mente inovadora (Aquário) pode encontrar soluções únicas para velhos problemas. Lidere com seu carisma, não apenas com sua força.",
          loveAdvice: "Com Vênus em Sagitário, você busca um amor que seja uma aventura filosófica. Você precisa de um parceiro que expanda seus horizontes e respeite sua necessidade de liberdade. Sua essência libriana busca uma parceria justa e equilibrada. O desafio é conciliar sua necessidade de independência (Áries/Aquário) com o compromisso que uma relação exige. A comunicação sincera é fundamental.",
          workAdvice: "Sua combinação astrológica é perfeita para carreiras em direito, diplomacia, relações públicas, ativismo social ou gestão de projetos inovadores. Você sabe como lutar por uma causa (Áries) com diplomacia (Libra) e ambição (Marte em Capricórnio). Você é um líder que une as pessoas em torno de um objetivo comum.",
          futurePrediction: "Seu futuro o verá em uma posição de liderança, mediando um grande acordo ou liderando uma causa que trará mais justiça e equilíbrio ao mundo. Você será um pioneiro em sua área, iniciando um projeto ou uma ideia que mudará as regras do jogo. Sua maior realização virá de uma grande parceria, seja ela profissional ou pessoal."
        },
      '9': {
          summary: "Intenso, magnético e profundamente intuitivo. Seu Sol em Escorpião lhe dá uma paixão pela verdade, sua Lua em Peixes amplifica sua sensibilidade espiritual, e seu Ascendente em Touro o ancora com uma aparência calma e estável. Sua mente é filosófica (Mercúrio em Sagitário), seu amor é responsável (Vênus em Capricórnio) e sua ação é inovadora (Marte em Aquário).",
          talents: [
              "Você não vive na superfície. Possui uma incrível capacidade de mergulhar fundo nas emoções e nos mistérios da vida, emergindo transformado e ajudando outros a fazer o mesmo. Sua combinação de Escorpião e Peixes lhe confere uma intuição quase mediúnica. Você sente a dor e a alegria dos outros como se fossem suas, o que lhe dá um grande poder de cura. Por trás de sua aparência calma de Touro, existe uma força inabalável."
          ],
          challenges: [
              "Intensidade Emocional: Você sente tudo com uma intensidade avassaladora, o que pode ser exaustivo para você e para os outros. Aprender a gerenciar suas emoções sem reprimi-las é sua grande lição.",
              "Apego e Possessividade: O medo da perda, uma sombra de Escorpião, pode se manifestar como ciúme ou possessividade. Você precisa aprender a confiar e a entender que o verdadeiro amor floresce na liberdade.",
              "Tendência ao Isolamento: Quando ferido, sua primeira reação pode ser a de se retirar para seu mundo interior, construindo muros que são difíceis de derrubar. Aprender a se abrir novamente é um ato de coragem.",
          ],
          advice: "Você é uma ponte entre o mundo material (Touro) e o espiritual (Escorpião/Peixes). Sua missão é encontrar segurança na transformação e mostrar aos outros que a verdadeira estabilidade vem da profundidade emocional, não apenas de bens materiais. A arte, a música e a natureza são seus canais de cura.",
          loveAdvice: "Com Vênus em Capricórnio, você leva o amor a sério. Busca um parceiro leal, ambicioso e que ofereça segurança. Sua alma pisciana sonha com uma conexão espiritual, enquanto seu Sol em Escorpião anseia por uma fusão total. Encontre alguém que seja seu porto seguro (Touro/Capricórnio) e sua grande paixão transformadora (Escorpião/Peixes).",
          workAdvice: "Carreiras que exigem profundidade, investigação, intuição e resiliência são ideais para você. Psicologia, terapia, finanças, artes ou qualquer trabalho que envolva transformação e cura. Seu Marte em Aquário lhe dá um toque inovador, permitindo que you encontre soluções únicas para problemas antigos e complexos.",
          futurePrediction: "Seu futuro será marcado por uma grande transformação pessoal que o levará a uma posição de poder e influência. Você se tornará um curador ou um guia para outros, ajudando-os a navegar por suas próprias profundezas. A construção de uma segurança material sólida (Touro) será o alicerce para sua poderosa jornada espiritual."
        },
      '10': {
          summary: "Sua essência é otimista, filosófica e amante da liberdade (Sol em Sagitário), com uma alma corajosa e independente (Lua em Áries). Você se apresenta ao mundo de forma curiosa e comunicativa (Ascendente em Gêmeos). Sua mente é profunda (Mercúrio em Escorpião), seu amor é harmonioso (Vênus em Libra) e sua ação é precisa (Marte em Virgem). Você é um explorador da verdade, sempre em busca de novas aventuras para a mente e o espírito.",
          talents: [
              "Otimismo Contagiante: Você possui uma fé inabalável na vida e no futuro, o que inspira todos ao seu redor. Sua capacidade de ver o lado bom das coisas é um de seus maiores dons.",
              "Busca pelo Conhecimento: Você é um eterno estudante e professor. Sua sede por conhecimento é insaciável, e você adora compartilhar o que aprende com os outros, seja através de conversas, ensino ou escrita.",
              "Adaptabilidade e Versatilidade: Com Gêmeos no ascendente, você se adapta facilmente a novas situações e pessoas. Sua curiosidade o torna um excelente comunicador e um aprendiz rápido.",
              "Independência e Aventura: Você precisa de liberdade para explorar o mundo e suas próprias ideias. Sua coragem ariana o impulsiona a desbravar novos territórios, tanto físicos quanto mentais."
          ],
          challenges: [
              "Inquietação e Falta de Foco: Sua necessidade de liberdade e sua curiosidade podem torná-lo inquieto e com dificuldade de se comprometer com um único caminho ou projeto.",
              "Franqueza Excessiva: Sua busca pela verdade pode, por vezes, torná-lo excessivamente direto e franco, o que pode magoar os outros sem intenção.",
              "Aversão a Detalhes: Você prefere a 'grande imagem' e pode negligenciar os detalhes práticos e as responsabilidades do dia a dia, o que pode criar problemas a longo prazo."
          ],
          advice: "Sua jornada espiritual é a de um filósofo-aventureiro. Abrace sua necessidade de explorar, mas aprenda a encontrar sabedoria também na quietude e no compromisso. Canalize sua energia mental para um grande propósito. Viagens, estudos e ensino são caminhos poderosos para sua alma.",
          loveAdvice: "No amor, você busca um parceiro que seja seu companheiro de aventuras e de debates filosóficos. Sua Vênus em Libra anseia por uma união justa e harmoniosa. Você precisa de espaço para ser você mesmo, então um relacionamento que respeite sua independência é fundamental. A sinceridade é a base de suas relações.",
          workAdvice: "Carreiras em educação, turismo, publicações, direito ou qualquer área que envolva a expansão de fronteiras (físicas ou mentais) são ideais. Sua mente investigativa (Mercúrio em Escorpião) e sua ação precisa (Marte em Virgem) o tornam capaz de aprofundar em qualquer assunto que desperte seu interesse.",
          futurePrediction: "Seu futuro será marcado por uma grande viagem, uma descoberta filosófica ou um trabalho que expandirá sua visão de mundo e a de muitos outros. Você pode se tornar uma autoridade em sua área de conhecimento. O desafio será encontrar um lugar para chamar de 'lar' sem sentir que perdeu sua liberdade."
        },
      '11': {
          summary: "Com o Sol em Peixes, sua essência é compassiva, sonhadora e artística. Sua Lua em Câncer lhe dá uma alma profundamente protetora e sensível, enquanto o Ascendente em Escorpião o apresenta ao mundo com uma aura magnética e misteriosa. Sua mente é inovadora (Mercúrio em Aquário), seu amor é estável (Vênus em Touro) e sua ação é comunicativa (Marte em Gêmeos). Você é o oceano profundo das emoções, com uma capacidade única de curar e transformar.",
          talents: [
              "Empatia e Compaixão: Você sente o mundo em um nível muito profundo. Sua capacidade de se colocar no lugar dos outros é sua maior força, fazendo de você um curador e conselheiro natural.",
              "Intuição Poderosa: Sua conexão com o inconsciente é extraordinária. Você muitas vezes 'sabe' das coisas sem saber como sabe. Confiar nessa intuição é a chave para seu caminho.",
              "Criatividade e Imaginação: Você possui um mundo interior rico e uma imaginação sem limites, o que o torna um artista natural, seja na música, na escrita, nas artes visuais ou em qualquer forma de expressão.",
              "Lealdade e Profundidade Emocional: Quando você se conecta com alguém, é para valer. Sua capacidade de amar e de se entregar é imensa, buscando sempre uma fusão de almas."
          ],
          challenges: [
              "Absorção de Energias Negativas: Sua sensibilidade pode fazer com que você absorva as emoções e os problemas dos outros como uma esponja, o que pode ser extremamente desgastante.",
              "Tendência ao Escapismo: Quando a realidade se torna muito dura, sua primeira reação pode ser a de escapar para um mundo de fantasia, através de sonhos, arte ou outros meios.",
              "Dificuldade com Limites: Dizer 'não' e estabelecer limites saudáveis pode ser um grande desafio para você, pois seu desejo de ajudar muitas vezes se sobrepõe às suas próprias necessidades.",
          ],
          advice: "Sua jornada espiritual é aprender a navegar no oceano das emoções sem se afogar. Use sua sensibilidade como um dom, não como uma maldição. Práticas de ancoragem, como o contato com a natureza (Vênus em Touro), e de proteção energética são fundamentais para você. A arte é seu canal de expressão mais sagrado.",
          loveAdvice: "Você busca um amor que seja um porto seguro (Vênus em Touro) para sua alma sensível. A lealdade, o conforto e a estabilidade são essenciais. Seu desafio é não se perder no outro, mantendo sua individualidade. A comunicação clara sobre seus sentimentos (Marte em Gêmeos) é crucial para evitar mal-entendidos.",
          workAdvice: "Carreiras nas artes, na terapia, na cura, na espiritualidade ou em causas humanitárias são perfeitas para você. Qualquer trabalho que permita que você use sua compaixão e intuição será gratificante. Evite ambientes excessivamente competitivos ou frios.",
          futurePrediction: "Seu futuro o levará a uma profunda jornada de autoconhecimento e cura, que eventualmente se tornará um serviço aos outros. Você pode se tornar uma fonte de inspiração e conforto para muitos. Uma grande obra artística ou um ato de compaixão marcará seu caminho, trazendo a realização que sua alma busca."
        }
    };
    
    const signIndex = getZodiacSignIndex(birthChart.birthDate);
    const signKey = String(signIndex);
    
    return { 
        personalizedPlanetData: planetDataSets[signKey] || planetDataSets['0'], 
        personalizedAnalysisData: personalizedAnalysisDataSets[signKey] || personalizedAnalysisDataSets['0'] 
    };
  }, [birthChart.birthDate]);

  useEffect(() => {
    const generateImage = async () => {
      if (personalizedPlanetData && !isEditing) {
          const sunSign = personalizedPlanetData.find(p => p.planet.includes('Sol'))?.planet.split(' em ')[1];
          const moonSign = personalizedPlanetData.find(p => p.planet.includes('Lua'))?.planet.split(' em ')[1];
          const ascendantSign = personalizedPlanetData.find(p => p.planet.includes('Ascendente'))?.planet.split(' em ')[1];

        if (sunSign && moonSign && ascendantSign) {
            setIsLoadingImage(true);
            try {
                const result = await generateAstralBlessing({ sunSign, moonSign, ascendantSign });
                setAstralImage(result);
            } catch (error: any) {
                 if (String(error.message || '').includes('503')) {
                    console.warn("Astral blessing generation failed due to model overload, will retry.", error);
                    try {
                        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s
                        const result = await generateAstralBlessing({ sunSign, moonSign, ascendantSign });
                        setAstralImage(result);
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
    const planetKey = planetName.split(' ')[0]; // Pega "Sol" de "Sol em Capricórnio"
    const iconMap: { [key: string]: React.ReactNode } = {
        'Sol': <CustomSunIcon className="h-5 w-5 text-yellow-400" />,
        'Lua': <CustomMoonIcon className="h-5 w-5 text-gray-300" />,
        'Ascendente': <User className="h-5 w-5 text-green-400" />,
        'Mercúrio': <MercuryIcon className="h-5 w-5 text-gray-400" />,
        'Vênus': <VenusIcon className="h-5 w-5 text-pink-400" />,
        'Marte': <MarsIcon className="h-5 w-5 text-red-500" />,
        'Júpiter': <JupiterIcon className="h-5 w-5 text-orange-400" />,
        'Saturno': <SaturnIcon className="h-5 w-5 text-amber-500" />,
        'Urano': <UranusIcon className="h-5 w-5 text-cyan-400" />,
        'Netuno': <NeptuneIcon className="h-5 w-5 text-blue-400" />,
        'Plutão': <PlutoIcon className="h-5 w-5 text-purple-400" />,
    };
    return iconMap[planetKey] || <Star className="h-5 w-5" />;
  }

  const dailyMessages: Record<string, string> = {
    'Áries': "Áries, sua energia pioneira está em alta. É um dia excelente para iniciar projetos e tomar a frente. Cuidado com a impulsividade, canalize sua força para a ação construtiva.",
    'Touro': "Touro, hoje o foco é no conforto e na segurança. Valorize o que é seu e desfrute dos prazeres simples. Um bom dia para cuidar das finanças e fortalecer suas bases.",
    'Gêmeos': "Gêmeos, sua mente está ágil e a comunicação flui. Ótimo dia para aprender, ensinar e trocar ideias. Evite a dispersão e foque em uma coisa de cada vez.",
    'Câncer': "Câncer, suas emoções e intuição estão mais fortes. Ouça sua voz interior e cuide de quem você ama. Um dia propício para assuntos familiares e para nutrir sua alma.",
    'Leão': "Leão, seu brilho pessoal está em evidência. É um dia para expressar sua criatividade e liderar com o coração. Não tenha medo de ser o centro das atenções.",
    'Virgem': "Virgem, seu lado prático e organizado está em alta. Dia perfeito para colocar a vida em ordem, cuidar da saúde e prestar atenção aos detalhes. O serviço aos outros traz satisfação.",
    'Libra': "Libra, a busca por harmonia guia seu dia. Ótimo para relacionamentos, parcerias e atividades artísticas. Use sua diplomacia para resolver conflitos e criar beleza.",
    'Escorpião': "Escorpião, sua intensidade e poder de transformação estão em foco. Dia excelente para investigações, para ir fundo em questões emocionais e para se desapegar do que não serve mais.",
    'Sagitário': "Sagitário, seu otimismo e desejo por aventura estão em alta. Um dia favorável para estudos, viagens e para expandir seus horizontes. Busque a verdade e compartilhe sua filosofia.",
    'Capricórnio': "Capricórnio, hoje a disciplina é sua aliada. Foco nas metas de longo prazo trará recompensas duradouras. A paciência na comunicação evita mal-entendidos. Um bom dia para estruturar e construir.",
    'Aquário': "Aquário, sua originalidade e seu lado humanitário estão em destaque. Ótimo dia para estar com amigos, para pensar no futuro e para projetos em grupo. Inove e lute por seus ideais.",
    'Peixes': "Peixes, sua sensibilidade e sua conexão com o espiritual estão mais fortes. Um dia perfeito para meditar, para atividades artísticas e para praticar a compaixão. Confie na sua intuição."
  };
  
  const sunSign = personalizedPlanetData.find(p => p.planet.includes('Sol'))?.planet.split(' em ')[1] || 'Capricórnio';
  const dailyMessage = dailyMessages[sunSign] || "Que os astros iluminem seu caminho hoje. Concentre-se em seus pontos fortes e enfrente os desafios com coragem.";

  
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
            
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Coluna da Esquerda: Configuração Astral, GIF e Mensagem Diária */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8 h-full">
                            <CardHeader className="p-0 mb-4">
                                <CardTitle className="text-2xl font-bold font-serif flex items-center gap-3 text-primary">
                                    Sua Configuração Astrológica
                                </CardTitle>
                                <Separator className="mt-3 bg-accent" />
                            </CardHeader>
                            <CardContent className="p-0">
                                <ul className="space-y-4 text-foreground/90 font-medium">
                                    {personalizedPlanetData.map(p => (
                                        <li key={p.planet} className='flex items-start gap-3'>
                                            <div className='pt-1'>{getPlanetIcon(p.planet)}</div>
                                            <div>
                                                <span className="font-bold">{p.planet}</span> 
                                                <p className="text-sm text-muted-foreground">{p.characteristic}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Coluna da Direita: Interpretação */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                             <CardHeader className="p-0 mb-4">
                                <CardTitle className="text-2xl font-bold font-serif text-accent mb-3 flex items-center"><Diamond className="h-6 w-6 mr-2" /> Interpretação</CardTitle>
                             </CardHeader>
                             <CardContent className="p-0 space-y-6">
                                <p className="text-foreground/90 italic text-justify">{personalizedAnalysisData.summary}</p>
                                
                                <Separator className="my-6 bg-accent" />
                                <div>
                                   <h4 className="text-xl font-semibold text-primary mb-2">Talentos e Pontos Fortes</h4>
                                    <ul className="list-disc list-inside space-y-2 text-foreground/80 text-justify">
                                        {personalizedAnalysisData.talents.map((item, index) => <li key={`talent-${index}`}>{item}</li>)}
                                    </ul>
                                </div>

                                <Separator className="my-6 bg-accent" />
                                <div>
                                   <h4 className="text-xl font-semibold text-primary mb-2">Desafios e Lição de Vida</h4>
                                    <ul className="list-disc list-inside space-y-2 text-foreground/80 text-justify">
                                        {personalizedAnalysisData.challenges.map((item, index) => <li key={`challenge-${index}`}>{item}</li>)}
                                    </ul>
                                </div>
                             </CardContent>
                        </Card>
                    </div>

                     <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                           <CardHeader className="p-0 mb-4">
                             <CardTitle className="text-2xl font-bold font-serif text-accent mb-3 flex items-center"><Wand2 className="h-6 w-6 mr-2" /> Conselho Espiritual</CardTitle>
                             <Separator className="my-4 bg-accent" />
                           </CardHeader>
                           <CardContent className="p-0">
                             <p className="text-foreground/90 italic text-justify">{personalizedAnalysisData.advice}</p>
                           </CardContent>
                        </Card>
                    </div>

                    <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                           <CardHeader className="p-0 mb-4">
                             <CardTitle className="text-2xl font-bold font-serif text-accent mb-3 flex items-center"><Heart className="h-6 w-6 mr-2" /> Conselho Amoroso</CardTitle>
                             <Separator className="my-4 bg-accent" />
                           </CardHeader>
                           <CardContent className="p-0">
                             <p className="text-foreground/90 italic text-justify">{personalizedAnalysisData.loveAdvice}</p>
                           </CardContent>
                        </Card>
                    </div>

                    <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                           <CardHeader className="p-0 mb-4">
                             <CardTitle className="text-2xl font-bold font-serif text-accent mb-3 flex items-center"><Briefcase className="h-6 w-6 mr-2" /> Conselho de Trabalho</CardTitle>
                             <Separator className="my-4 bg-accent" />
                           </CardHeader>
                           <CardContent className="p-0">
                             <p className="text-foreground/90 italic text-justify">{personalizedAnalysisData.workAdvice}</p>
                           </CardContent>
                        </Card>
                    </div>

                     <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                           <CardHeader className="p-0 mb-4">
                             <CardTitle className="text-2xl font-bold font-serif text-accent mb-3 flex items-center"><Sparkles className="h-6 w-6 mr-2" /> Previsão para o Futuro</CardTitle>
                             <Separator className="my-4 bg-accent" />
                           </CardHeader>
                           <CardContent className="p-0">
                             <p className="text-foreground/90 italic text-justify">{personalizedAnalysisData.futurePrediction}</p>
                           </CardContent>
                        </Card>
                    </div>
                     <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                            <CardHeader className="p-0 mb-4 text-center">
                                <CardTitle className="text-2xl font-bold font-serif text-accent flex items-center justify-center gap-3">
                                    <Star className="h-6 w-6"/> Mensagem do Dia para seu Sol
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-0 text-center">
                                <p className="text-lg italic text-foreground/90">
                                "{dailyMessage}"
                                </p>
                                <Button asChild className='mt-6'>
                                    <Link href="/whatsapp-mode">
                                        <MessageCircle className="h-5 w-5 mr-2" />
                                        Receba no WhatsApp
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

             <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div className="flex justify-center">
                    <Image 
                        src="/img/CORE ASTROL.gif" 
                        alt="Núcleo Astral em Animação" 
                        width={500} 
                        height={500} 
                        unoptimized 
                        className="rounded-lg"
                        data-ai-hint="astral core animation"
                    />
                </div>
                <div className="flex justify-center">
                    {isLoadingImage ? (
                    <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[300px] w-full">
                        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                        <p className="font-semibold text-muted-foreground">Canalizando sua bênção astral...</p>
                    </div>
                ) : astralImage?.imageUri ? (
                    <div className="animated-aurora-background rounded-xl overflow-hidden shadow-lg w-full">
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
                    <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[300px] w-full">
                        <Sparkles className="h-10 w-10 text-primary/50 mb-4" />
                        <p className="font-semibold text-muted-foreground text-center">Sua bênção astral aparecerá aqui.</p>
                    </div>
                )}
                </div>
            </div>
            <div className="mt-8 space-y-4">
                <AdSlot id="ad-astrology-bottom" />
            </div>
        </div>
      )}
    </div>
  );
}
