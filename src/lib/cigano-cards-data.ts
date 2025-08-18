// src/lib/cigano-cards-data.ts
// Este arquivo agrega todos os dados de interpretação das cartas ciganas
// para evitar múltiplas importações dinâmicas no lado do cliente.

import card1 from './firestore-data/cigano-cards/1.json';
import card2 from './firestore-data/cigano-cards/2.json';
import card3 from './firestore-data/cigano-cards/3.json';
import card4 from './firestore-data/cigano-cards/4.json';
import card5 from './firestore-data/cigano-cards/5.json';
import card6 from './firestore-data/cigano-cards/6.json';
import card7 from './firestore-data/cigano-cards/7.json';
import card8 from './firestore-data/cigano-cards/8.json';
import card9 from './firestore-data/cigano-cards/9.json';
import card10 from './firestore-data/cigano-cards/10.json';
import card11 from './firestore-data/cigano-cards/11.json';
import card12 from './firestore-data/cigano-cards/12.json';
import card13 from './firestore-data/cigano-cards/13.json';
import card14 from './firestore-data/cigano-cards/14.json';
import card15 from './firestore-data/cigano-cards/15.json';
import card16 from './firestore-data/cigano-cards/16.json';
import card17 from './firestore-data/cigano-cards/17.json';
import card18 from './firestore-data/cigano-cards/18.json';
import card19 from './firestore-data/cigano-cards/19.json';
import card20 from './firestore-data/cigano-cards/20.json';
import card21 from './firestore-data/cigano-cards/21.json';
import card22 from './firestore-data/cigano-cards/22.json';
import card23 from './firestore-data/cigano-cards/23.json';
import card24 from './firestore-data/cigano-cards/24.json';
import card25 from './firestore-data/cigano-cards/25.json';
import card26 from './firestore-data/cigano-cards/26.json';
import card27 from './firestore-data/cigano-cards/27.json';
import card28 from './firestore-data/cigano-cards/28.json';
import card29 from './firestore-data/cigano-cards/29.json';
import card30 from './firestore-data/cigano-cards/30.json';
import card31 from './firestore-data/cigano-cards/31.json';
import card32 from './firestore-data/cigano-cards/32.json';
import card33 from './firestore-data/cigano-cards/33.json';
import card34 from './firestore-data/cigano-cards/34.json';
import card35 from './firestore-data/cigano-cards/35.json';
import card36 from './firestore-data/cigano-cards/36.json';

interface CardData {
    id: number;
    name: string;
    meanings: {
        base: string;
        inHouse: {
            [key: number]: string;
        };
        context: {
            near_querent: string;
            above_querent: string;
            left_of_querent: string;
            right_of_querent: string;
            diagonal_asc: string;
            diagonal_desc: string;
        }
    }
}

// Criando um mapa de ID para dados da carta
export const GRANDE_TOMO_CIGANO: Record<number, CardData> = {
    1: card1, 2: card2, 3: card3, 4: card4, 5: card5, 6: card6,
    7: card7, 8: card8, 9: card9, 10: card10, 11: card11, 12: card12,
    13: card13, 14: card14, 15: card15, 16: card16, 17: card17, 18: card18,
    19: card19, 20: card20, 21: card21, 22: card22, 23: card23, 24: card24,
    25: card25, 26: card26, 27: card27, 28: card28, 29: card29, 30: card30,
    31: card31, 32: card32, 33: card33, 34: card34, 35: card35, 36: card36,
};
