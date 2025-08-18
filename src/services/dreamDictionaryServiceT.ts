
      'use server';

// NOTE: This local dictionary is a fallback. The primary source should be the Firebase RTDB,
// which is managed via the admin panel. Any changes here should also be reflected in the DB.
export const dictionaryData: Record<string, string> = {
    'T': `Tabaco — Ver tabaco: você está com vontade de fumar.
Tábua — Ver uma tábua: você está se sentindo presa(o).
Taça — Ver uma taça: você está com sede.
Tacho — Ver um tacho: você está com fome.
Talher — Ver um talher: você está com fome.
Tamanho — Ver algo de tamanho grande: você está se sentindo pequena(o).
Tambor — Ouvir um tambor: você está com medo.
Tampa — Ver uma tampa: você está se sentindo presa(o).
Tangerina — Comer uma tangerina: você está com fome.
Tanque — Ver um tanque: você está com medo.
Tapeçaria — Ver uma tapeçaria: você está se sentindo bem.
Tapete — Ver um tapete: você está se sentindo bem.
Tarântula — Ver uma tarântula: você está com medo.
Tarde — Ver a tarde: você está se sentindo bem.
Tarefa — Fazer uma tarefa: você está se sentindo bem.
Tarifa — Pagar uma tarifa: você está se sentindo mal.
Tartaruga — Ver uma tartaruga: você está com nojo.
Tatuagem — Fazer uma tatuagem: você está se sentindo bem.
Taumaturgia — Ver um taumaturgo: você está se sentindo bem.
Teatro — Ir ao teatro: você está se sentindo bem.
Tecelão — Ver um tecelão: você está se sentindo bem.
Tecer — Tecer: você está se sentindo bem.
Tecido — Ver um tecido: você está se sentindo bem.
Tecla — Tocar numa tecla: você está se sentindo bem.
Tédio — Sentir tédio: você está se sentindo mal.
Tela — Ver uma tela: você está se sentindo bem.
Telefone — Usar um telefone: você está se sentindo sozinha(o).
Telegrama — Receber um telegrama: você está com medo.
Telescópio — Usar um telescópio: você está curiosa(o).
Televisão — Ver televisão: você está se sentindo bem.
Telha — Ver uma telha: você está se sentindo bem.
Templo — Ver um templo: você está se sentindo bem.
Tempo — Ver o tempo: você está preocupada(o).
Tempestade — Ver uma tempestade: você está com medo.
Tenda — Estar numa tenda: você está com medo.
Tênis — Jogar tênis: você está se sentindo bem.
Tentação — Sentir tentação: você está se sentindo mal.
Teologia — Estudar teologia: você está se sentindo bem.
Teorema — Ver um teorema: você está curiosa(o).
Terapia — Fazer terapia: você está se sentindo mal.
Terceiro — Ser o terceiro: você está se sentindo mal.
Terço — Rezar um terço: você está se sentindo bem.
Termas — Ir às termas: você está se sentindo bem.
Termômetro — Usar um termômetro: você está doente.
Terno — Usar um terno: você está se sentindo bem.
Terra — Ver a terra: você está se sentindo bem.
Terraço — Estar num terraço: você está se sentindo bem.
Terremoto — Sentir um terremoto: você está com medo.
Terror — Sentir terror: você está com medo.
Tesoura — Usar uma tesoura: você está com medo.
Testamento — Fazer um testamento: você está com medo.
Testemunha — Ser uma testemunha: você está com medo.
Teto — Ver o teto: você está se sentindo presa(o).
Tigela — Ver uma tigela: você está com fome.
Tigre — Ver um tigre: você está com medo.
Tijolo — Ver um tijolo: você está se sentindo bem.
Tímido — Ser tímido: você está com medo.
Tinta — Usar tinta: você está se sentindo bem.
Tio — Ver seu tio: você está se sentindo bem.
Tipoia — Usar uma tipoia: você está doente.
Tirar — Tirar algo de alguém: você está se sentindo mal.
Tiro — Ouvir um tiro: você está com medo.
Toalha — Usar uma toalha: você está se sentindo limpa(o).
Toca — Ver uma toca: você está com medo.
Tocar — Tocar em alguém: você está se sentindo bem.
Tofú — Comer tofú: você está com fome.
Toldo — Ver um toldo: você está se sentindo bem.
Tomate — Comer um tomate: você está com fome.
Tontura — Sentir tontura: você está doente.
Topázio — Ver um topázio: você está se sentindo rica(o).
Toque — Dar um toque em alguém: você está se sentindo bem.
Toranja — Comer uma toranja: você está com fome.
Torcer — Torcer por alguém: você está se sentindo bem.
Tormenta — Ver uma tormenta: você está com medo.
Tornar — Tornar-se algo: você está se sentindo bem.
Tornozelo — Ver seu tornozelo: você está se sentindo bem.
Torpedear — Ser torpedeado: você está com medo.
Torre — Ver uma torre: você está se sentindo presa(o).
Torrente — Ver uma torrente: você está com medo.
Torrão — Ver um torrão: você está com nojo.
Torta — Comer uma torta: você está com fome.
Tortura — Sofrer uma tortura: você está com medo.
Tosse — Ter tosse: você está doente.
Touca — Usar uma touca: você está se sentindo bem.
Toucinho — Comer toucinho: você está com fome.
Toupeira — Ver uma toupeira: você está com nojo.
Touro — Ver um touro: você está com medo.
Trabalho — Fazer um trabalho: você está se sentindo bem.
Traça — Ver uma traça: você está com nojo.
Tradição — Seguir uma tradição: você está se sentindo bem.
Tradução — Fazer uma tradução: você está se sentindo bem.
Tráfego — Ver tráfego: você está com medo.
Tragédia — Ver uma tragédia: você está com medo.
Traição — Ser traída(o): você está com medo.
Trailer — Ver um trailer: você está se sentindo bem.
Traje — Usar um traje: você está se sentindo bem.
Trampolim — Pular num trampolim: você está se sentindo bem.
Tranca — Ver uma tranca: você está se sentindo presa(o).
Tranquilidade — Sentir tranquilidade: você está se sentindo bem.
Transatlântico — Ver um transatlântico: você está se sentindo bem.
Transbordar — Ver algo transbordando: você está com medo.
Transcender — Transcender: você está se sentindo bem.
Transferência — Fazer uma transferência: você está se sentindo bem.
Transformação — Sofrer uma transformação: você está se sentindo bem.
Transfusão — Fazer uma transfusão: você está se sentindo mal.
Trânsito — Ver trânsito: você está com medo.
Transmissão — Fazer uma transmissão: você está se sentindo bem.
Transparência — Ver algo transparente: você está se sentindo bem.
Transporte — Usar um transporte: você está se sentindo bem.
Trapaça — Fazer uma trapaça: você está se sentindo mal.
Trapézio — Ver um trapézio: você está com medo.
Traseira — Ver a traseira de algo: você está se sentindo mal.
Tratado — Ler um tratado: você está curiosa(o).
Tratamento — Fazer um tratamento: você está doente.
Trator — Ver um trator: você está com medo.
Trauma — Ter um trauma: você está se sentindo mal.
Travessia — Fazer uma travessia: você está se sentindo bem.
Treinador — Ver um treinador: você está se sentindo bem.
Treino — Fazer um treino: você está se sentindo bem.
Trem — Ver um trem: você está se sentindo bem.
Tremer — Tremer: você está com medo.
Trevo — Ver um trevo: você está com sorte.
Tribo — Ver uma tribo: você está se sentindo bem.
Tribunal — Ir a um tribunal: você está com medo.
Trigo — Ver trigo: você está com fome.
Trilha — Seguir uma trilha: você está se sentindo bem.
Trincheira — Estar numa trincheira: você está com medo.
Tristeza — Sentir tristeza: você está triste.
Triunfo — Ter um triunfo: você está se sentindo bem.
Tromba — Ver uma tromba: você está com medo.
Trombeta — Ouvir uma trombeta: você está com medo.
Trono — Sentar num trono: você está se sentindo bem.
Tropa — Ver uma tropa: você está com medo.
Tropeçar — Tropeçar: você está com medo.
Tropical — Estar num lugar tropical: você está se sentindo bem.
Trote — Dar um trote: você está se sentindo mal.
Trufa — Comer uma trufa: você está com fome.
Tubarão — Ver um tubarão: você está com medo.
Túmulo — Ver um túmulo: você está com medo.
Túnel — Passar por um túnel: você está com medo.
Turbante — Usar um turbante: você está se sentindo bem.
Turismo — Fazer turismo: você está se sentindo bem.
Turquesa — Ver uma turquesa: você está se sentindo rica(o).`,
};
    