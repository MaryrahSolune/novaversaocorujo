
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
import { Loader2, Sun, Moon, Sparkles, Save, Edit, MapPin, Calendar, Clock, BookOpenText, Star, Shield, Wand2, Info, User, Atom, Heart, Bot, BrainCircuit, Waves, Wind, Mountain, Diamond, Briefcase, StarIcon } from 'lucide-react';
import { updateUserProfile, type UserProfileData } from '@/services/userService';
import { getTodayTransits, type PlanetTransit } from '@/services/astrologyService';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { generateAstralBlessing, type GenerateAstralBlessingOutput } from '@/ai/flows/generate-astral-blessing';
import Image from 'next/image';

interface BirthChartData {
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
}

// --- Dados de Mapa Natal Personalizados ---
const personalizedPlanetDataSets = [
    // Conjunto 0 (Ano terminado em 0)
    [
        { planet: "Sol", sign: "Capricórnio", description: "energia estruturada, ambição" },
        { planet: "Lua", sign: "Touro", description: "emoções estáveis, busca por segurança" },
        { planet: "Ascendente", sign: "Virgem", description: "analítico, perfeccionista, reservado" },
        { planet: "Mercúrio", sign: "Sagitário", description: "comunicação direta, busca por verdades" },
        { planet: "Vênus", sign: "Aquário", description: "amor à liberdade, relações não convencionais" },
        { planet: "Marte", sign: "Libra", description: "ação diplomática, dificuldade em decidir" },
    ],
    // Conjunto 1 (Ano terminado em 1)
    [
        { planet: "Sol", sign: "Aquário", description: "originalidade, idealismo" },
        { planet: "Lua", sign: "Gêmeos", description: "emoções comunicativas, curiosidade" },
        { planet: "Ascendente", sign: "Libra", description: "diplomacia, busca por harmonia" },
        { planet: "Mercúrio", sign: "Capricórnio", description: "pensamento prático, comunicação séria" },
        { planet: "Vênus", sign: "Peixes", description: "amor romântico, compaixão" },
        { planet: "Marte", sign: "Escorpião", description: "ação intensa, poder de transformação" },
    ],
    // Conjunto 2 (Ano terminado em 2)
     [
        { planet: "Sol", sign: "Áries", description: "energia vital, identidade" },
        { planet: "Lua", sign: "Leão", description: "emoções intensas, expressivas" },
        { planet: "Ascendente", sign: "Câncer", description: "sensibilidade, acolhimento, forte intuição" },
        { planet: "Mercúrio", sign: "Touro", description: "comunicação prática, consistência" },
        { planet: "Vênus", sign: "Gêmeos", description: "amor pela troca intelectual, diálogo" },
        { planet: "Marte", sign: "Câncer", description: "ação protetora, movida pelas emoções" },
    ],
    // Conjunto 3 (Ano terminado em 3)
    [
        { planet: "Sol", sign: "Touro", description: "determinação, apreço pela beleza" },
        { planet: "Lua", sign: "Virgem", description: "emoções práticas, necessidade de ordem" },
        { planet: "Ascendente", sign: "Escorpião", description: "intensidade, magnetismo, mistério" },
        { planet: "Mercúrio", sign: "Gêmeos", description: "mente ágil, comunicação versátil" },
        { planet: "Vênus", sign: "Câncer", description: "afeto protetor, amor ao lar" },
        { planet: "Marte", sign: "Leão", description: "ação criativa, liderança" },
    ],
    // Conjunto 4 (Ano terminado em 4)
    [
        { planet: "Sol", sign: "Gêmeos", description: "comunicação, versatilidade" },
        { planet: "Lua", sign: "Libra", description: "emoções equilibradas, necessidade de parceria" },
        { planet: "Ascendente", sign: "Sagitário", description: "otimismo, busca por conhecimento" },
        { planet: "Mercúrio", sign: "Câncer", description: "comunicação sensível, memória" },
        { planet: "Vênus", sign: "Leão", description: "amor expressivo, generosidade" },
        { planet: "Marte", sign: "Virgem", description: "ação metódica, perfeccionismo" },
    ],
    // Conjunto 5 (Ano terminado em 5)
    [
        { planet: "Sol", sign: "Câncer", description: "sensibilidade, forte ligação com a família" },
        { planet: "Lua", sign: "Escorpião", description: "emoções profundas, intensidade" },
        { planet: "Ascendente", sign: "Capricórnio", description: "seriedade, responsabilidade, ambição" },
        { planet: "Mercúrio", sign: "Leão", description: "comunicação dramática, liderança" },
        { planet: "Vênus", sign: "Virgem", description: "amor prático, atenção aos detalhes" },
        { planet: "Marte", sign: "Libra", description: "ação justa, busca por equilíbrio" },
    ],
    // Conjunto 6 (Ano terminado em 6)
    [
        { planet: "Sol", sign: "Leão", description: "criatividade, nobreza, liderança" },
        { planet: "Lua", sign: "Sagitário", description: "emoções otimistas, necessidade de liberdade" },
        { planet: "Ascendente", sign: "Aquário", description: "independência, originalidade" },
        { planet: "Mercúrio", sign: "Virgem", description: "mente analítica, comunicação precisa" },
        { planet: "Vênus", sign: "Libra", description: "amor pela harmonia, diplomacia" },
        { planet: "Marte", sign: "Escorpião", description: "ação estratégica, intensidade" },
    ],
    // Conjunto 7 (Ano terminado em 7)
    [
        { planet: "Sol", sign: "Virgem", description: "organização, atenção aos detalhes" },
        { planet: "Lua", sign: "Capricórnio", description: "emoções controladas, praticidade" },
        { planet: "Ascendente", sign: "Peixes", description: "sensibilidade, compaixão, intuição artística" },
        { planet: "Mercúrio", sign: "Libra", description: "comunicação diplomática, busca por justiça" },
        { planet: "Vênus", sign: "Escorpião", description: "amor intenso, paixão transformadora" },
        { planet: "Marte", sign: "Sagitário", description: "ação expansiva, busca por aventura" },
    ],
    // Conjunto 8 (Ano terminado em 8)
    [
        { planet: "Sol", sign: "Libra", description: "busca por equilíbrio, justiça" },
        { planet: "Lua", sign: "Aquário", description: "emoções fraternas, necessidade de inovação" },
        { planet: "Ascendente", sign: "Áries", description: "iniciativa, coragem, impulsividade" },
        { planet: "Mercúrio", sign: "Escorpião", description: "comunicação profunda, investigativa" },
        { planet: "Vênus", sign: "Sagitário", description: "amor à liberdade, otimismo nos relacionamentos" },
        { planet: "Marte", sign: "Capricórnio", description: "ação ambiciosa, disciplina" },
    ],
    // Conjunto 9 (Ano terminado em 9)
    [
        { planet: "Sol", sign: "Escorpião", description: "intensidade, poder de transformação" },
        { planet: "Lua", sign: "Peixes", description: "emoções sonhadoras, empatia profunda" },
        { planet: "Ascendente", sign: "Touro", description: "estabilidade, sensualidade, persistência" },
        { planet: "Mercúrio", sign: "Sagitário", description: "comunicação filosófica, busca por sentido" },
        { planet: "Vênus", sign: "Capricórnio", description: "amor sério, lealdade" },
        { planet: "Marte", sign: "Aquário", description: "ação original, mental" },
    ],
];

// --- Dados de Análise Técnica Personalizados e EXPANDIDOS ---
const personalizedAnalysisDataSets = [
    // Conjunto 0 (Ano terminado em 0)
    {
        summary: "Você é a personificação da ambição disciplinada (Sol em Capricórnio) com uma alma que anseia por segurança tangível e prazeres sensoriais (Lua em Touro). Sua forma de interagir com o mundo é metódica e precisa (Ascendente em Virgem). Você constrói seus sonhos tijolo por tijolo, com uma paciência que poucos possuem, e sua mente busca verdades expansivas (Mercúrio em Sagitário), mesmo que sua natureza seja pragmática. Seu coração, no entanto, anseia por conexões que desafiem o convencional e celebrem a liberdade (Vênus em Aquário). Você não busca um amor comum, mas uma parceria mental e idealista.",
        talents: ["Planejamento estratégico de longo prazo e execução impecável.", "Resiliência inabalável; você vê obstáculos como degraus para o sucesso.", "Capacidade de analisar sistemas complexos e otimizá-los com eficiência.", "Comunicação honesta e direta, que inspira confiança e clareza."],
        challenges: ["Evitar a rigidez excessiva e o pessimismo, aprendendo a fluir com o inesperado.", "Lidar com a dificuldade em tomar decisões rápidas em relacionamentos ou parcerias (Marte em Libra), buscando sempre um equilíbrio que pode levar à inação.", "Permitir-se vulnerabilidade emocional, equilibrando a necessidade de controle com a entrega."],
        advice: "Sua jornada espiritual consiste em encontrar o sagrado na estrutura, na ordem e no trabalho bem-feito. A terra é seu elemento de poder. Práticas como jardinagem, cerâmica ou longas caminhadas na natureza podem ancorar sua energia. Permita que sua busca por verdades (Mercúrio em Sagitário) suavize sua natureza capricorniana, e que seu desejo por um amor livre (Vênus em Aquário) o ensine a equilibrar responsabilidade com espontaneidade. Seu maior poder reside em construir catedrais, tanto no mundo material quanto no espiritual.",
        loveAdvice: "Seu desejo por liberdade (Vênus em Aquário) pode entrar em conflito com sua necessidade de segurança (Lua em Touro). Para ser feliz no amor, busque um parceiro que seja seu amigo e que entenda sua necessidade de espaço. O diálogo honesto sobre expectativas é fundamental. Não tema relacionamentos que não se encaixam em moldes tradicionais; a sua felicidade pode estar exatamente aí.",
        workAdvice: "Sua combinação de ambição (Capricórnio) e organização (Virgem) é uma receita para o sucesso. Use sua capacidade de visão de longo prazo para criar planos de carreira sólidos. Delegue tarefas quando possível e confie em parceiros (influência de Libra) para agilizar decisões. Seu maior trunfo é a confiabilidade; construa sua reputação sobre ela.",
        starsAdvice: "A Lua em Sagitário hoje ativa sua necessidade de expansão. É um dia excelente para aprender algo novo que possa ser aplicado em sua carreira. No entanto, Vênus em Leão quadra sua Lua em Touro, indicando que um desejo por luxo ou prazer imediato pode te desviar de seus objetivos. Previsão: Uma oportunidade de crescimento surgirá, mas exigirá que você sacrifique um conforto temporário. Abrace o desafio.",
    },
    // Conjunto 1 (Ano terminado em 1)
    {
        summary: "Você é uma alma visionária, um farol de originalidade e idealismo (Sol em Aquário). Sua mente precisa de constante estímulo intelectual e suas emoções fluem através da comunicação (Lua em Gêmeos). Você se apresenta ao mundo com uma aura de diplomacia e uma busca incessante por harmonia e beleza (Ascendente em Libra). Embora sua essência seja voltada para o futuro, seu pensamento é prático e estruturado (Mercúrio em Capricórnio), o que lhe confere a rara habilidade de dar forma às suas ideias mais revolucionárias. No amor, você é um romântico sonhador, buscando uma conexão de almas (Vênus em Peixes).",
        talents: ["Inovação e pensamento progressista que pode inspirar comunidades inteiras.", "Habilidade excepcional de comunicação e socialização, criando pontes entre pessoas e ideias.", "Senso de justiça apurado e uma capacidade natural para mediar conflitos.", "Intuição poderosa para a ação e transformação (Marte em Escorpião)."],
        challenges: ["Manter o foco em uma única direção, evitando a dispersão de sua brilhante energia mental.", "Lidar com a profundidade de suas próprias emoções e as dos outros, sem intelectualizá-las excessivamente.", "Tomar decisões firmes sem o medo de desagradar ou quebrar a harmonia.", "Aprender a canalizar sua intensidade (Marte em Escorpião) de forma construtiva, sem se tornar autodestrutivo."],
        advice: "Seu caminho espiritual é o da conexão humana em sua forma mais elevada. O estudo de filosofias humanitárias, o envolvimento em causas sociais e a prática de meditações em grupo podem satisfazer sua necessidade de liberdade e, ao mesmo tempo, de pertencimento. A arte, a música e a poesia são canais diretos para sua alma compassiva (Vênus em Peixes). Sua missão é trazer as utopias do futuro para a realidade do presente, usando seu charme e intelecto para unir as pessoas.",
        loveAdvice: "Sua natureza idealista (Aquário) busca uma alma gêmea (Vênus em Peixes). Para encontrar a felicidade, você precisa de um parceiro que se conecte com sua mente curiosa (Lua em Gêmeos) e respeite sua necessidade de harmonia (Ascendente em Libra). Evite se sacrificar demais em nome do amor. A verdadeira conexão virá quando você for autêntico, mesmo que suas ideias pareçam 'diferentes'.",
        workAdvice: "Sua capacidade de ter ideias inovadoras (Aquário) combinada com um pensamento estruturado (Mercúrio em Capricórnio) o torna um excelente planejador ou reformador de sistemas. Use suas habilidades diplomáticas (Libra) para apresentar suas ideias de forma que todos aceitem. Carreiras em tecnologia, causas sociais ou artes são altamente favorecidas.",
        starsAdvice: "O Sol em Virgem hoje ilumina sua necessidade de ordem, o que pode te ajudar a colocar suas ideias aquarianas no papel. No entanto, Marte em Gêmeos ativa sua Lua, trazendo uma certa impaciência e agitação mental. Previsão: Uma conversa importante pode trazer uma oportunidade de colaboração, mas você precisará controlar sua vontade de fazer tudo do seu jeito. A paciência será recompensada.",
    },
    // Conjunto 2 (Ano terminado em 2)
    {
        summary: "Você é uma força da natureza, uma centelha de pura energia vital e identidade (Sol em Áries). Seu coração pulsa com emoções intensas e expressivas, que precisam ser vistas e aplaudidas (Lua em Leão). No entanto, você se apresenta ao mundo com uma carapaça de sensibilidade e acolhimento (Ascendente em Câncer), revelando uma alma profundamente intuitiva e protetora por trás de sua fachada corajosa. Sua comunicação é prática e consistente (Mercúrio em Touro), e seus relacionamentos são nutridos pelo diálogo e pela troca intelectual (Vênus em Gêmeos).",
        talents: ["Liderança natural e carismática, capaz de iniciar projetos com uma coragem contagiante.", "Um coração generoso e leal, com uma capacidade imensa de amar e proteger.", "Empatia e intuição aguçadas, que permitem sentir as necessidades dos outros.", "Comunicação estável e confiável, que transmite segurança."],
        challenges: ["Controlar a impulsividade e a necessidade de gratificação instantânea.", "Equilibrar a necessidade de ser o centro das atenções (Lua em Leão) com a vulnerabilidade do seu Ascendente em Câncer.", "Agir de forma menos reativa e emocional (Marte em Câncer), especialmente quando se sente ameaçado ou inseguro.", "Manter a consistência em seus múltiplos interesses (Vênus em Gêmeos)."],
        advice: "Seu propósito é ser um 'líder-guardião', aquele que usa sua força para proteger e nutrir. A espiritualidade é seu porto seguro. Práticas que conectem você com o elemento água, como meditar perto de um rio ou do mar, podem acalmar seu fogo interior. Aprender a diferenciar proteção de controle é uma de suas grandes lições. Ao canalizar sua imensa energia criativa para projetos que beneficiem sua 'tribo' (família, amigos, comunidade), você encontrará sua maior realização.",
        loveAdvice: "Sua necessidade de atenção (Lua em Leão) e seu desejo por diálogo (Vênus em Gêmeos) pedem um parceiro que seja seu fã número um e seu melhor amigo. A sensibilidade do seu ascendente em Câncer precisa de segurança. Seja claro sobre suas necessidades emocionais. O amor florescerá quando seu parceiro admirar sua força (Áries) e acolher sua vulnerabilidade (Câncer).",
        workAdvice: "Use sua coragem ariana para iniciar projetos. Sua comunicação taurina lhe dá a persistência para levá-los até o fim. Posições de liderança são naturais para você. Apenas tome cuidado para não agir de forma protetora demais com sua equipe (Marte em Câncer), dando-lhes espaço para crescer.",
        starsAdvice: "A Lua em Sagitário hoje faz um belo trígono com seu Sol em Áries e sua Lua em Leão, criando um dia de grande energia, otimismo e criatividade. É um dos melhores dias do mês para você. Previsão: Uma porta se abrirá no trabalho ou em um projeto pessoal. Sua confiança estará em alta e sua capacidade de liderança será notada. Avance sem medo.",
    },
    // Conjunto 3 (Ano terminado em 3)
    {
        summary: "Sua essência é estável e sensual, com um profundo apreço pela beleza e segurança do mundo material (Sol em Touro). Suas emoções são regidas pela praticidade e uma necessidade de ordem (Lua em Virgem), o que faz de você alguém que demonstra afeto através de atos de serviço. Contudo, sua persona pública é magnética, intensa e misteriosa (Ascendente em Escorpião), escondendo uma profundidade que poucos conseguem acessar. Sua mente é ágil e versátil (Mercúrio em Gêmeos), e seu coração busca um amor protetor e familiar (Vênus em Câncer).",
        talents: ["Determinação e persistência para construir projetos sólidos e duradouros.", "Capacidade analítica e atenção aos detalhes, percebendo o que os outros ignoram.", "Inteligência emocional profunda e um poder de transformação e regeneração.", "Ação criativa e uma presença de palco natural (Marte em Leão)."],
        challenges: ["Superar a teimosia e a resistência à mudança, mesmo quando ela é necessária.", "Evitar o criticismo excessivo, tanto consigo mesmo quanto com os outros, aprendendo a aceitar a 'perfeita imperfeição'.", "Aprender a confiar e a delegar, soltando a necessidade de controlar todos os aspectos da sua vida.", "Lidar com o orgulho e a necessidade de reconhecimento em suas ações (Marte em Leão)."],
        advice: "Sua jornada espiritual envolve encontrar a beleza na transformação. Você está aqui para provar que o material e o espiritual não são opostos, mas sim duas faces da mesma moeda. Práticas que unem corpo e alma, como yoga, tantra ou artes marciais, são extremamente benéficas. Aprenda a usar seu poder de investigação (Ascendente em Escorpião) para curar, não para controlar. Seu lar (Vênus em Câncer) deve ser seu santuário de recarga emocional.",
        loveAdvice: "Seu coração busca um porto seguro (Vênus em Câncer), mas seu ascendente magnético atrai relações intensas. Você precisa de um parceiro que entenda sua necessidade de lealdade e que não se assuste com sua profundidade. O afeto se mostra em atos práticos (Lua em Virgem), não apenas em palavras. Quando encontrar alguém que te ofereça segurança e ao mesmo tempo te desafie a transformar, terá encontrado o ouro.",
        workAdvice: "Sua persistência taurina é sua maior aliada. Você é ideal para projetos que exigem atenção aos detalhes e construção a longo prazo. Use sua mente versátil (Mercúrio em Gêmeos) para se adaptar, mas não perca o foco no seu objetivo principal. Sua presença é poderosa (Ascendente Escorpião), use-a para liderar com integridade.",
        starsAdvice: "Mercúrio em Libra hoje pede por diplomacia em suas comunicações, algo que pode ser um desafio para sua natureza direta. Evite discussões por teimosia. Previsão: Uma questão familiar ou imobiliária (influência de Câncer) virá à tona. Sua capacidade de analisar os detalhes (Lua em Virgem) será a chave para encontrar uma solução justa e equilibrada que agrade a todos.",
    },
    // Conjunto 4 (Ano terminado em 4)
    {
        summary: "Você é um comunicador nato, um ser de curiosidade e versatilidade infinitas (Sol em Gêmeos). Sua alma anseia por equilíbrio, harmonia e parcerias justas (Lua em Libra). Você se lança no mundo com um otimismo contagiante e uma sede insaciável por conhecimento e aventura (Ascendente em Sagitário). Sua mente, embora rápida, é profundamente tingida pela emoção e pela memória (Mercúrio em Câncer), tornando sua comunicação tanto intelectual quanto afetiva. Você ama de forma expressiva e generosa (Vênus em Leão) e age de maneira metódica e precisa (Marte em Virgem).",
        talents: ["Extraordinária capacidade de aprendizado e de conectar ideias aparentemente díspares.", "Charme, sociabilidade e uma habilidade natural para a diplomacia.", "Visão ampla e filosófica, que inspira os outros a expandirem seus horizontes.", "Atenção meticulosa aos detalhes na execução de suas tarefas."],
        challenges: ["Manter o foco e a profundidade em um único assunto, evitando a superficialidade.", "Superar a indecisão e o medo de conflitos para tomar posições firmes.", "Equilibrar a necessidade de liberdade (Ascendente em Sagitário) com o desejo de parceria (Lua em Libra).", "Evitar a autocrítica paralisante em suas ações (Marte em Virgem)."],
        advice: "Seu caminho espiritual é o do 'mensageiro filósofo'. Você está aqui para aprender, ensinar e conectar mundos. Viagens, estudo de outras culturas, filosofia e espiritualidade são seus portais para o divino. Sua missão é traduzir grandes verdades (Sagitário) em diálogos harmoniosos (Libra) e informações acessíveis (Gêmeos). Práticas que acalmem a mente, como a meditação focada na respiração, são essenciais para organizar seu fluxo constante de ideias.",
        loveAdvice: "Você se apaixona por quem admira (Vênus em Leão) e precisa de um parceiro que te dê liberdade (Ascendente em Sagitário). O relacionamento ideal para você é uma parceria intelectual (Gêmeos) e equilibrada (Lua em Libra). Evite relacionamentos que tentem podar suas asas. A felicidade virá com alguém que queira crescer e aprender junto com você, em uma aventura a dois.",
        workAdvice: "Sua versatilidade é seu maior trunfo. Carreiras em comunicação, ensino, turismo ou direito são muito favorecidas. Use sua precisão (Marte em Virgem) para garantir que seus projetos sejam bem executados, não apenas idealizados. O networking é natural para você, então use-o para abrir portas.",
        starsAdvice: "Júpiter em Áries hoje ativa seu lado mais corajoso e pioneiro. É um dia para iniciar coisas. No entanto, Saturno em Aquário pede responsabilidade. Previsão: Uma ideia ousada que você tiver hoje tem grande potencial de sucesso, mas você precisará apresentá-la com um plano bem estruturado para que os outros a levem a sério. Não confie apenas no seu otimismo.",
    },
    // Conjunto 5 (Ano terminado em 5)
    {
        summary: "Você é a personificação da sensibilidade e da conexão com as raízes (Sol em Câncer). Suas emoções são um oceano de intensidade e poder transformador (Lua em Escorpião). Você aborda a vida com uma seriedade e responsabilidade admiráveis, sempre com um olho no topo da montanha (Ascendente em Capricórnio). Sua comunicação é grandiosa e cheia de autoridade (Mercúrio em Leão), e você demonstra amor de forma prática e detalhista (Vênus em Virgem). Sua forma de agir busca sempre a justiça e o equilíbrio (Marte em Libra).",
        talents: ["Uma intuição quase psíquica e uma imensa capacidade de nutrir e proteger quem ama.", "Resiliência emocional extraordinária, capaz de renascer das cinzas.", "Habilidade para construir impérios, tanto emocionais quanto materiais, com disciplina e eficiência.", "Liderança nata e capacidade de inspirar lealdade através de suas palavras."],
        challenges: ["Desapegar-se do passado, de mágoas e de pessoas que não fazem mais parte do seu caminho.", "Não se deixar consumir pela intensidade de suas próprias emoções, como ciúme e possessividade.", "Equilibrar a ambição profissional (Ascendente em Capricórnio) com as necessidades de seu sensível coração canceriano.", "Superar a indecisão na hora de agir (Marte em Libra)."],
        advice: "Sua missão é a do 'curador poderoso'. Você possui a rara capacidade de mergulhar nas sombras (Lua em Escorpião) e trazer de lá a cura, tanto para si quanto para os outros. Terapias de autoconhecimento profundo, como constelação familiar ou análise de sonhos, são caminhos reveladores. Aprenda a transformar sua sensibilidade em sua maior força. Ao construir estruturas seguras (Capricórnio) que também sejam lares acolhedores (Câncer), você materializa seu propósito.",
        loveAdvice: "Você ama de forma prática e servil (Vênus em Virgem), mas suas emoções são um vulcão (Lua em Escorpião). Precisa de um parceiro que valorize seus cuidados e não tema sua intensidade. A estabilidade é crucial para você. Relacionamentos que oferecem segurança e lealdade são seu porto seguro. Mostre sua vulnerabilidade, não apenas sua fachada forte (Ascendente Capricórnio).",
        workAdvice: "Sua ambição capricorniana te levará longe. Você é um excelente gerente, capaz de cuidar de sua equipe (Câncer) enquanto busca resultados. Sua comunicação leonina inspira confiança. Áreas como gestão de pessoas, saúde, ou empreendimentos imobiliários são favoráveis. Apenas cuidado com a indecisão na hora de agir (Marte em Libra).",
        starsAdvice: "Plutão em Aquário hoje te desafia a inovar em suas estruturas. Algo em sua carreira ou em casa precisa de uma transformação radical para que você possa crescer. Previsão: Você sentirá uma forte vontade de romper com uma antiga forma de trabalhar ou viver. Não resista a esse impulso. A mudança, embora assustadora, trará uma liberação de energia poderosa para seu futuro.",
    },
    // Conjunto 6 (Ano terminado em 6)
    {
        summary: "Sua essência brilha com criatividade, nobreza e um forte senso de identidade (Sol em Leão). Seu espírito é otimista e aventureiro, sempre em busca de liberdade e significado (Lua em Sagitário). Você se apresenta ao mundo como alguém original, independente e com uma forte consciência social (Ascendente em Aquário). Sua mente é analítica e precisa (Mercúrio em Virgem), e você busca harmonia e beleza em seus relacionamentos (Vênus em Libra). Sua ação é movida por uma intensidade estratégica e transformadora (Marte em Escorpião).",
        talents: ["Liderança carismática e uma capacidade natural de inspirar e motivar os outros.", "Fé inabalável na vida e uma visão otimista que contagia quem está ao seu redor.", "Mente inovadora e um desejo genuíno de contribuir para um mundo melhor.", "Capacidade de agir com profundidade e poder para alcançar seus objetivos."],
        challenges: ["Lidar com o orgulho e a necessidade de reconhecimento, sem depender da aprovação alheia.", "Manter o compromisso e a disciplina quando o entusiasmo inicial de uma aventura passa.", "Conciliar a necessidade de ser único e especial (Leão) com o desejo de pertencer a uma comunidade (Aquário).", "Controlar a intensidade e a tendência ao tudo ou nada em suas ações (Marte em Escorpião)."],
        advice: "Sua jornada é a do 'líder visionário'. Você não está aqui apenas para brilhar, mas para iluminar o caminho para os outros. Encontre uma causa ou um ideal maior que você (Aquário) e dedique sua imensa criatividade (Leão) a ele. Projetos que envolvam arte, educação e inovação social são seu campo de realização espiritual. Aprenda a equilibrar seu coração caloroso com a mente lógica para tomar decisões que beneficiem a todos, não apenas a si mesmo.",
        loveAdvice: "Você precisa de um parceiro que admire seu brilho (Sol em Leão) e que compartilhe de sua busca por harmonia e justiça (Vênus em Libra). Relacionamentos devem ser uma troca equilibrada, não um palco para um só ator. Seu otimismo (Lua em Sagitário) atrai pessoas, mas a profundidade de Marte em Escorpião exige uma conexão verdadeira e transformadora.",
        workAdvice: "Sua criatividade leonina e sua mente analítica (Mercúrio em Virgem) o tornam ideal para cargos de liderança em áreas criativas ou de tecnologia. Você sabe como motivar uma equipe e como executar um plano com precisão. Use sua visão de futuro (Aquário) para guiar seus projetos, buscando sempre inovar.",
        starsAdvice: "A Lua em Sagitário hoje ativa seu lado mais otimista, mas Netuno em Peixes pode trazer um pouco de confusão ou idealismo excessivo. Previsão: Uma oportunidade parecerá boa demais para ser verdade. Use sua mente analítica (Mercúrio em Virgem) para separar a fantasia da realidade. A oportunidade é real, mas talvez não tão grandiosa quanto parece à primeira vista. Aja com otimismo, mas com os pés no chão.",
    },
    // Conjunto 7 (Ano terminado em 7)
    {
        summary: "Sua identidade é construída sobre a ordem, o serviço e a busca pelo aperfeiçoamento (Sol em Virgem). Sua base emocional é prática e preza pela responsabilidade e pelo controle (Lua em Capricórnio). No entanto, você se conecta com o mundo através de uma imensa compaixão e uma sensibilidade quase mediúnica (Ascendente em Peixes). Sua comunicação busca a justiça e a diplomacia (Mercúrio em Libra), mas seu coração ama com uma intensidade transformadora (Vênus em Escorpião). Sua ação é expansiva e movida pela busca de aventura e verdade (Marte em Sagitário).",
        talents: ["Capacidade analítica e uma atenção aos detalhes que beira a perfeição.", "Disciplina, confiabilidade e um forte senso de dever.", "Empatia profunda, intuição artística e uma capacidade natural para a cura.", "Paixão e lealdade intensas nos relacionamentos."],
        challenges: ["Superar o perfeccionismo paralisante e a autocrítica excessiva.", "Permitir-se sentir e expressar emoções de forma mais fluida, sem tentar controlá-las (Lua em Capricórnio).", "Aprender a estabelecer limites saudáveis para não se 'dissolver' nos problemas alheios (Ascendente em Peixes).", "Controlar a franqueza excessiva e a impaciência em suas ações (Marte em Sagitário)."],
        advice: "Seu caminho é o do 'serviço sagrado'. Você tem o dom de curar o mundo através do trabalho prático (Virgem) e da compaixão universal (Peixes). Terapias energéticas, trabalho voluntário, arte e práticas espirituais que envolvam a dissolução do ego, como a meditação, são seus canais para a alma. Sua lição é aprender a servir sem se sacrificar, a organizar o caos sem perder a magia e a amar profundamente sem se perder no outro.",
        loveAdvice: "Seu amor é intenso e transformador (Vênus em Escorpião), mas seu Ascendente em Peixes te faz sonhar com um amor de conto de fadas. Você precisa de um parceiro que compreenda sua profundidade e que te ofereça a estabilidade que sua Lua em Capricórnio tanto busca. Aja com menos impulsividade (Marte em Sagitário) e mais diplomacia (Mercúrio em Libra) nos relacionamentos para construir a segurança que deseja.",
        workAdvice: "Seu perfeccionismo virginiano te torna um profissional excepcional em qualquer área que exija precisão e análise. Carreiras na saúde, pesquisa, ou finanças são muito favorecidas. Use sua diplomacia libriana para gerir equipes e apresentar projetos. Sua maior força é a capacidade de encontrar a falha e corrigi-la com maestria.",
        starsAdvice: "O Sol em Virgem hoje ilumina sua essência, trazendo um dia de clareza e organização. É um ótimo dia para colocar seus planos em ordem. Previsão: Você terá um insight poderoso sobre como resolver um problema complexo no trabalho. Sua capacidade de análise estará no auge. Confie em sua lógica e apresente sua solução de forma diplomática.",
    },
    // Conjunto 8 (Ano terminado em 8)
    {
        summary: "Você é um diplomata nato, sempre em busca de harmonia, justiça e beleza em suas relações (Sol em Libra). Sua mente é aberta, fraterna e anseia por inovação e liberdade (Lua em Aquário). Você reage ao mundo com uma energia pioneira, corajosa e impulsiva (Ascendente em Áries), criando um fascinante contraste entre sua busca por paz e sua necessidade de ação. Sua comunicação é profunda e investigativa (Mercúrio em Escorpião), e seu amor é otimista e aventureiro (Vênus em Sagitário). Sua ação é ambiciosa e disciplinada (Marte em Capricórnio).",
        talents: ["Grande senso estético e uma capacidade natural para criar harmonia e mediar conflitos.", "Visão social, humanitária e a capacidade de inovar em grupos.", "Coragem para iniciar projetos e desbravar novos caminhos.", "Disciplina para construir e alcançar metas ambiciosas."],
        challenges: ["Superar a indecisão crônica e a dependência da aprovação dos outros para agir.", "Conciliar sua necessidade de independência e ação imediata (Ascendente em Áries) com seu desejo de paz e parceria (Sol em Libra).", "Evitar a comunicação cortante ou manipuladora quando se sente ameaçado (Mercúrio em Escorpião).", "Equilibrar a busca por liberdade nos relacionamentos (Vênus em Sagitário) com a necessidade de construir algo sólido (Marte em Capricórnio)."],
        advice: "Sua jornada é a de ser uma 'ponte entre o eu e o outro'. Você está aqui para trazer novas formas de relacionamento e de justiça para o mundo. Use sua coragem (Áries) para lutar pelas causas em que acredita (Libra e Aquário). Projetos que envolvam arte, direito, tecnologia e ativismo social são seu campo de expressão. A chave para seu equilíbrio é aprender a ser um guerreiro pela paz, usando sua força para criar harmonia, e não para dominar.",
        loveAdvice: "Seu coração aventureiro (Vênus em Sagitário) anseia por liberdade, mas sua alma busca justiça e parceria (Sol em Libra). Você precisa de um parceiro que seja seu companheiro de aventuras e que entenda sua necessidade de espaço e independência. Sua impulsividade ariana no ascendente pode assustar parceiros mais sensíveis. Aprenda a comunicar seus desejos de forma menos investigativa (Mercúrio em Escorpião) e mais aberta.",
        workAdvice: "Sua ambição e disciplina (Marte em Capricórnio) são o motor do seu sucesso. Use sua coragem (Ascendente em Áries) para liderar e inovar. Áreas como direito, artes, design ou empreendedorismo social são ideais. Sua capacidade de mediar e buscar justiça (Sol em Libra) o torna um líder justo e respeitado.",
        starsAdvice: "Urano em Touro hoje pede por uma mudança em suas finanças ou valores. Algo precisa ser revolucionado para que você encontre mais estabilidade. Previsão: Uma ideia inovadora para ganhar dinheiro ou reorganizar seus recursos surgirá. A princípio, pode parecer ousada demais (Ascendente em Áries), mas sua disciplina capricorniana lhe dará a chave para implementá-la com sucesso. Não tenha medo de mudar.",
    },
    // Conjunto 9 (Ano terminado em 9)
    {
        summary: "Você é uma alma intensa, com um imenso poder de transformação e uma capacidade de ver além da superfície (Sol em Escorpião). Suas emoções são um oceano de sonhos, empatia e sensibilidade (Lua em Peixes). Você se apresenta ao mundo com uma presença calma, estável e sensual (Ascendente em Touro), o que cria um porto seguro para sua turbulenta vida interior. Sua comunicação busca um sentido maior e filosófico (Mercúrio em Sagitário), e seu amor é sério e leal (Vênus em Capricórnio). Sua forma de agir é original, mental e, por vezes, imprevisível (Marte em Aquário).",
        talents: ["Profundidade psicológica e uma capacidade natural para a cura e a transformação.", "Empatia e compaixão universais, com uma forte conexão espiritual.", "Persistência para construir e manifestar seus sonhos no mundo material.", "Capacidade de agir de forma inovadora e por um bem coletivo."],
        challenges: ["Lidar com a intensidade de suas emoções, evitando o pessimismo e a desconfiança.", "Não se deixar levar por ilusões ou escapar da realidade (Lua em Peixes).", "Superar a teimosia e a possessividade em seus relacionamentos e com seus bens (Ascendente em Touro).", "Conciliar a necessidade de segurança com o desejo por ação não convencional (Marte em Aquário)."],
        advice: "Seu caminho espiritual é o do 'xamã urbano'. Você tem a capacidade de mergulhar nos mundos invisíveis (Escorpião e Peixes) e trazer de lá tesouros para ancorar no mundo material (Touro). Práticas como meditação, análise de sonhos, terapias energéticas e qualquer forma de arte são essenciais para você canalizar sua imensa sensibilidade. Sua maior lição é aprender a confiar, tanto no universo quanto nas pessoas, e a usar seu poder não para controlar, mas para curar e transformar.",
        loveAdvice: "Você busca um amor sério e leal (Vênus em Capricórnio) que possa ancorar sua alma sonhadora (Lua em Peixes). Sua sensualidade taurina no ascendente é um grande atrativo. Você precisa de um parceiro que te ofereça segurança e estabilidade, mas que também entenda suas ondas emocionais profundas. A comunicação filosófica (Mercúrio em Sagitário) é a chave para construir essa confiança.",
        workAdvice: "Sua persistência taurina e sua intensidade escorpiana o tornam um profissional focado e poderoso. Você não desiste fácil de seus objetivos. Áreas que envolvam pesquisa, cura, finanças ou arte são muito favoráveis. Use sua capacidade de agir de forma original (Marte em Aquário) para encontrar soluções inovadoras para problemas antigos.",
        starsAdvice: "A Lua em Sagitário hoje faz um aspecto tenso com sua Lua natal em Peixes. Você pode se sentir dividido entre o otimismo e a melancolia. Previsão: Cuidado com promessas exageradas ou com a tendência a se iludir com uma situação. Sua intuição pisciana estará aguçada, mas a lógica pode falhar. Antes de tomar uma decisão importante hoje, espere. A clareza virá amanhã.",
    }
];


export default function AstrologyPage() {
  const { userProfile, refreshUserProfile, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [birthChart, setBirthChart] = useState<BirthChartData>({
    name: '',
    birthDate: '',
    birthTime: '',
    birthLocation: '',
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

  useEffect(() => {
    async function fetchTransits() {
      try {
        setIsLoadingTransits(true);
        const todayTransits = await getTodayTransits();
        setTransits(todayTransits);
      } catch (error) {
        console.error("Failed to fetch transits:", error);
        toast({ title: "Erro ao buscar trânsitos", description: "Não foi possível carregar os trânsitos planetários de hoje.", variant: "destructive" });
      } finally {
        setIsLoadingTransits(false);
      }
    }
    fetchTransits();
  }, [toast]);

  const { personalizedPlanetData, personalizedAnalysisData } = useMemo(() => {
    if (!birthChart.birthDate) {
      const defaultIndex = new Date().getFullYear() % 10;
      return { 
        personalizedPlanetData: personalizedPlanetDataSets[defaultIndex], 
        personalizedAnalysisData: personalizedAnalysisDataSets[defaultIndex] 
      };
    }
    const year = new Date(birthChart.birthDate).getFullYear();
    const dataIndex = isNaN(year) ? 0 : year % 10;
    
    return { 
        personalizedPlanetData: personalizedPlanetDataSets[dataIndex],
        personalizedAnalysisData: personalizedAnalysisDataSets[dataIndex]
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
        } catch (error) {
          console.error("Error generating astral image:", error);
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
                            <CardTitle className="text-xl font-bold flex items-center">
                                <Heart className="mr-2 h-5 w-5 text-pink-400"/> Conselho Amoroso
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                           <p className="text-sm text-foreground/90 italic text-justify">{personalizedAnalysisData.loveAdvice}</p>
                        </CardContent>
                    </Card>
                     <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle className="text-xl font-bold flex items-center">
                                <Briefcase className="mr-2 h-5 w-5 text-amber-500"/> Conselho de Trabalho
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                           <p className="text-sm text-foreground/90 italic text-justify">{personalizedAnalysisData.workAdvice}</p>
                        </CardContent>
                    </Card>
                     <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle className="text-xl font-bold flex items-center">
                                <StarIcon className="mr-2 h-5 w-5 text-yellow-400"/> Conselho das Estrelas
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                           <p className="text-sm text-foreground/90 italic text-justify">{personalizedAnalysisData.starsAdvice}</p>
                        </CardContent>
                    </Card>
                    <div className="mt-4 flex justify-center">
                        <Image
                            src="/img/delicate.gif"
                            alt="Ornamento místico delicado"
                            width={300}
                            height={150}
                            unoptimized
                            data-ai-hint="delicate mystical ornament"
                        />
                    </div>
                 </div>
                 <div className="lg:col-span-2">
                     <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                            <CardHeader>
                                <CardTitle className="text-2xl font-bold font-serif flex items-center gap-3 text-primary">
                                    <Diamond className="h-6 w-6"/> Interpretação do seu Mapa
                                </CardTitle>
                                <CardDescription>Uma análise da sua configuração astrológica natal, baseada no seu ano de nascimento. A interpretação abaixo é uma simulação de como os trânsitos planetários atuais interagem com esta configuração.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-accent mb-3">✦ Configuração Planetária (aproximada)</h3>
                                    <ul className="space-y-2 text-sm text-foreground/90">
                                        {personalizedPlanetData.map(p => (
                                            <li key={p.planet}>
                                                <span className="font-bold">{p.planet}:</span> {p.sign} (
                                                <span className="italic text-muted-foreground">{p.description}</span>)
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <Separator />
                                <div>
                                    <h3 className="text-lg font-semibold text-accent mb-3">✦ Interpretação</h3>
                                    <div className="space-y-4 text-sm text-foreground/90 prose-base dark:prose-invert max-w-none text-justify">
                                        <div>
                                            <h4 className="font-bold mb-1">Mensagem geral:</h4>
                                            <p className="italic text-muted-foreground">{personalizedAnalysisData.summary}</p>
                                        </div>
                                        <div>
                                            <h4 className="font-bold mb-1">Talentos e Pontos Fortes:</h4>
                                            <ul className="list-disc list-inside space-y-1">
                                                {personalizedAnalysisData.talents.map((item, index) => <li key={index} className="text-muted-foreground">{item}</li>)}
                                            </ul>
                                        </div>
                                        <div>
                                            <h4 className="font-bold mb-1">Desafios e Lição de Vida:</h4>
                                            <ul className="list-disc list-inside space-y-1">
                                                {personalizedAnalysisData.challenges.map((item, index) => <li key={index} className="text-muted-foreground">{item}</li>)}
                                            </ul>
                                        </div>
                                        <div>
                                            <h4 className="font-bold mb-1">Conselho Espiritual:</h4>
                                            <p className="italic text-muted-foreground">{personalizedAnalysisData.advice}</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="mt-8">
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
                    </div>
                 </div>
            </div>
        </div>
      )}
    </div>
  );
}
