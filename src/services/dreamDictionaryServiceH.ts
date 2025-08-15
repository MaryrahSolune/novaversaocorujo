
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, get, set } from 'firebase/database';

// NOTE: This local dictionary is a fallback. The primary source should be the Firebase RTDB,
// which is managed via the admin panel. Any changes here should also be reflected in the DB.
const dictionaryData: Record<string, string> = {
   
    Significado dos sonhos – Sonhar com Hadoque (peixe): Sonhar com hadoque pressagia boa saúde. Se o estiver comendo: harmonia entre amigos. Se o estiver cozinhando: você tem mais amigos do que pensa. Se o estiver pescando: caso lhe surja alguma situação perigosa para você, á sua atitude é devida.

 

    Significado dos sonhos – Hamster: Ver um hamster em seu sonho representa emoções reprimidas. Você está se distanciando das pessoas. Também pode significar sua postura frente à sexualidade. Você consegue separar sexo e amor.
    
     
    
    Significado dos sonhos – Sonhar com Harém: Você gosta do luxo. Viver em um harém: as verdades aparecerão..
    
     
    
    Significado dos sonhos – Sonhar com Helice: significa otimismo e entusiasmo. Quanto mais rápido a hélice girar mais rápidos serão os progressos.
    
     
    
    Significado dos sonhos – Sonhar com Hemorragia: Normalmente, é um sonho positivo. Relaciona-se a um acontecimento importante em sua vida brevemente.
    
     
    
    Significado dos sonhos – Sonhar com Hera: a hera é símbolo de felicidade. Indica que estamos rodeados por pessoas que sentem amor sincero por nós. Sonhar com uma hera crescendo numa casa, anuncia riqueza. Ter uma hera num jarro: a felicidade está assegurada.
    
     
    
    Significado dos sonhos – Sonhar com Herança: Recebê-la: decepção, contestação, problemas com parentes. Ser deserdada(o): terá lucros surpreendentes.
    
     
    
    Significado dos sonhos – Sonhar com Herói: Mudanças na vida. Ser um herói: felicidade está assegurada.
    
     
    
    Significado dos sonhos – Sonhar com Hiena: representa as pequenas paixões e a cobardia. Encontramo-nos ou encontraremo-nos num futuro proximo numa situação delicada nos negócios, o que poderá provocar perdas inesperadas. Seremos vitimas das intrigas de outros, o que nos pode provocar graves prejuizos. Devemos aproveitar todas as vantagens que se apresentam, pois estaremos muito necessitados da boa sorte para ir em frente. Se matarmos a hiena: significa que atrás dessa situação delicada, virão melhores tempos e todos os problemas se irão solucionar lentamente.
    
     
    
    Significado dos sonhos – Sonhar com Hinos: Cantar hinos: seus planos terão êxitos. Ouvir: boas notícias nos negócios.
    
     
    
    Significado dos sonhos – Sonhar com Hipopótamo: Símbolo da força, do vigor e da fertilidade. Bem-estar, felicidade. O sonho pode significar o nascimento de um filho para os casados.
    
     
    
    Significado dos sonhos – Sonhar com Histeria: Estar histérica(o): mente ativa. Filhos com histeria: não se intimide.  .
    
     
    
    Significado dos sonhos – Sonhar com Homem: Mulher que sonha com homem: tentação e desejo insatisfeito. Homem que sonha com homem: você compreende a si mesmo. Este sonho também pode indicar homossexualidade reprimida.
    
     
    
    Significado dos sonhos – Sonhar com Homicídio: Matar alguém: romperá relações de maneira violenta.
    
     
    
    Significado dos sonhos – Sonhar com Homossexual: Recuperação de dinheiro perdido. Conversar ou ter contato com um: controle seus impulsos e paixões sexuais.
    
     
    
    Significado dos sonhos – Sonhar com Horas: A hora assinalada deve ser guardada, pois certamente lhe será importante
    
     
    
    Significado dos sonhos – Sonhar com Horta: Alguém tenta prejudicar você, mas não terá nenhum sucesso.
    
     
    
    Significado dos sonhos – Sonhar com Hortelã: Amor ardente, sensualidade.
    
     
    
    Significado dos sonhos – Sonhar com Hortênsia: É a flor de bons propósitos, de demorada, mas total realização. Evite humilhar quem quer que seja.
    
     
    
    Significado dos sonhos – Sonhar com Hospício: Ver um hospício de fora: complicações sentimentais. Estar dentro de uni hospício: transtorno na vida. Sair de um hospício: dificuldades superadas.
    
     
    
    Significado dos sonhos – Sonhar com Hospital: Visitá-lo: inquietação com relação à saúde de ente querido. Estar no hospital pode significar mudança rápida de vida, às vezes, com sofrimento.
    
     
    
    Significado dos sonhos – Sonhar com Hóstia: Comer uma: transações com documentos. Receber uma hóstia de um padre: alegria.
    
     
    
    Significado dos sonhos – Sonhar com Hotel: Estar em um hotel: realização de negócio lucrativo. Sair de uni: reviravolta na vida. Vê-lo do lado de fora: boas noticias. Ser a(o) dona(o) de um: traição.
    Significado dos sonhos – Sonhar com Humor: Estar de bom humor: desavenças e infelicidade. De mau humor: falsidades. outras pessoas com mau humor: prosperidade nos negócios.
    
     