
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, get, set } from 'firebase/database';

// NOTE: This local dictionary is a fallback. The primary source should be the Firebase RTDB,
// which is managed via the admin panel. Any changes here should also be reflected in the DB.
const dictionaryData: Record<string, string> = {
    Significado dos sonhos – sonhar com xale: Usar um: sorte no amor. Dar um xale de presente a alguém: afeição da pessoa amada. Um xale pode indicar que uma pessoa pode lhe fazer mal.

 

Significado dos sonhos – sonhar com xampu: Comprar: suas paixões não vão durar muito. Usar: sucesso em seus relacionamentos sociais. Ver sua cabeça cheia de xampu: suas paixões serão finalmente correspondidas.

 

Significado dos sonhos – sonhar com xangô: É um sonho muito auspicioso, pois denota sucesso certo em assuntos financeiros, jurídicos, comerciais; fim para intrigas e concorrências desleais; sorte no jogo.

 

Significado dos sonhos – sonhar com xarope: Tomá-lo: restabelecimento de pessoa enferma. Dar xarope a alguém: receberá ajuda.

 

Significado dos sonhos – sonhar com xarque: Vê-lo- demora e atraso na resolução de problemas financeiros; ameaça de perda de emprego. Comê-lo- realização de pequenos sonhos trará alegria no ambiente familiar.

 

Significado dos sonhos – sonhar com xícara: Vazia indica prejuízos. Cheia de café, nervosismo. Com chá, viagens alegres. Nova, gravidez ou casamento. Velha ou quebrada, discussões familiares. Ver – amizades sinceras o ajudarão na realização de um projeto antigo. Quebrar- rompimento de namoro ou noivado; evite atitudes ríspidas e discussões em famílias.

 

Significado dos sonhos – sonhar com xingar: Cautela nos negócios. Ser xingada(o): contratempos.