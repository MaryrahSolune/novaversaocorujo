
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, get, set } from 'firebase/database';

// NOTE: This local dictionary is a fallback. The primary source should be the Firebase RTDB,
// which is managed via the admin panel. Any changes here should also be reflected in the DB.
const dictionaryData: Record<string, string> = {
    'A': `A — Sonhar com a letra A impressa ou escrita é augúrio de bons negócios. Se o sonhador se vir no sonho escrevendo ou imprimindo a letra A: felicidade na vida.
Abacate — Sonho que traz sempre bom agouro. Vê-los aos montes: amor em esperança. Comê-los: alegria, felicidade, possível visita de uma pessoa que você ama. Maduros: prosperidade, esperança, dias melhores vão chegar. Verdes: contrariedades, tristeza na família. No pé: transformações no seu modo de vida; bom augúrio. Comê-lo: ambições elevadas, futuro interessante. Vê-lo com outra fruta: fofocas em família; cuidado com as tias. Fazer uma salada com abacate: indica que bons tempos estão chegando.
Abacateiro — Sonhar com abacateiro mostra que as coisas poderão fluir melhor e mais rápido por agora. Assim como o abacateiro que em comparação a muitas árvores, cresce bem rápido e possui um grande porte, ele no sonho deixa bem representado este seu crescimento. O que já vem acontecendo de forma gradativa, mas que agora será percebido por você e pelas pessoas a sua volta. Afinal é preciso ter solidez e segurança para assim se manter firme e não cair depois conforme sua jornada. Confiança e força de vontade o levam a lugares melhores, e se por acaso fraquejar ou até se acomodar as coisas certamente podem voltar ao começo, onde o caminho é mais longo e difícil.
Abacaxi — Está ligado às coisas do coração, já que indica encontro amoroso feliz, além de simbolizar também a fortuna, ganho de dinheiro inesperado. No geral é um sonho de bom augúrio, anuncia que terá sorte em todas as questões. Sonhar com um abacaxi no pé, anuncia um novo amor em grande estilo, dinheiro. Descascá-lo: soluções para problemas graves, boas relações com a vizinhança. Sonhar que está comendo abacaxi: vão surgir romances de pouca duração. Se o estiver partindo às fatias: tenha cuidado nos relacionamentos. Se estiver cozinhado o abacaxi: os romances durarão para sempre. Se sonhar que recebe um abacaxi de presente: ambiente doméstico confortável. Vê-lo com outras frutas: restabelecimento de doença. Ver o abacaxi sem casca: algum assunto na sua vida tenderá a complicar-se. Porém se vir muitos abacaxis: Significa traição por parte de algum amigo chegado.
Abadá — Sonhar com abadá mostra que você está à procura do seu lugar. Quando se compra uma abadá você quer ter acesso e saber que terá o seu lugar e participará da festa. A abadá no sonho indica mais ou menos isso, você se vê preparado para alcançar e o ocupar o lugar que sempre almejou e que agora pode estar mais próximo. Por isso procure continuar seu trajeto, fazendo o necessário para alcançar seus objetivos, isso continuará lhe conduzindo ao seu objetivo final e assim conseguirá o seu lugar, aquele que deseja e quer conquistar.
Abade — Sonhar com um abade é indício de que você perderá a confiança de amigos. Se você sonha que era um abade, prepare-se para uma série de decepções e desapontamentos. Ver vários abades indica que você terá que ter forças para suportar dor e pesar. Se em sonho, um abade não se comporta como deveria, indica que causará pena a seus amigos. Ver um abade rezando é aviso de notícia triste sobre pessoa ausente. Se você o encontrava, terá um bom período para negócios. Se sonha que conhece um abade: você se restabelecerá de uma doença. Se ele estava de hábito branco é sinal de que você encontrará em breve um bom emprego. Se era um hábito negro, desgraça em família. Se o hábito era de uma outra cor qualquer, novidades no ar.
Abadessa — Sonhar com uma madre superior de um convento anuncia grande alegria. Conhecer uma abadessa em sonho depois de se passar por uma enfermidade é sinal de conforto. Se sonhou ser uma abadessa em um mosteiro ruim, indício de futuro agradável e acontecimentos futuros bastante interessantes. Se ela estava a rezar em uma igreja ou convento é aviso de tristezas. Falar com ela é indício de notícias agradáveis e negócios favoráveis.
Abadia — Entrar em uma abadia é indício feliz, de que receberá muitas honras e homenagens. Ver uma abadia, amor venturoso em seu caminho. Estar dentro de uma abadia, anuncia que ficará livre da ansiedade que o consome. Se estava, no entanto, saindo dela: derrota de algum projeto feliz. Se sonhou que estava a orar dentro de uma abadia é sinal de alegria e felicidade. Estar simplesmente sentado numa abadia é indício de transformações em suas atuais questões. Estar ou ver uma abadia extremamente ornamentada avisa sobre um período difícil e desgastante relativo a assuntos de heranças ou partilhas. Construir uma abadia é presságio de que terá muito trabalho e suor pela frente antes de atingir seus objectivos, poderá passar por um período de aflições brevemente. Conversar com outras pessoas em uma abadia: cuidado para não cair em tentação, pois você está prestes a cometer um pecado.
Abafado — Sonhar que está num lugar abafado, anuncia infelicidade no amor. Porem se estiver entrando em lugar abafado, anuncia um período bastante agradável.
Abajour — Sonhar com este objecto decorativo alerta o sonhador para a presença ou a entrada de uma pessoa hipócrita em sua vida. Se o abajour estiver em mau estado: algo escondido será revelado. Se você sonha que estraga o abajour: sua conduta está longe de ser irrepreensível. Se sonha que está comprando um abajour: o apoio que você espera não lhe será de nenhuma utilidade. Se o abajour for vermelho: anuncia um complot, ciúmes. Se for azul: uma confidência. Se for preto: sua honra risca de ser manchada. Se for cor de rosa: amizade entre mulheres.
Abanador — Significa alívio, descanso, riqueza depois de muita privação. Representa também uma mulher, um filho, um homem cuja companhia se busca.
Abandonar — Sonhar com o abandono é indício de mudança de vida. Ser sonhou em abandonar algo ou alguém, anuncia um forte desejo de mudar. Abandonar uma tarefa começada pressagia um péssimo desfecho para seus empreendimentos em curso. Se o sonhador abandona sua casa, seu lar: seu sonho é um aviso. Suas bases de vida estão ultrapassadas. Abandonar um navio: anuncia fracasso nos negócios. Abandonar um vício: reconciliações. Abandonar o emprego: mudança para melhor.
Abandonado — Sentir-se abandonado, anuncia que surgirão brigas de família, as pequenas alegrias da vida e do amor serão diminuídas. Sonhar que está sendo abandonado, significa que você apenas deverá confiar em você mesmo, mas também significa um passo em frente para a sua independência. Ser abandonado não é sinónimo de isolamento. Sonhar com outras pessoas sendo abandonadas: as suas preocupações vão se dissipar.
Abatedouro — ver um abatedouro em sonhos é um aviso contra assuntos nos quais poderá se ver envolvido devido a terceiros, e que poderá custar sua boa reputação. Ver um abatedouro deserto: perigo, doença, luto. Ver outras pessoas num abatedouro: procure evitar o perigo. Se o vir cheio de animais, é um bom presságio. Se sonhar que ali trabalha: ocupará uma elevada posição social.
Abater — Sonhar que foi abatido, anuncia que o sonhador tem amigos falsos. Sonhar com animais sendo abatidos: mau presságio, más noticias, maus rendimentos.
Abcesso — Pelo seu aspecto, o abcesso pode parecer desagradável, mas no fundo é um símbolo de benefícios e de boa saúde. Ver um abcesso rebentando, anuncia que o mau período pelo qual o sonhador está passando está a chegar ao fim, dentro em breve o período de má sorte não será mais do que uma má recordação. Ver um abcesso em formação, previne o sonhador de que um acontecimento se prepara e deverá tomar decisões positivas para o combater. Ver um abcesso em sonho, significa que o sonhador se recusa a admitir que tem um problema. Sonar que está fazendo um tratamento a um abcesso: a recuperação de uma doença será imediata.
Abdicar — Em geral é um sonho de mau augúrio e prevê perdas económicas. O sonhador deverá resolver as contradições que tem em sua vida. Sonhar com um rei ou um presidente que abdica, indica confusão nos negócios.
Abdómen — Se uma pessoa casada sonhar com abdómen: infelicidade no amor, traição. Sentir o abdómen nu: Recuperará dinheiro. Sonhar que tem dores no abdómen: conquista de dinheiro. Se um homem sonhar com o seu abdómen a crescer: receberá grandes honrarias. Se for uma mulher: gravidez.
Abelha — Sonhar com abelhas é sinal de riqueza, prosperidade, lucros nos negócios, felicidade, progresso. Se é um negociante que sonha , significa lucros. Se é um lavrador ou fazendeiro, indica boa safra. Se é um militar, luta, ação bélica. Matar abelhas é vencer os inimigos. Fugir das abelhas é o mesmo que ser perseguido. Sonhar com abelha-rainha, se é mulher, sinal de gravidez. Se já está gravida será mãe de gêmeos.
Abelhas — Elas representam o trabalho em conjunto, mas por outro lado, possuem ferrões, que não hesita em usar. Significado geral: sonhar com abelhas indica prosperidade nos empreendimentos, lucros, riqueza, progresso, felicidade na vida. Sonhar com muitas abelhas é de bom augúrio, prediz felicidade na vida. Particularidades: matar abelhas indica sofrer prejuízos monetários, a sua situação será ameaçada. Se as abelhas entram em sua casa, será prejudicado pelos seus inimigos. Fugir de abelhas, significa que está a ser perseguido. Se você for mulher e sonhar com a abelha rainha, prepare-se que, ou você ou alguém que conhece, terá bebé para breve. Se as abelhas zumbem: preocupações de ordem intelectual. Ser picado por uma abelha: indica que deverá ter cuidado com o inesperado, pois há uma traição á vista. Se as abelhas entrarem em sua casa, significa que será prejudicado pelos seus inimigos. Se matar as abelhas: sofrerá prejuízos. (Ver mais abaixo em: Colmeia)
Abeto — sonhar com esta árvore é de bom augúrio, representa felicidade, serenidade e paz. Sonhar com um abeto com muitas folhas: brevemente surgirá um trabalho prospero, porém duro. Se sonhar com diversos abetos: surgirão boas noticias e um trabalho agradável. Se sonhar que está cortando um abeto: suas dificuldades actuais serão facilmente superadas.
Abismo — O significado central de sonhar com um abismo é negativo, significando um poço sem fundo da existência. Representa um perigo, anuncia graves dificuldades afectivas e profissionais, más notícias. Sonhar que está à beira de um abismo, indica que é preciso ter cuidado com nossos bens e nossas relações. Porém, se no sonho consegue evitar o abismo, contornar, ou sair dele, então o augúrio é de felicidade, pois é sinal de que num futuro próximo ultrapassará as dificuldades que se avizinham com sucesso. Sonhar que caiu num abismo, alerta o sonhador para ter cuidado em todas as transacções comerciais.
Abismo — Quando você evita a queda, é sinal de que vencerá dificuldades financeiras. Mas se cair, deve ter cuidado com seus negócios.
Abobada — O significado central deste sonho é a protecção. A interpretação a dar ao mesmo depende do estado em que a mesma se encontra. Assim, se a abóbada tiver bom aspecto, for bonita, iluminada, indica ao sonhador que gozará de estabilidade e terá o apoio necessário aos seus projectos e intentos. Se, ao contrário, a abobada estiver deteriorada, húmida, com mau aspecto, significa que proximamente o sonhador poderá ver-se envolvido em circunstâncias desagradáveis.
Abóbora — Nas sociedades arcaicas, ter filhos era considerado uma grande sorte. Sonhar com abóbora, significava então conceber um filho, as sementes da abóbora sendo um símbolo de fertilidade. Nos dias de hoje, este sonho quererá significar: sorte, êxito, conceber um filho. No geral é um sonho de bom augúrio, anuncia esperança em conseguir êxitos financeiros, lucros inesperados, uma herança de família. Quando está cheia e com pevides, a abóbora é o símbolo da sabedoria. Ao inverso, quando está seca é o símbolo da ignorância. Sonhar que está plantando abóboras: brevemente surgirá uma tarefa estafante, possíveis problemas com a pessoa amada. Colher abóbora, anuncia sucesso em actividades importantes, um aumento de renda inesperado. Comer a abóbora: cuidado com prejuízos, com doença em casa. Comprar torta de abóbora: infelicidade nos assuntos amorosos.
Abordar — Sonhar que está abordando alguém, previne para ter cuidado com sua segurança pessoal, mas significa igualmente que podemos levar a cabo os nossos projectos com segurança. Se o sonhador sonhar que está sendo abordado, deverá ter em conta a pessoa que o aborda, para uma melhor interpretação de seu sonho. Assim, se for abordado por um homem: desprezo vindo de outras pessoas. Por uma mulher: honras. Por uma pessoa do comércio: lucro, beneficio, ganhos monetários. Por uma pessoa pobre: receberá dinheiro. Por pessoa amiga: receberá um legado.
Aborrecimento — Quando a pessoa se sente aborrecida em sonhos é sinal que está passando por uma fase bastante complicada na vida e que precisa usar de toda a garra e persistência para resolver todos os problemas. Ser aborrecido(a) por inimigos: dificuldades financeiras. Parentes que aborrecem: infelicidade amorosa. Sonhar que está aborrecendo outras pessoas: obterá bons ganhos, fortuna considerável. Se estiver aborrecendo uma pessoa casada: previna-se e evite os rivais.
Abortar — Sonhar que está fazendo um aborto: É um sonho de mau augúrio em qualquer contexto que se apresente. Serve como aviso, significa que: qualquer coisa não chegará ao fim, projectos ou planos frustrados, fragilidade no relacionamento amoroso, sofrimentos, perda de parentes, solidão, morte. Previna-se, fique atento, mude o rumo de seu comportamento. Se sonhar que outros fazem aborto: solidão e problemas. Os sonhos com aborto podem no entanto ter alguns significados positivos. Sonhar com um aborto bem sucedido: vida longa. Mulher casada que faz um aborto: recursos abundantes. Mulher solteira que faz um aborto: receberá um legado. Mulher divorciada que faz um aborto: virá a se casar com um homem rico.
Abraçar / Abraço — é sinal do desejo de proteger alguém. Geralmente nos sonhos, o abraço é visto como significando vida longa. Neste sonho deverá ser tida em conta a sensação com que se ficou. Assim se a sensação for agradável, indicia que devemos mostrar nossos sentimentos, porem se for desagradável, precauções deverão ser tomadas. Para além disso, deverá ter-se em conta quem abraça e quem é abraçado. Abraçar um morto significa que o sonhador viverá muitos anos. Porém, se é o morto que abraça quem sonha, o presságio é de morte ou de perigo iminente para este último. Sonhar que abraça uma pessoa desconhecida, anuncia novidades, podendo vir a receber um convidado indesejável. Se o sonhador for abraçado por pessoa desconhecida, então vem um tempo propicio para flertes. Sonhar que se abraça um adolescente significa uma velhice poderosa e feliz. Abraçar pessoa do sexo oposto, é sinal de bom presságio e sorte no jogo. Abraçar amigos: intrigas, brigas ligeiras com familiares. Abraçar os pais: paz domestica. Abraçar os pais já mortos é sinal de boa sorte e proteção ancestral. Abraçar parentes: cuidado com traição. O abraço entre os homens significa ajuda mútua e entre mulheres, adulação, falsidade por perto. Sonhar com a esposa ou namorada abraçando outro: solidão e problemas. Sonhar com o marido ou namorado que abraça outras: terá vida longa. Abraçar um inimigo representa paz entre os dois. Abraçar uma mulher, um sinal de uma vida mundana. Marido ou esposa: cuidado com desavenças.
Abraço — Na maioria das vezes, indica amizade, cooperação, ajuda mútua, paz. Abraçar um morto é sinal de vida longa. Ser abraçado pelo morto, perigo iminente ou morte. Abraçar um inimigo revela desejo de reconciliação.
Abrigo — Sonhar com um abrigo indica que suas capacidades físicas o ajudarão a progredir sem a ajuda de ninguém. Sonhar que está procurando um abrigo, você está precisando que alguém lhe preste socorro rapidamente; a sorte pode demorar mas está chegando. Sonhar que encontra um abrigo: uma pessoa do seu meio de conhecimentos lhe provará sua afeição, chegada de uma ajuda inesperada. Procurar e encontrar um abrigo: sorte e futuro assegurado. Sonhar que está sendo impedido de chegar a um abrigo: você está dissimulando seus verdadeiros sentimentos. Sonhar que se coloca debaixo de um abrigo, representa sorte e segurança. Sonhar que está dentro de um abrigo: você está sobrecarregado de trabalho e precisa de um momento de reposo. Dar abrigo a alguém: reconhecimento de seu valor e de seu carater.
Abril — Sonhar com o primeiro dia de Abril: vai surgir uma viagem ao exterior. Sonhar que estão fazendo brincadeiras de 1º de Abril com você: indicia que você terá poder sobre alguém. Tapear parentes no 1º de Abril: bons tempos estão chegando. Tapear amigos no 1º de Abril: perda de pessoa amiga. Tapear crianças no 1º de Abril: felicidade na família. Tapear uma pessoa que você ama no 1º de Abril: surgirão dificuldades no amor. Sonhar com algo no mês de Abril: o êxito virá mais tarde. Sonhar que nasce em Abril: será feliz nos relacionamentos amorosos.
Abrir — Novos horizontes estão se abrindo, novas oportunidades vão surgir, está chegando uma nova etapa em sua vida. Sonhar que está a abrir portas e janelas: terá chances de enriquecer. Sonhar que está a abrir uma porta: anuncia-se um futuro próximo favorável; aproveite para fazer negócios. Abrir uma porta desconhecida com uma chave: vai entrar numa situação nova para si. Sonhar que não consegue abrir a fechadura de uma porta: tenha cuidado, pois algumas dificuldades vão surgir. Sonhar que não consegue abrir a fechadura de uma gaveta: não deve guardar segredos para com as pessoas que o amam. Sonhar que não encontra a chave para abrir a fechadura de alguma coisa: deverá ficar alerta e ter cuidado com as questões financeiras. Sonhar que está abrindo algo: surgirá uma novidade amorosa. Sonhar que está abrindo um buraco: vai haver um período tranquilo em sua vida.
Absinto — Sonhar que tem absinto em sua casa: surgirão situações penosas. Sonhar que está tomando absinto: surgimento de doença, mal de amores, prejuízos financeiros, ausência, separação, brigas na família. Sonhar que outras pessoas estão bebendo absinto: decepção certa. Sonhar com pessoas amigas tomando absinto: recuperará dinheiro que julgava perdido ou de difícil recuperação. Sonhar com inimigos tomando absinto: poderá surgir uma promoção em seu cargo atual, em sua profissão. Se, no seu sonho, está a beber absinto com a pessoa amada: cuidado com avanços precipitados nessa relação, que podem ter consequências negativas nas vossas vidas. Sonhar que está embriagado com absinto: a alegria surgirá acabando com uma infelicidade passageira.
Absolvição — Sonhar com uma absolvição tem geralmente um significado positivo. Para um significado mais exato, este sonho deverá ser conjugado com os outros símbolos que o rodeiam. Seja no campo da justiça, seja no campo religioso, para quem é objeto de absolvição, representa o reconhecimento da inocência, a libertação, a felicidade. Sonhar com absolvição: sorte em todos os assuntos. Sonhar que foi absolvido por um tribunal, significa o fracasso dos inimigos. Não ser absolvido: grande prosperidade se avizinha. Sonhar com pessoas culpadas que são absolvidas: viverá altos e baixos. Sonhar com outras pessoas sendo absolvidas: terá negócios prósperos. Sonhar com outras pessoas que não são absolvidas: infortúnio. Absolver alguém, terá perdas inesperadas.
Abundância — este sonho refere-se essencialmente aos aspectos económicos e de negócios, e aconselha precaução. Sonhar que tem grande abundância relativamente a alguma coisa, é um aviso para conservar seus recursos e energias. Se sonhou que possui em abundância uma variedade de coisas, o sonho é um augúrio feliz. Sonhar com uma cornucópia de abundância, representa a própria abundância e a prosperidade. Sonhar que procura a abundância, anuncia benefícios financeiros, porem se sonhar que a encontra, significa o contrário.
Abutre — O significado de sonhar com essa ave depende da ação: Se apenas o viu pousada em algum lugar, é sinal de que há um inimigo à espera de que você cometa um erro. Se viu um deles devorando a presa, prenuncia que você superara as dificuldades. Se matou um abutre, o presságio certo é de um golpe de sorte; vencerá inimigos perigosos. Ver um abutre morto: conquista e infortúnio.
Açafrão — o sonho com açafrão pode surgir como um aviso, para que o sonhador prepare algo de que poderá vir a necessitar, ou se previna contra algo. Sonhar que pinta seu corpo com açafrão é sinal de tristeza e momentos dolorosos. Sonhar que come açafrão: luto na família. Sonhar que cozinha com pó de açafrão: alegria falsa, resolução pacífica de problemas ligados à família, a familiares proximos. Sonhar que compra pó de açafrão: receberá dinheiro. Sonhar com um cultivo de açafrão: amante traiçoeiro ou falso amigo.
Acácia — O sonho com esta planta simboliza a mulher, mas também pode representar o paraíso, um momento de felicidade. Sonhar com uma acácia em flor: felicidade e prosperidade, amor sincero. Sentir o perfume da acácia: bom augúrio, bons tempos virão. Sonhar com a árvore: conflito sentimental. Sonhar que oferece flores de acácia: decepção sentimental. Sonhar que dá um presente feito de acácia: deve controlar suas paixões. Sonhar que recebe um presente feito de acácia ou colher uma acácia branca: você tem um amigo fiel.
Academia — Sonhar ou ver que está em uma academia significa novas amizades e oportunidades. Sonhar que está praticando esportes ou estudando: melhoria nos negócios e no lar,simboliza atenção com seu corpo. Evite excessos. Ser professor de academia: infelicidade. Pessoa casada sonhando que está fazendo ginástica: mediante persevernça vencerá os inimigos. Academia militar: Pessoa solteira sonhando que está numa academia militar: o casamento pretendido será marcado pela adversidade. Sonhar que é um oficial de academia: desanimo em suas actividades. Sonhar que é um cadete: poderá ter que suportar e ultrapassar uma humilhação.
Açúcar — Sonhar com açúcar é sempre indicação de prazer, alegria, fartura.
Açúcar — Sonhar com açúcar é geralmente anunciador de coisas boas, prazer alegria e fartura. Ouvirá palavras agradáveis de seus amigos. O açúcar simboliza igualmente as delicias do amor, a felicidade. A vida familiar passará por uma fase de paz e tranquilidade. Sonhar que come açúcar, é indício de satisfação, prazer, alegria. Receber açúcar de presente: alguém vos ama em secretamente. Cozinhar com açúcar, ver açúcar dentro de taças ou colocar açúcar no café ou no chá: alguém quer enganá-lo, tem um amigo falso perto de si. Sonhar que está comprando açúcar: um amigo infiel está tramando contra você. Sonhar com açúcar derramado: harmonia em casa, restabelecimento de amizade ou compromisso desfeito. Se sonhar com uma cana-de-açúcar a crescer, isso significará que acontecerão novos desenvolvimentos que o farão ficar mais perto da fortuna e da glória; porém se vir uma cana-de-açúcar cortada demonstra que sairão frustradas todas as suas expectativas.
Acampamento — Sonhar com um acampamento refere-se geralmente ao seu circulo social ou grupo de pessoas que o apoiam. Ver um acampamento: terá paz nas questões financeiras. Sonhar que está a acampar: terá bons dias à frente. Sonhar que está num acampamento: terá sorte nas questões amorosas. Sonhar com amigos acampando, anuncia resultados favoráveis nos negócios. Se o acampamento era de pessoas num feriado, é sinal de mudança benéfica de ofício ou de localidade. Se sonhou com um acampamento militar, é augúrio de grande exito nos empreendimentos comerciais e negócios.
Acariciar — Sonhar com alguém trocando carícias indicia a necessidade de contacto físico e/ou emocional de quem sonha. Não deixe de ver o sentido evidente desse sonho que demonstra o que sente seu coração por essa pessoa, pois o ato de acariciar em si mesmo indica amor, ternura, carinho. Acariciar uma criança: prazeres inocentes, vai receber afetos. Acariciar uma pessoa jovem: sensualidade, erotismo. Acariciar uma pessoa de idade avançada, indicia saudades da infância e consolo. Sonhar que está acariciando seu/sua parceiro(a): acordo perfeito. Sonhar que uma pessoa desconhecida o/a está acariciando: aviso contra um intruso que virá alterar o seu estado de felicidade. Sonhar que seu parceiro acaricia outra mulher: os prazeres do amor vão conduzi-lo ao casamento. Sonhar que sua mulher acaricia outro homem: ela se sentirá insatisfeita e incompreendida. Sonhar com um casal de namorados acariciando um ao outro: receberá más notícias. Sonhar com um marido acariciando a esposa: obterá bons ganhos. Acariciar um gato: você gosta que lhe passem a mão pelo pêlo, que o/a bajulem. Acariciar outro animal: seus amigos procuram sua companhia pela sua maneira de ver as coisas.
Aceitação — A interpretação desse sonho depende de seu aspecto. No caso de envolver proposta de casamento aceita por você, ou pela pessoa que lhe é querida, é um sonho de sentido contrário e você pode esperar uma pedregosa estrada para seu namoro. Se o sonho tem haver com aceitação de dinheiro, é presságio de êxito em negócios pendentes. A aceitação de uma coisa falsa, insinua que você pode ser confiante demais. Aceitar um convite é prenuncio de herança ou presente inesperado.
Acelerar — é quase sempre símbolo de que estamos a sofrer de stress. Quando é positivo, isso nos leva à concretização de nossos sonhos, a atingir nossos objetivos. Quando é negativo, então nos leva ao fracasso, á não concretização de tudo aquilo que estamos planejando ou que acabámos de iniciar há pouco tempo.
Acenar — Seu futuro imediato estará repleto de prazer e alegria se um amigo lhe acenou em sonho. Mas se o aceno foi de uma pessoa estranha prepare-se para reveses de pouca monta.
Acender — neste sonho deverá atender-se ao que se está a acender propriamente dito, pois só assim se poderá ter uma melhor noção de seu significado. Assim, sonhar que se está a acender um fogo, é de bom augúrio tanto a nível profissional como a nível amoroso. Anuncia energia, esperança, sucesso, abundância. Acender uma luz, uma lâmpada: notícias agradáveis, mudanças favoráveis no lar. Acender uma chaminé: pressagia felicidade no geral, felicidade conjugal, sucesso profissional. Acender uma vela: que vai encontrar o seu amor àsescondidas devido à objecção dos seus pais. Se o sonho for carregado de alguma maldade, significa insegurança.
Achar — pressupõe um encontro inesperado com algo. Num sentido geral, achar algo valioso significa obstáculos nos negócios, se não for valioso é sinal de mudança importante. Particularidades: Achar objetos de ouro, ou o próprio ouro, sobretudo, se estiver em pepitas ou em lingotes, anuncia prosperidade e dignidade. Achar dinheiro por acaso (por exemplo na rua) significa que os eventos vão dar uma volta favorável para si e a sorte vai por fim sorrir-lhe. Achar dinheiro que estava procurando, representa o sucesso imediato de um projeto. Achar uma agulha significa solução de problema antigo, mudança de situação, melhoria no emprego, riqueza para a pessoa que sonha ou para aquela que lhe aparece no sonho. Achar uma aliança ou um anel: novos amores. Achar uma faca: verá pessoa que estava afastada.
Acidente — Sonhar com acidente é geralmente um sonho de mau augúrio, um sonho negativo que prevê perda de sorte, de afetos, anuncia dificuldades a vários níveis. Sonhar com qualquer tipo de acidente significa que algo em sua vida está para mudar de forma brusca e repentina. Deverá ter cautela. Também pode ser um aviso ante possíveis acidentes de tráfico no futuro, assim sonhar com um acidente é uma advertência para evitar uma viagem desnecessária. Sonhar que se assiste a um acidente: aviso contra relações que se tem com pessoas que estão agindo levianamente. No seu interesse, deverá mudar de atitude. Sonhar com um acidente que se tem: certas relações serão a causa de prejuízos e desavenças. Sonhar com um acidente de pessoa que nos é próxima sentada no lugar do passageiro: separação com certos relacionamentos, necessidade de liberdade e independência. Sonhar que presta assistência aquando de um acidente: as promessas serão mantidas. Sonhar com outras pessoas tendo um acidente: surgirão contrariedades. Sonhar que escapa ileso de um acidente: vencerá obstáculos, conseguirá vencer os desafios que surgirão pela frente e atingirá suas metas. Sonhar com um acidente no mar: terá uma mente vigorosa.
Acido — Sonhar com ácido significa que temos relações muito complicadas com aqueles que nos rodeiam, podendo ser alvo de fofocas e intrigas. Ser-lhe-ão atribuídos dizeres caluniosos. Este sonho aconselha a ser prudente com o que se diz aos outros, pois poderá ser mal interpretado. Sonhar que está manipulando, lidando com ácidos: graves discussões á sua volta, perigo por causa de uma promessa. Sonhar que usa ácido: indica que o sonhador se sairá bem de um perigo atual. Sonhar com outras pessoas lidando com ácidos: perigo de vida para um inimigo.
Acne — Sonhar que tem acne no rosto: riquezas. Sonhar com acne no corpo: obterá bons ganhos. Espremer espinhas: grande quantidade de dinheiro.
Aço — O aço simboliza força e poder. Sonhar com aço representa a compensação e triunfo devido aos nossos esforços, trabalho e força de vontade. É sinal de sucesso, ganhos, ascensão profissional. Se o aço for brilhante: sucesso. Utilizar aço: fará bons negócios. Ser atingido ou machucado por aço: bons resultados nos negócios, satisfação. Sonhar que está cortando aço: receberá notícias de que está aguardando há algum tempo. Quebrar aço: vitória nos empreendimentos. Porém se o aço estiver queimando: tristezas e desgostos.
Acompanhar — Sonhar que está a acompanhar alguém: reconforto em momentos difíceis; parentes ou amigos estão precisando de seu apoio, você será procurado nesse sentido. Sonhar que você está sendo acompanhado, indica carência, procure alguém e desabafe. Sonhar que está a acompanhar estranhos: inimigos cairão. Ser acompanhado por pessoa estranha: bons acontecimentos surgirão. Ser acompanhado por amigos: modificação no ambiente.
Aconselhar — Sonhar que está recebendo conselhos, alerta para ter cuidado com falsos amigos. Dar conselhos a outros: amizade de muitas pessoas. Dar conselhos a crianças: enfrentará trabalho pesado. Sonhar que está dando conselhos profissionais, alerta para tomar providências para solucionar questões pendentes.
Açougue — Bons presságios. Só é sinal de decepções se o açougue estiver vazio, sem carne ou pessoas.
Acrobata — As acrobacias simbolizam o perigo, pois são manobras difíceis e perigosas de realizar. A interpretação deste sonho varia em função da pessoa-acrobata. Se sonha que você é o acrobata: decepções e sarilhos num futuro próximo. Para sair dessa situação deverá agir com cuidado e paciência, tanto com os bens económicos, como no trato com as outras pessoas. Se ao sonho estiver associada uma sensação agradável, significa que apesar de tudo será capaz de detetar o perigo e agir adequadamente para sair dele. Se a sensação for desagradável, deverá extremar o cuidado. Se você assistiu a um espetáculo acrobático seria prudente adiar viagens longas pelo menos por uma semana. Se observa um acidente acrobático, você terá sorte de escapar de um perigo. Quando sonha com acrobatas de collants significa que vai interceder a favor de alguém, ou que todos os elementos estão conjugados a seu favor. Sonhar com um parente que é acrobata: será enganado por um próximo.
Acusar — O ato de acusar é sempre sinal de transferência de responsabilidades. Existem dois tipos de acusações: ser você o acusador ou o acusado e se o acusador for homem ou mulher. Se é você quem está acusando: rivalidades que estão por aparecer. Se a acusação for feita em privado ou diante de poucas pessoas, indica que tem algum leve sentimento de culpa, ao qual poderá facilmente por cobro. Se você for o acusado: intrigas, controvérsias, notícias inesperadas que serão desagradáveis. Cuidado com o escândalo. Sonhar que alguém lhe acusa de ser mentiroso representa um aviso sobre a possibilidade de que alguém pode tratar de tentar enganar-lhe. Ser acusado mas não ser culpado: atrasos nos seus empreendimentos. Provar sua inocência quando acusado: ultrapassará e vencerá as dificuldades que vão surgir. Se o acusador for homem: indica que nos sentimos culpados por algo que tenhamos feito (culpa por acção), mas também anuncia um êxito. Se quem acusa for mulher: indica que nos sentimos culpados por algo que deixámos de fazer (culpa por omissão), mas também anuncia a probabilidade de um infortúnio comercial. O sonhador se acusando a si próprio de erros: terá dinheiro em abundância.
Adaga — a adaga simboliza a força e a protecção. Indicia a existência de inimizades contra as quais deverá proteger-se. Sonhar com uma adaga, anuncia notícias de uma pessoa ausente. Sonhar com várias adagas: deverá precaver-se com traição, acautele-se com os amigos, pois algum poderá tornar-se num traidor. A reflexão e pedir aconselhamento a alguém de sua confiança poderá ajudar a ultrapassar situações inesperadas e desagradáveis. Ter uma adaga: melhoria de sua atual posição. Ter uma adaga dissimulada debaixo da roupa: desconfiança justificada. Atacar alguém com uma adaga: a realização de seus planos está para breve. Ser ferido por uma adaga: chegada de notícias desagradáveis. Ver uma adaga com sangue: traição de parceiros. Ser ameaçado por alguém com uma adaga: por ciúme alguém tenta prejudicá-lo. Encontrar uma adaga: reconciliação com uma mulher.
Adão e Eva — Adão e Eva foram os primeiros a habitar o paraíso, este sonho aproxima o sonhador do momento da criação. Adão significa Terra e Eva significa Vida. Se uma mulher sonhar com Adão: anuncia a chegada de um filho. Sonhar com Adão e Eva, anuncia prosperidade. Falar com Adão: os seus desejos irão tornar-se realidade. Falar com Eva: infelicidade no amor. Uma moça sonhando com Adão: será feliz no amor. Um rapaz sonhando com Eva: encontrará novo emprego. Ao vê-los no jardim, Adão vestido com uma folha e a Eva perfeitamente nua protegida por uma serpente colorida oriental que ornamenta a sua cintura e abdómen, significa que a traição e a doença se vão combinar para lhe tirar a fortuna. Ao ver ou ouvir a Eva a conversar com a serpente, quer dizer que uma outra mulher, falsa, vai tentar deitá-lo abaixo com o objectivo de lhe tirar a fortuna e a reputação.
Adega — Uma adega é o lugar onde encontramos o vinho armazenado em garrafas ou me barris. Sonhar com uma adega representa o conjunto de suas experiências passadas, tanto positivas quanto negativas. Ver uma adega cheia de vinhos e licores anuncia que será implicado em maus negócios, que trarão prejuízo material. A mentira e o engano andarão à sua volta. Se uma mulher sonhar que se encontra numa adega cheia de vinhos: terá uma proposta de casamento de uma pessoa pouco séria.
Adeus — as despedidas significação deixar algo ou alguém para trás (pessoas, casa, situações, hábitos, emprego…). Para uma melhor interpretação deste sonho deverá ter-se em conta a sensação com que se ficou do mesmo. Quando associado com sensações agradáveis, terá uma conotação positiva, como por exemplo afastarmo-nos de coisas que não nos convêm (pessoas desagradáveis, maus hábitos…); se associado a sensações desagradáveis terá uma conotação negativa, anunciando que se está afastando de algo que é bom, de pessoas que nos são benéficas. Ao lançar beijos de adeus para os entes queridos, ou crianças, quer dizer que em breve irá fazer uma jornada. Dar adeus ao companheiro: bons tempos estão a caminho. A pessoa amada lhe dá um adeus: essa pessoa lhe provará sua afeição, seus sentimentos. Familiares lhe dizendo adeus: um momento a sós lhe será benéfico. Dar adeus aos filhos: receberá dinheiro muito em breve. Sonhar com pessoas se dizendo adeus: infidelidade de quem sonha. Dizer adeus a um(a) amante: indiferença de seu amante para com você. Dizer adeus a alguém em ambiente de festividade: visitas agradáveis, reencontros. Dizer adeus com tristeza: dor e perca.
Adultério — O sonho com adultério guarda relação com o desejo do sonhador de se apoderar de bens alheios. Se o adultério é com a mulher de algum vizinho ou de um amigo, você tem inveja deles ou deseja apossar-se de seus bens.
Adultério — sonhar com adultério significa sempre uma insatisfação com nossa situação, insatisfação essa que não se limita ao campo amoroso. Pode ser uma insatisfação interior, uma insatisfação profissional… Sonhar com a esposa cometendo adultério: brigas com os vizinhos. Sonhar com o marido cometendo adultério: herança. Presenciar um adultério: receberá críticas de pessoas amigas, receberá afronta de alguém que não concorda com sua maneira de agir. Sonhar que está traindo ou cometendo adultério: uma forte paixão poderá surgir em sua vida. Ver imagens que caracterizam um adultério: terá pela frente prazeres e alegrias em vários setores, mas que serão passageiros. Se uma mulher sonha com o adultério com o amigo do marido, ela será discriminada pelo seu marido. Quando uma mulher jovem sonha com adultério implica um desejo carnal por realizar. Cometer adultério com uma celebridade: necessidade de reconhecimento, de se sentir desejado(a) e revalorizado(a).
Adulação — Se é hábito sonhar com a adulação, significa servilismo e humilhação. Ver-se em sonho adulando por um interesse material: conseguirá sucesso. Adular um rico, quer dizer êxito imerecido. Adular um mestre, significa progresso espiritual. Adular com o objetivo de instruir-se significa trabalho edificante, propósito conseguido. Ser adulado por uma mulher sugere ajuda a um amigo que se encontra em perigo.
Adolescente — a adolescência é um símbolo de alegria, simpatia. Quando a pessoa que sonha se vê como um adolescente, revela um estado de insegurança e de que estamos procurando alguém em quem nos apoiar. Também pode significar um espírito jovem que faz questão de manter a jovialidade e mente aberta para novos desafios ou uma luta por autonomia.Quando se sonhos com outras pessoas sendo adolescentes, é presságio de más relações com os outros. Ver um adolescente vestido de branco: será favorecido no seu trabalho. Abraçar em seus braços um adolescente: mesmo amadurecido você conserva o seu entusiasmo e a sua frescura de juventude.
Adobe — Sonhar com adobe, ladrilhos, tijolos crus, barro etc. Quer dizer esforço recompensado, dinheiro ganho em recompensa do trabalho executado. Fabricar tijolos quer dizer dificuldades.
Admirar — Se você está sendo admirado, indica que em breve acontecerá uma transformação na sua vida. Ser admirado por alguém de quem se gosta: amizade. Ser admirado pelos filhos: vida longa. Admirar outras pessoas: infelicidade. Admirar alguma coisa: está rodeado de vazio.
Administrar / administração — Sonhar com um administrador: decepções. Ser chamado por um administrador: melhoria nos negócios. Administrar seu próprio negocio: herança. Administrar negócios de outros: boas atividades comerciais. Ocupar um cargo numa administração: o seu pão quotidiano é um quebra-cabeças. Sonhar com um edifício administrativo: suas esperanças não se irão concretizar. Ver um funcionário da administração: pobreza.
Adivinhar — Quando a pessoa que exerce a adivinhação é aquela que sonha: em certas circunstâncias vamos ser úteis a quem nos rodeia, sendo que vão sair favorecidos. No campo amoroso: época de grandes alegrias. Sonhar que adivinha alguma coisa: você deseja conhecer o futuro, mas não consegue. Adivinhar corretamente: viverá uma boa aventura. Adivinhar algo acerca da vida de outras pessoas: você tem falsas amizades. Sonhar com outras pessoas adivinhando acerca de você: será enganado.
Adivinha / adivinhação — a adivinha é um desafio à nossa inteligência. Se se associa a uma sensação agradável, significa que triunfaremos e alcançaremos nossos objetivos, que concretizaremos nossos projetos graças à nossa inteligência e intuição. Se se associa a uma sensação desagradável; anuncia que deverá ter cuidado, pois outras pessoas poderão tentar enganá-lo. Uma adivinha que você decifra: terá boa sorte. Solucionar um problema de adivinhação: ambiente agradável. Uma adivinha que não consegue solucionar: prejuízos.
Adivinho — Sonhar que visita um adivinho, consultando-o, quer dizer dificuldades que se está passando. Se o adivinho acerta, deve o sonhador procurar seguir-lhe a orientação dada no sonho, se erra, terá muita precaução, evitando cometer o erro. Ver um adivinho, ou um mago no sonho se traduz por anular um trabalho. Se ver na casa de um adivinho representa aflição.
Adversário — Sonhar com um adversário, indica que passará por apuros momentâneos, mas poderá sobrepor-se a eles com esforço e sensatez, vencendo dessa forma seus rivais, defendendo seus interesses. Lutar com adversário: decepção. Lutar e vencer um adversário: sorte, triunfo sobre seus inimigos, a vitória marca um avanço em sua vida. Ter um familiar como adversário: há um amigo falso por perto. Sonhar que o informam da morte de seu adversário: o seu adversário será enfraquecido, e impossibilitado de prejudicar. Sonhar que tem um sócio adversário nos negócios: prejuízos financeiros. Sonhar que tem um advogado como adversário: suas preocupações estão no ponto de terminarem.
Adversidade — Este sonho está geralmente relacionado com êxitos tanto afetivos, como materiais. O sonhador se encontrando na adversidade: iminência de um sucesso inesperado. Sofrer adversidade: anuncia prosperidade. Ser perseguido pela adversidade: descoberta de dinheiro. Se sonha que em seus negócios encontra adversidade, significa que você realizará altas ambições. Sonhar que a pessoa amada encontra adversidades: a sorte está do seu lado. Sonhar que encontra adversidade no amor: não ligue aos conselhos que outros lhe darão.
Advogado — sonhar com advogado representa a solução de assuntos que se encontram pendentes. Só no caso de ao sonho estar associada uma sensação de alegria, é de bom augúrio; pois caso contrário é recomendável alterar o rumo das situações em curso, pois nada de bom se avizinha (tensões, discórdias, maus entendimentos, problemas com a justiça, com documentos). Sonhar que você é um advogado: você é considerado uma pessoa bem de vida, situação promissora, financeiramente falando. Ter um encontro com um advogado: obtenção de lucros, sucesso junto ao sexo oposto, resolução de problemas. Falar com um advogado: enfrentará preocupações de ordem económica. Contratar um advogado: não obterá bons resultados. Lidar com advogados contrários: fracasso dos inimigos. Dispensar um advogado: possível reconciliação com um inimigo. Sonhar que paga a um advogado: fracasso de uma ação judicial. Sonhar que alguém lhe está falando em favor de um advogado: infortúnio. Discutir com um advogado: desenrolar de um assunto antigo. Sonhar com filhos que se formam advogados: alegria.
Afeto — Sonhar com afeição: indicio de problemas para as pessoas próximas de você. Sonhar que tem afeto por alguém: dignidade. Não ter afeto: vida longa. Ter afeto de crianças: dinheiro inesperado.
Afiar / Amolar — Sonhar que você está afiando facas: veja bem quem tem á sua volta, pois tem um traidor por perto. Ver-se a afiar uma navalha: melhoria de situação e sorte no amor. Sonhar com alguém a afiar faca: boa sorte nas aventuras. Afiar ferramentas: perda e ocupação. Afiar um lápis: brigas em família. Amolar uma tesoura: alguém está se imiscuindo em seu relacionamento, em seu casamento.
Afinar — Afinar um piano é presságio de boas novas. Ver um afinador afinando um instrumento: boa solução para um caso complicado.
Aflição — Estar em aflição: brigas na família. Filhos em aflição: advertência de dificuldades. Esposa ou marido em aflição: passará por pesares emocionais. Ver outros em aflição: terá grandes ganhos com dinheiro. Colocar outras pessoas em aflição: dificuldades. Parentes em aflição: um problema anulará seus projetos de saídas.
Afilhado — Sonhar com afilhado ou afilhada indica felicidade na família, casamento próximo de irmão ou filho, prosperidade imediata.
Afogamento — Sinal de notícia desagradável. Se você for salvo, haverá mudanças em sua vida, para melhor.
Afogamento — Sonhar que nos estamos a afogar indica a aproximação de um perigo. Significa medo e que o sonhador está envolvido em situações não resolvidas. Anuncia perdas. Se sonhar que está sendo afogado por alguém, indica perda de dinheiro. Ver uma pessoa se afogando: triunfo, melhoria de emprego ou de situação inesperada. Afogar alguém- denota desejo de vingança e grandes lutas pelo sexo oposto. Ser afogado- perigos por ciúmes; cuidado com pessoas que se dizem “amigas”.. É preciso livrar-se do que é velho para emergir e começar uma vida nova. Serve para acorda-lo, levando-o a enfrentar as dificuldades e emergir para a vida.
África — Sonhar com o continente significa esperar melhoria de status num futuro próximo.
Agonia — Este sonho significa medo. Também é prenúncio de viagens, ou casamento, para solteiro, ou divórcio, para o casado.
Agonia — Significa medo ou complexo religioso. Também é prenúncio de viagens, ou casamento, para solteiro, ou divórcio, para o casado.
Agradecimento — Significa sempre proteção e está relacionado com um bem conquistado ou a conquistar. Se o agradecimento é feito, em sonho, a Deus, indica elevação espiritual. Se a uma autoridade, quer dizer prestígio, promoção ou conquista de cargos na atividade profissional.
Agressão — Ganhará processo ou será vingado de injustiça sofrida.
Agricultura — Ser um agricultor: prosperidade. Outra pessoa como agricultor: êxito que virá pelo esforço no trabalho.
Água — Todos os sonhos com água estão relacionados com os acontecimentos de nossa vida. Água cristalina, pura, quer dizer bons presságios; água suja prenuncia acontecimentos desagradáveis. Água salgada significa dificuldades; água doce, vida fácil, conquistas amorosas; água do mar é enfermidade que se aproxima. Cair em água limpa, boa surpresa; em água suja, notícia desagradável. Se uma gestante sonha que recebeu um vaso de água, quer dizer que terá um filho homem. Se o marido sonha que tem sede, cuidado com a esposa.
Água — Todos os sonhos com água estão relacionados com os acontecimentos mais importantes de nossa vida. Água cristalina, pura, quer dizer bom alvitre. Água suja prenuncia acontecimentos desagradáveis. Água salgada significa vida de dificuldades. Água doce, vida fácil, conquistas amorosas. Água do mar é enfermidade que se aproxima. Cair em água limpa é surpresa feliz e se a água é suja é surpresa desagradável. Se uma gestante sonha que recebeu um vaso de água, quer dizer que terá um filho varão.
Águia — A águia representa hierarquia, autoridade, poder. É presságio sobre a situação no trabalho. Se a águia é dócil, significa desejos realizados, promessas cumpridas, conquistas. Se está furiosa ou se o ataca, indica perigo no relacionamento com autoridades superiores em geral. Comer em sonho carne de águia indica poder. Ser carregado por uma águia em vôo horizontal quer dizer realização de ideais; em vôo vertical, até se perder de vista, é prenúncio de coisa desagradável.
Águia — é um animal majestoso, a senhora dos pássaros, simboliza o domínio e o poder. Pressagia triunfo e satisfação nas nossas aspirações. Ser águia dá-nos sensação de poder ao ver tudo de cima, o que nos dará segurança nos nossos negócios e nas nossas relações. Este sonho está sempre associado ao triunfo económico. No aspecto amoroso, não seremos tão bem sucedidos, podem surgir problemas. Particularidades: Vê-la num vôo rápido prenuncia sucesso; lento e interrompido, atrasos. Ver uma águia empoleirada no topo de uma montanha, prenuncia fama e dinheiro. Ver-se ferido por ela, será importunado pela má sorte. Ver uma águia empoleirada, seus projetos imediatos serão contrariados. Se se sente ameaçado por uma águia, terá muitas perdas; mas calma e tranqüila, vai encontrar a felicidade. Quando o sonhador é uma mulher, significa a esperança de uma gravidez. Normalmente, ela representa à vontade de conquistas e domínio. Ver a águia voando: ascensão no plano espiritual; visão e compreensão maior dos problemas, e solução dos mesmos. Ser bicado: tenha cuidado no seu ambiente de trabalho, enfrentará dificuldades. Ver a águia caindo sobre você, acautele-se, pois é um aviso de perigo. Ver uma águia morta, anuncia perdas monetárias.
Agulha — Símbolo de união. Moça que sonha com agulha, encontrará logo um noivo certo; se é um rapaz, indica casamento próximo. Achar uma agulha significa solução de problema antigo, mudança de situação, melhoria no emprego, riqueza para a pessoa que sonha ou para aquela que lhe aparece no sonho.
Ajoelhar-se — Diante de um homem: afronta. De uma mulher: insucesso amoroso. Ver gente se ajoelhando: poderão falar mal de você.
Alarme — Ouvir alarme: mudança de vida. Dar alarme: acelere seus planos nos profissionais. Alarme de incêndio: más notícias.
Álcool — Desgosto íntimo e aborrecimentos.
Aldeia — Sonhar com aldeia é sinal de abundância, de felicidade. Se há muito movimento na aldeia, a indicação é de que haverá triunfo certo.
Alegria — Este sonho pressagia felicidade. Se no sonho a pessoa está alegre, então a indicação é de alívio de uma aflição antiga.
Alegria — Indicação é de alívio de uma aflição antiga, choro.
Aleijado — Alguém aleijado significa grande desapontamento. Você estar aleijado: dificuldades nos negócios.
Alergia — Se foi você que teve alergia, espere notícias agradáveis. Se a alergia apareceu em outra pessoa, seus planos imediatos acontecerão.
Alfabeto — Sonhar com letras significa noticias agradáveis no dia seguinte. Se as letras forem de uma língua estrangeira, pode confiar no aparecimento de uma pista que solucionará um mistério.
Alface — É sinal de boa saúde. Comê-la: desgostos.
Alfaiate — Conversar com ele: prejuízos materiais. Vê-lo trabalhando: dificuldades. Experimentar roupa que ele confeccionou: alguém tenta ajudá-lo.
Alfinetes — Sofrerá ligeiros aborrecimentos, compensados por sucesso financeiro. Pode ainda significar pequenas contradições ou desgostos entre namorados.
Alga — Sinal de melhores tempos.
Algemas — Sucesso amoroso.
Algodão — É sinal de vida modesta, luta, esforço pessoal o sonho com algodão. Tecer algodão significa trabalhar penosamente. Guardar algodão é remorso de falta cometida.
Alho — Símbolo da maldade humana. Comer alho cozido, no sonho, quer dizer arrependimento; se o alho está cru, é recuperação da saúde.
Aliança, anel — Se estiver numa vitrine: casamento próximo. Ganhar um: amor correspondido. Achar: novos amores. Dar a alguém: amor não correspondido.
Alicate — Você encontrará um modo de contornar seus problemas.
Alimento — Sonhar com banquetes, festas de aniversário ou muita comida significa abundância. Fazer no transcurso do sonho a própria comida é melhoria no emprego; Sentar-se à mesa com autoridades ou gente importante é sucesso na vida social ou profissional. Se a comida é de cor branca, êxito; mas se prevalece o amarelo, é sinal de sofrimento.
Alimento — Sonhar com banquetes, festas de aniversário, muita comida significa abundância. Fazer no transcurso do sonho a própria comida é melhoria no cargo. Comer com sábio é sinal de sabedoria ou que vai passar nos exames. Sentar à mesa com autoridades ou gente importante é sucesso na vida social ou profissional. Se a comida é de cor branca, a indicação é de que terá êxito, mas se na cor prevalece o amarelo, há sinal de sofrimento para o que sonha.
Alistamento — Esse sonho indica que você reluta em se estabelecer na vida ou em aceitar a disciplina indispensável ao desenrolar do drama cotidiano.
Alma — Pode indicar que estamos apegados demais aos valores materiais.
Almirante — Êxito em sua vida pessoal e carreira.
Almofada — É símbolo de bem-estar, conforto, abastança. Sonhar que está sentado em uma almofada indica que terá bens e prosperidade.
Alpes — Sonhar com cenários montanhosos significa lucros imprevistos.
Altar — Estar orando diante de um altar: conduta regular: Ver um altar: casamento feliz. Construí-lo: familiar ou amigo seguirá o sacerdócio. Derrubá-lo: desventuras.
Altitude — É uma advertência para que não se envolva em casos de subordinados seus, que lhe poderiam ocasionar constrangimentos graves.
Altura — Se você é mais alto do que na realidade, é aviso de que seus problemas não são tão emaranhados, poderá resolvê-los por seu próprio esforço.
Alucinação — Prenuncia que você receberá um pedido de auxílio de um amigo que não revelará sua real dificuldade.
Aluguel — Dever o aluguel: será perseguido. Pagar aluguel: cuidado com inimigos traiçoeiros.
Alumínio — Indício de duas felizes num futuro próximo. Se o metal estiver embaçado, previna-se contra uma frustração imprevista. Veja Metal.
Alvo — Se acertar no alvo, há notícias importantes a caminho. Se outra pessoa é que atira no alvo, veja bem em que você deposita sua confiança.
Amamentar — Sinal de gravidez próxima. Ver alguém amamentar: felicidade, sua generosidade será recompensada.
Amamentar — Sonhar com amamentação, em geral, significa boa sorte.
Amante — Este sonho tem significação contrária: se for um encontro apaixonado ou bonito é sinal de discussões e problemas. Se for uma briga em sonho, deve-se esperar bons acontecimentos.
Ama — Se é você quem ama: pode sentir angústia. Ser amado: satisfações. Se for correspondido: você tem rival.
Amarrado — Estar amarrado: obstáculos. Amarrar alguém: embaraço e perda de dinheiro.
Amassar — Se você amassou argila ou uma pasta indica que é tempo de não se deixar mais moldar por mãos alheias.
Ambrósia — Sonhar com esse alimento significa que o orgulho precede a queda. Veja Alimento.
Ambulância — Notícias de pessoas distantes.
Ameaça — Indica advertência contra o jogo e as especulações.
Ameaças — Forte atração e novas conquistas amorosas.
Ameixa — Felicidade. Comer ameixa: terá contrariedades. Comprar: vida tranqüila. Vender: ganhos financeiros.
Amêndoa — Se apenas viu as amêndoas, passará por tristeza de caráter temporário. Se as comeu e gostou, terá sorte. Mas se eram amargas, você vai adiar todos os seus planos de mudanças.
Amendoim — É sinal de aumento de popularidade.
América — Sonhar que se vai à América ou que se está lá é sinal de grande felicidade, alcançada pela união familiar.
Ametista — Receberá presente. Atingirá posição brilhante. Não perca grande oportunidade que surgirá.
Amigo — Alegrias ou novidade com relação à pessoa vista em sonho.
Amigos — Qualquer demonstração de amizade prediz felizes ocasiões, com bons companheiros. Sonhar com amigos que moram longe é prenúncio de notícias inesperadas.
Amônia — Depois de sonhar com essa substância, deve-se evitar todo risco desnecessário. Se chegou a respirar ou sentir cheiro de amônia, deve-se fazer um exame médico.
Amor — Quando sonhamos com o amor estamos solicitando os nossos sentimentos ou mobilizando nossas forças físicas e mentais no sentido de movimentar a própria vida. Quando sonhamos com amor, estamos tentando materializar algum sentimento que na realidade não se concretizou. Sonhar que amou alguém é interpretado como perda de amor ou um castigo. Sonhar que amava a mulher do vizinho ou do amigo: escândalo próximo.
Amoras — Inquietações, aborrecimentos ou desgostos. Maduras: paixão violenta.
Amordaçar — Se você se livrou de que o ameaçava ou conseguiu falar apesar da mordaça, superará as dificuldades. Se havia outra pessoa amordaçada, é um aviso de que se não for mais discreto terá que se defender de impiedosa tagarelice a seu respeito.
Amputação — Pode perder uma amizade valiosa. Tem relação também com a nossa vida erótica.
Amuleto — Um amuleto: cuidado com inveja. Usar um amuleto: mudança de vida. Comprar um: casamento. Vender um: infelicidade.
Anagrama — Indica futura solução feliz para seus problemas.
Anágua — Indicação de problemas conjugais. Comprar anágua é advertência contra excesso de despesas. Perder uma anágua é sinal de rivalidade imprevista pela afeição de certa pessoa.
Anão — Ver um anão: pequenos aborrecimentos. Vários: perturbações, na saúde. Ser perseguido ou agarrado por um anão: herança valiosa.
Anarquista — Use da maior cautela em negócios, depois de ter sonhado com anarquistas.
Ancião, ancestrais — Sonhar com pessoas idosas é sempre bom. Sugere ganhos, bens a receber ou dotes espirituais. Sonhar que está ficando velho é desejo de sabedoria.
Âncora — Indica que você precisa de economizar em coisas de que não precisa muito, durante alguns meses.
Andaime — Significa melhoria de status e de oportunidades novas.
Andar — Geralmente está ligado a progressos e traz muita sorte. Andar depressa: ansiedade. Devagar: dificuldades.
Andorinha — é o símbolo da tranquilidade e da pureza, prognostica tempos em que seremos felizes. Quando a ouvimos gorjear, anuncia boas notícias. Ver andorinhas voando, indica o regresso de algum parente ou amigo, trazendo boas notícias e felicidades. Ver andorinhas voando em bando: numa reunião social você conhecerá pessoas interessantes; felicidade inesperada. Só no caso da andorinha morrer ou que está partindo de nossa casa é que será presságio de más noticias e de infelicidade.
Anel — Como todas as figuras circulares ou redondas, é símbolo de continuidade, de totalidade, de perpetuação. É bom sonhar com anel de prata ou de aço. O primeiro indica poder, vitória. O anel de aço sugere conquista de um ideal, saúde. Sonhar que perdeu um anel é sinal de desgosto.
Anel — Anel de prata indica poder, domínio vitória. O anel de aço sugere conquista de um ideal, saúde para o enfermo. Se um rapaz sonhar com um anel, vai casar brevemente com moça rica, se o anel é de aço ou de prata. Se o anel é de ouro, a esposa terá dinheiro. O mesmo acontecerá à moça que tem o mesmo sonho. Sonhar que perdeu um anel é sinal de perda de posição ou de desgostos que se aproximam.
Anemia — Significa que terá esplêndida saúde.
Angu — Significa felizes ocasiões futuras.
Angústia — Indica que você logo estará livre de suas preocupações.
Animais — sonhar com animais tem significados muito diferentes, segundo as circunstancias em que se apresentam. Devemos ter em conta as mensagens que nos transmitem, e o significado específico de cada animal. Animais grandes: boa sorte, em tudo. Animais pequenos: grandes felicidades estão por acontecer. Fugir dos animais: você terá boas notícias, sobre assuntos comerciais e financeiros. Ver animais domésticos numa situação agradável: a nossa vida familiar funciona bem, a afectividade é recompensada e não há problemas no aspecto económico. Ver animais domésticos associados a uma sensação desagradável: indica exactamente o oposto, pelo que, devemos cuidas as relações com as pessoas que nos importam e cuidar bem dos nossos negócios. Quando damos de comer a um animal domestico: felicidade presente ou num futuro próximo. Matar um animal doméstico: sinal de desgraça e ruína. Se tratarmos deles: receberemos a ajuda necessária para alcançar os nossos objectivos. Acariciar um animal doméstico: grande fortuna é frente. Quanto aos animais selvagens, esses, representam a vida fora de casa. Se sonharmos com animais selvagens e perigosos, geralmente adverte que encontraremos adversidades. Mas devemos ter em conta as sensações associadas aos sonhos. Se sonharmos com eles com uma sensação agradável: as nossas amizades e negócios vão bem. Porem se estiverem associados a sensações desagradáveis: cuidados, pois os negócios podem ir por água abaixo, nossas amizades e pessoas conhecidas podem vir a dar problemas. Quando no sonho, lutamos com um animal selvagem e saímos triunfantes dessa luta, então significa se venceremos as dificuldades. Se no sonho matamos o animal selvagem, teremos vitoria, mas antes ocorrerão muitas transformações.
Aniversário — Ser o próprio aniversariante: boa saúde. Festejar o aniversário de outra pessoa: aborrecimentos.
Anjo — Proteção poderosa e boas notícias.
Ano-Novo — Sonho com qualquer data é sinal de satisfação, devido ao bom desempenho de seus negócios.
Ânsia — Prepare-se para uma lisonjeira oferta.
Antena — Prenúncio de boas novas, ligadas a um bônus ou a lucros. Se você sonhar que estava instalando uma antena, há de recuperar algo que julgava irremediavelmente perdido.
Antídoto — Quem sonha que tomou um antídoto pode esperar aborrecimentos graves ou mesmo escândalos por suas indiscrições.
Antiguidade — Se sonhou que estava admirando antiguidades, terá um lar feliz. Se as comprou, demorará mais do que esperava para alcançar independência financeira, mas uma herança o auxiliará. Se vendeu antiguidade, não empreste nem tome emprestado dinheiro algum.
Antílope — ver um antílope em sonho, significa que alguém que você estima deposita confiança em você e está contando consigo. Ter algo de antílope (sapatos, bolsa, etc…) anuncia prosperidade em questões financeiras.
Anúncio — Se você anunciou alguma coisa, evite planos comerciais. Se você leu algum anúncio, seus planos se concretizarão.
Apagador — No papel ou no quadro, usar um apagador significa possível constrangimento em sociedade.
Apagar — Apagar uma vela, um fogo: tempos difíceis virão.
Apaixonar-se — Apaixonar-se por alguém que sua consciência desaprova é sinal de que pode cometer erros e injustiças. Do contrário é sinal de sorte e conquista.
Apanhar — Apanhar uma fruta ou objeto: conquistará promoção. Apanhar de pessoa desconhecida: obstáculos financeiros. Conhecida: infortúnios.
Aparição — De um morto que seja parente, amigo ou amiga: dever a cumprir. Examine a expressão da pessoa: se for dolorosa, reze por ela. Se ela estiver sorridente, pode pedir-lhe proteção ou favor especial. Se a pessoa que aparecer-lhe falar, guarde com cuidado tudo o que disser e siga seus conselhos.
Apartamento — Se o apartamento era pequeno e desconfortável, trate de ser perseverante e evitar brigas de família. Se era grande e luxuoso, espere aumento de prosperidade.
Apelido — Ter apelido: dinheiro em breve. Dar apelido a alguém: receberá presente.
Apendicite — Tenha mais cuidado com suas confidências.
Apertar — Uma extraordinária surpresa o aguarda.
Apetite — É recomendável um exame médico.
Aplauso — É sinal de que existem ciúmes ou maus sentimentos a sua volta.
Apoderar-se — Se no sonho você se apoderou de algo, é um aviso que deve abandonar por enquanto questões importantes para que não comprometa suas ambições. Se foram outras pessoas que se apoderaram de algo, significa êxito.
Aposentadoria — Sonho de sentido contrário. Se sonhou que se aposentava, logo virão atividades novas e extraordinárias.
Apreciação — Se você apreciou alguma coisa, significa que terá sorte. Mas se foi apreciado, poderá ser criticado.
Aprender — Aprender alguma coisa nova no trabalho: boa sorte. Outras pessoas que aprendem: dificuldades.
Aprovação — É um feliz presságio. Mas se você deu uma aprovação que normalmente não daria, deve tomar cuidado, pois um amigo lhe engana.
Ar — Se for puro: prosperidade, achado de coisas perdidas, viagens felizes, ganhará um processo ou algo parecido. Ar frio: problemas com amigos. Ar quente: suas paixões o atormentam.
Arado — Se sonhou com um arado por cavalos, o significado é de que algo que você espera será lento, mas em constante progresso. Se o arado era motorizado o significa realização.
Aranha — A aranha é símbolo das lutas constantes no mundo das ilusões, refletidas no ato contínuo de construir, reconstruir. É também símbolo de agressividade e egoísmo. Se no sonho você destrói uma teia de aranha, é sinal de que vencerá obstáculos e mudará sua vida; ser mordido por uma aranha significa que você foi ferido em seu amor próprio.
Aranha — a aranha está relacionada com as armadilhas, devemos ter cuidado com as que nos podem armar mas também com aquelas que podemos estender a nós mesmos. No geral, sonhar com aranhas é muito desfavorável. Também significa que vamos ter problemas com a justiça. A aranha representa igualmente o medo da sexualidade. Aranhas grandes e negras: é um sinal de mau agouro; traição e rivalidade; cuidado com mulheres morenas. Aranhas pequenas: sua situação financeira melhorará, com a ajuda de parentes próximos. Ver uma aranha tecer a teia representa uma armadilha preparada pelos inimigos. Devemos ter cuidado com nossos adversários, pois estão nos preparando uma boa! Ver-se preso numa teia deve-se deduzir que certas pessoas espreitam o primeiro erro que se cometa. Se conseguirmos desprender-nos da sua teia, isso significa que nos vamos sair bem dos problemas. Matar a aranha significa libertação de um obstáculo. Comer aranha é presságio de ruína completa. Uma mulher solteira sonhando com uma aranha: será pedida em casamento. Ser picado por uma aranha: infidelidade conjugal.
Arara — Ver uma arara: intriga e inveja, alguma falsidade da parte de amigos, cuidado com certos vizinhos pois poderão complicar a sua vida conjugal. Arara voando: um mal entendido antigo, será desfeito, e tudo voltará ao normal. Maior cuidado com o próprio corpo, a aparência. Moderação na bebida e no jogo. Harmonia no lar e entre os parentes.
Arbitragem — Se eram suas reivindicações ou negócios que estão sob arbitragem, receberá algo que deseja. Se era você o árbitro terá de lançar mão de todo o tato para se livrar de uma situação embaraçosa.
Arbusto — Se os arbustos estavam saudáveis, significa paz de espírito e prosperidade. Se os arbustos estiverem mortos, significa dificuldades em suas relações pessoais.
Arco — Símbolo de energia. Estender o arco é estar preparado para grandes realizações; ter a corda rompida é mau presságio - perda ou separação. Sonhar que luta com um arco, por uma causa justa, quer dizer vitória, honras ou glórias.
Arco-Íris — Símbolo da paz e dos mistérios. Indica surpresa, especialmente se no sonho ele aparece em cores bem nítidas: o amarelo indica enfermidade próxima; o vermelho quer dizer contenda; o verde expressa segurança.
Areia — Sonhar com pouca areia significa fortuna; com muita, falta de imaginação.
Arena — Seja prudente ao recusar negócios ou cargos oferecidos.
Argila — Se você sonhou que estava modelando a argila, significa que fará progressos satisfatórios em relação a suas metas.
Argola — Colocada em uma porta, sugere proteção; duas argolas é sinal de dívidas. Sonhar que arrancou a argola de uma porta significa separação.
Aritmética — Ver números.
Armadilha — Ser alvo de armadilhas: mudança de vida. Prepará-la para alguém: inimizades. Para animais ou pássaros: entrada de dinheiro.
Armário — Sonhar com armário vazio significa que você precisa se controlar para não contrair dividas. Armário cheio significa grandes lucros comerciais. Armário de roupas brancas cheio significa futuro familar feliz. Mas se esse último armário estiver vazio, significa ruputuras na famila.
Armas — Sonhar com armas significa triunfo sobre as adversidades. Estar armado quer dizer posição de destaque: você será respeitado e será bem-sucedido em qualquer situação difícil. Ser desarmado, em luta, significa perdas.
Arquiteto — Êxito num plano difícil.
Arrancar — Perda de prestígio ou insucesso no amor.
Arranhão — Se os arranhões forem sangrentos, advertem contra hostilidade oculta. Se não forem, indicam influencia protetoras. Se você se arranhou, o presságio é de que vai cair dinheiro do céu.
Arrependimento — É sempre sinal de vitória na adversidade, a liberdade conquistada após longo esforço, saída de uma prisão ou de uma situação de dificuldade. Indica alegria, felicidade e bem-estar.
Arrepio — Se você sentiu que se arrepiava é que está prejudicando um relacionamento pelo fato de considerá-lo garantido.
Arrogância — Se encontrou alguém arrogante, terá grandes satisfações de caráter social.
Arroto — Sonho que o adverte para se mais circunspecto em seu comportamento.
Arroz — Sonhar com arroz significa luta pela sobrevivência, ganhar dinheiro com o esforço pessoal, o suor do rosto. Se o arroz está cozido, é sinal de dinheiro.
Arrumar malas — Significa período de espera na via cotidiana.
Arte — Significa melhora nos negócios ou na profissão.
Artéria — Se você tinha as artérias cortadas ou fracas, gozará de honrarias entre os amigos. Veja Veia.
Ártico — Significa que alcançará suas ambições. Veja Neve.
Articulações — Indicam que está perdendo tempo e gastando energia com futilidades.
Artista — Cuidado para não se enganar com as pessoas.
Artrite — Suas doenças são realmente de menor importância.
Árvores — Sonhar com árvores frutíferas indica fartura e abundância; com árvore que tem perfume, sabedoria e generosidade, lealdade e bondade. As árvores sem aroma ou sem frutos indicam ignorância ou avareza, pobreza, perda de dinheiro. Sonhar com as raízes significa ponderação; com o tronco, fortaleza; com as flores, é o amor chegando; com as folhas, emoção; com os frutos, fartura.
Asa — Ter asas: melhora de situação. Ver-se voando: ambição. Voar sem asas: esgotamento nervoso ou sucesso, de curta duração. Ver asas de pássaros: fuja de pessoas pessimistas ou maldosas.
Ascensão — Significa êxito final.
Asfixia — Sonhar que está sendo estrangulado é sinal de perda, de possibilidade de prisão por ato indigno. Pode também significar falsificação de documentos ou estelionato.
Asfixia, sufocação, enforcamento — Sinal de perda, de possibilidade de prisão por ato indigno. Pode também significar falsificação de documentos ou estelionato que será punido com a prisão do que sonha. Se morre, quer dizer perda da fortuna seguindo-se aos eventos. Se ressuscita, quer dizer elevação, reconhecimento público, perdão, dignidades. Se é o próprio que sonha que se enforca, é sinal de grandes aflições.
Ásia — Sonhar com esse continente quer dizer que você terá uma surpresa romântica.
Asilo — Receberá dinheiro inesperado. Estar num asilo: sorte. Outras pessoas num asilo: encontrará objetos perdidos.
Asma — Sonho sem significação, no caso de você sofrer de asma. Quando outra pessoa passar mal, é advertência contra perdas por descuido ou especulações arriscadas.
Asno — Ver uma mula parindo, significa grande prosperidade. Se um asno persegue o sonhador, ele terá que defender-se de calúnias, mas se ele escoiceia, estará em perigo de perder sua situação. Quando ele zurra, ter-se-á decepções amorosas, vergonha na família. Sonhar que compra um asno, anuncia alegria na família. Se estiver pondo carga no asno, bons negócios se avizinham. Se vir o asno já carregado, vai ganhar muito dinheiro. Cair de um asno, significa um fracasso, mas montá-lo mostra que se atingirá o objetivo lentamente, mas de modo seguro. Se vir muitos asnos ao mesmo tempo, está sujeito a ser abandonado pela pessoa amada. Ver um asno morto, prenuncia vida longa. Um asno cinza visto em sonho dá a entrever êxito sentimental. Se for branco, ter-se-á um atraso nos negócios. Negro, deve-se recear a doença de um conhecido. Vermelho, é sinal de que o sonhador será enganado.
Aspargo — Resista à inclinação de ceder à influência alheia.
Aspirador de pó — Prenuncia êxito com o sexo oposto. Se tiver quebrado, deve se abster de misturar o amor e os negócios.
Aspirina — Tenha cuidado especial e não repita confidências que lhe fizeram. Ver Remédio.
Assado — Cortar, servir ou comprar um assado é augúrio de celebração familiar. Um peixe assado é sinal de conciliação.
Assaltante — Diz respeito a problemas do coração e corre perigo de perder a cabeça por causa de pessoa indigna.
Assalto — É preciso que você esteja mais atento às coisas do lar.
Assar no forno — Significa que o futuro lhe reserva uma elevação de status.
Assassinato — Ver um: mudança de residência. Ser o assassino: desavença em família ou injustiça próxima.
Assembléia — Sinal de progresso, êxito, fortuna. Se a assembléia se realiza, a indicação é sempre positiva. Se a assembléia é tumultuada ou evitada por meios violentos, então os presságios são negativos, podendo significar perdas, danos, tanto de ordem moral como material.
Assinar — Assinatura é a confirmação de realização de negócio ou velho sonho.
Assistência — Se recebe assistência de alguém, indica que precisará de ajuda. Se deu assistência a alguém, quer dizer que não precisará de ajuda de ninguém.
Assobio — Se você assobiava, pode ser que você venha a se defrontar com críticas injustas. Se ouviu alguém assobiar, terá de rever ou adiar um plano ou projeto.
Astrologia — Significa mudanças importantes em sua vida.
Astrônomo — Precisará esforçar-se e ter muita paciência para alcançar sua mais alta ambição.
Ataduras — Significa influências favoráveis.
Ataúde — Ver-se dentro de um ataúde quer dizer proteção, aumento de força e conquista de fortuna. O ataúde pode estar ligado também a acontecimentos da vida passada. Em certos casos, significa mudanças de opinião ou de conduta, emprego ou residência.
Ataque — Ver qualquer animal sofrendo um ataque, indica que pode encontrar frustrações em sua carreira.
Atirar — Ver canhão.
Atletismo — Se pratica esse esporte na vida real, significa repetição da realidade. Se não, pode insinuar grande tensão.
Atmosfera — Uma atmosfera clara é sinal de prosperidade e amigos fiéis. Céus nublados advertem contra relações sexuais tempestuosas.
Atoleiro — Sinal de experiência social desagradável. Se escapou do atoleiro, pode contar com auxílio de outras pessoas.
Átomos — Significa quebra de relações de longa data. Se apenas falava sobre o assunto, indica que você terá de economizar por algum tempo.
Atração — Aumento de status social.
Atraso — Significa que você faz promessas sem poder cumprir. Se outras pessoas atrasam, deve economizar para evitar dificuldades financeiras.
Audiência — Receberá presentes.
Auréola — Ver alguém com uma, indica más notícias. Se era você que a usava, presságio de viagem para o exterior.
Aurora — Sonhar com a aurora é sempre um bom presságio: o reencontro na vida, novos caminhos a trilhar com segurança. Significa também iluminação, sabedoria, a certeza de que o que estamos realizando é promissor. Encontrar à luz da aurora algo que se havia perdido quer dizer fortuna.
Austrália — Ponha seus negócios em ordem.
Autógrafo — Presságio de êxito em seu trabalho favorito.
Automação — Terá uma surpresa com a solução de uma série de acontecimentos misteriosos.
Automóvel — Desejo de viagens ou aventuras.
Avareza — Sonhar que comete um ato de avareza ou usura é sempre mau sinal. O ato avaro realizado no sonho, como, por exemplo, ser impelido a gastar um dinheiro mesmo com bons propósitos, mas evitá-lo ou fazê-lo com má vontade, significa que você vai mal em conduta moral, é um hipócrita ou escravo da matéria, e deve corrigir-se. Este sonho significa que você está engendrando uma mentira para tirar proveito dela.
Ave — Sonhar com aves pode ter os mais variados significados: se a ave é branca, é de bom agouro e quer dizer boa notícia; aves negras, nos sonhos, indicam morte de parentes.
Aveia — Se a viu na colheita, indica lucros financeiros. Se ainda está verde, passará por um período de aborrecimento.
Avelãs — Viagem atribulada.
Avental — Indício de ganho ou mudança material para melhor.
Aventura — Poderá ser enganado e brigará em breve com a pessoa de quem está gostando. Insegurança em relação ao seu ambiente ou a uma pessoa.
Aversão — Superará seus problemas.
Avestruz — Sonhar com avestruz é vida longa para quem sonha; ver um ovo de avestruz significa que arranjará emprego; plumas de avestruz indicam dinheiro.
Aviador — Deve voar muito alto socialmente.
Avião — Receberá notícia de parente ou amigo distante. Avião caindo: medo de acidente ou más notícias.
Avisos — Representa ambições ou desejos protelados.
Avó, avô — Sinal de proteção, desde que você sinta no olhar ou gesto dela (e) um certo afeto. Herança próxima.
Azedo — Corre perigo de sacrificar sua própria felicidade pelo êxito material.
Azeite — Em geral o azeite significa sabedoria, iluminação, paz espiritual. Solução inteligente de grandes problemas. Ser untado com azeite indica cura de uma enfermidade. Sonhar com azeite quer dizer também ganhar muito dinheiro.
Azeitonas — Ganhos ou gravidez próxima.
Azia — Deve cortar as despesas com os prazeres da vida em lugares poucos recomendáveis.`,
    'B': `Baba — Sonhar com baba pode significar falta de recursos financeiros, mas também pode ser um alerta para que evite excessos ou desperdícios.
Babar — Se você bancou o bebê em seu sonho, terá a oportunidade de extraordinário prazer sexual.
Babuíno — No geral, representa sorte. Se é solteiro, não tardará a fazer um casamento feliz. Se não é, pode melhorar de status. Se a sua maior preocupação são os negócios, então terá sorte em tudo o que fizer.
Bacia — Se a bacia estava cheia, espere brigas de família e decepções amorosas. Se estava vazia ou estragada, êxito.
Bagagem — Bagagem pesada: perda de dinheiro. Leve: receberá dinheiro atrasado. Perder a bagagem: brigas em família. Parentes com bagagem: cautela comercial.
Bagos de uva — Ver Uva.
Baia — Ver Cavalo.
Baile — O sonho com baile tem duplo sentido - pode indicar infortúnio, se seu par é alguém desconhecido ou significar alegria, prazeres, prosperidade, se você está dançando em sua casa. Um baile de confraternização, é sinal de vitórias.
Baile — O sonho com baile tem duplo sentido, podendo indicar infortúnio se quem sonha se encontrava dançando com pessoa desconhecida. Pode também indicar alegria, prazeres, prosperidade. Um baile de confraternização, por acontecimento meritório, é indicação de vitórias e conquistas.
Bainha de roupa — Ver Roupa.
Balde — Tirar água de um poço com um balde para servir alguém, matar a sede de gente ou de animais, regar plantas é sinal de vida altruísta, prática do bem. Mas se a pessoa usa a água somente para si, é sinal de egoísmo. A mulher que sonhou que regava um formoso jardim, com certeza tem o seu amor correspondido. Tirar água de um poço com um balde e passá-la para uma caixa de água de propriedade da pessoa que sonhou, é sinal de atividade ilícita ou egoísta.
Baleia — a baleia representa uma grande força da natureza. Terá energia redobrada para enfrentar a luta, os problemas da vida. Tenha força e confiança no futuro. A baleia presente no sonho revela que uma página de sua vida vai ser virada, e você vai poder recomeçar com novas bases, bases sãs e boas. Deve fixar novos objectivos em sua vida e ter um moral de ferro. Uma nova motivação vai habitar você, e estará de novo pronto/a para conquistar o mundo! Assim ver uma baleia em seu sonho é de bom augúrio, anuncia que bons tempos estão chegando. Poderá receber brevemente uma ajuda inesperada. Nadar com a baleia: ajuda de uma pessoa bem posicionada. Indica sucesso para artistas e intelectuais. Mas se você estiver apenas observando a baleia, você tem uma inimizade secreta…
Banana — Banana é sempre sinal de dinheiro para o que sonha. Pode significar também um símbolo fálico, força sexual contida, ejaculação noturna para o homem, desejo sexual para a mulher. Erotismo em geral. Se um comerciante sonhar que está comendo banana, ou mesmo vê-la, é sinal de prosperidade nos negócios.
Banana — Sonhar que está comendo banana, ou simplesmente vê-la, é sinal de prosperidade nos negócios e de dinheiro. É símbolo também de desejo sexual.
Banco — Banco vazio indica perdas. Se sonhou com um funcionário em um caixa de banco é aviso contra descuidos em assuntos comerciais. Se você estiver depositando ou recebendo dinheiro, pode esperar sorte nos negócios.
Bandeira — A bandeira é símbolo da autoridade. A cor da bandeira é importante na interpretação do sonho; se é branca, indica vida de solteiro; se é amarela, você alcançará fama intelectual; se vermelha, indica vitória depois de muitas lutas; se é verde, viagem próxima.
Bandeira — A cor da bandeira é importante na interpretação do sonho. Se é branca, indica que o que sonha, se solteiro, continuará solteiro. Se é amarela, terá sabedoria, alcançará fama intelectual ou passará nos exames. Se vermelha, indica vitória depois de muitas lutas. Se a bandeira é verde, viagem próxima. Se azul, indica bons propósitos e realização altruísta.
Bandeja — Sonhar com bandeja significa desejo de proteção, aflições por que passa o que sonha. A mulher sonhou que carregava uma bandeja está ansiosa por marido. O homem, na mesma situação, busca a mulher honrada para casar. A presença da bandeja no sonho pode indicar o alívio dos sofrimentos.
Bandido — Se você foi vitima de um bandido, o caso é de má digestão. Se foi testemunho de roubo, é provável que esteja formando planos de ação que talvez o atrapalhem, portanto, desista deles.
Bandolim — Ver Música.
Banheira — Banheira vazia é sinal de que tomará decisões ou de que agirá motivado pela ira. Banheira cheia de água é sinal de que se deve rever o plano favorito.
Banho — O banho, no sonho, significa, para a mulher, desejos carnais não satisfeitos, adultério.
Banho — Traz sempre recordações amorais, emergindo da alma do que sonha: desejos carnais não satisfeitos, vontade da mulher ter relacionamento sexual com outro homem que não o marido. No homem é um atentado ao decoro de uma mulher, sedução. Uma das indicações do banho em sonho é o desejo de se livrar de uma aflição ou prejuízo.
Banimento — O sonho de ser forçado a deixar seu próprio país, sua casa ou seus entes queridos promete grande prosperidade ao sonhador.
Banjo — Ver Música.
Banquete — O banquete é sempre o retrato fiel do relacionamento do que sonha com as pessoas de seu ambiente. Significa em princípio o pagamento justo pelo prejuízo causado a alguém.
Baque — Uma surpresa sem conseqüências, mas agradável.
Bar — Você perde seu tempo com coisas sem importância.
Baralho — Jogar: alguém lhe fará uma revelação totalmente inesperada. O sonho com baralho indica que você deve tentar a sorte.
Barata — Sonhar com baratas representa sua própria necessidade de renovar, limpar e rejuvenescer seu ser psicológico, emocional ou espiritual. Deveria avaliar os aspectos mais importantes de sua vida. Também costuma interpretar-se a presença de obstáculos ou problemas. Nossa atitude e atividade no sonho é importante. Este sonho não representa bom agouro, pois geralmente mostra o lado pecaminoso da pessoa. Pessoas á sua volta dizem mal de você. Se matamos ou combatemos às baratas os obstáculos serão superados. Se não fizermos nada, significa uma falta de consideração e entendimento para pessoas próximas. Apenas ver uma barata: dificuldade em viagem.
Barba — Sonhar com barba é sempre sinal de prosperidade, riqueza, bens materiais. Mas se a barba é grande demais, significa aflições e maus projetos que não se cumprirão. Barba bem escura, preta: riqueza, prosperidade. Barba amarela sugere enfermidade e aflições. Se é criança que sonha com a barba, quer dizer morte de parente. Adolescente, independência. Mulher, significa desejo de marido. Sonhar com barba branca significa nobreza, altas aspirações. Barba cheia é riqueza e barba rala é pobreza. O ato de tirar a barba sugere ato altruísta. Mas se a barba lhe é tirada por outra pessoa, indica herança.
Barbante — Sonhar com pedacinhos de barbante significa que você pode estar sofrendo alguma forma de repressão sexual ou sentindo algum medo reprimido.
Bárbaro — Envolver-se em sonhos com bárbaros é bom presságio, mas só no caso de você não ter sentido medo. Se eles te perseguiram ou capturaram é sinal de reveses comerciais.
Barco — Momento difícil de passar. Atravessar um rio de barco: alegria e prosperidade se o tempo estiver bonito. Barco atracado: entrada de dinheiro. Em alto mar: precaução. O barco pode indicar mudança no modo de viver.
Barômetro — Bom tempo para os negócios.
Barraca — Estará protegido de diversas dificuldades.
Barragem — Se a barragem está alta, deve esperar um pouco antes de concretizar planos. Se a barragem estiver alta, reatará com um antigo relacionamento.
Barreira — Ver Parede.
Barriga — Sua própria barriga: saúde. Sentir dores: perturbações em negócios. Barriga inchada ou grande: sorte aumentada. Barriga de gravidez:amadurecimento. Ver barriga de outra pessoa: intrigas.
Barril — Barril em pé, cheio e em boas condições significa segurança financeira. Barril deitado e rolado deve tomar medidas para proteger o próprio emprego.
Barro — Barro puro e virgem é sinal de perigo de vida, enfermidade. Barro preparado para a construção, argamassa, indica firmeza, conduta certa, segurança.
Barro — Tem duplo sentido o sonho com barro. Barro puro e virgem é sinal de perigo de vida, enfermidade. Barro preparado para a construção, argamassa, indica pelo contrário, firmeza, conduta certa, segurança.
Barulho — Perturbações e obstáculos.
Bastão — Símbolo duplo. Sonhar com bastão com idéia de desejo de ataque sugere homem autoritário, a autoridade, a honra, o poder. Sonhar que empunha um bastão significa que encontrará a proteção de pessoa de grande hierarquia. Se está amparado por um bastão, é dificuldade ou perda de poder, prestígio ou dinheiro. Ver-se em sonho com um bastão quebrado indica perda de posição, emprego ou fortuna.
Batalha — Pode se envolver em graves discórdias. Se estava do lado vencedor, é presságio feliz para seus atuais interesses amorosos.
Batata — Se você comeu batata em sonho, significa segurança e serenidade. Se sonhou que desenterrava batata, cozinhava ou plantava, quer dizer sorte.
Bate-boca — Sonho em que você ouve ou se mete em um bate-boca mostra que você tem tendência em deixar as outras pessoas influenciarem em suas decisões. Confie em você mesmo.
Bater — Bater em alguém: embaraços. Bater em animal ou objetos: revolta, insatisfação. Bater com o carro: intrigas.
Batida — De automóvel: seja mais prudente em todos os setores, pois corre o risco de acidente, seja de carro mesmo, acidente comercial, financeiro ou amoroso.
Batismo — Assistir a um batizado: sorte no jogo durante 8 dias. Ser batizado: dificuldades superadas.
Batom — Usar batom: você está cercado por amizades falsas. Outras pessoas usando batom: traição profissional. Comprar batom: frivolidade. Homem com batom nos lábios: problema conjugal.
Baú — O baú é indicação da casa, da família, da esposa do que sonha. Se é pobre quem sonha com o baú, quer dizer que terá dinheiro e vai viajar. Se solteiro, vai casar brevemente.
Baunilha — Se sentiu o cheiro ou gosto de baunilha em sonho, pode contar com um convite gratificante para logo.
Bazar — Indica alegria.
Bêbado — Fuja das más companhias. Mude seus atos e vencerá.
Bebê — Felicidade. Ser um bebê: você é amado loucamente.
Beber — Sonhar que está bebendo água limpa e cristalina significa desejo místico e profundo de aumentar a cultura. Também indica desejo altruísta de ajudar a humanidade. A água é símbolo da alma e quem em sonho bebe água, terá fortuna espiritual.
Beca — Sonhar com beca acadêmica significa realização de ordem inferior e pior que a esperada.
Beija-flor — Êxito rápido em sua vida. Ver um beija-flor em seu sonho sugere que suas idéias e conceitos aparentemente pequenos podem possuir grande potencial e poder. Ver muitos beija-flor, significa que seus negócios vão ser bem sucedidos. Se sonhar que é dono de um beija-flor, então anuncia-se uma viagem a um país.
Beijo — Beijar o patrão ou superior hierárquico indica tomar-lhe o lugar. Beijar a pessoa amada é sinal de dinheiro chegando. Beijar uma criança indica amizades. Beijar entre os olhos, matrimônio próximo. Beijar um morto conhecido indica dinheiro a chegar. Se o morto é desconhecido, o dinheiro virá de onde não se sabe. Beijar um juiz é indicação de vitória sobre problemas. Beijar uma mulher quer dizer visita ou surpresa. Ser beijado por Deus indica que qualquer pedido feito será atendido.
Beldade — Trapalhadas em seus negócios familiares.
Beleza — Ver coisas bonitas: espírito nobre e elevado. Ver pessoas bonitas: amor justificado. Ver-se bonito: sucesso no amor.
Benção — Se a benção aconteceu em um igreja, o sinal é de alivio de encargos. Se a benção foi feita por você, terá que lutar para superar obstáculos.
Benefícios — Se você recebeu benefícios, cuide-se para possíveis problemas. Mas se você era o benfeitor, terá sorte em seus atuais negócios.
Benzer — Benzer alguém: saúde delicada para esta pessoa. Ser benzido: lucros.
Berço — Se estiver vazio: desgostos passageiros. Com um bebê: discussões em família. Com dois ou muitos bebês: espere gravidez em família. Se o quarto estiver escuro é sinal de problemas futuros.
Berimbau — Se você tocou um berimbau, prepare-se para viagens ou visitas de pessoas estrangeiras. Se você apenas viu um berimbau em sonho, significa boas noticias.
Besouro — sonhar com besouro é sinal de prosperidade, fartura, sucesso e boa sorte. Possibilidade de negócios, promoção no emprego ou dinheiro inesperado. Chances de sorte no jogo por dois dias. Uma notícia agradável surgirá. Porém, você é cercado(a) por pessoas de pouca capacidade, e isso pode lhe trazer contra-tempo ou dificuldades. Se vir muitos besouros, prenuncio de brigas com amigos.
Beterraba — Se viu beterrabas plantadas ou colhidas, é sinal de prosperidade. Se você as comeu, sinal de felicidade no amor.
Bexiga — Faça um exame médico.
Bezerro — No geral, sonhar com bezerro é sinal de abundância (o mesmo que sonhar com gado). Muita sorte no jogo e nos amores, surpresas agradáveis. Se sonhar com o bezerro junto da vaca, sendo amamentado: alegria no ar. Se o bezerro estiver desgarrado: problemas no lar, desunião, discussão ou briga entre parentes. Se sonha que está a comprar um bezerro: você se apaixonará loucamente. Se uma pessoa casada sonhar com um bezerro, sugere que seu casamento duraré para sempre.
Bíblia — Ler a Bíblia: logo surgirão problemas de família. Outro lendo a Bíblia: felicidade.
Biblioteca — Faça atividades artísticas e criativas.
Bichos — Furiosos: será atacado(a), mas triunfará. Calmos: seus desejos serão atendidos.
Bicicleta — Passeios agradáveis.
Bife — Se o bife estiver sangrento e cru, seja mais reservado quanto a negócios particulares. Se não quis comer um bife, significa que vai precisar de ajuda de um amigo. Se comeu o bife e gostou, os negócios vão melhorar. Sonhar que frita um bife significa aumento da vida social. Comer um bife significa que os rendimentos vão melhorar.
Bifurcação — Você não tardará a se defrontar com uma decisão importante.
Bigamia — Cometer bigamia: felicidade amorosa. Ser bígamo: boa vida conjugal. Não ser bígamo: muito dinheiro.
Bigodes — Sonhar com bigodes tem significado duplo. Aparar os bigodes com cuidado, de forma harmônica, é sempre de bom augúrio e indica fortuna. Mas se os bigodes têm forma desarmônica ou crescem desajustados, é indicação de vícios e aflições. Abundância de bigodes pode significar derrota.
Bigorna — Sorte.
Bilhar — Sonhar com um jogo de bilhar, significa brigas e discórdias em família.
Bilhete — Bons tempos o esperam. Receber um bilhete: alegrias no amor. Mandar um bilhete: evite brigas. Bilhete de loteria: sorte no jogo.
Binóculo — Você pode estar prestes a ter que defender a sua reputação.
Biombo — Quer dizer que você está ocultando algo errado ou prejudicando alguém. Indica também tradição ou adultério.
Biombo — Você deseja esconder ou encobrir alguma coisa.
Biscoito — Sonhar com biscoitos significa viagem. Então, é melhor se preparar para uma viagem inesperada.
Bispo — Más notícias.
Bloco — Faça economias.
Bobo — Se no sonho o faziam de bobo, pode contar com alegres experiências e novas e divertidas amizades.
Boca — A boca é o símbolo e a chave de todas as preocupações humanas. Significa o lar, a casa e tudo o que lá existe. Tudo que sai da boca, da saliva às palavras, é interpretado como o que sai da casa. Tudo que entra na boca, como água e alimento, representa o que entra na casa. Se você come alimentos sadios e de boa aparência, logo estará entrando dentro de sua casa a fortuna. Se bebe água cristalina, entrará cultura em forma de boas obras e livros. Mas se durante o sonho pronuncia palavras ásperas e duras, de sua casa sairá a fortuna e terá perdas.
Bocejo — Pare de pensar em coisas negativas, elas o impedem de progredir.
Bochecha — Sua vida sentimental melhorará.
Bode — Ver um ou vários bodes em seu sonho ou possuir muitos bodes, anuncia fartura e riqueza. Ver os bodes lutando: brevemente estará sofrendo. Guardar bodes e cabras fechados: você tem perto de si um falso amigo. Sonhar que foi atingido por um bode: você tem muitos rivais. Matar um bode prenuncia felicidade. Se no sonho você se vir como um bode, você realizará um sonho.
Bofetada — Levar uma bofetada: más companhias. Dar uma bofetada: êxito no relacionamento amoroso. Pessoa se esbofeteando: bons empreendimentos.
Boi — este animal é sinal de resistência e segurança, nas diversas ações. Se o boi estiver no pasto, é um feliz presságio: progredirá rapidamente em sua posição actual. Se os bois estiverem pastando tranquilamente, vá com cautela nas especulações. Ver bois gordos: segurança, alegria no lar, sorte aumentada. Vê-los magros: contrariedades, augúrio de miséria e pobreza, sorte diminuída. Se o boi estiver dormindo: dificuldades num futuro próximo, perda de amigos. Se o boi estiver mugindo ou furioso: discussão conjugal. Ver boi morto: seus inimigos não conseguirão vencê-lo(a). Ver os bois correndo, anuncia problemas causados por inimigos. Se o animal for brando: felicidade completa, muitas alegrias. Ver bois puxando uma carroça, prenuncia sorte no amor. Se sonhar que compra bois, sugere que terá riqueza. Consoante a cor do boi, varias interpretações são a combinar. Boi castanho: boas notícias. Boi preto: alguma tristeza. Boi malhado: sorte nos negócios.
Bola — Bola de jogo: indica preocupações, jogo, disputas, trocas que podem estar relacionadas com o bem ou o mal. Bola colorida ou branca e limpa: vencerá as disputas. Bola escura, suja ou furada: perdas.
Boliche — Presságio feliz.
Bolinha de gude — Ressurgimento de um caso de amor do passado ou a renovação de uma amizade preciosa.
Bolo — Prossiga com seus planos em segredo. Bolo feio é sinal de obstáculos.
Bolsa — Bolsa vazia: é mau presságio. Bolsa com dinheiro: sabedoria, conhecimento, riqueza moral. Bolsa com o conteúdo à vista: segredos desvendados e perda de dinheiro.
Bolsa Bolsa vazia é mau presságio. Se contém dinheiro, significa sabedoria, conhecimento, riqueza moral. Se está aberta ou rasgada indica perda de dinheiro.
Bolso — Bolso vazio significa que terá surpresas e ficará enfadado. Se tiver algo dentro do bolso, indica que saberá se desembaraçar com facilidade de um assunto pendente importante. Se descobre um buraco no bolso, dá a entender que está triste.
Bomba — Uma bomba: notícias desagradáveis. Ser ferido por uma bomba: contratempos em viagem.
Bombeiro — Ver somente o bombeiro: dificuldades superadas. Vê-lo apagando fogo: passará por crise financeira. Se ele cair nas chamas: intrigas. Sonhar que se é bombeiro sem o ser na realidade: você esconde alguma coisa importante.
Bombom — Representa uma ameaça para seu modo de vida.
Boné — Significa que suas preocupações irão desaparecer e seus desgostos serão apenas temporários.
Boneca — Fortuna e alegria.
Borboleta — a borboleta é símbolo de inconstância e de leveza. Teremos momentos dominados pela inconstância em tudo, o que pode prejudicar os projectos que temos. Os sonhos nos quais entram as borboletas, são de interpretação cuidadosa, pois inúmeros são os seus significados. Assim: Se uma moça sonhar com borboleta, prenuncia que será feliz no casamento. Uma borboleta pousada sobre uma flor: o sonhador terá sorte no jogo durante os próximos dias. Uma borboleta a voar de flor em flor: é sinal de grande prosperidade e realização material. Se a borboleta estiver apenas a voar (sem flor por perto): vão surgir viagens que trarão, por esse motivo, a separação dos apaixonados. Se você estiver a perseguir uma borboleta: você está rodeado/a por más influências, más energias. Cuidado com quem se relaciona, está cercado por influencias nefastas. Se você conseguir apanhar a borboleta, a coisa fica pior ainda: a infidelidade anda no ar. No entanto, se você matar a pobrezinha, receberá um presente… Se a borboleta estiver dentro da casa: você vai passar por uma fase em que terá falta de espaço de manobra, encontrará grande dificuldade.
Bordado — Fazer um bordado indica felicidade e satisfação pessoal. Se outros fazem um bordado é advertência contra uma posição oculta e insidiosa em nosso círculo mais íntimo de amizades.
Bordel — Homem ou mulher que sonha ter visitado um bordel pode contar com melhora nos negócios domésticos.
Borracha — Prenuncia o fim de preocupações.
Bosque — Confiança no futuro, satisfação íntima. O bosque pode nos avisar sobre perigo no lado erótico e sexual.
Bota — Se for nova e lustrosa indica promoção e segurança financeira. Se a bota for surrada é um aviso para que você dê mais atenção a seus negócios pessoais.
Botões — Se os botões eram brilhantes você deve tomar medidas para livrar-se de uma inquietante situação emocional. Se perdeu um botão, é sinal de que deve tratar de cercear suas extravagâncias.
Boxe — Indica cuidado para não repetir as confidências que lhe fizeram.
Bracelete — Se perdeu ou quebrou um bracelete, prepare-se para uma decepção amorosa. Caso contrário, terá boas notícias.
Braço — Vaidade, trabalho recompensado.
Branco — Veja Cores.
Brasa — Sonhar com brasa indica desejo ardente de conhecimento, vontade de progredir, especialmente no sentido espiritual. Significa também a conquista próxima de um ideal importante.
Brasas — Entrada inesperada de dinheiro.
Brejo — Evite envolvimento com negócios de parente e amigos.
Brigas — Desavenças.
Brincar — Indica êxito em seus negócios pessoais e no amor.
Brincos — Brincos nas orelhas da esposa:fortuna. Se a pessoa carrega o brinco: sinal de vida fácil e riqueza. Mulher sonhar com brincos: simbolizam o homem de sua vida.
Brincos — Ver em sonho brincos nas orelhas da esposa, prenuncia fortuna. Se é você quem usa os brincos, é sinal de vida fácil e riqueza.
Brinquedos — Pequenos prazeres e aparências enganadoras.
Broca — Quanto mais forte a broca, mais urgente seria evitar perda de tempo e de energia em atividades sem objetivo.
Bronquite — Prenuncia obstáculos.
Bruxa — Medo excessivo de certas pessoas.
Búfalo — O búfalo é símbolo de força e energia. Se o búfalo for escuro: terá determinação para vencer os problemas. Se for branco: é um sonho de excelente augurio, pois tras felicidade e alegria. Para o homem, indica um chefe inovador, majestoso, valente, que não teme nada. Se uma mulher sonha que ele tem chifres: significa que se casará com um grande personagem ou será elevada um alto cargo. Ver um búfalo utilizado para a lavoura: mesquinhez. Possuir um rebanho de búfalos significa que terá a seu serviço homens corpulentos.
Bumerangue — É um aviso para pôr-se em guarda contra sócios desonestos. Se o objeto voltou para você, espere mudança de residência.
Buquê — Um buquê: sorte nos negócios. Dar um buquê: relação amorosa constante. Receber um buquê: muito prazer na vida. Jogar um buquê: separação.
Buraco — Poderá tomar decisão impensada. Sair de um buraco é sinal de sucesso para breve.
Burro — este animal representa o nosso corpo, como suporte vivo das actividades da nossa existência. Este sonho tem vários significados, assim: Ver um burro gordo e carregado, augura êxito, felicidade e ganhos económicos, enquanto que, se for magro, quer dizer o contrario. Quando vemos o burro a cavalgar, podemos esperar boas notícias. Ver o burro caído ou moribundo: augura o fracasso de nossas iniciativas. Ver o burro correndo sozinho: más noticias. Ouvir o burro a zurrar: prediz que sofremos uma afronta. Burro puxando carroça: visita de parente distante. Ver nascer um burro: pressagia prosperidade e abundancia. Comprar um burro é bom augurio, se o vendermos é mau augurio. Atendendo á cor do burro, mais uns significados são possiveis, e deverão ser conjugados com o restante sonho. Assim, se o burro for preto, sinal de rixa ou briga, se o burro for marrom, é sinal de aborrecimentos á vista, se ele for branco, anuncia a entrada de muito dinheiro.
Bússola — Indica que você vai entrar numa fase de transtornos domésticos e nos negócios.
Busto — Indica sorte com dinheiro.
Buzina — Ouvir uma buzina: notícias inesperadas. Soprar uma buzina: briga com pessoa amiga. Pessoas tocando buzina de carro: sorte nas finanças.`,
    'C': `Cabaça — Prediz bons companheiros.
Cabana — Quanto mais humilde a cabana, mais assegurado está o seu futuro.
Cabeça — Se a pessoa sonha que tem a cabeça erguida, voltada para frente, confiante, é sinal de vitória nos próximos dias. Ter a cabeça maior do que o normal é bom presságio, fortuna, progresso. Se lhe aparece menor, é sinal de perigo, perda de prestígio ou da fortuna.
Cabelos — Ver uma cabeleira comprida pressagia vida longa. Se fez tranças com os cabelos significa dívidas. Se a mulher sonha que está com os cabelos revoltos ou soltos, sinal de fuga do marido.
Cabra — desde a antiguidade, o macho caprino representa a potência sexual. Ver uma cabra em liberdade, sugere liberdade, agilidade e capricho. Ver uma cabra doméstica, sugere calma e tranquilidade. A cabra pressagia que podemos conseguir um certo êxito nos negócios sempre que usemos de prudência. Ver uma ou mais cabras: aumento de seus rendimentos, que pode ser por herança ou comissão de venda. Ver a cabra pastando: problemas digestivos por excesso ou abuso de alimentação; procure fazer uma dieta. Comprar uma cabra: cuidado com invejosos. Vender uma cabra: noivado ou casamento.
Cabresto — Símbolo de obstáculos. Se passou em volta do pescoço de um cavalo, fique certo de que superará as forças que parecem trabalhar contra você.
Cabrito — Sonhar que comeu carne de cabrito é bom sinal. Indica fortuna, dinheiro. Se uma mulher sonha com um cabrito encontrando-se grávida: simboliza um bom parto.
Caçador — Sonhar com o caçador ou que está caçando, a indicação dependerá sempre de como se efetua a caçada e do estado do caçador. Se consegue aprisionar a caça, denota homem valente e que vencerá sobre os inimigos, adversários, ou terá seus desejos realizados. Se mata a caça é sinal de homem perverso, que deseja o mal a alguma pessoa. Cuidado: você poderá ser ferido ou magoado por alguém. Se caça feras ou animais selvagens de grande porte, significa progresso, vitória e abastança. Se caça aves ou pequenos animais, é sinal de traição ou intenções pouco honestas.
Caçar — Caçar com amigos: grandes sonhos. Caçar sozinho: prejuízos. Caçar animais: vencerá dificuldades.
Cachecol — Prenúncio de um feliz caso de amor.
Cachimbo — Fumar um cachimbo significa tranqüilidade passageira. Quebrar o cachimbo: aborrecimento. Vê-lo é sinal de fartura rápida.
Cachorro — Sonhos com cachorros não são muito favoráveis. Se um cachorro de outra pessoa, manifesta alegria, balançando o rabo, anuncia fraudes, que vigaristas tramam. Se late ou morde, é sinal de adversidade para quem sonha, alguém nos trairá. Cachorros brancos, predizem ataques de frente; os negros, agem de surpresa. Um cão negro, também pode representar a presença de um espírito maligno, tentando o sonhador. A cadela representa uma mulher má, um cão latindo entre as pernas de um sonhador faz prever contendas com pessoas inescrupulosas. Um cachorro magro, é sinal de que um de nossos parentes está precisando de nós. Cão raivoso é sinal de que haverá uma desgraça a menos que se consiga matar o animal antes do fim do sono. Ver um cachorro: amigo fiel o/a auxiliará em sua vida financeira. Ser atacado por um: traição de falsos amigos; intrigas na família. Ver um cachorro latindo: novidades no campo sentimental. Se testemunha uma luta entre cães, pode ser chamado a servir de intermediário entre disputas de dois conhecidos seus, o que até o poderá colocar numa posição desconfortável. Se o cão é feroz, mostra os dentes ou chega mesmo a atacar, significa que tem problemas com pessoas das suas relações, problemas que talvez não queira reconhecer que existem. Aguardam-se dificuldades devido a estas situações, que se irão agravar nos tempos próximos. Cães de cor branca ou clara significam que estes problemas lhe chegarão de forma clara e directa; cães de cor escura ou pretos significam que será apanhado de surpresa. Se chega a ser atacado, significa traição de alguém que considera amigo fiel. Se o cachorro tem uma atitude amistosa para com você espere alegrias. Se estiver no seu encalço: discussões. Se levar uma mordida: traição.
Cachorro-quente — Ver Salsicha.
Cadáver — Satisfação de desejo oculto.
Cadeado — Ver Chave.
Cadeia — Pode perder uma grande amizade. Estar preso numa cadeia: você não está sendo compreendido.
Cadeira — É sinal de que receberá notícias que não esperava. Cadeira de balanço indica lucros inesperados provenientes de esforços de outras pessoas.
Cadernos — Revela preocupações em ordenar os negócios, que poderão ir bem ou mal, conforme o estado dos cadernos.
Cadernos — Sonhar com cadernos revela preocupações em ordenar os negócios, que poderão ir bem ou mal, conforme o estado dos cadernos oníricos. Indica a preocupação de quem sonha com os afazeres diários ou com a luta pela sobrevivência.
Café — Sucesso em seus empreendimentos. Audácia ou intriga e vícios.
Café da manhã — Cuide-se contra a inquietação e você pode alcançar seus objetivos com paciência.
Cãibras — Ter: ímpetos negativos. Outras pessoas com cãibras: preocupação profissional.
Cair — Cuidado com decisões rápidas demais. Cair de um telhado, avião ou montanha: seus planos podem falhar. Num poço: desespero.
Cair — Descer de nível em geral significa “queda”, no sentido de perda. Entretanto, quando em sonho se desce uma montanha, após tê-la escalado, há indicação de vitória, conquista realizada. Cair de uma escada, de um despenhadeiro: presságio.
Caixa — Ter uma caixa: terminará projeto. Abrir uma caixa: viagem prolongada. Uma caixa vazia: os planos serão desfeitos.
Caixão, defunto — Vazio: perdas financeiras. Com alguém: satisfação de desejo oculto.
Calafrio — Você ficará satisfeito com o curso de seus negócios.
Calça — Ver Roupa.
Calcanhar — Se estiver machucado indica exploração por amigos inescrupulosos.
Caldo — Seus negócios vão prosperar.
Calendário — Redução gradual de problemas.
Cálice — Ligação de prenúncio, de sofrimento, perdas ou sacrifícios.
Cálice — O cálice lembra o vaso sagrado que, na missa, é símbolo do sacrifício. Dessa forma, sonhar com cálice significa sofrimento e perdas.
Calma — Pode se preparar para atividades intensas. É presságio também de mau tempo para sua família ou casos de amor.
Calor — Sonhar, no inverno, que se tem calor, é sinal de fartura. Mas se o sonho ocorre no verão, os presságios são de penúria.
Calvície — Sonhar com a calvície de alguém é sinal de dinheiro ou de presságio para essa pessoa. Se a pessoa sonha que ela própria está calva, cuidado com o dinheiro.
Calvície — Sonhar com a calvície de alguém é sinal de dinheiro.
Cama — Leito nupcial: sinal de felicidade do cônjuge. Se a cama é bem ornamentada indica elevação social. Se é pobre, sem colchão ou palha, é indicação de penúria ou pobreza. Cama de madeira é de bom augúrio.
Cama — Se é oleito nupcial, sinal de felicidade; se a cama é bem ornamentada, indica elevação social; se é pobre, sem colchão ou de palha, significa penúria ou pobreza. Cama de madeira é bom augúrio.
Camaleão — o camaleão é o símbolo da inconstância e da dissimulação, traduz uma atitude equivoca, seja do próprio sonhador, seja das pessoas á sua volta. A presença de camaleões nos sonhos significa a vinda de doenças e de novos desenvolvimentos. A prudência impõe-se, tenha cuidado com estranhos. Cuidado com falsos amigos, que a todo momento mudam de face, de intenções. Problemas com advogado traiçoeiro e desonesto. Cuidado com documentos.
Camarão — Cuidado com traições. Cuidado com mulheres fáceis, não deve confiar em paixões conquistadas sem muito esforço. As coisas podem se complicar por causa de parentes e vizinhos.
Camelo — Na generalidade, sonhar com camelo indica grande prosperidade nos negócios, promoções no trabalho, aumento de salário. Significa também alimentação farta e ótima saúde. Além de ser um bom palpite para a lotaria e o jogo; indica que você terá muita força e persistência, para enfrentar e resolver qualquer tipo de problema que se apresente. Ver um camelo: aquisição de novos bens materiais, que Ihe trarão grande satisfação pessoal. Dirigir um camelo: sucesso em viagens de passeio e de negócios. Comprar: triunfo certo em todos setores. Se ele estiver correndo é sinal de regresso de pessoa indesejável. Um camelo morto, indica doença ou falecimento na família.
Caminhão — Estar em um caminhão: corrija seus modos no amor. Um caminhão na estrada: casamento. Amigos num caminhão: acontecimento importante.
Caminho — Seguir a passos ligeiros por um caminho aberto indica vitória sobre os adversários e conquista de alta posição na sociedade. Se o caminho é tortuoso ou difícil, é sinal de muitas dificuldades.
Camisa — Camisa de mangas compridas denota abundância; de mangas curtas ou sem mangas significa modéstia, pobreza, mas valor moral. Sonhar com camisa manchada, ou suja, indica perda de prestígio, penúria material ou moral; camisa amarela sugere saúde ruim; camisa azul não é de bom augúrio.
Camisa — Se o homem sonhar que a camisa que veste está rasgada é sinal de separação ou rompimento no plano sentimental. Camisa de mangas compridas denota abastança. De mangas curtas ou sem mangas significa modéstia, pobreza, mas valor moral. Sonhar com uma camisa manchada, ou suja, indica perda de prestígio, penúria material ou moral. Se sonha com uma camisa branca, é sinal de bons propósitos. Se vermelha, indica força de vontade para vencer os obstáculos. Camisa amarela sugere enfermidades que se aproximam. Camisa azul não é de bom augúrio.
Campeão — Ser um campeão: bons ganhos financeiros. Vários campeões: controle mais as atitudes pessoais.
Campo — Significa desilusão, abandono, desventuras, esperanças ou saudade da natureza e da vida simples.
Camundongos — Eles anunciam a existência de uma dor secreta. Sonhar com um camundongo: deverá cuidar melhor de sua moral. Ver um só camundongo num sonho: indica, ao homem, a influência exercida sobre ele por uma mulher (boa ou má), conforme seja bom ou mau o animal. Ver camundongos apanhados numa ratoeira, anuncia calunias acerca de sua pessoa. Se o camundongo for branco: alguma boa notícia a caminho, visita de parente distante, êxito nos amores. Se for escuro: alguém planeja uma traição, um falso amigo logo será desmascarado, tristeza nos amores.
Cana-de-Açúcar — Sonhar que plantou um canavial indica progresso conseguido através de muito trabalho e esforço pessoal. Ver uma cana-de-açúcar folhada que dizer dinheiro. Se desfolhada, indica liberdade, fuga, para um prisioneiro, ou saúde para um enfermo. Apoiar-se em uma cana simboliza desejo de proteção.
Canal — Ver um canal de água limpa e corrente indica sempre fortuna e abundância. Cavar um canal significa fortuna próxima. Cortar ou atravessar um canal denota perdas e prejuízos. Um canal sem água é indicação de pobreza.
Canário — Sonhar com canário indica geralmente a realização de um desejo secreto ligado ao amor. Ver um canário: carinho e compreensão, é o que não faltará em sua vida afetiva. Vê-lo voando: separação ou rompimento definitivo com a pessoa amada. Vê-lo numa gaiola: noivado em breve. Ter um canário em casa, preságio de uma vida feliz e confortável.Se o canário estiver cantando: notícias muito boas a caminho, prosperidade, perspectiva de felicidade. Se pelo contrario estiver silencioso: sérias dificuldades na família. Comprar um canário: anuncia-se uma viagem.
Câncer — Terá dinheiro em breve. Outras pessoas com câncer: evite fofocas.
Candelabro — Êxito social e nos negócios. Se o candelabro estiver apagado, você conseguirá elevar-se de status. Se apenas tiver um, indica advertência conta casos extraconjugais.
Caneca — Advertência contra revelação de confidências pessoais ou familiares.
Caneta — Pessoa amiga pode decepcioná-lo.
Cânfora — Advertência contra casos sexuais. Tome cuidado pois podem existir influências hostis que podem resultar em escândalo ou doença.
Canguru — o canguru simboliza força, poder, mobilidade, defesa. Velhos livros místicos de interpretação dizem que vem aí uma inesperada e excitante viagem. Ver um canguru, também significa que, a nível administrativo deverá manter-se prudente nos seus empreendimentos, pois um erro por mais fútil que pareça pode transformar-se numa catástrofe! Se sonhar que é atacado por um canguru, tenha cuidado com sua reputação. Se o canguru estiver enjaulado, seus inimigos fracassarão em seus propósitos. Se vir um canguru morto, anuncio de grande catástrofe.
Canhão — Presságio de realização. Se viu balas de canhão, pode contar com experiências deliciosas com o sexo oposto.
Canibal — Deve evitar coisas inseguras ou arriscadas, por mais promissoras que pareçam.
Canil — Você se sente frustrado em relação a pessoa influente. O melhor é esquecê-la.
Canivete — Se você recebê-lo: pode ser enganado. Dar um: rompimento com alguém. Apenas ver um canivete: nova paixão.
Canjica — Prepare-se para uma longa fase de tédio.
Canoa — Necessidade de novas amizades.
Canos — Deixe de ser pessimista.
Cansaço — Você terá dinheiro suficiente para uma vida agradável. Deve também desacelerar seu ritmo de vida e fazer uma visita ao médico.
Cantar — Sucesso nos empreendimentos.
Cântaro — Sonhar com cântaro significa remorsos, arrependimento por haver cometido uma ação condenável. Desejo de reconciliação com alguém a quem se fez algum mal. Ver vários cântaros no sonho significa desejo de se corrigir de um mal praticado ou a prática de boas ações. Se a mulher grávida sonhar com cântaros, pode acreditar que terá um filho do sexo masculino.
Cantiga, canto — Se o canto for harmonioso, significa felicidade, alegria que se aproxima ou bom negócio. Se desafinado ou desagradável, a indicação é de infortúnio ou perda, que pode ser material ou de qualquer outro tipo. Se é o próprio que canta, indica sucesso. Se é uma mulher que lhe aparece cantando, pode esperar tristezas.
Cão — geralmente é símbolo da fidelidade e da companhia. No entanto, temos de ser prudentes, pois pode aparecer nos nossos sonhos como fiel guardião de algo que desejamos, pelo que, poderá virar-se contra nós. Por vezes representa o desejo que temos de ser amados e a necessidade de ter alguém para compartilhar a nossa vida. Quando o cão é bom e fiel, anuncia paz no lar e aproximação de amigos. Se está perdido e é ameaçador, avisa-nos de que um perigoso e forte adversário nos vai prejudicar e nos causará problemas. Quando nos vemos mordidos por um cão, augura o êxito dos nossos inimigos. Se sonhar com o seu cão: receberá favores de pessoa amiga. Deverá, para melhor interpretação, atender ás características do animal. Ver em sonho um cão de grande porte, significa que você tem muitos amigos; porém se o cão for pequeno, deverá ter cuidado com inimigos. Ver um cão branco: a fortuna está para breve; cão preto: acautele-se dos amigos traiçoeiros; um cão cinza: um amigo fiel está perto de si; um cão castanho: alguém não confia em você. Ver um cão de guarda, anuncia discussões entre o casal; se for um cão policial, anuncia brigas com sócios. Ouvir o cão ganindo: perigo iminente! Se no sonho você for mordido por um cão, sugere que será traído por alguém em quem confia. Ver um cão danado, revela que uma falsidade será descoberta. Se o matar, terá um futuro feliz.
Capacete — Se você viu outras pessoas usando capacete, terá problemas por ser desorganizado. Se era você que usava o capacete, significa que existem forças que o protegem.
Capacho — Significa obstáculos. Se estiver diante de uma porta prenuncia visita inoportunas.
Capela — Feliz presságio.
Capitão — Para o homem significa promoção no trabalho. Para a mulher adverte contra amigos desleais.
Capsula — Êxito com o sexo oposto.
Capuz — Selecione melhor as pessoas a quem faz confidências.
Caqui — Encontro surpresa com amigo ou sócio. Se a fruta não estiver perfeita o encontro não será agradável.
Caracol — o caracol simboliza a regeneração periódica. Existe larga variação quanto à interpretação de sonhos com caracóis, mas o consenso é que eles representam negócios pessoais ou de amor. Via de regra, ver em sonhos caracóis arrastando-se significa uma realização social longamente esperada; ver um caracol com longos chifres indica amante infiel; e pisar num caracol é advertência de que há um amigo falso em nosso círculo de amizades. Se você cozinhou ou comeu caracóis em sonho, pode contar com um longo período de satisfação doméstica. Ver caracóis enormes: você assumirá uma boa posição e prestigiada.
Caranguejo — se aparece nos nossos sonhos, é um claro indicador de que não devemos nos deixar levar pelas aparências e que devemos refrear nossos preconceitos. Avisa que estamos rodeados por pessoas que nos querem mal e devemos ser prudentes. Só no caso de o apanharmos ou matarmos podemos por fim á maledicência de que somos objecto. Ver um caranguejo em seu sonho indica perseverança e tenacidade. Uma pessoa insinuante tentará conseguir algo de você. Há maus agouros sobre sua saúde. Se o sonho estiver relacionado com relações amorosas: o caranguejo adverte sobre uma relação longa e difícil. Ver um caranguejo morto e cozido: a pessoa amada risca de decepcionar você. Ver muitos caranguejos num mercado de peixe, augura a aproximação de um perigo.
Caranguejo — Sonhar com caranguejo indica dificuldades com um amigo ou pessoas de seu relacionamento. Comer caranguejo traz bons presságios.
Caratê — Se você viu outras pessoas praticando esse esporte, prepare-se para obstáculos. Se era você quem o praticava, êxito nos negócios.
Cardápio — Longo período de vida confortável.
Cardeal — Notícias desagradáveis.
Careca — Se sonhou com a careca de outros, previna-se contra alguém que quer enganá-lo. Mas se no sonho você era o careca, deve ir ao médico.
Carícia — Dada ou trocada: afeto correspondido, benefícios que lhe agradecerão. Feita por mulher jovem: prazer seguido de mágoa. Acariciar alguém: ventura. Ser acariciado por crianças: alegrias.
Caridade — Sonhar que efetuou obra caridosa ou que praticou ato de caridade é sinal de remorso ou arrependimento. Alegrias que se aproximam.
Carnaval — Sonhar com festa carnavalesca sugere sempre alegrias que trazem tristezas em seguida. Se quem sonha dança com alguém, a indicação é de que algum desejo não será satisfeito.
Carne — Sonho com carne cozida prediz fortuna; se está crua, sinal de sofrimento próximo . Se é mulher que sonha com carne, significa adultério.
Carne — Ter sonho com carne cozida é sinal de fortuna. Se a carne está crua, sinal de sofrimento próximo. Carne crua também pode significar satisfação de desejos instintivos. Se é mulher que sonha com carne, quer dizer adultério. Carne gorda indica preguiça.
Carneiro — O carneiro é símbolo de poder e de autoridade. Ver um carneiro em sonho é sempre um bom augúrio. Comer-lhe a carne indica traição; ver carneiro branco é felicidade; preto, significa infortúnio ou problema à vista; ser atacado por um carneiro quer dizer ofensa; tosquiar carneiro é trabalho lucrativo; vender-lhe a lã é dinheiro na certa; montar um carneiro é sinal de elevação social.
Carneiro — Ver um carneiro é geralmente um bom augúrio. Ver um carneiro andando: prosperidade. Vê-lo parado: fortuna rápida. Ver carneiro branco é felicidade. Preto, significa infortúnio ou problema que se aproxima. Tosquiar carneiro é trabalho lucrativo. Vender-lhe a lã é dinheiro chegando. Montar um carneiro é elevação social. Se sonha que tem muitos carneiros: riqueza. Se está comprando carneiros: fartura. Comer-lhe a carne indica traição. Ser atacado por um carneiro quer dizer ofensa. Se mata o carneiro: vencerá uma causa em justiça.
Carona — Deve desenvolver autoconfiança. Se no sonho você deu carona a alguém, poderá ter problemas financeiros.
Carpa — este peixe representa as emoções afectivas. Se a pescamos, podemos esperar êxito em todas as facetas da vida. No entanto, quando a comemos, pressagia que se avizinham preocupações económicas e gastos imprevistos.
Carpinteiro — Terá amor, respeito, lazer e finanças para gozar tudo isso.
Carrapato — simboliza a revelação de segredo(s) por uma pessoa próxima de você.
Carrasco — Acontecimentos iminentes e afortunados.
Carregamento — Melhorias em suas condições de trabalho e nos seus negócios.
Carrinho de mão — Amizade nova e interessante. Se você puxou um, notícias tristes sobre amigos ou conhecidos.
Carro — Sonhar que está dirigindo um carro indica vitória após trabalho e esforço próprios. Se vai seguido de muita gente, principalmente a pé, indica promoções, elevação social ou profissional, vitória política. Se o carro enguiça na viagem quer dizer obstáculos, perda de cargo ou prestígio social. Dirigir em alta velocidade é desejo ardente e irreprimido. Cuidado para não se envolver em aventuras perigosas.
Carro — Sonhar que está dirigindo um carro indica vitória após trabalho e esforço próprios. Seo carro é seguido por gente, principalmente a pé, indica promoção, elevação profissional, vitória política. Se o carro enguiça na viagem quer dizer obstáculos, perda de cargo ou de prestígio social.
Carro de bombeiro — Sorte em assuntos financeiros. Se o carro de bombeiro estiver passando, significa pagamento de bônus ou dividendo. Se estiver dirigindo um, fuga feliz de uma situação embaraçosa. Se vestir roupas de bombeiro, é prenúncio de brigas em família.
Carroça — Prepare-se para uma longa fase de duros trabalhos sem grandes alegrias.
Carrossel — Melhoria nas condições de vida.
Carruagem — Terríveis constrangimentos causados por conhecidos.
Carta — É sonho que sugere movimento, viagens, notícias, mudanças. Carta fechada significa fidelidade; carta aberta é desejo revelado.
Carta, correio — É sonho que sugere movimento, viagens, notícias, mudanças, em geral. O motivo da notícia ou indicação está sempre relacionado com o presságio a ser interpretado. Carta fechada significa fidelidade; carta aberta é desejo revelado.
Cartão — Se você recebeu um cartão, o presságio é de problemas românticos ou decepção com amigos. Se enviou um cartão, significa que abriu uma nova porta.
Carteira — Cuidado com perda financeira.
Carteiro — Um carteiro: boas noticias. Ser um carteiro: perdas financeiras. Receber carta das mãos de um carteiro: felicidade.
Cartomante — Fato novo modificará a realização de um velho sonho.
Carvão — Apuros financeiros. Se o carvão está aceso e vermelho pode esperar uma promoção ou recompensa satisfatória.
Casa — Se a casa é bem arrumada, bonita, pintada, bem decorada e com móveis limpos, é sinal de boas notícias, progresso, felicidade, riqueza e bem-estar. Se a casa é grande e confortável, quer dizer grandeza de espírito, magnanimidade, generosidade. Entrar em sonho numa casa e dela sair livremente, indica, para o preso, a liberdade; para o enfermo, a cura; para o pobre, a fortuna; para o ansioso, a satisfação de seus desejos.
Casaco — Se o casaco era novo, significa revezes nos negócios. Se era surrado, indica prosperidade e sorte com dinheiro. Pendurar um casaco indica que você será favorecido nos corredores do poder. Se ajudou alguém a vestir um casaco, lhe pedirão dinheiro emprestado. Se alguém o ajudou a vestir um casaco, será necessário pedir dinheiro emprestado.
Casamento — Significa felicidade matrimonial. Se o homem sonhar que casa com uma desconhecida indica mudanças ou viagens. Se é mais velha, significa encontrar-se debaixo de intensa opressão, seja por dívidas ou remorso de culpa antiga. Se a mulher é terna e bem vestida, o casamento será feliz. Se suja e enferma, cuidado: verifique o que se passa no seu relacionamento conjugal. Se a mulher sonhar que está casando com um homem muito mais idoso e desconhecido, é sinal que terá proteção no casamento.
Casamento —Significa felicidade. Se você é homem e sonha que casa com uma desconhecida, vêm por aí mudanças ou viagens. Se a mulher está bem vestida, o casamento será feliz. Se suja e enferma, cuidado com sua vida afetiva. Se você é mulher e sonha que está casando com um homem idoso, é sinal que terá proteção por toda a vida.
Cascavel — Traição de uma pessoa que você confia. Cuidado com os falsos amigos. Pode receber notícias desagradáveis.
Casca — Aumento de bens materiais.
Cascata — Significa felicidade.
Castanhas — Visita de gente boa, paixão duradoura.
Castelo — Um castelo: visita de amigos. Entrar num castelo: grande paixão. Morar em um castelo: proposta de casamento. Ver um castelo: mudanças na vida.
Castigo — Ser castigado: você está exigindo muito de si mesmo. Castigar alguém: lucros e vantagem.
Catarata — Com água limpa: felicidade no lar. Catarata de água suja: perda de dinheiro.
Catástrofe — Mudança radical de estilo de vida.
Catatua — Ver uma catatua em sonho anuncia a descoberta de um segredo. Se comprar uma cacatua: terá discussões com amigos.
Catavento — Se os negócios são sua maior preocupação é um bom presságio. Se o que o preocupa são amores, prepare-se para mau tempo.
Catedral — Vista por fora, é presságio de realização de sua mais lata aspiração. Vista por dentro, significa fracasso.
Cativeiro — Sobrecarga emocional e tensão nervosa.
Cauda — Cauda de animais domésticos indica felicidade. As dos animais selvagens, prenuncia lucros. Cauda de peixe indica especulações bem sucedidas.
Cavalo — o cavalo é o símbolo da força e da paixão. Este sonho tem múltiplos significados, consoante as relações que estabelecemos nele, com o cavalo. Se o conduzirmos pelas rédeas, significa que somos capazes de levar a nossa vida pelos caminhos que mais nos convêm. Quando descemos de um cavalo porque sentimos que ele está cansado, indica-nos que se avizinha uma longa época de espera para os nossos projectos e que devemos agir com prudência com os outros. A cor do cavalo é igualmente de grande importância. Se o cavalo se empina, revela uma perturbação nas relações do “eu” e seus instintos, que se traduz num desarranjo da vida erótica. Um cavalo alado, representa uma força espiritual e criadora que sabe elevar-se acima das contingências. Galopando, evidencia o instinto erótico que o sonhador não consegue dominar. Um cavalo que pertença a outra pessoa faz prever adultério e se, é montado por outro, prova que se será enganado. Um cavaleiro anuncia a morte, assim como se o animal falar. Um doente que monta a cavalo verá seu estado agravar-se. Um cavalo indócil: dificuldades á vista. Se o cavalo cair: luto próximo. Se vir um cavalo sendo ferrado, ou colocar ferraduras em seu próprio cavalo: ganhos financeiros. Ver cavalos selvagens: brevemente realizará boas transacções comerciais. Se sonhar que perdeu um cavalo: perca de amizades. Ver cavalo de corrida: brigas com pessoas de seu círculo de amizades. Se sonha que está montando um cavalo de corrida: aguarde, não especule nos negócios, pois não é momento para isso. Deverá atender á cor do cavalo: um cavalo negro relaciona-se com ataques, com a morte; branco, indica falta de realismo, compensada por uma espiritualidade intensa. Castanho ou baio, prova a existência de sólido instinto de humanidade, alegrias. Cavalo vermelho: grande prosperidade. Cavalo marrom claro: realizará suas ambições. Cavalo cinzento: ao longo da vida o dinheiro virá com facilidade.
Cavalo —Se o cavalo é forte e musculoso, sugere vitória sobre os inimigos. Possuir muitos cavalos sugere força e riqueza. Sonhar que cavalga uma égua sem freio ou sela, indica perigo ou erro que cometerá brevemente. A corrida impetuosa de um cavalo é sinal de vitória. Ver um cavalo saltar obstáculos significa que vencerá uma contenda. Ser mordido ou pisado por um cavalo quer dizer perda de prestígio ou de cargo.
Cavanhaque — Advertência no sentido de não arriscar nada no que diz respeito à saúde ou à reputação.
Cavar — Cavar a terra é sinal de dinheiro chegando. Se que quem sonha fica dentro da cova, é sinal de prisão ou perda. Se sai, é bom presságio: liberdade para o prisioneiro, lucros para o negociante, saída de situação difícil.
Caveira — Ver uma caveira: descoberta de segredo. A caveira de um conhecido: sorte e prosperidade.
Caverna — Se encontrou a saída, vencerá as dificuldades. Se não conseguiu, prepare-se para uma escalada de apuros que durará muito tempo. Quando o sonho tem a ver com habitantes pressagia felicidade conjugal.
Cebola — Passará por dificuldades, mas terá vitórias e grande sucesso.
Cedro — Satisfação e felicidade.
Cédula — Você realizará uma vontade que já dava por perdida. Você deve mudar de ambientes e companhias.
Cegonha — reflecte felicidade familiar e anuncia próximos nascimentos. Não tem incidência na economia. Podemos esperar uma longa temporada de bem-estar. Ver uma cegonha dormindo: mudança de residência se anuncia. Ver a cegonha voando ou então muito quieta: cuidado com inimigos e assaltantes.
Cegueira — Deslealdade entre as pessoas que você mais confia.
Cegueira, cego — É sinal de tristeza ou prejuízo.
Cegueira, cego — É sinal de tristeza ou prejuízo para quem sonha. Ver-se cego significa que prejuízos se aproximam. Para evitar esses sonhos, se você costuma tê-los, ao dormir, procure meditar em um sol esplêndido e luminoso cuja luz envolve o ambiente do seu quarto.
Cela — Não deixe de cumprir suas promessas.
Celeiro — Celeiro cheio e em boas condições indica prosperidade. Se sonhou com um celeiro vazio, deve se prevenir contra investimentos arriscados.
Celibato — Se homem ou mulher casados sonham voltar a ser solteiros, não devem se envolver com más companhias.
Cemitério — Sinal de segurança para quem está ansioso e de intranquilidade para quem está se sentindo seguro. É sinal de que está mal informado sobre as suas reais possibilidades. Se você sonhou com cemitério, procure meditar profundamente sobre o que tem feito. Pode ser também que tenha admitido um conceito errôneo de suas possibilidades.
Cenoura — Significa que sua saúde está necessitando de cuidados especiais.
Cera — Representa casos de amor.
Cerca — Significa dificuldades pela frente.
Cérebro — Se o cérebro era de um animal, você receberá notícias lucrativas e agradáveis. Se for um cérebro humano, você precisa demonstrar maior consideração para aqueles que ama.
Cereja — Aventura agradável, mas de pouca duração. Comer cerejas: amor enganador. Colher cerejas: alegria.
Cerimônia — Seus amigos são dignos de confiança.
Certificado — Coopere com os colegas e ganhará muita consideração.
Cerveja — Encontro com amigos, prazeres. Cerveja gelada: ligação com pessoa egoísta. Quente: mexericos.
Cesta — Uma cesta cheia: novas oportunidades, sucesso comercial. Vazia: perda de dinheiro. Cesta de outra pessoa: aumento de pessoas na família.
Cesto — Cesto de roupa suja indica perturbação emocional. Cesto de piquenique ou de alimentos indica unidade e satisfação.
Céu — Os sonhos relacionados com o céu têm significados diversos, conforme a sua natureza. Sonhar que se eleva aos céus significa receber a bênção divina, a paz celestial, o perdão das culpas pela iluminação e compreensão das leis eternas. Subir aos céus e permanecer nas alturas significa progresso material ou espiritual. Descer do céu quer dizer perda de prestígio, o mesmo significando cair das alturas. Sonhar com o céu é elevar-se conscientemente à presença divina.
Céu — Quando estiver claro, sinal de sorte; carregado, obstáculos à vista; cinzento, período de lutas e presença de amigos leiais.
Chá — Fazer chá: aumento na família. Beber chá: sofrerá com desavenças.
Chacal — É necessário proteger-se de amigos muito persuasivos e com planos ambiciosos.
Chamar — Ouvir alguém chamar o seu nome indica noticias importantes. Se a voz for de um amigo ou parente, a notícia pode ser de doença na família. Se você chamou alguém, as notícias que receberá podem ter relação com divórcio.
Chamas — Ver fogo.
Chaminé — Se a chaminé era alta o sinal é de realização extraordinária. Se era de altura normal, indica um período agradável. Se lançava fumaça, prediz boas novas. Chaminé estragada ou rachada indica que os obstáculos esperados se concretizarão.
Chantagem — Significa comportamento indiscreto com o sexo oposto.
Chão — Estar estendido no chão: humildade. Ver alguém estendido no chão: possibilidade de morte de pessoa amiga.
Chapéu — O chapéu é, no sonho, um elemento variável conforme a aparência. Se elegante, pressagia a grandeza e opulência; usado de lado, significa tribulações tragicômicas. Se o chapéu se transforma em coroa, anuncia, ao homem rico, sua ascensão social, ao pobre, uma recompensa, aos prisioneiros, uma liberdade. Conforme o material de que seja feito- em ouro ou prata, é que o êxito está em vias de acontecer; se for de materiais comuns, o augúrio é desfavorável; eriçado em espinho, anuncia dores que se sofrerá em favor de alguém. Florido, trata-se de uma aventura amorosa. Se a mulher sonhar que está usando chapéu de homem: brevemente se apaixonará. Este sonho geralmente revela que se está escondendo alguma coisa, projeto ou segredo.
Charada — Adiamento de êxito, mas com compensações.
Charme — Se sonhou que vivia com uma pessoa charmosa, pode esperar melhorias em todos os setores da sua vida.
Chave — Sonhar com chaves, no geral, significa que vamos ter acesso a coisas que até ao momento nos pareciam inalcançaveis. Quando sonhamos que temos dificuldades, para tirar a chave da fechadura ou em fazê-la rodar, anuncia que vamos ter dificuldades em atingir o nosso objetivo, mas vamos conseguir ultrapassar. Uma mulher lhe confiar uma chave: ganhará o seu amor ou os seus segredos. Achar chave: encontro amoroso. Ter uma chave quadrada: doença. Achar diversas chaves: paz e felicidade no lar. Perder chave(s): infortunios no amor.Abrir a fechadura com a chave, prediz a abertura de novas e interessantes oportunidades. Não deixe que as oportunidades se percam. Chave quebrada indica justamente isso, oportunidades perdidas. Entregar chave para alguém prenuncia melhores condições domésticas em vários âmbitos. Perdê-las, quer dizer que momentos desagradáveis e inesperados construirão uma grande decepção relacionada a um amigo.
Chegada — Se é você que chega em algum lugar, indica que seus esforços serão reconhecidos. Mas se sonhou que outros chegavam, fique de sobreaviso contra especulações mal-intencionadas.
Cheiro — Sentir mau cheiro: perda de amizades com vizinhos. Sentir mau cheiro no ar: será enganado por amigos. Sentir perfume: prostituição.
Cheque — No geral, sonhar com cheques, indicia ganhos financeiros. Se assinou um grande número de cheques, terá sorte com dinheiro. Se sonhou receber pagamento em cheque, seja cauteloso nas atuais transações. Perder um cheque: aviso de problemas.
Chibata — Sonho que aparece um animal chicoteado dá a entender que você praticou alguma injustiça e lhe pesa na consciência.
Chiclete — Mascar chiclete é aviso que não se deve confiar em novas amizades.
Chifres — Sonhar com chifres é de bom agouro. Vê-los saindo de nossa cabeça indica vitória em qualquer empreendimento ou sobre adversários. Comprar chifres: boas transações comerciais.
Chimpanzé — geralmente o significado do sonho com este animal depende do sonhador, ié, se for uma pessoa pobre a sonhar com chimpanzé, augura bons rendimentos, se pelo contrário for uma pessoa rica, então augura problemas e doenças.
Chinelo — Chinelos confortáveis significam contentamento. Se os chinelos estiverem desconfortáveis indicam problemas domésticos.
Chocolate — Vê-lo: pessoa negra enamorada. Comê-lo: sinal de casamento e sucesso.
Chope — Advertência para não se deixar persuadir por outras pessoas.
Choque — Seja qual for as suas dificuldades, encontrará um modo de superá-las.
Chorar — Desejos realizados em breve.
Chumbo — Símbolo de infelicidade, pois significa desentendimentos domésticos, decepções no amor e problemas comerciais. Não faça nada de precipitado durante alguns meses.
Chupar — Insegurança e desejo ocultos.
Churrasco — É provável que sua família ou seus amigos abusem de você.
Chuva — Chuva fina: sucesso lento. De tempestade: lucros e fim de seus problemas. Sol e chuva: grande triunfo.
Chuveiro — Sinal de prosperidade.
Cicatriz — Será ferido em seu amor próprio. Se você produzi-Ia em alguém: problema com infidelidade. Ter uma: doença de um parente.
Ciclone — Evite riscos nos próximos seis meses e não dê sua opinião em questões delicadas nesse período.
Cidade — Entrar em uma cidade é muito melhor do que sair. Cidade em ruínas indica maus presságios. Sonhar com Paris, Nova York ou Los Angeles significa prazeres, perda de dinheiro. Em cidade da Índia, renúncia, peregrinação, vida espiritual e mística. Em Meca indica abundância. Em Jerusalém, prosperidade. Em Bagdá, prestígio e elevação. No Cairo, vida longa e feliz. O nome da cidade poderá significar os prenúncios do sonho. Buenos Aires: alegrias. Fortaleza: saúde e vitalidade. Porto Alegre: alegrias que se aproximam.
Cidade — Grandes chances de sucesso em seus projetos. Se a cidade estiver vazia, é sinal de problemas financeiros.
Cifra — Deve mudar os seus objetivos.
Cigano — Um cigano: volúvel com as idéias. Uma cigana lendo a sorte: casamento infeliz.
Cigarra — A cigarra simboliza a negligência, a preguiça. Este sonho indica um momento de despreocupação e relações pouco enriquecedoras. Ouvi-la cantar: mais atenção com sua saúde, e podem surgir relacionamentos duvidosos. Ouvir muitas cigarras cantando: chegada de pessoa indesejada. Apenas vê-la: felicidade.
Cigarro — Aceso: terá demonstrações de que é muito respeitado. Apagado: obstáculos na vida social.
Cílios — Prenunciam casos de amor ou agradáveis encontros. Se forem falsos, anuncia a descoberta de um segredo. Ver alguém sem os cílios indica que uma traição o espera.
Cimento — Significa elevação de status e de renda.
Cinema — Se gostou do que viu, o presságio é de momentos agradáveis. Se o filme o desagradou está advertido de que não se deve iludir com uma confissão insincera de amor.
Cinto — Desejo de mudar de ambiente. Se tirar um cinto, indica necessidade de um aumento de segurança.
Cintura — Sonhar com a própria cintura está relacionado com recursos financeiros. Se for a cintura de outras pessoas, um amigo poderá pedir dinheiro emprestado.
Cinzas — Sonhar com cinzas é sinal de que algo ou algum negócio que se fez não foi muito lícito e que se o perderá brevemente.
Cinzas — Sonhar com cinzas indica negócio ilícito.
Cipreste — O sonho com esta árvore é interpretado como vida longa, juízo perfeito de uma contenda. Conselho útil e satisfatório. Negócio sério, eu terá bom termo, embora muito demorado.
Cipreste — Significa vida longa ou que um projeto em andamento chegará a bom termo.
Circo — Você está confuso, procurando uma saída fora do comum.
Círculo — Prenuncio de êxito. Se for um círculo mal traçado indica que alcançará suas metas.
Circuncisão — Avanço por meio de novos e influentes amigos.
Cirurgia — Será preciso consertar algo errado para obter resultados melhores.
Cisne — o cisne simboliza a elegância e a harmonia e pode pressagiar êxito e sorte. É geralmente um momento propicio para iniciar projetos. Ver um cisne, augura alegria e prosperidade. Ver cisnes num lago significa grande fortuna. Se ouvirmos o cisne cantar é sinal de aflição. Mas deve-se ter em conta a cor do cisne. Assim, os cisnes negros são sinais de mau agoiro e prenunciam problemas financeiros e tristezas, enquanto que os cisnes brancos são augúrio de felicidade, êxito, boa posição na vida e sorte.
Cisterna — Se estiver cheia, denota êxito. Se estiver vazia insinua ausência de recompensa por não se esforçar. Se caiu em um cisterna está avisado de que não deve pisar no calo de gente influente.
Citações — Êxito social gratificante.
Ciúme — Indica que tudo se resolverá no amor.
Clareira — As preocupações desapareceram em breve.
Clarineta — Não tem significado especial no sonho.
Clarividência — Indica mudança de profissão.
Cleptomania — Advertência para que você freie seus impulsos.
Clero — Talvez venha a ter noticias decepcionantes.
Clorofórmio — Indica melhorias em uma situação preocupante.
Clube — Prenúncio de notícias desagradáveis.
Coador de café — Indica mudança de residência.
Cobertor — Cuidado com os seus investimentos. Se estiver sujo, adverte contra deslealdade.
Cobertura — Presságio de que suas decisões foram acertadas.
Cobra — o sonho com a cobra é de múltiplas interpretações: Se, em seu sonho, você viu uma cobra muito grande, saiba que seus amigos são fiéis; porém, se a cobra era de tamanho mínimo, previna-se contra possíveis traições. Quando quem sonha tem uma cobra enrolada no pescoço ou pelo corpo, liberte-se e viva plenamente e com responsabilidade os prazeres da vida sexual. Uma cobra rastejando pelo chão é aviso para que preste atenção ao seu círculo de amizades, alguém não é tão sincero como aparenta. Ver uma cobra dentro de casa, saiba que a traição, às vezes, ocorre no seio familiar. Se, em seu sonho, sobre a cama havia uma cobra, seria bom inovar sua vida sexual. Ver cobras em árvores ou em qualquer lugar alto, tenha cuidado para não se envolver em contendas judiciais. Quando quem sonha vê uma cobra com muitas cabeças, o aviso é para que não se envolva com paixões passageiras, resista à tentação. Se você conseguiu livrar-se de cobras, saiba que também se livrará da presença de pessoa invejosa; mas, se sua tentativa foi vã, cuide-se a traição ronda seu ambiente de trabalho. Andar no meio de cobras sem ser molestado é certeza de que será vencedor, os obstáculos serão transpostos. Caso você tenha matado uma cobra, saiba que o sucesso profissional não demora. É sinal de que vencemos todos os nossos adversários e de que vamos recuperar as perdas que tenhamos sofrido recentemente. Se você viu pessoa sendo picada por cobra, a vitória sobre um inimigo está garantida; porém, se você foi picado por uma cobra, fique alerta, passará por reveses financeiros. Banquetear-se com carne de cobra é sinal de que haverá muita alegria com as vitórias alcançadas em família. Ver ou ser um encantador de serpentes é certeza de vida longa e muita fartura. Se você tinha a cobra como animal de estimação é sinal de que está tudo em ordem com a saúde. Se viu um ninho de cobras e não pisou nem tocou nelas, não tema, é sinal de que um problema há muito pendente será resolvido em breve; caso tenha se sentido ameaçado, cuidado com perdas ou traições; se a presença destes animais não o perturbou, alegre-se, certamente haverá nascimento em família. Mais significados são atribuídos aos sonhos com cobras atendendo á cor do animal. Se ela for verde: ninguém o(a) prejudicará. Azul: grande energia espiritual. Marrom: desejos sexuais. Vermelha: paixão violenta. Preta: perigo. Preta e amarela: desconfie de alguém falso. Preta e vermelha: violência.
Cobra — Revela traição e sexualidade. Fique atento e busque equilíbrio em sua vida social.
Cobrador — Se alguém o importunou para receber um pagamento, terá consideráveis e inesperados lucros ou um aumento nos rendimentos.
Cobrança — Receber cobrança: êxito financeiro. Cobrar: cuidado com anos.
Cobre — O êxito virá, mas não tão depressa quanto você espera.
Cocaína — Indica que terá motivos de tristezas.
Cócegas — Advertência contra relacionamentos indiscretos com pessoas do sexo oposto.
Coceira — Indica que você está se preocupando demais com coisas irrelevantes.
Coco — Pressagia presente inesperado, provavelmente em dinheiro.
Código — Previna-se contra decepções.
Codorna (br) / Codorniz (pt) — geralmente anuncia infidelidades e traições no campo sentimental. Também podemos esperar a perda de amizades. Ver uma codorna: receberá notícias desagradáveis. Se vir muitas: risca de fazer maus empreendimentos comerciais. Vê-las voando: bons tempos estão a chegar.
Coelho — desde os tempos mais antigos, o coelho é um animal que se associa à fertilidade. No que diz respeito aos sonhos, a interpretação passa também por essa noção, ainda que alargada a outros aspectos. O significado mais imediato é exactamente o aumento da família. Numa interpretação mais lata, o coelho augura êxitos e felicidade, excepto quando o vemos a matar ou quando ele está morto. Ver um coelho brincando: medo injustificado. Ver um coelho a correr: mudança de profissão. Se vir vários coelhos correndo: empreendimentos comerciais muito satisfatórios. Coelho preto: decepção. Coelho cinzento: encontro mal sucedido.
Cofre — Dificuldades em descobrir certos segredos.
Cogumelo — Sinal de que você terá de combater uma grande hostilidade até conseguir o que deseja.
Cola — Advertência de que deve guardar suas economias. Se a cola grudou em seus dedos, pode contar com amigos verdadeiros.
Colação de grau — Presságio de promoção importante nos negócios ou no status social.
Colar — Para a mulher, o colar de pérolas é prenúncio de felicidade, alegria, luxo. Um colar pobre ou com poucas pérolas, fraco ou delgado, é sinal de pobreza e dificuldades; o colar de ferro indica marido grosseiro, bruto; de madeira, é sinal de que você será enganada. Para o homem, sugere união, harmonia familiar.
Colar (de pérolas) — O colar de pérolas é prenúncio, para a mulher, de felicidade, alegria, luxo. É também indicação de formosura, simpatia beleza. Significa igualmente suas virtudes e boas obras praticadas, sabedoria e espiritualidade. Um colar pobre ou com poucas pérolas, fraco ou delgado, é sinal de pobreza e dificuldades. O colar de ferro indica, marido grosseiro, bruto. De madeira é indicação de que será enganada. No pescoço de um homem significa egoísmo. No de um negociante, é usura. De um funcionário, altos cargos, elevação social ou profissional. O colar sugere união, desejo de unir, de juntar, geralmente com prenúncios de ligação familiar, social ou sentimental.
Colarinho — Se estiver limpo, sua namorada (o) é confiável. Se o colarinho estava sujo, ou você se engana a si mesmo ou está sendo enganado.
Colchão — Se você se sentiu bem, o augúrio é bom. Se não, é advertência para que comece a economizar para os maus dias.
Colecionar — Sinal de fará novos amigos.
Colégio — Pressagia pequenos aborrecimentos. Se tiver um professor, prenuncia status.
Colheita — Se for boa, prenuncia êxito. Uma colheita insuficiente é advertência contra amigos que o exploram.
Colheres — Símbolo de felicidade doméstica. Se tiver perdido uma, poderá perder dinheiro.
Colibri — aventura amorosa que lhe deixará saudades passageiras.
Colina — Símbolo de elevação social, profissional, indica grandeza interior e sabedoria. Estar sobre uma colina, atingir-lhe vitoriosamente o topo significa vitória sobre os obstáculos, atingir os propósitos. Significa também a construção de uma casa para morar. Sonhar que desce uma colina é perda de prestígio. Cuidado: alguma coisa está errada para você.
Colisão — Poderá agir positivamente e tomar uma decisao.
Colmeia — é o símbolo da organização social. Quando está associada a sensações agradáveis, prediz riqueza e prosperidade. Para as mulheres, pressagia fecundidade. Teremos muita sorte no amor, pois iremos encontrar alguém que vai ser muito importante para nós. Se a colmeia estiver cheia de abelhas: abundância e riqueza. Se a colmeia estiver deserta, prenuncia dificuldades financeiras, pobreza. Ser picado por uma abelha está também relacionado com questões financeiras: tenha cuidado com a inveja dos que o rodeiam e dos que poderão lutar pelo seu fracasso. Se você mata uma abelha, será já um mau presságio: ao eliminar um símbolo de prosperidade num sonho, significa que não só não deverá contar com ela mas até que poderá ter más surpresas. (Ver mais em: abelha)
Colo — Indica novo caso de amor. Se caiu do colo de alguém, prediz perda de status.
Coluna — A coluna é um símbolo cósmico da mesma natureza da árvore, escada, mastro, cruz, etc. Pode significar também o desejo ou aspiração da auto-afirmação, ânsia de subir, crescer, vencer na vida. É também um símbolo fálico ou erótico. A coluna pode representar o apoio que se conseguirá através de pessoa importante e que nos ajudará a vencer, a alçar-nos na direção do sucesso, do êxito em nossos empreendimentos. Representa sempre apoio, ajuda, proteção, força, elevação social ou profissional. A coluna de mármore indica elevação, êxito, sucesso, ajuda de pessoa importante. A de pedra indica dificuldades. A de madeira quer dizer traição. A mulher ou o homem sonhar que está apoiando-se em uma coluna é indicação de casamento com pessoa de muito mais idade.
Comando — Conte com melhoria na vida. Se foi comandado, será necessário fazer um esforço a fim de evitar atritos com amigos.
Combate — O combate significa a luta interna entre o EU superior e a parte negativa da personalidade. Medite e procure descobrir o que está errado em seus atos, para tomar decisões acertadas.
Combate — Significa a luta interna entre o eu superior e a parte negativa da personalidade. Medite e procure descobrir o que está errado em seus atos, para tomar decisões acertadas nos próximos dias. É indicação de algum dilema de personalidade.
Comédia — Indica que os acontecimentos irão se desenvolver de modo a favorecer seus interesses.
Comer — Se o alimento é de bom aspecto e sabor, indica sucesso e êxito na vida. Se ocorre o contrário, há perigo de mudanças, discórdias. Se você come no sonho, com a mão direita, tudo irá bem. Se for com a esquerda, é sinal de problemas que se aproximam. Cuidado: se a comida é doce, indica amor e fortuna e se é salgada, você será enganada brevemente.
Comer — Se o alimento é de bom aspecto e sabor, indica sucesso e êxito na vida; se ocorre o contrário, há perigo de mudanças, discórdias. Se você come no sonho, com a mão direita, tudo irá bem; se for com a esquerda, é sinal de problemas. Se a comida é doce, indica amor e fortuna; se é salgada, você será enganado brevemente.
Comércio — Realizar em sonho o ato de vender ou comprar é sempre bom sinal. Você terá êxito nos negócios e projeção social.
Comércio — Realizar o ato de vender ou comprar é sempre bom sinal. Você terá êxito nos negócios. Se negocia com jóias, moda, arte, então terá brevemente dinheiro, alegrias e projeção social.
Cometa — Prepare-se para problemas devidos a oposição ou rivalidades.
Comida — Felicidade, alegria, bem-estar.
Comitê — Significa convulsão em seus negócios.
Companheiro — Conte com uma melhoria geral na vida. Se for alguém que já morreu, espere por acontecimentos angustiosos.
Compasso — Símbolo ligado ao ato da criação. Representa o poder de tomar decisões, medir, comparar. Você vai sair de um dilema.
Competir — Quanto mais êxito teve em sonhos, mais íngreme será sua estrada.
Composição — Indica que receberá um presente de valor. Se você é compositor, prenuncia uma oportunidade de mudar.
Compras — Se for uma compra ilegal: desavenças. Em geral, comprar é sinal de que você investe dinheiro em algo duvidoso.
Compromisso — Indica problemas na família ou no amor.
Comunhão — Prenuncia notícias tristes. Se a cerimônia era ao ar livre, o augúrio é de notícias alegres.
Comunista — Pressagia mal-entendidos.
Concerto — Indica que receberá notícias boas inesperadas.
Concha — em geral aparece nos sonhos como símbolo da mulher. Quando a pessoa que sonha é um homem, este sonho tem conotações eróticas. No geral, é um sonho de bom agoiro porque prediz estabilidade e franqueza. Se encontrar pérola dentro da concha que sonhou, é sinal de fortuna, se consegue retirá-la. O contrário é sinal de sofrimento e lágrimas. A mulher sonhar com conchas pode significar aborto, se está grávida. Para o homem, ver em sonho uma concha ser arrastada pode ser indício de separação. Se sonhar que está apanhando conchinhas do mar: receberá uma carta triste. Mas se apenas sonha que tem conchinhas, augura melhoria em sua situação. Ver conchas lisas: transformações em sua vida. Ver conchas enrugadas: mudança de residência. Ver marisco vivo: prosperidade.
Condenado — Significa que logo estará livre de todas as preocupações. Estar condenado é sinal de futura prosperidade.
Condutor — Possível viagem ao exterior.
Cone — Representam prazer sensual e sexual.
Confete — Presságio de fantástico êxito social.
Confissão — Geralmente indica fortuna próxima, elevação, favores, dignidades.
Confissão — O que se confessa durante o sonho está sob efeito subconsciente de culpa ou arrependimento. Geralmente é sinal de bons agúrios, indicando fortuna próxima, elevação, favores, dignidades.
Confusão — Não faça mudança bruscas na vida.
Congresso — Sonhar que participa de um congresso como conferencista é sinal de que está envolvido em negócio estéril. Assistir a uma conferência quer dizer que está sendo enganado por alguém.
Conhaque — Sinal de que está sendo materialista demais. Se comprou um conhaque, seus negócios pessoais tomarão melhor rumo.
Conhecido — Indicação de que recuperará dinheiro. Se houve um desentendimento com o desconhecido, é uma insinuação para que consulte um médico, pois pode haver um pequeno problema de saúde.
Conselho — Se deu conselho a alguém, cuide para não entrar em brigas com os amigos. Se recebeu conselhos, encontrará novos amigos.
Consertos — Prediz uma série de dificuldades em sua residência.
Conservas — Prenunciam satisfação geral.
Consolo — Apresentar condolências a alguém é sempre interpretado como sinal de alegria e sucesso na vida. Ser consolada, a mulher, quer dizer casamento próximo.
Conspiração — Quem é vítima de uma conspiração terá um grande êxito social. Quem fizer parte de uma contra outras pessoas estará em apuros.
Constrangimento — Quanto maior o constrangimento do sonho mais satisfatório será seu futuro. Se outros estavam constrangidos no sonho, demonstre sua firmeza rejeitando influências estranhas e confiando no próprio critério.
Construção — Em andamento: você está próximo de grande vitória. Abandonada ou parada: cuidado com adversidade. Demolir para construir é sinal de que gostaria de recomeçar algo.
Contagem — Ciúmes à sua volta.
Conta-gotas — Aumento de bens materiais talvez através de herança.
Contaminação — Êxito a longo prazo.
Contar — Contar dinheiro, objetos: você é uma pessoa pouco sentimental. Contar piadas, histórias: você é vaidoso. Sorte: aposte nos números vistos no sonho.
Contas — Não empreste dinheiro e cuide do seu crédito.
Contentamento — Excesso de confiança em você mesmo pode levá-lo a cometer um deslize.
Contrabando — Perigo a respeito de um segredo confiado. Sociedade em contrabando: problemas desaparecerão.
Contrariedade — Seus planos prosperarão tranquilamente.
Contrato — Há uma promoção iminente para você.
Convento — Sonhar que está entrando em um convento sugere sublimação, alívio, salvação, recuperação, perdão. É sempre sinal positivo de ganhos, tanto do ponto de vista material quanto espiritual.
Conversar — Se for com amigo: falta-lhe carinho e atenção. Com desconhecido: você será recompensado por algo. Com Deus: grande alegria.
Convés — Prenúncio de aflições inesperadas.
Convite — Sonhar com ser convidado significa arrependimento com empresa que está iniciando. Convidar alguém é sinal de que está se metendo onde não deve.
Convulsões — Se sonhou com alguém tendo convulsões, não deixe que ninguém te explore. Se você que estava tendo convulsão, certifique-se de que seus negócios estão em ordem.
Copa — Copa abastecida prenuncia prosperidade futura. Copa vazia adverte contra excesso de despesas.
Cópia — Logo entrará em um período de mudanças para melhor.
Copo — Um copo é traduzido pela pessoa que você ama. A interpretação depende de ele estar vazio ou não, e de seu conteúdo: se está vazio, não insista em seu novo amor. Se contém bebida doce ou agradável, seu amor é fiel e lhe trará grandes alegrias. Se o conteúdo é desagradável, amargo, não há correspondência por parte da pessoa objeto do seu amor. Se contém veneno, é sinal de traição.
Coração — Significa a realidade. Sonhar com um coração forte, pulsando ritmado, indica fortaleza, vitória nos negócios ou sobre adversários e inimigos. S o coração está fraco, débil, indica pobreza ou covardia nas lutas da vida. Se o coração sai do corpo, é sinal de vitória e grandeza, triunfo que se aproxima.
Coragem — Procure encarar os problemas que aparecem.
Coral — Representa o interior, visceral, profundo. É o abismo e, pela cruz vermelha, que lembra sangue, sugere conflito dentro da alma. Indica também ostentação, vulgaridade, amores mundanos ou ilícitos.
Corar — Você vai descobrir um amigo desleal.
Corcunda — Símbolo de sorte.
Corda, cordão — Símbolos de união, sonhar com qualquer dos dois significa desejo de proteção, principalmente do ponto de vista místico ou espiritual. Segurar no sonho um cordão ou uma corda, expressa a perseverança com que alcançará o êxito em seus empreendimentos.
Cordeiro — Simboliza a pureza, a inocência, o desejo de perdão, o arrependimento, o remorso, por extensão. Nos sonhos, os pensamentos mais santos e puros, ante o remorso por uma culpa cometida, podem tomar a forma do cordeiro. É augúrio de felicidade que os filhos e suas acções nos proporcionarão. Se sonha que está comprando cordeiros: uma grande surpresa se anuncia. Se os possui: lucro á vista. Vendê-los: felicidade. Se o cordeiro está morto, é anúncio de doenças e aflições. Matar cordeiros: você será atormentado. Carregá-lo: prosperidade e bom futuro.
Cores — Cores claras e alegres: acontecimentos felizes. Escuras: mágoas e aborrecimentos. Branca: inocência, pureza. Amarela: sabedoria, generosidade. Azul-clara: fortuna. Preta: obstáculos. Vermelha: excessos, paixão. Cinza: contrariedades no lar. Rosa: proteja a pessoa querida. Dourada: você gostaria de ser admirado. Laranja: não aprovará atitude de pessoa amiga. Lilás: conseguirá vencer defeitos. Marrom: brigas por excesso de autoridade. Prata: casamento próximo ou vencerá causa justa. Roxa: decisão definitiva e muita sorte. Verde: confiança na vida.
Corneta — Se você ouviu um toque de corneta, receberá boas notícias. Mas se tocou uma corneta, receberá uma recompensa generosa.
Coro — Período de pequenas frustrações.
Coroa — Simboliza a iluminação do ponto de vista espiritual, a glorificação ou conquista dos ideais materiais em sua totalidade: a projeção, a elevação, a fortuna e os bens em geral. Receber uma coroa, ou diadema, ver-se coroado, significa grandes dotes espirituais, sabedoria para o estudante, o intelectual. Mas, para o comerciante ou homem de negócios quer dizer a conquista de dotes materiais, fortuna, êxito, progresso ou promoções. Sonhar com coroa incrustada de pedras preciosas é sinal de fortuna em maior escala. Se a coroa cai ou é retirada, representa perdas.
Coroação — Sucessão de êxitos.
Corpo — Se você vê o próprio corpo: bem-estar e segurança. Corpo de outra pessoa ou animal: inquietações. Corpo em perfeito estado: riqueza. Debilitado ou monstruoso: desonras.
Corredor — Você passará por obstáculos em sua vida.
Corrente — De ferro: casamento infortunado. De prata, ouro ou flores: limão feliz. Usa-la: revezes. Partida ou enferrujada: rompimento.
Correnteza — Se era clara e corria serenamente, continuará com sua vida normalmente. Caso contrário, é provável que encontre obstáculos em seu caminho.
Correr — Correr em sonho é sinal de que você gostaria de escapar de uma situação em que se envolveu. Sonhar que se quer correr e não pode, indica falta de confiança em sim mesmo.
Corretor — Se sonhou com um corretor trate de não fazer especulações.
Corrida — Conte com uma oferta interessante.
Corrimão — Se desceu um corrimão pode esperar um série de aborrecimentos. Mas se subiu apoiando-se nele significa duros esforços antes de atingir o alvo. Um corrimão quebrado, indica obstáculos.
Cortar — Serão sanadas perturbações no círculo familiar.
Cortina — É indicação de assunto privado, reservado, segredos que se ocultam a “sete chaves”. Se a cortina está cerrada, segredos conservados. Se aberta, segredos revelados. Cortina colorida pode significar surpresas agradáveis. Cortinas escuras ou negras, aflições e sofrimento.
Coruja — sonhar com coruja é de mau augúrio, tanto maior quanto for a importância da coruja no sonho. É geralmente sinal de más notícias, fracassos, acontecimentos dolorosos, presságio de doenças e de separação de casais. Em relação ao sonhador, sonhar com uma coruja significa, desconfiança e ameaças exteriores. Deverá ter muito cuidado com o que o rodeia. Se a presença da coruja ocorre num meio familiar, significa também problemas com o cônjuge, questões de infidelidade e grandes conflitos. Apanhar uma coruja: felicidade. Quando a ouvimos o pio de uma coruja: aviso de que se aproxima uma pessoa falsa. Quando ouvimos várias corujas piando, é sinal de falecimento. No entanto, você pode encarar esse sonho do lado positivo, pois ao sonhar com a coruja, você está tendo um aviso. Antecipadamente você está sendo alertado para diversas situações, tendo assim tempo para se defender, cuidar de sua vida de forma a evitar acontecimentos prejudiciais…
Corvo — na Antiguidade o corvo era considerado o mensageiro dos Deuses e portador de boas notícias, porém na actualidade é-lhe dada uma interpretação contrária, sendo considerado de mau agoiro. Há já séculos que esta ave necrófaga está associada a calamidades, à morte, a funerais e às trevas. Sonhar com um corvo é um presságio de grandes tragédias e desastres para si ou para os que lhe são próximos. O piar de um corvo é sinónimo de um funeral. Ver um grande número de corvos numa planície, significa miséria e fome. A única situação em que a presença de um corvo não será negativa é se esta se traduzir na captura de um corvo (significando aí a derrota de quem o quer afectar) ou se vê um corvo morto (significando prosperidade). Se o corvo aparecer falando: solução feliz para os problemas.
Cosméticos — Advertência de que poderá ter revezes profissionais ou de negócios devido à perda da boa reputação. É prudente escolher cuidadosamente suas atividades atuais e seus companheiros.
Costas — segundo Daldis, esta parte do corpo tem relação com a velhice e os ultimos dias da vida. É um bom augurio sonhar com costas largas e fortes. Se vemos as costas de um parente, então haverá que ter cautela com essa pessoa, pois existe grnade probabilidade de ser atraiçoado por ela. Quando se sonha com uma pessoa idosa e encurvado, é um pessimos sinal, pois anuncia situações dificeis de superar. Sonhar que uma mulher lhe vira as costas: oposição no amor. Sonhar que um homem lhe vira as costas: sérias dificuldades. Uma moça que lhe vira as costas: riqueza.
Costelas — Simbolizam a mulher. Costelas quebradas significam sofrimento por causa de mulheres. Podem significar também a estrutura do lar ou do governo por analogia com as “colunas” que sustentam o teto. Neste caso, se estão em bom estado ou bem arrumadas, indicam progresso, felicidade ou o contrário, se estão fraturadas ou em mal estado. Costelas de um esqueleto significam o fim, ou desengano, em relação a objetivos.
Costume — Você terá de usar de firmeza para romper um relacionamento.
Costurar, costureira — Sonhar com costuras ou costureira é indicação de lutas, obstáculos, trabalho penoso, mas conquista após esforço persistente. O tique-taque da máquina trabalhando pode ser indicação erótica. Ansiedade por perda de um amor sensual.
Cotovelo — Um sonho em que você usa os cotovelos para abrir caminho na multidão pressagia notável realização. Mas se recebe cotoveladas, você está sendo injustamente processado. Cotovelos limpos e bonitos indicam boas relações em sociedade e cotovelos sujos significam infelicidade causada por amigos ou familiares. Cotovelo quebrado adverte contra a falta de cuidado em seus negócios.
Cotovia — Ver uma cotovia em sonhos, augura vida longa para o sonhador. Sonhar com cotovia assada é presságio de acidente. Se a cotovia estiver numa gaiola, significa que seus planos fracassarão. Se ela estiver morta: alguém procura a destruição do sonhador.
Couro — Presságio de felicidade.
Couve-flor — Logo você terá melhores experiências quanto ao seu modo de vida.
Covardia — Você enfrentará qualquer desafio.
Coveiro — ver um coveiro na sala da funerária: receberá um aviso de casamento. Sonhar com um coveiro retirando um cadáver de dentro de casa, anuncia felicidade. Sonhar que vai a uma agencia funerária: terá vida longa. Porém se sonhar que você é o coveiro, este sonho anuncia a morte de pessoa conhecida.
Coxo —  geralmente este sonho anuncia a existência de causas que não nos permitem alcançar os nossos objetivos. A felicidade e tranquilidade familiar está sendo afetada, e avizinham-se perdas económicas. Há que se empenhar para resolver as coisas.
Cozinha —O ato de cozinhar durante o sonho representa atingir os propósitos, se conseguir preparar convenientemente os alimentos. Mas se a comida permanece crua, então tenha cuidado, que os negócios não terão temo seguro. Se vemos alguém a cozinhar, indica que o ambiente familiar vai ser beneficiado por acontecimentos imprevistos.
Cravo — Representa o amor e a paixão quando é vermelho, e representa a delicadeza de sentimentos e a ternura quando é branco.  Sefor amarelo: ciúme no amor.  Cravo roxo: exito.
Crédito — Se você sonhou que utilizava seu crédito encontrará algum amigo ou parente desonesto com você. Se o sonho tinha a ver com a utilização de um crédito que não era seu, pode esperar um período de dinheiro fácil.
Credor — Ver em sonho alguém a quem você deve dinheiro é sinal de que foi dormir preocupado. Está angustiado e deve resolver os seus problemas antes de entrar em perigoso estado de nervos, com prejuízo de saúde.
Cremar — Se era você que iam cremar no sonho, não se deixe influenciar por outras pessoas. Se cremavam outras pessoas, o prenúncio é de aquisição de algo precioso.
Crepúsculo — É sinal de cisão, separação entre dois estados, de luz e de sombra. O crepúsculo matutino é o dia que surge, a luz que volta, a vida que retorna, é sempre um bom presságio. O crepúsculo vespertino é indicação de angústia ou nostalgia, melancolia, aflições.
Crescer — Sonhar que se cresce: recompensas.
Criação — Se sonhou com a criação de um animal, cuide primeiro de suas obrigações.
Criada — Sonhar que é uma criada, anuncia obstáculos pela frente. Sonhar que tem várias criadas, anuncia prosperidade. Sonhar que se casa com uma criada: seu chefe se apaixonará por você.
Criança — Sonhar com crianças alegres, brincando, correndo, felizes, é sempre bom sinal e indicação de excelente estado de ânimo e de conquistas espirituais e materiais. Sonhar com meninos é sempre mais benéfico que sonhar com meninas.
Crime — Sonhar que está vendo um crime a ser cometido, anuncia que outra pessoa está desfrutando daquilo que você desejava. Sonhar que foi apanhado cometendo um crime, augura que vai ser colocado face a uma grande tentação. Sonhar que está cometendo um crime: vai ter ganho sobre seus inimigos.
Crisálida — Símbolo de transformação, desejo de modificar, mudar. Geralmente sonho de natureza mística, está relacionado com as aspirações de ordem religiosa. Prenúncio de grandes revelações místicas para o buscador da Verdade espiritual.
Crisântemo — Fidelidade eterna, recordações.
Cristal — Como todas as pedras preciosas, por sua beleza e transparência, está sempre ligado, como símbolo, ao espírito e à mente, como indicação de sabedoria, do amor e da inteligência. Existe e é belo, mas por sua transparência, é como se não existisse. Os cristais são também símbolos da mulher formosa e virtuosa, indica casamento feliz, a conquista venturosa do amor. O cristal amarelo significa debilidade ou enfermidade. Azul, uma experiência mística ou amor profundo. Vermelho, uma ardente paixão ou disputa. Negro, apenas escuro, dificuldades que se aproximam. Um cristal belo e reluzente é sempre indicação de fortuna ou felicidade.
Cristo — Se sonhou com Jesus conseguirá paz de espírito e logo suas condições de vida vão melhorar. Sonhar com Cristo no jardim do Eden: terá grande riqueza. Sonhar com Cristo sendo crucuficado, anuncia que seus inimigos serão derrotados.
Crocodilo — É um símbolo de perigo. Indica que estamos rodeados por todos os lados de más intenções e de traição. Indica que se deve precaver contra a maldade de falsos amigos, contra a manobra de pessoa falsa, contra o que estão tramando sócios ou pessoas das relações do sonhador. Preste especial atenção às acções dos concorrentes nos negócios. Sonhar com muitos crocodilos: grande catástrofe se aproxima. Ver-se matando um crocodilo, pressagia a derrota dos inimigos.
Crucifixo — Ver Cruz.
Crueldade — Significa frustração. Talvez fosse prudente ser mais flexível em suas atitudes e metas.
Cruz — a cruz é um simbolo de grande importancia em quase todas as culturas, pelo que este sonho poderá ter fortes conotações religiosas. A cruz estabelece a relação entre os dois mundos: terrestre, representado pelo seu braço horizontal e celeste, representado pelo seu braço vertical. É também um símbolo astrológico, ligando os quatro signos cardinais de Áries, Câncer, Libra e Capricórnio. Simboliza igualmente os cruzamentos de caminhos, e portanto augura uma escolha. Sonhar que está orando frente a um crucifixo: receberá grandes honrarias. Sonhar que carrega uma cruz: tristezas.
Cuco — Este animal é o mensageiro de um novo destino. Talvez você precise mudar de direção ou mudar a abordagem sobre algum assunto ou situação. Geralmente nos sonhos os cucos profetizam que algo de mau vai acontecer. Sonhar que ouve um cuco: anuncia doença ou morte de alguém que lhe é querida, ou mesmo com um acidente na sua família. Porém sonhar com muitos cucos pressagia acontecimentos importantes e benéficos.
Culpa — Sonhos em que outros são culpados indica amigo desleal. Sentir-se culpado indica necessidade de reparação de alguma injustiça.
cume — significa as metas que queremos alcançar. Sonhar que chegamos ao cimo do cume, augura triunfo naquilo que nos propusemos alcançar. Escalar um cume muito alto: lucro. Colocar uma bandeira sobre um cume: prosperidade.
Cunhada — Ver Irmão.
Curinga — Sua ociosidade pode enriquecer outra pessoa.
Curvar-se — Talvez descubra novo talento ou passatempo.
Cutucar — Se o cutucaram significa que você cria suas próprias atrapalhações. Trate de ser mais confiante. Se sonhou que cutucava outras pessoas, seja menos agressivo.`,
    'D': `Dado — Ver um dado em sonho pode indicar sorte ou azar, dependendo do número que aparece. Também pode ser um alerta para que não conte com a sorte e tome decisões mais conscientes.
Dedo - Fundamentalmente, simbolizam o pai, a mãe, os filhos, os irmãos. Segundo tradição religiosa, os dedos representam as cinco orações básicas, a saber: mínimo, a oração da alvorada; o polegar, oração das nove horas; o médio, oração do meio-dia; o anular, a oração das 3 da tarde; o indicador, a oração do pôr-do-sol. Quem sonha com um desses dedos cortado, machucado ou ferido, deve fazer, na hora correspondente, preces pedindo por seus parentes.
Demônio - É o símbolo universal da vitória do Mal sobre o Bem, ou da luta contínua entre essas duas concepções do Universo em Evolução. Você deve precaver-se contra as artimanhas do destino que poderão estar ocultas na maldade de um falso amigo. Se você sonhar que luta com o demônio e o vence, é sinal de que terá muitas vitórias e jamais perderá uma contenda.
Dentes - Sonhar que está arrancando dentes significa que lhe estão sendo tiradas as possibilidades de luta. Dentes cariados sugerem doença; falhas nos dentes, prejuízo; dentes quebrados, acidente. Sonhar que escova os dentes é sinal de que os sofrimentos e inquietações por que passa serão vencidos e você terá sucesso em seus empreendimentos.
Deserto - Sonhar que está perdido em um deserto é sinal de que você se encontra sozinho diante de uma empreitada e não deve confiar senão em si mesmo para sair-se bem. Ser socorrido no deserto é sinal de ajuda providencial que ocorrerá em momento cruciante de sua vida.
Desfile - É sempre indicação de egoísmo, exaltação da personalidade.
Despedida - Significa perda de algo precioso.
Deus - Ver-se frente a frente com Deus, em sonho, tem a significação do encontro com a maior das fortunas.
Diamante - Sonhar com pedras preciosas é sempre sinal de tesouros ou riquezas, tanto do ponto de vista material como espiritual ou intelectual.
Dinheiro - O dinheiro é energia que se emprega no sentido de elevar-se material, social ou espiritualmente. Receber dinheiro é sempre sinal de fortuna.
Divórcio - Sonhar com divórcio significa, para o solteiro, perda de bens; para o casado, problemas que se resolverão depois de muia luta.
Doces - Sonhar que come doces significa possuir ternamente a pessoa amada.
Dormir - Sonhar que está dormindo indica ilusão, que você está procurando fugir de problema que o aflige.`,
    'E': `Eclipse - A interpretação é de bom presságio para os eclipses do Sol, e de mau para os eclipses da Lua.
Edifício - Construir um edifício é sinal de bons negócios ou ganhos materiais, êxito em empreendimentos. Quanto maior a construção, maior o sucesso alcançado.
Embriaguez - A embriaguez tem sempre significação de frivolidade, vida tola, sem propósito.
Enfermidade - As doenças, nos sonhos, significam falsidade, perigo, mentira, calúnia. Cuidado com pessoas de suas relações. Se é uma criança que está doente, é sinal de sofrimento para a família.
Enterro - Para o homem, boas notícias. Se voce enterra alguém em sonho,está sendo traído.
Escada - Subir escada é sempre sinal de elevação. Cair da escada é indicação de perigo iminente.
Escola – Voltar à escola em sonho pode significar que você precisa aprender algo novo ou que se sente inseguro em relação a alguma situação.
Escravo - O escravo representa as nossas aflições, penas e sofrimentos. Tudo que nos prende ou aflige no plano material, como dívidas, projetos não concluídos. Libertar um escravo de uma prisão é sinal de sucesso nos negócios.
Escudo - Sonhar com um escudo é sinal de proteção.
Espada - Sonhar com espada pode indicar a presença de autoridade em sua vida. Significa ainda o esplendor, a purificação, a vitória em todos os sentidos. Golpear várias vezes com uma espada sem conseguir o intento é sinal de que não atingirá seus propósitos; se o conseguir da primeira vez, terá vitória certa. Símbolo erótico, pode indicar também excitação sexual.
Espelho - Se você é solteiro, é sinal que casará logo. Espelho de ouro significa magnanimidade e fortuna; espelho bom refletor é alegria; espelho "cego" traduz-se por tristezas. Para o presidiário é liberdade à vista.
Estrelas - Estrelas nos sonhos indicam que você terá ajuda de pessoas importantes. É sinal também de sabedoria, riqueza, glória. Estrelas luminosas indicam esplendor. Ver-se coroado com um diadema de estrelas é excelente indicação de fortuna e bens materiais, elevação social, profissional ou espiritual. Ver estrelas durante o dia é sinal de mentira, perda da reputação.
Exército - Uma parada militar, sempre que há harmonia no passo ou na marcha, anuncia boas novas. Sonhar com um exército vitorioso é excelente indicação de sucesso na vida profissional. Em contrapartida, sonhar com um exército em debandada ou com uma multidão ou turba em correria é mau presságio.`,
    'F': `Faca - Se estiver afiada, é sinal de traição e luta; se estiver enferrujada, haverá desentendimentos familiares.
Fama - Você pode estar buscando objetivos inatingíveis .Mas se viu alguém famoso, espere por uma ajuda inesperada.
Ferreiro - É um simbolo de grande importância, e sonhar com um ferreiro em pleno trabalho, movimentando a forja, malhando o ferro, é indicação de que você tem força interior suficiente para concretizar seus objetivos.
Fígado - Vê-lo, no sonho, robusto, vistoso, vivo, vermelho, é sinal de alegria, boa saúde, felicidade, realizações. Sentir, no sonho, dores ou cólicas de figado é sinal de perda de dinheiro.
Flor - Ver um jardim ou muitas flores é indicação de alegria e fortuna; flores caídas do galho sugerem aflições. Sonhar que recebe uma flor de alguém é sinal de casamento.
Fogo - Sonhar que está se aquecendo numa lareira ou à beira de uma fogueira é sinal de fortuna. Fogo durante o dia indica perigo, falsidade. Fogo aceso durante a noite sugere domínio, vitória, fortuna. Apagar o fogo é sinal de mal agouro; soprar as cinzas é perigo iminente. Acender o fogo, pelo contrário, é sinal de que encontrará o que procura.
Fonte - Se a fonte é abundante e dela corre muita água, você terá muita sorte. Se a fonte estiver seca, prepare-se para vencer toda a sorte de obstáculos.
Formiga - Sonhar com formiga é sinal de dificuldades, aflições, trabalho sem futuro.
Fruta - Tem o mesmo significado do ovo. Indica riqueza para o pobre e aumento de fortuna para o rico.
Fuga - Para o homem, traição nos negócios; para a mulher, romance, casamento.
Fumaça - É de mau presságio.`,
    'G': `Galinha - A galinha está intimamente relacionada com a idéia de proteção que a ave, com sua ninhada de pintos, sugere. Ver matar uma galinha é perder a esperança ou a oportunidade em um empreendimento.
Gato - O gato branco ou de cor que não o preto é símbolo de coisa não muito agradável, pois está relacionado com a traição e a adulação. Ver um gato fugindo, escondido ou atacando alguém é sinal de perigo ou traição: seus segredos serão revelados.
Gelo - Simboliza o ressurgimento de um novo homem. Indica também desejo sexual reprimido. Frigidez.
Gigante - Ver um gigante em sonho pode significar o desejo de proteção ou salvação. Ou medo de perdas, covardia ante um inimigo ou adversário.
Granizo - É sempre sinal de aflição e sofrimento.
Gruta - A gruta está relacionada com o mistério, com a sabedoria. É, portanto, símbolo de salvação para a alma, de iluminação para o espírito e refúgio para o corpo. Sonhar que encontra uma gruta é indicação de que resolverá seus problemas e aflições; entrar na gruta indica que receberá muitos bens. É também sinal de graça alcançada.
Guarda - Policial, guarda de segurança rondando a sua casa, é sinal de segurança. O apito do guarda lembra perigo. Vê-lo, no sonho, apitando noite adentro é sinal de inquietação.
Guerra - Presságio de adversidades em quase todos os setores de sua vida.`,
    'H': `Herança - Significa ganhos inesperados de dinheiro.
Herói - Se você é o herói, aguarde críticas impiedosas de alguém que preza muito. Se o herói é outra pessoa, proposta lucrativa à vista.
Hora, Relógio - Indica luta árdua na busca de seus objetivos.
Hospital – Estar em um hospital em sonho pode indicar a necessidade de cuidar da saúde, tanto física quanto emocional. Também pode simbolizar um período de cura e recuperação.`,
    'I': `Igreja - Orar em uma igreja quer dizer arrependimento ou remorso, desejo de regeneração. Pode indicar casamento, para os solteiros, ou o encontro de um verdadeiro amor.
Ilha – Sonhar com uma ilha pode representar isolamento, mas também pode ser um sinal de que você precisa de um tempo para si mesmo, para refletir e se reconectar com sua essência.
Ímã - Indica atração e, por analogia, harmonia com a pessoa amada.
Incêndio - Amor ardente, impetuoso, sufocante. Desejo sexual que se extravasa durante o sonho.
Inferno - Imagem mítica relacionada com a "queda" do espírito evolutivo, o inferno representa remorso ou arrependimento por culpas ou faltas cometidas. Lembra instrumentos de tortura e opressão, o medo da vingança, da prisão. Sonhar com inferno ou que está no inferno não é bom presságio.
Inseto - Problemas com pessoas de suas relações que não são muito sinceras.
Intestinos - Por analogia, coisa oculta. Ver os intestinos de um animal, significa que terá os seus segredos revelados. Cuidado com as confidências.
Inundação - Quando intensa, período de trabalho duro; mais branda, indica o fim de suas preocupações.`,
    'J': `Janela - A janela é a abertura para o mundo exterior. É a iluminação ou solução de um problemaou difícil. Para alguns psicólogos, representa a vagina. A janela aberta sugere atitude erótica da mulher em relação ao companheiro ou amante.
Jantar - Jantar sozinho indica egoísmo, dificuldades criadas por sua conduta. Jantar acompanhado significa problemas solucionados.
Jardim - É símbolo místico e indica o desejo de realização espiritual.
Jarra - Com tampa, é sinal de felicidade e prosperidade. Beber a água do jarro indica boa sorte.
Jasmim - O jasmim é sempre sinal de alegria, felicidade, ventura.
Jaula - Símbolo de prisão, opressão, dificuldades e aflições. Cuidado: seu subconscienteo está alertandoo para alguma cilada da vida.
Jesus - Sinal de força e consolo. Se você pôde se comunicar com Ele, terá paz e muita alegria na vida.
Jogo - Jogo de xadrez indica meditação, solução iteligente de problemas; jogo de cartas sugere aflições; jogo de dominó, isolamento em relação à sociedade ou aos amigos. As pedras são as muralhas do seu isolamento. Se nelas aparecem os pontos que expressam o valor numérico que têm, representam os amigos querendo ajudá-lo. Se não aparecem, os amigos o abandoraram.
Jóias - O sonho com jóias guarda relação com a felicidade e a conquista dos ideais, a fortuna, os prazeres. O joalheiro indica o místico, o sábio, o professor, aquele que nos transmite sabedoria ou soluciona nossos problemas.
Júri - Se sonhar que é membro de um Júri, procure ver o que está errado em sua vida: é sinal de aborrecimentos.`,
    'L': `Lago - Águas tranqüilas indicam alma venturosa e feliz com suas realizações; águas revoltas, aflições ou terrores em relação à vida e aos problemas que enfrenta.
Lágrima - Sonhar com lágrimas indica perda de um filho.
Lama - Andar na lama é sinal que as coisas não andam bem.
Lápis - Por analogia, representa notícias por meio de carta, geralmente pela pessoa amada.
Larvas - Indicam final triste ou desfecho desfavorável de negócios, sociedade ou amor.
Lavar - Lavar-se em sonho é sempre bom agúrio: é indicação de que se libertará de problemas, aflições, dívidas e remorsos.
Leão - Caçar um leão e matá-lo significa vitória sobre as adversidades. Ser perseguido por um leão indica problemas dos quais dificilmente você irá se livrar.
Leilão - Geralmente indica perigo, perdas. Cuidado com os seus pertences.
Leite - Se você é homem e está sugando o leite dos seios de uma mulher é sinal de que terá muito dinheiro. Tomar leite de vaca, indica que seus problemas serão solucionados; tomar leite de ovelha ou cabraé sinal de alegrias e prazeres mundanos.
Leme - Segurar o leme com confiança e levar o barco a porto seguro, é sinal de que atingirá os seus propósitos e fará bons negócios; perder o leme de uma nau indica infortúnio ou aflições.
Lenha - Cortar lenha, é sinal de trabalho penoso, mas que dará bons frutos.
Lira - A lira é um dos mais antigos símbolos herméticos. A Lira de Sete Cordas representa os Sete Planetas Sagrados e os sete graus da Iniciação. O sonho com lira é sempre de natureza mística. Sonhar que toca lira é indicação do estado de sublime "embriaguez" espiritual.
Lírio - Símbolo da castidade da pureza, imagem da criação universal. De natureza lunar, o lírio desperta o lado emocional. Pode significar o desejo ardente da iluminação ou mesmo um alto grau na escala evolutiva espiritual.
Livros - Os livros são símbolos da sabedoria, do intelecto. Sonhar com compra de livros é sinal de que aumentará sua cultura; tê-los simplesmente em uma estante, sem os ler, é sinal de presunção, vaidade, futilidade.
Lodo - Entrar no lodo, é sinal de aflições, dificuldades. Sair do lodo significa salvação, solução de seus problemas.
Lua - A tradição astrológica diz que sonhar com a Lua em Áries prediz dignidades; em Touro, exaltação e fortuna; em Gêmeos, êxito nos negócios e no plano da inteligência; em Câncer, que haverá matrimônio; em Leão, grandes honrarias; em Virgem, oraganização; em Libra, o amor está a caminho; em Escorpião, você está traindo o seu amor; em Sagitário, você vai viajar; em Capricórnio, você vai construir sua casa; em Aquário, sua mente está brilhante, mas cuidado com os negócios; a lua no signo de Peixes prediz altos cargos e bons negócios. Ver a Lua Nova indica atitude mística e oculta.
Luto - Vestir luto por alguém indica aflições, sofrimentos, desgostos. Cuidado: algo está errado em sua vida.
Luvas - Sonhar com luvas de pelica limpas, lustrosas, bonitas, indica sucesso, êxito social. Você vai ganhar um presente. Significa também frivolidades, futilidades.`,
    'M': `Mãe – Sonhar com a mãe geralmente representa proteção, amor e acolhimento. Também pode indicar a necessidade de cuidar de si mesmo ou de resolver questões maternas.
Maçã - Símbolo dos desejos terrestres, está ligado ao "pecado". Daí, sonhar com maçãs pode significar tanto a grande conquista de grandes ideais, quanto remorso ou arrependimento por culpa cometida.
Machado - Símbolo da fortaleza, da força. Sonhar que cortou madeira com um machadoé sinal de vitória sobre os inimigos ou sobre a adversidade.
Madeira - Símbolo da transformação, da magia, do desejo, alquímico de elevação. Cortar madeira é vencer obstáculos espirituais; queimar a madeira é elevar-se através da "morte" e da ressurreição aos mundos superiores.
Mala - Por analogia, é indicação de viagem.
Manteiga - Símbolo de fertilidade. Indica abundância, lucros. No aspecto místico, sonhar com manteiga significa peregrinação aos lugares santos. Desejo de iniciação.
Manto - A interpretação está relacionada com o estado do manto; se rico, bonito, vistoso, brilhante, é sinal de venturas, riquezas e conquistas materiais; se o manto é pobre, rasgado, roto ou velho significa o contrário.
Mar - Significa lucro e fortuna. Tomar banho de mar significa aflições; ver o mar distante é sinal de desejos realizados.
Mel - Materialmente, interpreta-se o sonho com mel como lucros ou ganhos pelo esforço persistente e trabalhoso.
Mendigo - Se um rico sonha com mendigo ficará pobre; mas se é um pobre, ficará rico.
Mesa - A mesa é sinal de abundância, prosperidade. Mesa posta quer dizer fortuna ou conquista.
Missa - Assistir a uma missa indica recompensa.
Moça - Ver uma mulher formosa nos sonhos é sinal de que terá um ano próspero e feliz.
Moeda - Sugere desejo de recompensa. Se no sonho a moeda é de ouro ou de grande valor, a indicação é de lucro, prosperidade; se de pouco valor, de cobre ou de prata, é sinal de dificuldades financeiras.
Moinho - Ver em sonho um moinho trabalhando, moendo muitos grãos, é sempre sinal de abundância e prosperidade.
Monge - Ver um monge nos sonhos expressa o desejo de "entrar dentro de si mesmo" para maior compreensão espiritual. Um monge mal vestido é sinal de hipocrisia, mentira ou mistificação.
Monstro - Ver monstros nos sonhos pode significar um estado de consciência dúbio. Cuidado: você precisa fazer um exame de consciência para melhor situar-se em relação a suas emoções.
Montanha - A montanha é símbolo da dignidade, da majestade, da opulência, tanto para o homem como para a mulher. Ver ou subir montanha é sinal de progresso espiritual ou material; descer da montanha é sinal de perda do prestígio.
Moscas - Revelam o estado de agitação nervosa de quem sonha com elas. Procure dominar os nervos e vencer a timidez.
Muletas - As muletas indicam longevidade.
Muro - Em psicanálise, é o símbolo de proteção materna. A interpretação do sonho depende da solidez do muro. Se ele for alto, de pedra, bem construído, indica segurança e proteção, lucros, fortuna e prosperidade. Um muro destruído é ruína, desgraça, aflições ou sofrimentos. Saltar um muro, se interpreta como traição; cair do muro indica perda da autoridade.`,
    'N': `Nadar - Nadar com desenvoltura significa adquirir fortuna e conhecimento para atingir grandes vitórias materiais. Afundar na água é indicação de perda.
Namorado - Está relacionado com o desejo íntimo de satisfação afetiva ou sensual. Ver-se em companhia do namorado é indicação de satisfação e alegrias sentimentais; brigar com o namorado é sinal de aflições ou hipocrisia.
Nariz - Ver grandes narinas significa triunfo, vitória sobre a adversidade ou adversários. Odores agradáveis sentidos nos sonhos são sempre prenúncio de tranqüilidade.
Nascimento - O nascimento é interpretado como de mau agouro.
Naufrágio - Sonhar com naufrágio é prenúncio de problemas em sua vida material ou espiritual. Faça um exame de consciência, analise-se sistematicamente, veja o que está errrado com você. Se for preciso, adie os seus compromissos.
Navalha - Por analogia, significa as más línguas que falam mal de você.
Navio - É sempre um símbolo de salvação. Entrar em um navio significa felicidade; viajar é sinal de que enfrentará perigos mas se sairá bem. Desembarcar em porto seguro é a solução final de seus dilemas.
Negócios - Sonhar com negócios expressa as nossas aflições durante a vigília. Resolvê-los a contento indica que terá lucros e propostas vantajosas.
Neve - Sonhar com neve é sempre uma sugestão de paz, harmonia, abundância.
Noite - Sonhar com a noite é um mau presságio. Pode indicar estado de desânimo. Cuidado: recupere suas energias, lute com mais entusiasmo para conquistar os seus ideais.
Nuvem – Nuvens em sonho podem representar confusão, incerteza ou tristeza. Nuvens brancas podem indicar paz e tranquilidade, enquanto nuvens escuras podem ser um alerta para problemas. Viajar sobre nuvens, é bom sinal; ver cair nuvens do céu indica fortuna.`,
    'O': `Oásis - Por analogia, sonhar com oásis significa descanso, repouso, fim dos sofrimentos e penas.
Obelisco - Símbolo do raio solar. O sonho com obelisco sugere espírito penetrante, argúcia mental. Também tem, em função da forma, significado fálico.
Obesidade - Sonhar com pessoas gordas ou que está muito gordo é sinal de aumento de fortuna.
Óculos - Símbolo que pode indicar ilusão. Quem sonha com óculos pode estar fora do rumo certo. Reexamine suas atitudes e negócios.
Oficina - É o lugar de trabalho onde se concretizam os ideais, os projetos. Indica trabalho recompensado.
Olho – Sonhar com olho pode representar a necessidade de enxergar algo com mais clareza, a intuição ou a sensação de estar sendo observado.
Olhos - Símbolo solar e da inteligência, do espírito pesquisador. É através dos olhos que entra a luz solar que clareia a inteligência e alimenta o Espírito. Sonhar que tem muitos olhos é bom presságio; olhos grandes, abertos e luminosos são sempre de bom agúrio. Indicam desenvolvimento, aumento de fortuna, fé religiosa, cultura, iluminação.
Ouro - A palavra ouro vem do latim "aurum" e corresponde ao hebreu "aôr", que quer dizer Luz. O ouro, pode significar altas posições, conquistas materiais.
Ovelha - Indica mulher dócil e terna. Ordenhar uma ovelha ou comer-lhe a carne é sinal de prosperidade. Perseguir uma ovelha,sem alcançá-la, é indício de que você está tentando conquistar a mulher errada.
Ovo - Símbolo universal da vida eterna e da imortalidade. É também indicação da potência, da fertilidade e da geração. Alquimicamente, o ovo representa os mistérios contidos nos recônditos da alma humana. Ver muitos ovos é interpretado como fortuna à vista.`,
    'P': `Padeiro - Indica prosperidade, riqueza, abundância.
Padiola - Sinal de preguiça, falta de ânimo. Pode significar acidente.
Palha - De trigo, indica grande fortuna. Muita palha é sinal de dinheiro ganho com muito esforço.
Palmeira - Sonhar que cortou uma, sugere perigo; ver uma palmeira seca, sem folhas, ou palmas, significa prejuízos. Um montedelas é sinal de fortuna; uma palmeira vigorosa, grande, vistosa, carregada de palmas, indica abundância.
Pão – Pão em sonho geralmente é um bom presságio. Pode simbolizar prosperidade, fartura, união familiar e alimento espiritual.
Papagaio - Por analogia, indica um tratante, conversador, aquele boa-fala que nos procura para passar um "conto". Cuidado!
Papel - É sinal de notícias, negócios, contratos que serão assinados. Sonhar com papel em branco significa projetos que serão concretizados.
Pára-quedas - Indica solução de problemas.
Pára-raios - Indica acontecimento inesperado, pensamento repentino, idéia feliz. Impulso que o arrancará da ociosidade.
Parteira, parto - Notícias importantes, soluções ideais de seus problemas, vitória, libertação, viagem. Revelações. Êxito no parto, é indicação de sucesso, mas se o parto for mal-sucedido, é sinal de perigo.
Pavão - Está sempre relacionado com a mentira, o orgulho ou a vaidade. Indica também preocupação com problemas e o encontro de soluções ideais. Mudanças favoráveis.
Perder-se - Perder-se, em sonho, e reencontrar o caminho ou o objetivo, é sinal do fim de uma grande angústia. Perder dinheiro indica desvio moral.
Perfume - Símbolo de reminiscências e lembranças do passado. Sonhar com uma atmosfera carregada de bons perfumes é indicação de mente ansiosa, saturada de lembranças e nostalgias.
Pérolas - Se comprar uma pérola, significa que seus melhores anseios serão conquistados. Ver muitas pérolas é sinal de fortuna, abundância, sucesso na vida.
Peixes - Ver peixes em águas tranquilas, transparentes, é sinal de fortuna, bem-estar. Pescar peixes, significa triunfo sobre a adversidade ou sobre inimigos; comprar peixes indica casamento. Pescar peixes em águas turvas é de mau agouro.
Penas - Sonhar com penas e sinal de satisfação após momentos de aflição.
Peneira - Indica seleção. Sonhar com peneira sugere desejo ou necessidade de separar algo que não deve continuar.
Pombos - Sonhar com um pombal cheio, movimentado, é sinal de progresso; pombal vazio, é mau presságio. Ouvir pombos arrulhando indica ansiedade, angústia.
Ponte - Atravessar uma ponte é sinal de que conquistará os seus ideais e vencerá a adversidade.
Porta - Sonhar com portas abertas significa novas oportunidades; com portas fechadas, problemas, dificuldades.
Praia - O sonho com praia de areia branca, limpa, com águas tranqüilas, indica sempre progresso, e bem estar. Com praia suja e de águas revoltas sugere transtornos e perigos.
Prato - Ver um prato é presença de coisas agradáveis; quebrado, é indicação de perigo.
Prisão - Sonhar com prisão ou que se encontra preso, tem relação com os problemas que o sufocam e afligem. Examine-os.
Procissão - Se acompanha uma procissão, é prenúncio de felicidade.
Pulseira - Mentira, engano, traição, é o que sugere o sonho com pulseira. Alguém o está envolvendo sorrateiramente.
Punhal - Expressa desejo perverso reprimido. Se está oculto na bainha, indica traição ou pensamentos ocultos e mal intencionados. Por analogia, indica, igualmente, intriga, luta.`,
    'Q': `Quadro – Ver um quadro em sonho pode representar a necessidade de analisar uma situação com mais distanciamento ou a busca por uma nova perspectiva.
Quarto - Símbolo de natrureza sexual, a interpretação desse tipo de sonho está em função dos móveis que o quarto contiver. Bem mobiliado e bem iluminado, indica venturas no amor e fortuna; mal iluminado e sem mobília, dificuldades no relacionamento.
Queda - Sinal de perigo (ver Cair).
Queimadura - Problemas à vista.`,
    'R': `Rã - Sonhar com rã indica fertilidade, fecundidade. Haverá mudanças em sua vida. Indica também falsidade: seus segredos serão revelados.
Raio - Símbolo da potência criadora. É indicação de perigo para o setor material. Algo está errado com você. Verifique o que é.
Rato - Símbolo da enfermidade e da morte. É sinal de mau agouro sonhar com rato.
Rede de pescar - Símbolo de riqueza, bens materiais, progresso, abundância. Cheia de peixes, é símbolo de prosperidade; vazia, indica dificuldade.
Relógio - O sonho com relógio revela preocupação com o tempo perdido em trabalho desnecessário ou inútil.
Rio – Um rio em sonho pode representar o fluxo da vida, as emoções e as mudanças. Águas calmas podem indicar tranquilidade, enquanto águas turbulentas podem ser um alerta para desafios.
Rosário - Sonhar com rosário revela vida rotineira, certa, reta, bons costumes. Vida mística.
Rosas - Símbolo absoluto da perfeição, da mulher amada, da concretização do ideal sublime, da purificação, do encontro maior com o ser interior que habita dentro de cada um de nós. É de bom presságio.`,
    'S': `Sabão - Por sua analogia com o ato de limpeza, o sonho com sabão significa dívida ou falta perdoada, alívio das penas.
Sal - Símbolo da força vital, da energia e do dinamismo. Sempre um sonho de bom agouro, que indica ganhos, prosperidade e abundância.
Sala - Símbolo dos órgãos genitais femininos. Sonhar com sala indica desejo erótico. Uma sala bem mobiliada, confortável, é sinal de satisfação de seus desejos; mal arrumada, indica frustrações e decepções amorosas.
Sangue - O sangue está relacionado com abundância, riqueza e prosperidade.
Sapato – Sonhar com sapato pode representar o caminho que você está seguindo na vida, a sua postura diante das situações ou a necessidade de mudança.
Sapatos - Se novos e bem cuidados, é sinal de sucesso, êxito, viagens bem-sucedidas; se rotos ou sujos, indicam dificuldades.
Sino - Ouvir tocar o sino é sinal de alegria, festas, acontecimentos muito importantes.
Sol - Sonhar com o sol brilhante da manhã é sinal de fortuna, elevação, magnitude; com o sol oculto entre o nevoeiro do ocaso é sinal de declínio.`,
    'T': `TÁBUAS – Serrá-las: problemas. Com boas notícias. Vendê-las: pode errar em alguns pontos.
TALISMÃ – Solução de mistério. Uma mulher sonhar com um talismã: perigo por perto; já um homem, poderá ser enganado por um amigo.
TAMANCO – Ver- dificuldades no andamento de seus projetos; evite transações comerciais com pessoas estrangeiras. Usar- aumento de encargos e responsabilidades no serviço.
TÂMARA – Vê-Ias ou comê-las: missão agradável com mulher carinhosa. Caroço de tâmara que se transforma em tamareira: você terá um filho que ficará famoso.
TANGERINA – Lucros. Comprar: desilusão amorosa. Chupar: cuidado com você e sua saúde.
TAPETE – Bonito e confortável, indica satisfação interior. Ver- notícias otimistas, amigos sinceros prontos a ajudar. Comprar- dificuldades provocadas por calúnia de falsos amigos ou parentes. Vender- conforto na vida doméstica.
TARÂNTULA – Você deve cuidar de sua saúde. Procure um médico. Ver mais em: aranha.
TARTARUGA – na antiguidade a tartaruga era o símbolo do mundo, a sua representação. A sua carapaça arredondada simboliza o céu e o ventre liso simboliza a terra. A tartaruga contem em si todos os princípios da harmonia, do alto e do baixo, material e espiritual, masculino e feminino. A luz e a obscuridade confundem-se nela. Sonhar com tartaruga pode representar uma retirada, uma necessidade de proteção e uma certa lentidão. Porém essa lentidão é de verdade uma força imensa, ela simboliza a longa evolução do mundo. A tartaruga é a representação da longevidade, da proteção e da lentidão. Sonhar com tartaruga anuncia uma temporada de pausa na qual se deixam os nossos assuntos (negócios, afectos…) em suspenso. Depois virão então tempos auspiciosos. No campo dos negócios, auspicia atrasos nos recebimentos, que podem implicar pequenos prejuízos, aborrecimentos por questões de dinheiro. O sucesso em seus empreendimentos virá após uma longa e árdua caminhada.
TARTARUGA – Símbolo da construção, da longevidade. Significa que você pode confiar nos seus amigos. Realize sem pressa, mas com perseverança, os seus anseios e ideais.
TATU – Ver um tatu em seu sonho significa que precisa estabelecer limites. Você pode estar criando barreiras entre você e as pessoas que a/o querem conhecer melhor. Indica igualmente algum tipo de dependência. Você precisa ser mais decidido. Ver um tatu em fuga: poderá ter problemas sérios pela frente. Fugir de um: sorte no amor. Caçar um: vitórias sobre seus inimigos. Comer carne de tatu: cuidado com acidente, previna-se. Ver um tatu vivo: sorte para os próximos três dias. Se estiver morto: azar no jogo.
TATUAGEM – Inveja e ciúme rondam você.
TÁXI – Desilusão seguida de vitória.
TEATRO – Indica de modo geral, que você deverá ter cautela nas suas relações interpessoais nos próximos dias, pois estará sujeito a calúnias; intrigas e discussões.
TEATRO – Participar de uma peça como comediante é sinal de sucesso na vida social ou profissional; sair do teatro indica perda do prestígio.
TELEFONE – Se toca e não é atendido, indica notícia desagradável ou aborrecimento. Vê-lo- compra ou venda de imóvel beneficiando você. Falar ao- necessidade de maior comunicação, com novas pessoas- amplie seu círculo de amizade; procure ir à festas e reuniões.
TELEGRAMA – Receber- notícias de parentes distantes convites inesperados; pedido de noivado ou casamento. Enviar- preocupações passageiras no seu relacionamento sentimental; seja mais carinhoso.
TELEVISÃO – Ver- viagem longa mais para negócios do que para diversão. Assistir- sua imaginação não anda muito fértil; procure atividades culturais diferentes, tipo teatro, museus e exposições.
TELHA, TELHADO – Estar no telhado ou colocando telhas, é sinal de proteção, aumento de prestígio. Se o telhado está rachado, há algo de errado em seus negócios.
TELHADO – Cair de um: especulação negativa. Subir por ele: cuidado com investimentos arriscados. Passeai num telhado: triunfo financeiro amoroso.
TEMPESTADE – Denota quase sempre- dificuldades no campo financeiro; econômico e profissional; perigo de perda de emprego; vida sentimental sujeita a contratempos e divergência de opiniões.
TEMPESTADE – Sugere confusão em sua vida material. Procure programar-se.
TERRA – Ver- trabalho fértil e lucrativo; aumento de salário incertezas no amor. Pegar- dificuldades e desgosto em família. Arar- novos empreendimentos lhe trarão estabilidade econômica.
TERREMOTO – É sempre um sonho que revela distúrbios e abalos em sua vida sentimental, afetiva e psíquica. Procure não tomar remédios sem consultar o médico; saúde frágil.
TESOURA – Pode significar construção ou destruição. Se você sonhou com alguém cortando alguma coisa, procure descobrir quem é - ele pode querer prejudicá-lo.
TESOURA – Vê-la- rivais tramam contra você, fique atento e confie na sua integridade, que nada o abalará. Usá-la- vitória sobre seus inimigos e rivais, trazendo grande paz de espírito.
TESOURO – Ver um- sorte no amor e no jogo; realização de objetivo material. Achar um- sua vida terá uma mudança brusca para melhor; felicidade no lar; negócios rendosos estão por surgir.
TESTAMENTO – É um sonho que revela preocupações excessivas e infundadas, com relação ao ser amado e a sua vida profissional; relaxe e pare de pensar tanto assim nos seus problemas; se ocupe.
TESTEMUNHA – Você tem amigos duvidosos. Ser testemunha em tribunal: será acusada(o) injustamente.
TETO – Olhar para o- vida monótona; carência de emoções novas; procure sair mais e se divertir. Vê-lo caindo- problemas financeiros e judiciários; adie assuntos comerciais.
TIGRE – em sonho o tigre, tal como as outras feras, representa geralmente inimigos de peso, rivais a ter em conta. Assim, ver um tigre em sonhos anuncia problemas. Tal situação agrava-se se o tigre lhe parecer particularmente feroz, pois prenuncia que os seus adversários atuam de forma bastante ativa para prejudicar os seus projetos, negócios, empreendimentos. Pior ainda se ele o/a atacar, pois esse sonho anuncia traição. Se pelo contrário, sonhar que foi defendido por um tigre, então tem do seu lado um amigo pronto para a/o defender. Ver um tigre em liberdade, anuncia que você corre algum tipo de perigo, por isso não se deixe dominar pelos seus fortes impulsos e contenha-se. Ver um tigre caçando: o objetivo que você se fixou, comporta grandes riscos. Ver um tigre em catividade: deixe os eventos desenrolar antes de iniciar o que lhe vai no coração. Ver um tigre num circo: o perigo não está onde você pensa. Sonhar que possui um tigre bebé, anuncia laços de amizade duradouros. Se possuir um tigre domesticado, prenuncia uma excelente escolha sentimental. Se o tigre passar por você sem vê-lo, significa que evitará os ataques de seus inimigos. Se combater com o tigre e sair vitorioso, significa que você vai colocar seus inimigos de forma que não lhe poderão prejudicar; se pelo contrário perder a luta, é um mau presságio. Se matar o tigre: sucessos.
TIJOLO – Ver um- segurança e estabilidade em sua carreira profissional; ascensão social e política. Ver muitos- perigo vencido, maus fluidos afastados do lar e da família.
TINTA – Sonhar com tinta é notícia ou carta à vista. Ver- traição e engano no amor; cuidado com pessoas invejosas; evite discussões. Ver derramada- brigas e desentendimentos graves com parentes e amigos.
TIO – De modo geral – indica notícias em breve de parente ou amigo distante; trazendo boas novas sobre uma herança, ou presente valioso. Sorte nos jogos de carta.
TIRO – Dar- graves aborrecimentos; os problemas devem ser enfrentados com muita garra e coragem. Receber- perigo vencido; rompimento de relações amorosas; traição por parte de rivais.
TORRE – Representa a capacidade de resistência, a segurança, tanto no plano psicológico quanto do corpo físico. Torre bem construída e sólida: boas defesas. Torre em ruínas, em mau estado significa doença ou situação crítica; é necessário aumentar as defesas e reforçar a construção. O ambiente (o céu, a paisagem etc.) também influenciam na segurança da torre.
TORRE – Símbolo da proteção, da defesa e, ao mesmo tempo, da Busca do Infinito. Ver em sonho uma torre erguida é sinal de segurança; em ruínas, é indicação de perigo.
TOSSE – Estar com- seu estado emocional anda um pouco abalado procure relaxar e sair mais de casa. Ver alguém com- doenças em família; falecimento de parente próximo.
TOUPEIRA – porque ela escava galerias subterrâneas, a toupeira representa o caminho do pensamento, nomeadamente o inconsciente. Presente em sonho, a toupeira pode revelar a necessidade de procurar em profundidade a existência de um segredo, de algo escondido. Esse significado é reforçado pelo facto de a toupeira ser cega (recusa ou incapacidade de ver). Ver uma toupeira em sonho, indica perigo no tocante a assuntos sentimentais. Se você possuir toupeira, então cuidado, pois tem inimigos desconhecidos. Se você capturar a toupeira, o que está escondido será desvendado, você alcançará destaque.
TOURO – o touro representa a força, o vigor, a virilidade, impulsos selvagens e inconscientes. Em sonhos incarna a autoridade do masculino, a proteção segura. É sinal de potência para o homem e de desejo insaciável para a mulher. É um momento de poderio sexual! Ver um touro em sonhos é geralmente positivo, sendo sinal de abundância, progresso profissional, felicidade doméstica. Se vir o touro pastando, é um feliz presságio, anuncia lucro, prosperidade nos negócios. Se ele estiver gordo, anuncia segurança em sua vida. Porém se ele estiver magro, anunciam-se contrariedades. Se estiver mugindo ou furioso: discussão conjugal. Se vir muitos touros, anuncia que receberá grandes honrarias. Ver-se atacado por um touro: você está rodeado por amigos falsos. Se for perseguido por um touro: certos autores dizem ter o significado de problemas nos negócios devido á ação de competidores, porem, outros tantos referem que nesse caso anuncia que receberá um presente. Se no seu sonho achar um fígado de touro, é sinal de grandes prejuízos nos negócios. Ver um touro branco: fidelidade em amor e em amizades. Se o touro for negro: uma vingança vai ser concretizada.
TRABALHO – É um sonho que indica, quase sempre ascensão em sua carreira profissional;promoção de cargo;fim para seus problemas financeiros;conte também com o auxílio de parentes e amigos.
TRAGÉDIA – Não é um bom presságio, pois denota- complicações- desentendimentos; brigas; desavenças; discussões; em todos os ambientes, quer familiar ou social; evite se expor muito.
TRAIÇÃO – Denota na maioria das vezes que aborrecimentos graves estão por acontecer, que podem ser por desavenças, intrigas, brigas; rompimento de namoro ou noivado; tenha cautela.
TRANÇA – Por analogia, indica intrigas, fofocas, traições.
TRAVESSEIRO – Ver um- conforto e sucesso na casa; visitas de parentes e amigos. Deitar num- fim para os seus problemas de consciência pesada. Comprar um- casamento ou noivado a vista.
TREM – Uma viagem de trem que se efetue agradavelmente e sem incidentes, prenuncia uma conquista de negócios. Mas se a pessoa perde o trem, impedimentos de última hora surgirão como obstáculos. Se se vê passar um trem, é sinal de notícias, boas, se o trem é rápido e mostra vagões novos; más notícias, se aparecer lento, velho e sujo. Quando o trem passa por uma paisagem árida e abandonada, se ficará privado de uma afeição querida. Se o sonhador vê um descarrilamento, deve prever prejuízos em dinheiro, no caso em que os danos sejam apenas materiais; mas se houver feridos, deve-se recear pela saúde de seus familiares.
TRIBUNAL – Um doente que sonha estar num tribunal, sofrerá, em seu estado uma recaída gravíssima. Para os antigos, sonhar-se com um tribunal dá a recear aborrecimentos e dificuldades. A vida íntima será exposta ao conhecimento de todos e são exumados todas as pequenas e grandes faltas que se pode cometer. Se o sonhador se encontra numa posição de juiz, pode estar certo de ganhar uma questão. E também, quando se sonha com um juiz desconhecido que pronuncia uma sentença a nosso respeito, seja ela boa ou má, deve-se crer nela, porque o juiz desconhecido só pode ser Deus.
TRIGO – É o símbolo da fertilidade, indicando assim, que tudo vai correr bem daqui para frente em todos os sentidos; lucros certos em seus negócios; abundância e fartura no lar.
TROVÃO – É de mau agouro esse sonho, pois denota- inimizades; brigas na família; desentendimentos com a pessoa amada; perda de bens e prejuízos de ordem econômica; cuidado com seu trabalho.
TRUTA – ver uma truta em seu sonho, anuncia que suas dificuldades terminarão, pois simboliza prosperidade crescente, entradas de dinheiro. Se pescar a truta, receberá muito dinheiro. Se estiver comendo a truta, então vai ter um período de sorte constante. Porem se a estiver cozinhando: risco de briga com parentes. Se outras pessoas pegarem sua truta, anuncia infortúnio nos assuntos do coração.
TUBARÃO – sonhar com um tubarão anuncia dificuldades para breve. Se lutar com o tubarão e vencer a luta, terá sorte em seus projectos, porém se perder, os seus prejuízos serão grandes. Se capturar o tubarão, fique descansado que as coisas correrão sem problemas. Sonhar que está fugindo de um tubarão, é sinal de doença grave. Se for mordido pelo tubarão: anunciam-se maus resultados em seus negócios.
TUMOR – De modo geral, é um sonho de mau agouro, pois indica problemas de saúde e doenças na família, acarretando grandes tristezas; perda de negócios com prejuízos leves.
TÚMULO – Cavar ou construir uma tumba (túmulo) anuncia uma associação, matrimônio ou nascimento. Desfazer ou derrubá-la indica o final de uma situação difícil. Ver uma tumba anuncia a morte de alguém próximo especialmente se a vemos de passagem, rapidamente). O normal é que nos sugira uma mudança. É um sonho que, de maneira geral, representa perda, que pode ser por falecimento, separação, rompimento de noivado ou namoro; evite as viagens nos próximos dias.
TÚMULO – Símbolo do Inconsciente. Sinal de perigos.`,
    'U': `UVA – Sonhar com uva geralmente é um bom presságio. Pode simbolizar prosperidade, fartura, celebração e alegria.`,
    'V': `Vaca - Símbolo da fertilidade e da abundância. Sonhar com vacas é sempre bom augúrio para todos os setores da vida.
Vassoura - O sonho com vassoura tem diferentes significados; varia conforme as condições da pessoa que sonha. Se é rica, indica diminuição da fortuna; se é pobre, aumento dos bens. Em qualquer caso, pode significar desejo de reforma interior.
Veneno - Cuidado, alguém está tramando contra você.
Vespa - Ser atacado por uma vespa quer dizer que você poderá ser assaltado por um indivíduo perigoso. Indica lutas, ataques, pelejas. Discussão, intriga que deve ser evitada.
Voar - Sonhar que voa horizontalmente sobre uma floresta ou sobre um vale é sempre boa indicação. Significa mudança de um estado para outro: se você está bem, tenha cuidado; se vai mal, poderá melhorar. O sonho com vôo sugere ânsias de viajar. Sugere também alegria, boas notícias, acontecimentos inesperados.
Vulcão - Sonhar com vulcão é sinal de perigo. Ver a erupção é lembrete para que se programe melhor - tudo está errado com você.`,
    'X': `XADREZ – Jogar xadrez em sonho pode representar a necessidade de estratégia, planejamento e inteligência para lidar com uma situação.`,
    'Z': `Zangão – O sonho no qual intervém o macho da abelha geralmente não tem uma interpretação positiva. Pessoas interesseiras querem se aproveitar de você.
Zebra – De modo geral, é um sonho que indica que você deverá ter cautela nos assuntos financeiros e de compra e venda de imóveis; evite assinar contratos nos próximos dias. Se vir uma zebra em seu sonho: viagem para o exterior. Ver uma zebra com filhotes: cuidado com desentendimentos com amigos. Ver uma zebra sendo atacado por animais selvagens: Sua honra corre perigo.Se tocar na zebra: tristeza profunda na família, desentendimento dentro e fora do lar. Ver a zebra no jardim zoologico: cuide de suas amizades.
Zebu – Símbolo de força, vitalidade e saúde.Acinzentado: melhoras financeiras. Escuro: problemas no trabalho, na família e com os amigos, cautela com a alimentação. Ser atacado por um zebu significa azar. Veja mais em: boi.
Zero – Indica que você fechará um círculo em sua vida, que pode ser tanto no plano comercial como no afetivo. Procure pensar em novos objetivos para sua vida futura.
Ziguezague – Estar andando em ziguezague: poderá perder o juízo. Fazer ziguezague com um cavalo: haverá modificações nos negócios. Fazer ziguezague com um carro: você muda de humor fácil. Crianças em: bons dias à frente.
Zodíaco – Sonhar com os signos do Zodíaco: você poderá acumular uma boa fortuna no futuro. Se sonhar com o seu signo, deverá ganhar na loteria.
Zona (boêmia) – É sempre indício de confusões e discussões infundadas de ordem doméstica. No plano afetivo algumas brigas passageiras, porém sem maiores conseqüências. Seja mais cordato.
Zombar – Se zombam de você: cuidado para não ser trapaceada(o).
Zoológico – Ver um jardim zoológico em seu sonho: deverá escolher cuidadosamente suas amizades. Fazer visita a um zoológico: sucesso em relacionamentos amorosos. Visitar o zoológico com a família e crianças: boas esperanças para o futuro. Ver um zôo abandonado, sem animais: poderá enfrentar problemas sérios em família. Crianças passeando num zoológico: felicidade com novo filho e parto sem maiores problemas.`
};

// Function to get the dictionary entry for a specific letter
export async function getDreamDictionaryEntry(letter: string): Promise<string> {
    const upperCaseLetter = letter.toUpperCase();
    
    // First, try to get from Firebase RTDB
    const dbRef = ref(rtdb, `dreamDictionary/${upperCaseLetter}`);
    try {
        const snapshot = await get(dbRef);
        if (snapshot.exists()) {
            return snapshot.val();
        }
    } catch (error) {
        console.error("Error fetching from Firebase, falling back to local.", error);
    }
    
    // Fallback to local data if not in DB or if DB fails
    return dictionaryData[upperCaseLetter] || `Nenhum significado encontrado para a letra ${upperCaseLetter}.`;
}


// Function for admins to update a dictionary entry in Firebase
export async function updateDreamDictionaryEntry(letter: string, content: string): Promise<{ success: boolean; message: string }> {
    const upperCaseLetter = letter.toUpperCase();
    if (upperCaseLetter.length !== 1 || !/^[A-Z]$/.test(upperCaseLetter)) {
        return { success: false, message: "Invalid letter provided." };
    }

    const dbRef = ref(rtdb, `dreamDictionary/${upperCaseLetter}`);
    try {
        await set(dbRef, content);
        // Also update the local dictionaryData for the current session
        dictionaryData[upperCaseLetter] = content;
        return { success: true, message: `Dictionary for letter ${upperCaseLetter} updated successfully.` };
    } catch (error: any) {
        console.error(`Error updating dictionary for letter ${upperCaseLetter}:`, error);
        return { success: false, message: error.message || "An unknown error occurred." };
    }
}

/**
 * Searches for keyword definitions within a given dictionary text.
 * @param fullContent The full text of a dictionary letter.
 * @param keywords An array of keywords to search for.
 * @returns A string containing all found definitions, or a message if none were found.
 */
function findDefinitionsInText(fullContent: string, keywords: string[]): string[] {
    if (!fullContent || !keywords.length) {
        return [];
    }

    const foundMeanings: string[] = [];
    const normalizeText = (text: string) => 
        text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

    // This regex looks for a capitalized word at the beginning of a line, followed by '—'.
    // It's designed to split the text into individual definitions.
    // The (?=...) is a positive lookahead to split without consuming the delimiter.
    const definitions = fullContent.split(/\r?\n(?=[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ][a-zA-Záéíóúàâêôãõç\s-]*?\s—)/);
    
    const searchKeywords = keywords.map(normalizeText).filter(k => k);
    
    for (const def of definitions) {
        const trimmedDef = def.trim();
        if (!trimmedDef) continue;

        // Extract the term (the part before '—')
        const termMatch = trimmedDef.match(/^([a-zA-Záéíóúàâêôãõç\s-]+?)\s—/);
        if (termMatch) {
            const term = normalizeText(termMatch[1]);
             // Check if any of the search keywords are present in the term.
             // This also handles cases where the keyword is a substring of the term (e.g., 'cavalo' in 'cavalos').
             // More robustly, we check if the singular form of the term matches the keyword.
             const singularTerm = term.endsWith('s') ? term.slice(0, -1) : term;
            if (searchKeywords.some(keyword => term.includes(keyword) || singularTerm.includes(keyword) )) {
                foundMeanings.push(trimmedDef);
            }
        }
    }
    
    return foundMeanings;
}

// Function for the AI flow to get meanings for specific keywords.
export async function getDictionaryEntriesForKeywords(keywords: string[]): Promise<string> {
    if (!keywords || keywords.length === 0) {
        return "Nenhum símbolo principal foi identificado no sonho para consulta no dicionário.";
    }

    const uniqueKeywords = [...new Set(keywords.map(k => k.toLowerCase()))];
    let allFoundMeanings: string[] = [];

    // Group keywords by the first letter to minimize DB calls
    const keywordsByLetter: { [key: string]: string[] } = {};
    for (const keyword of uniqueKeywords) {
        if (keyword) {
            const firstLetter = keyword[0].toUpperCase();
            if (!keywordsByLetter[firstLetter]) {
                keywordsByLetter[firstLetter] = [];
            }
            keywordsByLetter[firstLetter].push(keyword);
        }
    }

    // Process each letter group
    for (const letter in keywordsByLetter) {
        const fullContent = await getDreamDictionaryEntry(letter); // Corrected function call
        if (!fullContent) continue;
        
        const meaningsForLetter = findDefinitionsInText(fullContent, keywordsByLetter[letter]);
        allFoundMeanings = allFoundMeanings.concat(meaningsForLetter);
    }
    
    // Remove duplicate entries that might arise from aliases
    const uniqueMeanings = [...new Set(allFoundMeanings)];

    if (uniqueMeanings.length > 0) {
        return uniqueMeanings.join('\n\n');
    }

    return `Nenhum significado específico foi encontrado no dicionário para os símbolos: ${keywords.join(', ')}. A interpretação será baseada no conhecimento geral do Profeta.`;
}

    

    







