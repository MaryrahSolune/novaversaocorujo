
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, get, set } from 'firebase/database';

// NOTE: This local dictionary is a fallback. The primary source should be the Firebase RTDB,
// which is managed via the admin panel. Any changes here should also be reflected in the DB.
const dictionaryData: Record<string, string> = {
    Significado dos sonhos – Sonhar com Karaokê: Representa, em sonho, uma grande vontade de se libertar de algo que há muito tempo deseja. Tirar notas excelentes: sua auto-estima precisa ser melhorada. Cantar em dupla: indica liberdade espiritual. Cantar só: vive do passado.

 

Ketchup: Este sonho representa pouca inspiração para a arte, de um modo geral. Sujar a roupa com ketchup: você se sente uma pessoa zelosa demais. Pôr muito ketchup no lanche: fome.

 


Kiwi: Comer essa fruta: sorte nos negócios. Comprar: desejo realizado. Vender: cuidado com inimigos. Ver outras pessoas manuseando a fruta estragada: muita saúde para quem sonha. Fruta em bom estado: realização amorosa.

 

Knock-out: Se sonharmos que pomos o nosso adversário K.O. significa que triunfaremos sobre nossos adversários de acordo com nossas condições. Se pelo contrario sofremos um KO, então avizinham-se perdas e prejuízos.