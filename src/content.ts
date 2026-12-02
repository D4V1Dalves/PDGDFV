// Todo o texto do site fica aqui. Para mudar uma frase, edite só este arquivo.
const A = `${import.meta.env.BASE_URL}assets/`;

export const DATA_INICIO = new Date('2026-03-15T00:00:00-03:00');
export const DATA_UM_ANO = new Date('2027-03-15T00:00:00-03:00');

export const hero = {
  dedicatoria: 'Para o meu potinho de geleia de frutas vermelhas',
  titulo: ['LIZ,', 'É VOCÊ.'],
  linhas: [
    'Nas piadas sem graça.',
    'Na última voz antes de dormir.',
    'Em todos os dias que ainda vêm.',
  ],
  botao: 'Um pouquinho de nós',
};

export const faixaCorrida = [
  '1,60 m de puro encanto',
  'PDGDFV, para sempre',
  'desde aquela sala de aula',
  'meu gnominho',
  'L + D',
];

// Cena do coração 3D que acompanha a rolagem
export const coracao = {
  esquerda: {
    titulo: 'Desde aquela sala de aula,',
    texto: 'meu coração escolheu um lado. E ele nunca mais quis voltar pro lugar de antes.',
  },
  direita: {
    titulo: 'E todo santo dia,',
    texto: 'ele dá a volta inteira só pra terminar do mesmo jeito: em você.',
  },
  final: {
    titulo: 'Em mil pedacinhos,',
    texto: 'todos seus.',
  },
};

export const historia = {
  capitulo: 'O começo de tudo',
  titulo: ['Nós estavamos', 'sempre juntinhos'],
  apoio: 'E a vida caprichou no lugar da sala kkkk',
  poema: [
    'Eu te arrancava sorrisos',
    'na intenção de fazer',
    'você se apaixonar por mim',
    'mas toda vez que você sorria',
    'quem se apaixonava era eu.',
  ],
};

export const reparo = {
  capitulo: 'Coisas que amo em você',
  titulo: ['Eu reparo.', 'Em cada pedacinho.'],
  itens: [
    {
      nome: 'Seu olhar',
      emoji: '👀',
      titulo: 'Meu lugar favorito.',
      texto:
        'Os seus olhos de boneca, onça céu estrelado, caminho e perdição. Com certeza, os seus olhos. Eu poderia começar e terminar esta lista aqui.',
    },
    {
      nome: 'Sua fé',
      emoji: '🙏',
      titulo: 'Crescer com você.',
      texto:
        'Nosso devocional semanal é um jeito de me ARRASTAR para o caminho certo da nossa fé e do que estamos construindo juntos.',
    },
    {
      nome: 'Gosto musical (óbvio)',
      emoji: '🎧',
      titulo: 'O mesmo neuronio do spotify.',
      texto:
        'Com certeza é algo que me marca muito, inclusive, já te disse isso, mas todas musicas que eu escuto tem você, logo, ou eu te amo MUITO, ou todos os compositores e compositoras querem você tbm KKKKKK',
    },
    {
      nome: 'Seu jeito',
      emoji: '🍓',
      titulo: 'Minha pequena.',
      texto: 'Meu gnominho de 1,60 m, com um espaço gigantesco na minha alma. (muito pititika)',
    },
    {
      nome: 'Sua voz',
      emoji: '🌙',
      titulo: 'O melhor fim de dia.',
      texto:
        'Cantando (raro) ou conversando, sua voz é linda. Eu nem durmo direito se não escutar você.',
    },
    {
      nome: 'Nosso sim',
      emoji: '💍',
      titulo: 'Agora é oficial.',
      texto:
        '15 de março de 2026. Celebrar nosso namoro é celebrar a alegria de poder chamar você de minha namorada.',
    },
  ],
};

export const devocional = {
  apoio: 'A cada semana, juntos',
  titulo: ['Nosso amor.', 'Nosso cuidado.'],
  simbolo: '⚜',
  texto:
    'Liz, eu amo que a gente tenha um tempo para nós. No meio de tanta coisa, escolher parar, compartilhar e crescer com você é uma das partes mais bonitas que vejo em você.',
};

export const contador = {
  apoio: 'Desde 15.03.2026, nosso primeiro ano chega em 15.03.2027',
  titulo: ['O calendário tem', 'um dia só nosso.'],
  rodape: 'Até 15 de março de 2027. Nosso primeiro ano de namoro. ♥',
  rodapeDepois: 'Nosso primeiro ano já passou. E a contagem agora é de todos os outros. ♥',
};

export const album = {
  capitulo: 'Nosso álbum ainda está sendo escrito',
  titulo: 'Pedacinhos de nós.',
  apoio: 'Os dias comuns também merecem ficar.',
  fotos: [
    { src: `${A}c176321acdaf7b4b.jpg`, legenda: 'óia nois no meu espelho seboso.' },
    { src: `${A}c855ad4443a4e4ab.jpg`, legenda: 'Role de pobre.' },
    { src: `${A}4dcdb24edff8537e.jpg`, legenda: 'Eu segurando o verity KSKKSKS' },
    { src: `${A}cd1e323847cb67f8.jpg`, legenda: 'Minha princesa <3' },
  ],
};

export const citacao = ['A sua voz é o meu jeito', 'preferido de terminar o dia.'];

export const carta = {
  capitulo: 'Tem uma coisa que eu quero te dizer',
  titulo: ['Algumas palavras.', 'Um amor que não cabe nelas.'],
  botao: 'Abrir sua carta',
  fechar: 'Guardar a carta',
  texto: `Liz eu te amo muito, de uma maneira que falar "Eu te amo" se tornou algo raso para demonstrar oque sinto por você, é além do que eu poderia imaginar sequer um dia sentir, sinto como se a cada dia longe de você fosse um dia desperdiçado ao estar distante da sua companhia, quero você em todos os dias da minha vida, em todas as situações, seja elas felizes como quando você e eu saimos, como também momentos trágicos como quando afundamos o navio juntos KKKKKKKK
enfim, te amo muito muito muito mais do que a palavra "Amor" pode expressar`,
};

export const musicas = {
  capitulo: 'Dá o play na gente',
  titulo: ['Tem música que', 'foi feita pra você.'],
  fundo: `${A}cf689919353d25c4.mp3`,
  // tema: cor que explode do disco e pinta o fundo da seção quando a faixa é escolhida
  faixas: [
    { nome: 'Flor de li(z)', sub: 'Você + eu', src: `${A}2f7ecffb2737af94.mp3`, tema: 'vinho' },
    { nome: 'Golden Hour', sub: 'Meu amor, Liz', src: `${A}982a587974366d1a.mp3`, tema: 'dourado' },
    { nome: 'Cópia proibida', sub: 'Nosso próximo capítulo', src: `${A}da71a81a003f4624.mp3`, tema: 'vinho' },
  ],
} as const;

export type TemaMusica = { fundo: string; texto: string; destaque: string; confete: string[] };

export const temasMusica: Record<'padrao' | 'vinho' | 'dourado', TemaMusica> = {
  padrao: { fundo: '#d01f3c', texto: '#f3eadb', destaque: '#e9c27d', confete: ['#f0a6b2', '#e9c27d', '#fff1f3'] },
  vinho: { fundo: '#5a2028', texto: '#f3eadb', destaque: '#f0a6b2', confete: ['#f0a6b2', '#e9c27d', '#fff1f3', '#ff3b5c', '#ffd1dc'] },
  dourado: { fundo: '#e0ae4a', texto: '#5a2028', destaque: '#7a2e38', confete: ['#fffaf0', '#5a2028', '#d01f3c', '#fff1c4', '#7a2e38'] },
};

export const futuro = {
  capitulo: 'Quando eu penso no futuro',
  titulo: 'Eu penso em nós.',
  itens: [
    { icone: '👨‍👩‍👧', titulo: 'Uma família linda.', texto: 'Com a nossa ísis.' },
    { icone: '🏡', titulo: 'Uma casa linda.', texto: 'Com você, vai ter jeito de lar.' },
    { icone: '🏎️', titulo: 'E uma BMW.', texto: 'Porque sonhar é importante. KKKKKKK' },
  ],
};

export const ceu = {
  apoio: 'Guardei mais uma coisa para você',
  titulo: ['Até o céu', 'lembra você.'],
  texto: 'Uma data. Um céu. Um pedacinho do infinito só para você.',
  botao: 'Descobrir sua surpresa',
  imagem: `${A}c1318771dc4e65fa.svg`,
  final: 'Te amo muito, muito, muito, Liz. ♥',
};

// Contagem regressiva no fim: só à meia-noite do Natal o site mostra onde o presente está.
// A mensagem fica codificada (base64) para não aparecer em texto puro no código do site.
export const presente = {
  data: new Date('2026-12-25T00:00:00-03:00'),
  apoio: 'Ah, e mais uma coisinha...',
  titulo: ['Tem um presentinho', 'esperando por você.'],
  texto: 'À meia-noite do dia 25 de dezembro, este lugar te conta onde ele está.',
  final: 'Seu presentinho está...',
  mensagemCodificada: 'RW0gY2ltYSBkbyBzZXUgZ3VhcmRhIHJvdXBh',
};

export const rodape = {
  frase: 'Feito de amor e piadas sem graça.',
  assinatura: 'L + D, desde 15.03.2026',
};
