// Desenho das cartas em SVG, feito aqui para não depender de imagens externas.

const RED = '#d92b1c';
const BLACK = '#17171d';

const SUITS = {
  Copas: { id: 'copas', red: true, path: 'M16 29C6 21 2 16 2 10.5A7 7 0 0 1 16 8A7 7 0 0 1 30 10.5C30 16 26 21 16 29Z' },
  Ouros: { id: 'ouros', red: true, path: 'M16 1Q21 10 28 16Q21 22 16 31Q11 22 4 16Q11 10 16 1Z' },
  Espadas: { id: 'espadas', red: false, path: 'M16 2C20 9 30 13 30 20A6.5 6.5 0 0 1 18 23Q18 28 21 30H11Q14 28 14 23A6.5 6.5 0 0 1 2 20C2 13 12 9 16 2Z' },
  Paus: { id: 'paus', red: false, path: 'M16 2A6.7 6.7 0 0 1 21.5 12.6A6.7 6.7 0 1 1 18 23Q18 28 21 30H11Q14 28 14 23A6.7 6.7 0 1 1 10.5 12.6A6.7 6.7 0 0 1 16 2Z' },
};

// O trunfo garatujado na toalha, cheio à caneta como quem está ao telefone
export function suitDoodle(suit) {
  const ink = isRed(suit) ? RED : BLACK;
  return `<svg viewBox="0 0 32 32" aria-hidden="true"><defs><pattern id="hatch" width="1.500" height="1.500" patternUnits="userSpaceOnUse" patternTransform="rotate(-42)"><path d="M0 .5H1.500" stroke="${ink}" stroke-width=".55"/></pattern></defs>
    <path d="${SUITS[suit].path}" fill="url(#hatch)" stroke="${ink}" stroke-width=".5"/><path d="${SUITS[suit].path}" fill="none" stroke="${ink}" stroke-width=".3" transform="rotate(2 16 16) translate(.3 -.3)"/></svg>`;
}

const INDEX = { 'Ás': 'A', Rei: 'K', Rainha: 'Q', Valete: 'J' };
const STRENGTH = ['2', '3', '4', '5', '6', 'Valete', 'Rainha', 'Rei', '7', 'Ás'];

const PAPER = '#ffffff';
const MUSTARD = '#ffc21a';

export const cardId = (c) => `${c.suit}-${c.rank}`;
export const cardName = (c) => `${c.rank} de ${c.suit}`;
export const isRed = (suit) => SUITS[suit].red;

export function suitIcon(suit) {
  return `<svg class="suit ${isRed(suit) ? 'red' : 'black'}" viewBox="0 0 32 32" role="img" aria-label="${suit}"><path d="${SUITS[suit].path}"/></svg>`;
}

const shape = (suit, x, y, size, extra = '') =>
  `<path d="${SUITS[suit].path}" transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 32})" ${extra}/>`;

// As figuras são gente da tasca, a três cores: a do naipe, branco e mostarda.
const FIGURES = {
  // O empregado
  Valete: (ink) => `
    <path d="M14 290Q16 222 74 210L104 240L134 210Q188 222 192 290Z" fill="${PAPER}"/>
    <path d="M86 214L104 290L124 214L104 238Z" fill="${ink}"/>
    <path d="M104 228L80 214V244ZM104 228L128 214V244Z" fill="${MUSTARD}"/>
    <path d="M88 184H120V212L104 230L88 212Z" fill="${PAPER}"/>
    <path d="M66 128Q64 84 104 84T142 128Q146 200 104 204T66 128Z" fill="${PAPER}"/>
    <path d="M62 142Q52 84 98 78Q104 74 112 78Q156 84 146 142Q142 112 122 104Q108 102 103 92Q98 104 82 106Q66 114 62 142Z" fill="${ink}" stroke="${PAPER}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M78 128L94 131M114 126Q124 118 134 124" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="87" cy="141" r="4.500" fill="${ink}"/><circle cx="123" cy="139" r="4.500" fill="${ink}"/>
    <path d="M104 140L98 160H107" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M104 169Q92 162 82 172Q74 178 68 168Q74 186 90 180Q100 178 104 173Q108 178 118 180Q134 186 140 168Q134 178 126 172Q116 162 104 169Z" fill="${ink}"/>
    <path d="M98 188H112" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>
    <path d="M14 290Q20 238 52 222L70 290Z" fill="${MUSTARD}"/><path d="M28 290L46 232M44 290L56 236" stroke="${ink}" stroke-width="4"/>`,
  // A fadista
  Rainha: (ink) => `
    <path d="M58 108Q54 40 104 34Q156 40 150 108Z" fill="${MUSTARD}"/>
    <path d="M70 100Q72 56 104 50M88 98Q90 66 104 50M104 96V50M120 98Q118 66 104 50M138 100Q136 56 104 50" fill="none" stroke="${ink}" stroke-width="4"/>
    <path d="M6 290Q20 214 80 206L104 226L128 206Q188 214 202 290Z" fill="${PAPER}"/>
    <path d="M6 290Q34 226 84 208L104 290Z" fill="${ink}" stroke="${PAPER}" stroke-width="4"/>
    <path d="M202 290Q174 226 124 208L104 290Z" fill="${ink}" stroke="${PAPER}" stroke-width="4"/>
    <g fill="${MUSTARD}"><circle cx="52" cy="248" r="9"/><circle cx="156" cy="248" r="9"/><circle cx="82" cy="266" r="6"/><circle cx="126" cy="266" r="6"/></g>
    <path d="M92 180H116V210L104 226L92 210Z" fill="${PAPER}"/>
    <path d="M60 134Q54 78 104 76T148 134Q150 176 136 186H72Q58 176 60 134Z" fill="${ink}" stroke="${PAPER}" stroke-width="4"/>
    <path d="M72 134Q74 100 104 96Q134 100 136 134Q138 176 104 200Q70 176 72 134Z" fill="${PAPER}"/>
    <path d="M70 140Q70 98 104 94Q138 98 138 140Q132 112 104 106Q76 112 70 140Z" fill="${ink}"/>
    <path d="M80 142Q90 150 98 142M110 142Q118 150 128 142M81 146L77 151M127 146L131 151" fill="none" stroke="${ink}" stroke-width="4.500" stroke-linecap="round"/>
    <path d="M79 129Q88 123 97 129M111 129Q120 123 129 129" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
    <path d="M104 146L100 160H107" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
    <path d="M91 174Q98 168 104 172Q110 168 117 174Q104 190 91 174Z" fill="${ink}"/>
    <circle cx="66" cy="176" r="9" fill="none" stroke="${MUSTARD}" stroke-width="5"/><circle cx="142" cy="176" r="9" fill="none" stroke="${MUSTARD}" stroke-width="5"/>`,
  // O chefe
  Rei: (ink) => `
    <path d="M-4 290Q0 218 62 206L104 236L146 206Q204 218 212 290Z" fill="${PAPER}"/>
    <path d="M18 290V232M38 290V218M170 290V218M190 290V232" stroke="${ink}" stroke-width="3"/>
    <path d="M66 204L104 290L142 204L122 200H86Z" fill="${ink}"/>
    <path d="M62 206L88 252L74 262L104 290ZM146 206L120 252L134 262L104 290Z" fill="${PAPER}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M80 206Q104 250 128 206" fill="none" stroke="${MUSTARD}" stroke-width="5"/>
    <path d="M60 128H148Q156 176 140 200Q104 224 68 200Q52 176 60 128Z" fill="${PAPER}"/>
    <path d="M76 202Q104 216 132 202" fill="none" stroke="${ink}" stroke-width="3.500" stroke-linecap="round"/>
    <path d="M60 134H148V142Q146 162 126 160Q112 158 108 144H100Q96 158 82 160Q62 162 60 142Z" fill="${ink}"/>
    <path d="M68 142L78 140M116 142L126 140" stroke="${PAPER}" stroke-width="4" stroke-linecap="round"/>
    <path d="M104 152Q92 170 104 172Q114 172 111 164" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>
    <path d="M84 186Q100 180 116 184" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
    <path d="M112 180L160 190L158 201L110 189Z" fill="${MUSTARD}"/><path d="M160 190L170 192L168 203L158 201Z" fill="${PAPER}"/>
    <path d="M174 186Q188 172 176 160T184 134" fill="none" stroke="${PAPER}" stroke-width="5" stroke-linecap="round"/>
    <path d="M66 118Q58 60 84 58Q104 72 124 58Q150 60 142 118Z" fill="${PAPER}"/>
    <path d="M64 120V96L79 108L91 92L104 107L117 92L129 108L144 96V120Z" fill="${MUSTARD}" stroke="${ink}" stroke-width="3.500" stroke-linejoin="round"/>
    <path d="M28 124Q40 114 104 116T180 124Q170 138 104 136T28 124Z" fill="${PAPER}" stroke="${ink}" stroke-width="3.500"/>`,
};

// Lê-se de relance: cheias as que valem pontos, só contorno as que não valem nada.
export function cardFace(card) {
  const { suit, rank } = card;
  const ink = isRed(suit) ? RED : BLACK;
  const figure = FIGURES[rank];
  const front = figure ? PAPER : ink;
  const index = INDEX[rank] || rank;
  let art;
  if (figure) {
    art = `<path d="M0 0H200V280H0Z" fill="${ink}"/><g transform="translate(${rank === 'Rei' ? 8 : 18} 12)">${figure(ink)}</g>`;
  } else if (rank === 'Ás') {
    art = shape(suit, 132, 192, 222, `fill="${ink}"`);
  } else if (rank === '7') {
    art = `${shape(suit, 114, 178, 172, `fill="${ink}"`)}<text x="114" y="${suit === 'Copas' ? 194 : 204}" text-anchor="middle" class="big low" fill="${PAPER}">7</text>`;
  } else {
    art = `${shape(suit, 114, 174, 150, `fill="none" stroke="${ink}" stroke-width="1.300"`)}<text x="114" y="${suit === 'Copas' ? 192 : 202}" text-anchor="middle" class="big low" fill="${ink}">${rank}</text>`;
  }
  return `<svg class="card-face" viewBox="0 0 200 280" aria-hidden="true">
    <path d="M0 0H200V280H0Z" fill="${PAPER}"/>${art}
    <text x="34" y="58" text-anchor="middle" class="index" fill="${front}">${index}</text>${shape(suit, 34, 84, 34, `fill="${front}"`)}
  </svg>`;
}

// Naipes de cores alternadas, trunfo à direita, cartas por ordem de força.
export function sortHand(hand, trump) {
  const present = new Set(hand.map((c) => c.suit));
  present.delete(trump);
  const reds = ['Copas', 'Ouros'].filter((s) => present.has(s));
  const blacks = ['Espadas', 'Paus'].filter((s) => present.has(s));
  // Começa pela cor em maioria; em empate, de forma a acabar na cor oposta ao trunfo
  let red = reds.length === blacks.length ? isRed(trump) : reds.length > blacks.length;
  const order = [];
  while (reds.length || blacks.length) {
    const from = red ? reds : blacks;
    if (from.length) order.push(from.shift());
    red = !red;
  }
  order.push(trump);
  return [...hand].sort((a, b) =>
    order.indexOf(a.suit) - order.indexOf(b.suit) || STRENGTH.indexOf(a.rank) - STRENGTH.indexOf(b.rank));
}
