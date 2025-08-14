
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
Abismo — Quando você evita a queda, é sinal de que vencerá dificuldades financeiras. Mas se cair, deve ter cuidado com seus negócios.
Abismo — O significado central de sonhar com um abismo é negativo, significando um poço sem fundo da existência. Representa um perigo, anuncia graves dificuldades afectivas e profissionais, más notícias. Sonhar que está à beira de um abismo, indica que é preciso ter cuidado com nossos bens e nossas relações. Porém, se no sonho consegue evitar o abismo, contornar, ou sair dele, então o augúrio é de felicidade, pois é sinal de que num futuro próximo ultrapassará as dificuldades que se avizinham com sucesso. Sonhar que caiu num abismo, alerta o sonhador para ter cuidado em todas as transacções comerciais.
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
Açúcar — Sonhar com açúcar é sempre indicação de prazer, alegria, fartura.
Açúcar — Sonhar com açúcar é geralmente anunciador de coisas boas, prazer alegria e fartura. Ouvirá palavras agradáveis de seus amigos. O açúcar simboliza igualmente as delicias do amor, a felicidade. A vida familiar passará por uma fase de paz e tranquilidade. Sonhar que come açúcar, é indício de satisfação, prazer, alegria. Receber açúcar de presente: alguém vos ama em secretamente. Cozinhar com açúcar, ver açúcar dentro de taças ou colocar açúcar no café ou no chá: alguém quer enganá-lo, tem um amigo falso perto de si. Sonhar que está comprando açúcar: um amigo infiel está tramando contra você. Sonhar com açúcar derramado: harmonia em casa, restabelecimento de amizade ou compromisso desfeito. Se sonhar com uma cana-de-açúcar a crescer, isso significará que acontecerão novos desenvolvimentos que o farão ficar mais perto da fortuna e da glória; porém se vir uma cana-de-açúcar cortada demonstra que sairão frustradas todas as suas expectativas.
Acusar — O ato de acusar é sempre sinal de transferência de responsabilidades. Existem dois tipos de acusações: ser você o acusador ou o acusado e se o acusador for homem ou mulher. Se é você quem está acusando: rivalidades que estão por aparecer. Se a acusação for feita em privado ou diante de poucas pessoas, indica que tem algum leve sentimento de culpa, ao qual poderá facilmente por cobro. Se você for o acusado: intrigas, controvérsias, notícias inesperadas que serão desagradáveis. Cuidado com o escândalo. Sonhar que alguém lhe acusa de ser mentiroso representa um aviso sobre a possibilidade de que alguém pode tratar de tentar enganar-lhe. Ser acusado mas não ser culpado: atrasos nos seus empreendimentos. Provar sua inocência quando acusado: ultrapassará e vencerá as dificuldades que vão surgir. Se o acusador for homem: indica que nos sentimos culpados por algo que tenhamos feito (culpa por acção), mas também anuncia um êxito. Se quem acusa for mulher: indica que nos sentimos culpados por algo que deixámos de fazer (culpa por omissão), mas também anuncia a probabilidade de um infortúnio comercial. O sonhador se acusando a si próprio de erros: terá dinheiro em abundância.
Adaga — a adaga simboliza a força e a protecção. Indicia a existência de inimizades contra as quais deverá proteger-se. Sonhar com uma adaga, anuncia notícias de uma pessoa ausente. Sonhar com várias adagas: deverá precaver-se com traição, acautele-se com os amigos, pois algum poderá tornar-se num traidor. A reflexão e pedir aconselhamento a alguém de sua confiança poderá ajudar a ultrapassar situações inesperadas e desagradáveis. Ter uma adaga: melhoria de sua atual posição. Ter uma adaga dissimulada debaixo da roupa: desconfiança justificada. Atacar alguém com uma adaga: a realização de seus planos está para breve. Ser ferido por uma adaga: chegada de notícias desagradáveis. Ver uma adaga com sangue: traição de parceiros. Ser ameaçado por alguém com uma adaga: por ciúme alguém tenta prejudicá-lo. Encontrar uma adaga: reconciliação com uma mulher.
Adão e Eva — Adão e Eva foram os primeiros a habitar o paraíso, este sonho aproxima o sonhador do momento da criação. Adão significa Terra e Eva significa Vida. Se uma mulher sonhar com Adão: anuncia a chegada de um filho. Sonhar com Adão e Eva, anuncia prosperidade. Falar com Adão: os seus desejos irão tornar-se realidade. Falar com Eva: infelicidade no amor. Uma moça sonhando com Adão: será feliz no amor. Um rapaz sonhando com Eva: encontrará novo emprego. Ao vê-los no jardim, Adão vestido com uma folha e a Eva perfeitamente nua protegida por uma serpente colorida oriental que ornamenta a sua cintura e abdómen, significa que a traição e a doença se vão combinar para lhe tirar a fortuna. Ao ver ou ouvir a Eva a conversar com a serpente, quer dizer que uma outra mulher, falsa, vai tentar deitá-lo abaixo com o objectivo de lhe tirar a fortuna e a reputação.
Adega — Uma adega é o lugar onde encontramos o vinho armazenado em garrafas ou me barris. Sonhar com uma adega representa o conjunto de suas experiências passadas, tanto positivas quanto negativas. Ver uma adega cheia de vinhos e licores anuncia que será implicado em maus negócios, que trarão prejuízo material. A mentira e o engano andarão à sua volta. Se uma mulher sonhar que se encontra numa adega cheia de vinhos: terá uma proposta de casamento de uma pessoa pouco séria.
Adeus — as despedidas significação deixar algo ou alguém para trás (pessoas, casa, situações, hábitos, emprego…). Para uma melhor interpretação deste sonho deverá ter-se em conta a sensação com que se ficou do mesmo. Quando associado com sensações agradáveis, terá uma conotação positiva, como por exemplo afastarmo-nos de coisas que não nos convêm (pessoas desagradáveis, maus hábitos…); se associado a sensações desagradáveis terá uma conotação negativa, anunciando que se está afastando de algo que é bom, de pessoas que nos são benéficas. Ao lançar beijos de adeus para os entes queridos, ou crianças, quer dizer que em breve irá fazer uma jornada. Dar adeus ao companheiro: bons tempos estão a caminho. A pessoa amada lhe dá um adeus: essa pessoa lhe provará sua afeição, seus sentimentos. Familiares lhe dizendo adeus: um momento a sós lhe será benéfico. Dar adeus aos filhos: receberá dinheiro muito em breve. Sonhar com pessoas se dizendo adeus: infidelidade de quem sonha. Dizer adeus a um(a) amante: indiferença de seu amante para com você. Dizer adeus a alguém em ambiente de festividade: visitas agradáveis, reencontros. Dizer adeus com tristeza: dor e perca.
Adivinha / adivinhação — a adivinha é um desafio à nossa inteligência. Se se associa a uma sensação agradável, significa que triunfaremos e alcançaremos nossos objetivos, que concretizaremos nossos projetos graças à nossa inteligência e intuição. Se se associa a uma sensação desagradável; anuncia que deverá ter cuidado, pois outras pessoas poderão tentar enganá-lo. Uma adivinha que você decifra: terá boa sorte. Solucionar um problema de adivinhação: ambiente agradável. Uma adivinha que não consegue solucionar: prejuízos.
Adivinhar — Quando a pessoa que exerce a adivinhação é aquela que sonha: em certas circunstâncias vamos ser úteis a quem nos rodeia, sendo que vão sair favorecidos. No campo amoroso: época de grandes alegrias. Sonhar que adivinha alguma coisa: você deseja conhecer o futuro, mas não consegue. Adivinhar corretamente: viverá uma boa aventura. Adivinhar algo acerca da vida de outras pessoas: você tem falsas amizades. Sonhar com outras pessoas adivinhando acerca de você: será enganado.
Adivinho — Sonhar que visita um adivinho, consultando-o, quer dizer dificuldades que se está passando. Se o adivinho acerta, deve o sonhador procurar seguir-lhe a orientação dada no sonho, se erra, terá muita precaução, evitando cometer o erro. Ver um adivinho, ou um mago no sonho se traduz por anular um trabalho. Se ver na casa de um adivinho representa aflição.
Administrar / administração — Sonhar com um administrador: decepções. Ser chamado por um administrador: melhoria nos negócios. Administrar seu próprio negocio: herança. Administrar negócios de outros: boas atividades comerciais. Ocupar um cargo numa administração: o seu pão quotidiano é um quebra-cabeças. Sonhar com um edifício administrativo: suas esperanças não se irão concretizar. Ver um funcionário da administração: pobreza.
Admirar — Se você está sendo admirado, indica que em breve acontecerá uma transformação na sua vida. Ser admirado por alguém de quem se gosta: amizade. Ser admirado pelos filhos: vida longa. Admirar outras pessoas: infelicidade. Admirar alguma coisa: está rodeado de vazio.
Adobe — Sonhar com adobe, ladrilhos, tijolos crus, barro etc. Quer dizer esforço recompensado, dinheiro ganho em recompensa do trabalho executado. Fabricar tijolos quer dizer dificuldades.
Adolescente — a adolescência é um símbolo de alegria, simpatia. Quando a pessoa que sonha se vê como um adolescente, revela um estado de insegurança e de que estamos procurando alguém em quem nos apoiar. Também pode significar um espírito jovem que faz questão de manter a jovialidade e mente aberta para novos desafios ou uma luta por autonomia.Quando se sonhos com outras pessoas sendo adolescentes, é presságio de más relações com os outros. Ver um adolescente vestido de branco: será favorecido no seu trabalho. Abraçar em seus braços um adolescente: mesmo amadurecido você conserva o seu entusiasmo e a sua frescura de juventude.
Adorar / Adoração — Este sonho está no geral associado ao lado material de vida, está associado aos ganhos, sejam eles ganhos financeiros, sejam ganhos interiores. Adorar pessoa ou objeto apropriado é prenúncio de profunda satisfação e paz. Mas se for um objeto impróprio prenuncia sentimento de desconforto ou culpa. Adorar pessoa proxima: sucesso, felicidade, riqueza. Adora uma mulher bonita: grandes honras e riqueza. Adorar seu marido: felicidade e vida longa. Adorar sua esposa: riqueza. Adoração familiar: alegria. Adorar seu namorado: infortunio nos negócios. Adorar alguém: fracasso nos negócios. Ver um homem adorando uma mulher: insensatez pela qual será castigado.Ensinar crianças a adorar: perseguição. Adorar a Deus e rezar: contentamento, alegria, paz de espirito. Adorar em casa: infelicidade. Adorar na Igreja: os desejos serão concretizados.
Adorno — o adorno é o símbolo de um dom espiritual.Adornos pessoais são advertência de dificuldades sociais no futuro. Um adorno que se vê: pressagia que conhecerá artistas talentosos. Procurar um adorno: o que está fazendo suscitará a admiração de terceiros. Destruir um adorno: algo de belo foi destruído seja por você mesmo, seja por outros. Se você recusou um adorno para sua casa, pode esperar uma agradável mudança nas condições de sua vida ou do local onde mora.
Adotar — Adotar é assumir como seu filho uma criança ou adolescente nascida de outra pessoa e da qual cuidará, apoiará e tomará conta. Sonhar que adoptamos alguém: alguém no nosso meio nos vai pedir ajuda, alguém está precisando de seu apoio. Sonhar que somos adotados: pedido de socorro, vamos ser vítimas de maus intentos por partes de outros. Sonhar que está adotando uma criança: seus nobres sentimentos serão recompensados. Ter filhos adotivos: problemas no amor, dificuldades na vida afectiva. Ser uma pessoa adotada: Ganhos financeiros.
Adulação — Se é hábito sonhar com a adulação, significa servilismo e humilhação. Ver-se em sonho adulando por um interesse material: conseguirá sucesso. Adular um rico, quer dizer êxito imerecido. Adular um mestre, significa progresso espiritual. Adular com o objetivo de instruir-se significa trabalho edificante, propósito conseguido. Ser adulado por uma mulher sugere ajuda a um amigo que se encontra em perigo.
Adultério — O sonho com adultério guarda relação com o desejo do sonhador de se apoderar de bens alheios. Se o adultério é com a mulher de algum vizinho ou de um amigo, você tem inveja deles ou deseja apossar-se de seus bens.
Adultério — sonhar com adultério significa sempre uma insatisfação com nossa situação, insatisfação essa que não se limita ao campo amoroso. Pode ser uma insatisfação interior, uma insatisfação profissional… Sonhar com a esposa cometendo adultério: brigas com os vizinhos. Sonhar com o marido cometendo adultério: herança. Presenciar um adultério: receberá críticas de pessoas amigas, receberá afronta de alguém que não concorda com sua maneira de agir. Sonhar que está traindo ou cometendo adultério: uma forte paixão poderá surgir em sua vida. Ver imagens que caracterizam um adultério: terá pela frente prazeres e alegrias em vários setores, mas que serão passageiros. Se uma mulher sonha com o adultério com o amigo do marido, ela será discriminada pelo seu marido. Quando uma mulher jovem sonha com adultério implica um desejo carnal por realizar. Cometer adultério com uma celebridade: necessidade de reconhecimento, de se sentir desejado(a) e revalorizado(a).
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
Álbatroz — ver um albatroz em seu sonho anuncia boas notícias de uma pessoa desconhecida. Se o vir em cima do mastro de um navio: não é o momento para emprestar dinheiro a ninguém, pode não voltar a vê-lo…
Alçapão — É provável que uma revelação assombrosa se siga a um sonho em que aparece um alçapão.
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
Almoço — Veja Alimento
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
Amarelo — Veja Cores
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
Ancião — Sonhar com pessoas idosas sugere ganhos, abastanças, bens a receber ou dotes espirituais ou mortais. Sonhar que está ficando velho é desejo de sabedoria. Se o velho está sorrindo, quer dizer que o estudante vai passar nos exames.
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
Assembléia — A reunião de pessoas no sonho é sinal de progresso, êxito, fortuna. Se ela é tumultuada ou evitada por meios violento, os presságios são negativos - podem significar perdas, danos, tanto de ordem moral como material.
Assembléia — Sinal de progresso, êxito, fortuna. Se a assembléia se realiza, a indicação é sempre positiva. Se a assembléia é tumultuada ou evitada por meios violentos, então os presságios são negativos, podendo significar perdas, danos, tanto de ordem moral como material.
Assinar — Assinatura é a confirmação de realização de negócio ou velho sonho.
Assistência — Se recebe assistência de alguém, indica que precisará de ajuda. Se deu assistência a alguém, quer dizer que não precisará de ajuda de ninguém.
Assobio — Se você assobiava, pode ser que você venha a se defrontar com críticas injustas. Se ouviu alguém assobiar, terá de rever ou adiar um plano ou projeto.
Astrologia — Significa mudanças importantes em sua vida.
Astrônomo — Precisará esforçar-se e ter muita paciência para alcançar sua mais alta ambição.
Ataduras — Significa influências favoráveis.
Ataque — Ver qualquer animal sofrendo um ataque, indica que pode encontrar frustrações em sua carreira.
Ataúde — Ver-se dentro de um ataúde quer dizer proteção, aumento de força e conquista de fortuna. O ataúde pode estar ligado também a acontecimentos da vida passada. Em certos casos, significa mudanças de opinião ou de conduta, emprego ou residência.
Ataúde — Encontrar-se dentro de um ataúde quer dizer proteção, aumento de força e conquista de fortuna após penosa busca. O ataúde pode estar ligado a acontecimentos da vida passada e que refluem bruscamente. Mudanças de opinião ou de conduta, emprego ou residência. Pode significar casamento para os solteiros.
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
Aurora — Sonhar com a aurora é sempre um bom presságio: o reencontro na vida, novos caminhos a trilhar. Significa também iluminação, sabedoria, a certeza de que o que está realizando é promissor.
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
Aves — as aves associam-se por vezes aos nossos desejos de liberdade. No geral é um sonho de mau augúrio, isto porque pressagia problemas com pessoas do nosso meio devido a afirmações não fundamentadas. Ver aves voando, grandes novidades estão a caminho, por isso aguarde. Sonhar com aves pousadas: você receberá o pagamento de uma dívida que lhe ajudará muito de forma inesperada; aproveite e descanse sua cabeça. Ouvir uma ave macho cantar, anuncia grande prosperidade. Ver aves machos lutando ou comprar aves gordas, anúncio de brigas. Ver uma bela ave domestica, é sinal de sorte no amor.
Avestruz — Sonhar com avestruz é vida longa para quem sonha; ver um ovo de avestruz significa que arranjará emprego; plumas de avestruz indicam dinheiro.
Avestruz — a avestruz é o símbolo da imprudência. Devemos fazer frente às situações desagradáveis que acontecem em nossa vida. Ver a avestruz parada: viagem longa à vista, mas tudo sairá bem. Ver a avestruz correndo: viagens rápidas lhe proporcionarão momentos inesquecíveis. Quando aparecem em grupo: sorte no jogo.
Aviador — Deve voar muito alto socialmente.
Avião — Receberá notícia de parente ou amigo distante. Avião caindo: medo de acidente ou más notícias.
Avisos — Representa ambições ou desejos protelados.
Avó, avô — Sinal de proteção, desde que você sinta no olhar ou gesto dela (e) um certo afeto. Herança próxima.
Azedo — Corre perigo de sacrificar sua própria felicidade pelo êxito material.
Azeite — Em geral o azeite significa sabedoria, iluminação, paz espiritual. Solução inteligente de grandes problemas. Ser untado com azeite indica cura de uma enfermidade. Sonhar com azeite quer dizer também ganhar muito dinheiro.
Azeitonas — Ganhos ou gravidez próxima.
Azia — Deve cortar as despesas com os prazeres da vida em lugares poucos recomendáveis.`,
    'B': `BABA – Sonhar com baba pode significar falta de recursos financeiros, mas também pode ser um alerta para que evite excessos ou desperdícios.
Babar — Se você bancou o bebê em seu sonho, terá a oportunidade de extraordinário prazer sexual.
Babuíno — No geral, representa sorte. Se é solteiro, não tardará a fazer um casamento feliz. Se não é, pode melhorar de status. Se a sua maior preocupação são os negócios, então terá sorte em tudo o que fizer.
Bacia — Se a bacia estava cheia, espere brigas de família e decepções amorosas. Se estava vazia ou estragada, êxito.
Bagagem — Bagagem pesada: perda de dinheiro. Leve: receberá dinheiro atrasado. Perder a bagagem: brigas em família. Parentes com bagagem: cautela comercial.
Bagos de uva — Ver Uva.
Baia — Ver Cavalo.
Baile — O sonho com baile tem duplo sentido, podendo indicar infortúnio se quem sonha se encontrava dançando com pessoa desconhecida. Pode também indicar alegria, prazeres, prosperidade. Um baile de confraternização, por acontecimento meritório, é indicação de vitórias e conquistas.
Bainha de roupa — Ver Roupa.
Balde — Tirar água de um poço com um balde para servir alguém, matar a sede de gente ou de animais, regar plantas é sinal de vida altruísta, prática do bem. Mas se a pessoa usa a água somente para si, é sinal de egoísmo. A mulher que sonhou que regava um formoso jardim, com certeza tem o seu amor correspondido. Tirar água de um poço com um balde e passá-la para uma caixa de água de propriedade da pessoa que sonhou, é sinal de atividade ilícita ou egoísta.
Baleia — a baleia representa uma grande força da natureza. Terá energia redobrada para enfrentar a luta, os problemas da vida. Tenha força e confiança no futuro. A baleia presente no sonho revela que uma página de sua vida vai ser virada, e você vai poder recomeçar com novas bases, bases sãs e boas. Deve fixar novos objectivos em sua vida e ter um moral de ferro. Uma nova motivação vai habitar você, e estará de novo pronto/a para conquistar o mundo! Assim ver uma baleia em seu sonho é de bom augúrio, anuncia que bons tempos estão chegando. Poderá receber brevemente uma ajuda inesperada. Nadar com a baleia: ajuda de uma pessoa bem posicionada. Indica sucesso para artistas e intelectuais. Mas se você estiver apenas observando a baleia, você tem uma inimizade secreta…
Banana — Banana é sempre sinal de dinheiro para o que sonha. Pode significar também um símbolo fálico, força sexual contida, ejaculação noturna para o homem, desejo sexual para a mulher. Erotismo em geral. Se um comerciante sonhar que está comendo banana, ou mesmo vê-la, é sinal de prosperidade nos negócios.
Banco — Banco vazio indica perdas. Se sonhou com um funcionário em um caixa de banco é aviso contra descuidos em assuntos comerciais. Se você estiver depositando ou recebendo dinheiro, pode esperar sorte nos negócios.
Bandeira — A bandeira é símbolo da autoridade. A cor da bandeira é importante na interpretação do sonho; se é branca, indica vida de solteiro; se é amarela, você alcançará fama intelectual; se vermelha, indica vitória depois de muitas lutas; se é verde, viagem próxima.
Bandeja — Sonhar com bandeja significa desejo de proteção, aflições por que passa o que sonha. A mulher sonhou que carregava uma bandeja está ansiosa por marido. O homem, na mesma situação, busca a mulher honrada para casar. A presença da bandeja no sonho pode indicar o alívio dos sofrimentos.
Bandido — Se você foi vitima de um bandido, o caso é de má digestão. Se foi testemunho de roubo, é provável que esteja formando planos de ação que talvez o atrapalhem, portanto, desista deles.
Bandolim — Ver Música.
Banheira — Banheira vazia é sinal de que tomará decisões ou de que agirá motivado pela ira. Banheira cheia de água é sinal de que se deve rever o plano favorito.
Banho — O banho, no sonho, significa, para a mulher, desejos carnais não satisfeitos, adultério. Traz sempre recordações amorais, emergindo da alma do que sonha: desejos carnais não satisfeitos, vontade da mulher ter relacionamento sexual com outro homem que não o marido. No homem é um atentado ao decoro de uma mulher, sedução. Uma das indicações do banho em sonho é o desejo de se livrar de uma aflição ou prejuízo.
Banimento — O sonho de ser forçado a deixar seu próprio país, sua casa ou seus entes queridos promete grande prosperidade ao sonhador.
Banjo — Ver Música.
Banquete — O banquete é sempre o retrato fiel do relacionamento do que sonha com as pessoas de seu ambiente. Significa em princípio o pagamento justo pelo prejuízo causado a alguém.
Baque — Uma surpresa sem conseqüências, mas agradável.
Bar — Você perde seu tempo com coisas sem importância.
Baralho — Jogar: alguém lhe fará uma revelação totalmente inesperada. O sonho com baralho indica que você deve tentar a sorte.
Barata — Sonhar com baratas representa sua própria necessidade de renovar, limpar e rejuvenescer seu ser psicológico, emocional ou espiritual. Deveria avaliar os aspectos mais importantes de sua vida. Também costuma interpretar-se a presença de obstáculos ou problemas. Nossa atitude e atividade no sonho é importante. Este sonho não representa bom agouro, pois geralmente mostra o lado pecaminoso da pessoa. Pessoas á sua volta dizem mal de você. Se matamos ou combatemos às baratas os obstáculos serão superados. Se não fizermos nada, significa uma falta de consideração e entendimento para pessoas próximas. Apenas ver uma barata: dificuldade em viagem.
Barba — Sonhar com barba é sempre sinal de prosperidade, riqueza, bens materiais. Mas se a barba é grande demais, significa aflições e projetos não realizados. Barba bem escura indica riqueza, prosperidade. Barba amarela sugere enfermidade e aflições.
Barbante — Sonhar com pedacinhos de barbante significa que você pode estar sofrendo alguma forma de repressão sexual ou sentindo algum medo reprimido.
Bárbaro — Envolver-se em sonhos com bárbaros é bom presságio, mas só no caso de você não ter sentido medo. Se eles te perseguiram ou capturaram é sinal de reveses comerciais.
Barco — Momento difícil de passar. Atravessar um rio de barco: alegria e prosperidade se o tempo estiver bonito. Barco atracado: entrada de dinheiro. Em alto mar: precaução. O barco pode indicar mudança no modo de viver.
Barômetro — Bom tempo para os negócios.
Barraca — Estará protegido de diversas dificuldades.
Barragem — Se a barragem está alta, deve esperar um pouco antes de concretizar planos. Se a barragem estiver alta, reatará com um antigo relacionamento.
Barreira — Ver Parede.
Barriga — Sua própria barriga: saúde. Sentir dores: perturbações em negócios. Barriga inchada ou grande: sorte aumentada. Barriga de gravidez:amadurecimento. Ver barriga de outra pessoa: intrigas.
Barril — Barril em pé, cheio e em boas condições significa segurança financeira. Barril deitado e rolado deve tomar medidas para proteger o próprio emprego.
Barro — Barro puro e virgem é sinal de perigo de vida, enfermidade. Barro preparado para a construção, argamassa, indica firmeza, conduta certa, segurança. Tem duplo sentido o sonho com barro.
Barulho — Perturbações e obstáculos.
Bastão — Símbolo duplo. Sonhar com bastão com idéia de desejo de ataque sugere homem autoritário, a autoridade, a honra, o poder. Sonhar que empunha um bastão significa que encontrará a proteção de pessoa de grande hierarquia. Se está amparado por um bastão, é dificuldade ou perda de poder, prestígio ou dinheiro. Ver-se em sonho com um bastão quebrado indica perda de posição, emprego ou fortuna.
Batalha — Pode se envolver em graves discórdias. Se estava do lado vencedor, é presságio feliz para seus atuais interesses amorosos.
Batata — Se você comeu batata em sonho, significa segurança e serenidade. Se sonhou que desenterrava batata, cozinhava ou plantava, quer dizer sorte.
Bate-boca — Sonho em que você ouve ou se mete em um bate-boca mostra que você tem tendência em deixar as outras pessoas influenciarem em suas decisões. Confie em você mesmo.
Bater — Bater em alguém: embaraços. Bater em animal ou objetos: revolta, insatisfação. Bater com o carro: intrigas.
Batida — De automóvel: seja mais prudente em todos os setores, pois corre o risco de acidente, seja de carro mesmo, acidente comercial, financeiro ou amoroso.
Batismo — Assistir a um batizado: sorte no jogo durante 8 dias. Ser batizado: dificuldades superadas.
Batom — Usar batom: você está cercado por amizades falsas. Outras pessoas usando batom: traição profissional. Comprar batom: frivolidade. Homem com batom nos lábios: problema conjugal.
Baú — É sinal de dinheiro para os pobres e de casamento para os solteiros. O baú é indicação da casa, da família, da esposa do que sonha. Se é pobre quem sonha com o baú, quer dizer que terá dinheiro e vai viajar. Se solteiro, vai casar brevemente.
Baunilha — Se sentiu o cheiro ou gosto de baunilha em sonho, pode contar com um convite gratificante para logo.
Bazar — Indica alegria.
Bêbado — Fuja das más companhias. Mude seus atos e vencerá.
Bebê — Felicidade. Ser um bebê: você é amado loucamente.
Beber — Sonhar que está bebendo água limpa e cristalina significa desejo místico e profundo de aumentar a cultura. Também indica desejo altruísta de ajudar a humanidade. A água é símbolo da alma e quem em sonho bebe água, terá fortuna espiritual.
Beca — Sonhar com beca acadêmica significa realização de ordem inferior e pior que a esperada.
Beija-flor — Êxito rápido em sua vida. Ver um beija-flor em seu sonho sugere que suas idéias e conceitos aparentemente pequenos podem possuir grande potencial e poder. Ver muitos beija-flor, significa que seus negócios vão ser bem sucedidos. Se sonhar que é dono de um beija-flor, então anuncia-se uma viagem a um país.
Beijo — O beijo é símbolo do triunfo sobre um inimigo. Beijar a pessoa amada é sinal de dinheiro chegando. Beijar uma criança indica amizades. Ser beijado por Deus indica que qualquer pedido será atendido.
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
Bola — Sonhar com bola de jogo indica preocupações, disputas. Bola colorida, ou branca e limpa, indica vitórias. Se a bola é escura, suja ou furada, é sinal de perdas.
Boliche — Presságio feliz.
Bolinha de gude — Ressurgimento de um caso de amor do passado ou a renovação de uma amizade preciosa.
Bolo — Prossiga com seus planos em segredo. Bolo feio é sinal de obstáculos.
Bolsa — Bolsa vazia é mau presságio. Se contém dinheiro, significa sabedoria, conhecimento, riqueza moral. Se está aberta ou rasgada indica perda de dinheiro.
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
    'C': `Cabelos - Ver uma cabeleira comprida pressagia vida longa; se fez tranças com os cabelos significa dívidas.
Cabra - Sonhar com cabra é sinal de abuncância.
Caçar - Se você consegue aprisionar a caça, é sinal de que vencerá seus inimigos ou terá seus desejos realizados; matar a caça indica que você poderá ser ferido ou magoado. Caçar feras ou animais selvagens de grande porte, significa progresso, vitórias.
Cadernos - Revela preocupações em ordenar os negócios, que poderão ir bem ou mal, conforme o estado dos cadernos.
Cálice - O cálice lembra o vaso sagrado que, na missa, é símbolo do sacrifício. Dessa forma, sonhar com cálice significa sofrimento e perdas.
Calvície - Sonhar com a calvície de alguém é sinal de dinheiro.
Cama - Se é oleito nupcial, sinal de felicidade; se a cama é bem ornamentada, indica elevação social; se é pobre, sem colchão ou de palha, significa penúria ou pobreza. Cama de madeira é bom augúrio.
Caminho - Seguir a passos ligeiros por um caminho aberto indica vitória sobre os adversários e conquista de alta posição na sociedade. Se o caminho é tortuoso ou difícil, é sinal de muitas dificuldades.
Camisa - Camisa de mangas compridas denota abundância; de mangas curtas ou sem mangas significa modéstia, pobreza, mas valor moral. Sonhar com camisa manchada, ou suja, indica perda de prestígio, penúria material ou moral; camisa amarela sugere saúde ruim; camisa azul não é de bom augúrio.
Cântaro - Sonhar com cântaro significa remorsos, arrependimento por haver cometido uma ação condenável. Se uma mulher grávida sonhar com cântaros, pode acreditar que terá filho homem.
Cantiga - Dependendo do canto, pode significar harmonia, felicidade, alegria próxima ou bom negócio; se o canto é desafinado ou desagradável, é sinal de infortúnio ou perda, que pode ser material ou de qualquer outro tipo. Se é você quem está cantando, indica sucesso.
Caranguejo - Sonhar com caranguejo indica dificuldades com um amigo ou pessoas de seu relacionamento. Comer caranguejo traz bons presságios.
Caridade - Sonhar que efetuou obra caridosa ou que praticou ato de caridade é sinal de remorso ou arrependimento. E também de alegrias que se aproximam.
Carne - Sonho com carne cozida prediz fortuna; se está crua, sinal de sofrimento próximo . Se é mulher que sonha com carne, significa adultério.
Carneiro - O carneiro é símbolo de poder e de autoridade. Ver um carneiro em sonho é sempre um bom augúrio. Comer-lhe a carne indica traição; ver carneiro branco é felicidade; preto, significa infortúnio ou problema à vista; ser atacado por um carneiro quer dizer ofensa; tosquiar carneiro é trabalho lucrativo; vender-lhe a lã é dinheiro na certa; montar um carneiro é sinal de elevação social.
Carro - Sonhar que está dirigindo um carro indica vitória após muito trabalho e esforço. Seo carro é seguido por gente, principalmente a pé, indica promoção, elevação profissional, vitória política. Se o carro enguiça na viagem quer dizer obstáculos, perda de cargo ou de prestígio social.
Carta - É sonho que sugere movimento, viagens, notícias, mudanças. Carta fechada significa fidelidade; carta aberta é desejo revelado.
Casa — Se a casa é sua, pode representar seus próprios sentimentos e emoções. Se for uma casa desconhecida, pode simbolizar novas oportunidades ou desafios. Se a casa é bem arrumada, bonita, pintada, bem decorada e com móveis limpos, é sinal de boas notícias, progresso, felicidade, riqueza e bem-estar. Se a casa é grande e confortável, quer dizer grandeza de espírito, magnanimidade, generosidade. Entrar em sonho numa casa e dela sair livremente, indica, para o preso, a liberdade; para o enfermo, a cura; para o pobre, a fortuna; para o ansioso, a satisfação de seus desejos.
Casamento -Significa felicidade. Se você é homem e sonha que casa com uma desconhecida, vêm por aí mudanças ou viagens. Se a mulher está bem vestida, o casamento será feliz. Se suja e enferma, cuidado com sua vida afetiva. Se você é mulher e sonha que está casando com um homem idoso, é sinal que terá proteção por toda a vida.
Cavalo -Se o cavalo é forte e musculoso, sugere vitória sobre os inimigos. Possuir muitos cavalos sugere força e riqueza. Sonhar que cavalga uma égua sem freio ou sela, indica perigo ou erro que cometerá brevemente. A corrida impetuosa de um cavalo é sinal de vitória. Ver um cavalo saltar obstáculos significa que vencerá uma contenda. Ser mordido ou pisado por um cavalo quer dizer perda de prestígio ou de cargo.
Cavar - O ato de cavar a terra, no sonho, é prenúncio de dinheiro. Se quem sonha fica dentro da cova, é sinal de prisão ou perda; se sai, é bom presságio: liberdade para o prisioneiro, lucros para o negociante.
Cegueira - É sinal de tristeza ou prejuízo.
Céu - Quando estiver claro, sinal de sorte; carregado, obstáculos à vista; cinzento, período de lutas e presença de amigos leiais.
Chifres - Sonhar com chifres é de bom agúrio. Vê-los saindo de sua cabeça, indica sucesso em qualquer empreendimento.
Cidade - Grandes chances de sucesso em seus projetos. Se a cidade estiver vazia, é sinal de problemas financeiros.
Cinzas - Sonhar com cinzas indica negócio ilícito.
Cipreste - Significa vida longa ou que um projeto em andamento chegará a bom termo.
Colar - Para a mulher, o colar de pérolas é prenúncio de felicidade, alegria, luxo. Um colar pobre ou com poucas pérolas, fraco ou delgado, é sinal de pobreza e dificuldades; o colar de ferro indica marido grosseiro, bruto; de madeira, é sinal de que você será enganada. Para o homem, sugere união, harmonia familiar.
Cobra - Revela traição e sexualidade. Fique atento e busque equilíbrio em sua vida social.
Colina - Símbolo de elevação social, profissional, indica grandeza interior e sabedoria. Estar sobre uma colina, atingir-lhe vitoriosamente o topo, significa vitória sobre os obstáculos. Sonhar que desce uma colina é perda de prestígio.
Combate - O combate significa a luta interna entre o EU superior e a parte negativa da personalidade. Medite e procure descobrir o que está errado em seus atos, para tomar decisões acertadas.
Comer - Se o alimento é de bom aspecto e sabor, indica sucesso e êxito na vida; se ocorre o contrário, há perigo de mudanças, discórdias. Se você come no sonho, com a mão direita, tudo irá bem; se for com a esquerda, é sinal de problemas. Se a comida é doce, indica amor e fortuna; se é salgada, você será enganado brevemente.
Comércio - Realizar em sonho o ato de vender ou comprar é sempre bom sinal. Você terá êxito nos negócios e projeção social.
Confissão - Geralmente indica fortuna próxima, elevação, favores, dignidades.
Convento - Sonhar que está entrando em um convento sugere sublimação, alívio, salvação, recuperação, perdão. É sempre sinal positivo de ganhos, tanto do ponto de vista material quanto espiritual.
Copo - Um copo, no sonho, é simbolizado pela pessoa que você ama. Se está vazio, não aposte em seu novo amor; se contém bebida doce ou agradável, seu parceiro é fiel e lhe trará grandes alegrias; se o conteúdo é desagradável,você não é correspondido; se contém veneno, é sinal de traição.
Corda - Segurar no sonho um cordão ou uma corda, expressa perseverança e êxito em seus empreendimentos. Na psicologia freudiana tem significado fálico ou erótico.
Coroa - Receber uma coroa ou diadema significa grandes dotes espirituais. Para o comerciante ou homem de negócios quer dizer êxito, progresso. Sonhar com coroa incrustada de pedras preciosas é sinal de fortuna. Se a coroa cai ou é retirada, representa perdas.
Costurar - Sonhar com costuras ou costureira é indicação de lutas, obstáculos, trabalho penoso, mas de conquista após esforço persistente.
Criança - Sonhar com crianças alegras, brincando, correndo, felizes, é sempre bom sinal e indicação de excelente estado de ânimo e de conquistas espirituais e materiais. Sonhar com meninos é sempre mais benéfico que sonhar com meninas.
Cruz - É prenúncio de grande felicidade, depois de muita luta. Significa também vitória do prazer sobre a dor.`,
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
Sala - Símbolo dos órgãos genitais femininos. Sonhar com sala indica desejo erótico. Uma sala bem mobiliada, confortável, é sinal de satisfação de seus desejos; mal arrumada, indica frustrações e decepções amorosas.
Sal - Símbolo da força vital, da energia e do dinamismo. Sempre um sonho de bom agouro, que indica ganhos, prosperidade e abundância.
Sangue - O sangue está relacionado com abundância, riqueza e prosperidade.
Sapato – Sonhar com sapato pode representar o caminho que você está seguindo na vida, a sua postura diante das situações ou a necessidade de mudança.
Sapatos - Se novos e bem cuidados, é sinal de sucesso, êxito, viagens bem-sucedidas; se rotos ou sujos, indicam dificuldades.
Sino - Ouvir tocar o sino é sinal de alegria, festas, acontecimentos muito importantes.
Sol - Sonhar com o sol brilhante da manhã é sinal de fortuna, elevação, magnitude; com o sol oculto entre o nevoeiro do ocaso é sinal de declínio.`,
    'T': `Taça - Se o sonho é com taça contendo água ou vazia, é sinal de vida fútil, sem significado; com vinho, alegria, felicidade; taça de cristal brilhante é sinal de fortuna.
Tambor - Sinal de notícia inquietante.
Tapete - Bonito e confortável, indica satisfação interior.
Tartaruga - Símbolo da construção, da longevidade. Significa que você pode confiar nos seus amigos. Realize sem pressa, mas com perseverança, os seus anseios e ideais.
Teatro - Participar de uma peça como comediante é sinal de sucesso na vida social ou profissional; sair do teatro indica perda do prestígio.
Tesoura – Uma tesoura em sonho pode representar a necessidade de cortar algo de sua vida, como um relacionamento, um hábito ou um sentimento.
Tinta - Sonhar com tinta é notícia ou carta à vista.
Torre - Símbolo da proteção, da defesa e, ao mesmo tempo, da Busca do Infinito. Ver em sonho uma torre erguida é sinal de segurança; em ruínas, é indicação de perigo.
Trança - Por analogia, indica intrigas, fofocas, traições.
Túmulo - Símbolo do Inconsciente. Sinal de perigos.`,
    'U': `UVA – Sonhar com uva geralmente é um bom presságio. Pode simbolizar prosperidade, fartura, celebração e alegria.`,
    'V': `Vaca - Símbolo da fertilidade e da abundância. Sonhar com vacas é sempre bom augúrio para todos os setores da vida.
Vassoura - O sonho com vassoura tem diferentes significados; varia conforme as condições da pessoa que sonha. Se é rica, indica diminuição da fortuna; se é pobre, aumento dos bens. Em qualquer caso, pode significar desejo de reforma interior.
Veneno - Cuidado, alguém está tramando contra você.
Vespa - Ser atacado por uma vespa quer dizer que você poderá ser assaltado por um indivíduo perigoso. Indica lutas, ataques, pelejas. Discussão, intriga que deve ser evitada.
Voar - Sonhar que voa horizontalmente sobre uma floresta ou sobre um vale é sempre boa indicação. Significa mudança de um estado para outro: se você está bem, tenha cuidado; se vai mal, poderá melhorar. O sonho com vôo sugere ânsias de viajar. Sugere também alegria, boas notícias, acontecimentos inesperados.
Vulcão - Sonhar com vulcão é sinal de perigo. Ver a erupção é lembrete para que se programe melhor - tudo está errado com você.`,
    'X': `XADREZ – Jogar xadrez em sonho pode representar a necessidade de estratégia, planejamento e inteligência para lidar com uma situação.`,
    'Z': `ZEBRA – Sonhar com zebra pode representar a dualidade, a união dos opostos ou a necessidade de encontrar um equilíbrio em sua vida.`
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
        const fullContent = await getDreamDictionaryEntry(letter);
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

    

    




