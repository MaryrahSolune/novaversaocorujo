// src/lib/cigano-constants.ts

export interface CiganoCard {
    id: number;
    number: string;
    name: string;
    image: string; // Manter a imagem para a UI
    keywords: string;
}

// Definição das 36 constantes do baralho cigano
export const CIGANO_CARDS: CiganoCard[] = [
    { id: 1, number: "01", name: "O Cavaleiro", image: "/taro/cavaleiro.png", keywords: "movimento novidades" },
    { id: 2, number: "02", name: "O Trevo", image: "/taro/trevo.png", keywords: "sorte contratempos" },
    { id: 3, number: "03", name: "O Navio", image: "/taro/navio.png", keywords: "mudancas viagens" },
    { id: 4, number: "04", name: "A Casa", image: "/taro/casa.png", keywords: "estabilidade familia" },
    { id: 5, number: "05", name: "A Árvore", image: "/taro/arvore.png", keywords: "saude ancestralidade" },
    { id: 6, number: "06", name: "As Nuvens", image: "/taro/nuvens.png", keywords: "confusao clareza" },
    { id: 7, number: "07", name: "A Serpente", image: "/taro/serpente.png", keywords: "mentiras renovacao" },
    { id: 8, number: "08", name: "O Caixão", image: "/taro/caixao.png", keywords: "encerramento ciclos" },
    { id: 9, number: "09", name: "O Buquê", image: "/taro/buque.png", keywords: "criatividade alegria" },
    { id: 10, number: "10", name: "A Foice", image: "/taro/foice.png", keywords: "cortes colheita" },
    { id: 11, number: "11", name: "O Chicote", image: "/taro/chicote.png", keywords: "brigas energia" },
    { id: 12, number: "12", name: "Os Pássaros", image: "/taro/passaros.png", keywords: "comunicacao leveza" },
    { id: 13, number: "13", name: "A Criança", image: "/taro/criança.png", keywords: "espontaneidade imaturidade" },
    { id: 14, number: "14", name: "A Raposa", image: "/taro/raposa.png", keywords: "estrategia cautela" },
    { id: 15, number: "15", name: "O Urso", image: "/taro/urso.png", keywords: "superprotecao apego" },
    { id: 16, number: "16", name: "A Estrela", image: "/taro/estrela.png", keywords: "proposito destino" },
    { id: 17, number: "17", name: "A Cegonha", image: "/taro/cegonha.png", keywords: "cocriacao novidades" },
    { id: 18, number: "18", name: "O Cão", image: "/taro/cao.png", keywords: "companheirismo lealdade" },
    { id: 19, number: "19", name: "A Torre", image: "/taro/torre.png", keywords: "autoconhecimento distanciamento" },
    { id: 20, number: "20", name: "O Jardim", image: "/taro/jardim.png", keywords: "vida social" },
    { id: 21, number: "21", name: "A Montanha", image: "/taro/montanha.png", keywords: "desafios obstaculos" },
    { id: 22, number: "22", name: "Os Caminhos", image: "/taro/caminho.png", keywords: "decisoes escolhas" },
    { id: 23, number: "23", name: "Os Ratos", image: "/taro/rato.png", keywords: "desgaste perdas" },
    { id: 24, number: "24", name: "O Coração", image: "/taro/coração.png", keywords: "amor genuino" },
    { id: 25, number: "25", name: "O Anel", image: "/taro/anel.png", keywords: "compromissos ligacao" },
    { id: 26, number: "26", name: "Os Livros", image: "/taro/livros.png", keywords: "estudos segredos" },
    { id: 27, number: "27", name: "A Carta", image: "/taro/carta.png", keywords: "comunicacao contratos" },
    { id: 28, number: "28", name: "O Cigano", image: "/taro/cigano.png", keywords: "homem consulente" },
    { id: 29, number: "29", name: "A Cigana", image: "/taro/cigana.png", keywords: "mulher consulente" },
    { id: 30, number: "30", name: "Os Lírios", image: "/taro/lirios.png", keywords: "paz tranquilidade" },
    { id: 31, number: "31", name: "O Sol", image: "/taro/sol.png", keywords: "alegria brilho" },
    { id: 32, number: "32", name: "A Lua", image: "/taro/lua.png", keywords: "emocoes interior" },
    { id: 33, number: "33", name: "A Chave", image: "/taro/chave.png", keywords: "solucoes oportunidades" },
    { id: 34, number: "34", name: "Os Peixes", image: "/taro/peixes.png", keywords: "dinheiro abundancia" },
    { id: 35, number: "35", name: "A Âncora", image: "/taro/ancora.png", keywords: "firmeza seguranca" },
    { id: 36, number: "36", name: "A Cruz", image: "/taro/cruz.png", keywords: "vitoria peso" },
];
