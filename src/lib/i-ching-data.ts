
// src/lib/i-ching-data.ts

import hexagram1 from './i-ching-data/1.json';
import hexagram2 from './i-ching-data/2.json';
import hexagram3 from './i-ching-data/3.json';
import hexagram4 from './i-ching-data/4.json';
import hexagram5 from './i-ching-data/5.json';
import hexagram6 from './i-ching-data/6.json';
import hexagram7 from './i-ching-data/7.json';
import hexagram8 from './i-ching-data/8.json';
import hexagram9 from './i-ching-data/9.json';
import hexagram10 from './i-ching-data/10.json';
import hexagram11 from './i-ching-data/11.json';
import hexagram12 from './i-ching-data/12.json';
import hexagram13 from './i-ching-data/13.json';
import hexagram14 from './i-ching-data/14.json';
import hexagram15 from './i-ching-data/15.json';
import hexagram16 from './i-ching-data/16.json';
import hexagram17 from './i-ching-data/17.json';
import hexagram18 from './i-ching-data/18.json';
import hexagram19 from './i-ching-data/19.json';
import hexagram20 from './i-ching-data/20.json';
import hexagram21 from './i-ching-data/21.json';
import hexagram22 from './i-ching-data/22.json';
import hexagram23 from './i-ching-data/23.json';
import hexagram24 from './i-ching-data/24.json';
import hexagram25 from './i-ching-data/25.json';
import hexagram26 from './i-ching-data/26.json';
import hexagram27 from './i-ching-data/27.json';
import hexagram28 from './i-ching-data/28.json';
import hexagram29 from './i-ching-data/29.json';
import hexagram30 from './i-ching-data/30.json';
import hexagram31 from './i-ching-data/31.json';
import hexagram32 from './i-ching-data/32.json';
import hexagram33 from './i-ching-data/33.json';
import hexagram34 from './i-ching-data/34.json';
import hexagram35 from './i-ching-data/35.json';
import hexagram36 from './i-ching-data/36.json';
import hexagram37 from './i-ching-data/37.json';
import hexagram38 from './i-ching-data/38.json';
import hexagram39 from './i-ching-data/39.json';
import hexagram40 from './i-ching-data/40.json';
import hexagram41 from './i-ching-data/41.json';
import hexagram42 from './i-ching-data/42.json';
import hexagram43 from './i-ching-data/43.json';
import hexagram44 from './i-ching-data/44.json';
import hexagram45 from './i-ching-data/45.json';
import hexagram46 from './i-ching-data/46.json';
import hexagram47 from './i-ching-data/47.json';
import hexagram48 from './i-ching-data/48.json';
import hexagram49 from './i-ching-data/49.json';
import hexagram50 from './i-ching-data/50.json';
import hexagram51 from './i-ching-data/51.json';
import hexagram52 from './i-ching-data/52.json';
import hexagram53 from './i-ching-data/53.json';
import hexagram54 from './i-ching-data/54.json';
import hexagram55 from './i-ching-data/55.json';
import hexagram56 from './i-ching-data/56.json';
import hexagram57 from './i-ching-data/57.json';
import hexagram58 from './i-ching-data/58.json';
import hexagram59 from './i-ching-data/59.json';
import hexagram60 from './i-ching-data/60.json';
import hexagram61 from './i-ching-data/61.json';
import hexagram62 from './i-ching-data/62.json';
import hexagram63 from './i-ching-data/63.json';
import hexagram64 from './i-ching-data/64.json';

export interface Trigram {
  name_chinese: string;
  name_portuguese: string;
  symbol: string;
}

export interface Hexagram {
  number: number;
  name_chinese: string;
  name_portuguese: string;
  symbol: string;
  binary: string;
  lines: number[]; // Array of 0s and 1s representing Yin and Yang
  trigrams: {
    upper: Trigram;
    lower: Trigram;
  };
  judgment: string;
  image: string;
  meaning: { 
    "1": string;
    "2": string;
    "3": string;
    "4": string;
    "5": string;
    "6": string;
  };
}

export const I_CHING_HEXAGRAMS: Hexagram[] = [
    hexagram1, hexagram2, hexagram3, hexagram4, hexagram5, hexagram6, hexagram7, hexagram8,
    hexagram9, hexagram10, hexagram11, hexagram12, hexagram13, hexagram14, hexagram15, hexagram16,
    hexagram17, hexagram18, hexagram19, hexagram20, hexagram21, hexagram22, hexagram23, hexagram24,
    hexagram25, hexagram26, hexagram27, hexagram28, hexagram29, hexagram30, hexagram31, hexagram32,
    hexagram33, hexagram34, hexagram35, hexagram36, hexagram37, hexagram38, hexagram39, hexagram40,
    hexagram41, hexagram42, hexagram43, hexagram44, hexagram45, hexagram46, hexagram47, hexagram48,
    hexagram49, hexagram50, hexagram51, hexagram52, hexagram53, hexagram54, hexagram55, hexagram56,
    hexagram57, hexagram58, hexagram59, hexagram60, hexagram61, hexagram62, hexagram63, hexagram64
].map(h => ({ ...h, lines: h.binary.split('').map(Number) }));
