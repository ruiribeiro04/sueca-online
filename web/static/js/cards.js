// Desenho das cartas em SVG, feito aqui para não depender de imagens externas.

const SUITS = {
  Copas: { id: 'copas', red: true, path: 'M16 29C6 21 2 16 2 10.5A7 7 0 0 1 16 8A7 7 0 0 1 30 10.5C30 16 26 21 16 29Z' },
  Ouros: { id: 'ouros', red: true, path: 'M16 1Q21 10 28 16Q21 22 16 31Q11 22 4 16Q11 10 16 1Z' },
  Espadas: { id: 'espadas', red: false, path: 'M16 2C20 9 30 13 30 20A6.5 6.5 0 0 1 18 23Q18 28 21 30H11Q14 28 14 23A6.5 6.5 0 0 1 2 20C2 13 12 9 16 2Z' },
  Paus: { id: 'paus', red: false, path: 'M16 2A6.7 6.7 0 0 1 21.5 12.6A6.7 6.7 0 1 1 18 23Q18 28 21 30H11Q14 28 14 23A6.7 6.7 0 1 1 10.5 12.6A6.7 6.7 0 0 1 16 2Z' },
};

const INDEX = { 'Ás': 'A', Rei: 'K', Rainha: 'Q', Valete: 'J' };
const STRENGTH = ['2', '3', '4', '5', '6', 'Valete', 'Rainha', 'Rei', '7', 'Ás'];

const PIPS = {
  2: [[100, 66], [100, 214]],
  3: [[100, 66], [100, 140], [100, 214]],
  4: [[68, 66], [132, 66], [68, 214], [132, 214]],
  5: [[68, 66], [132, 66], [100, 140], [68, 214], [132, 214]],
  6: [[68, 66], [132, 66], [68, 140], [132, 140], [68, 214], [132, 214]],
  7: [[68, 66], [132, 66], [100, 103], [68, 140], [132, 140], [68, 214], [132, 214]],
};

const RED = '#b8232f';
const INK = '#1c1f26';
const GOLD = '#e9b44c';
const SKIN = '#f3d3b0';

export const cardId = (c) => `${c.suit}-${c.rank}`;
export const cardName = (c) => `${c.rank} de ${c.suit}`;
export const isRed = (suit) => SUITS[suit].red;

export function installSprite(host) {
  const symbols = Object.values(SUITS)
    .map((s) => `<symbol id="s-${s.id}" viewBox="0 0 32 32"><path d="${s.path}"/></symbol>`);
  host.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0">${symbols.join('')}</svg>`;
}

export function suitIcon(suit) {
  return `<svg class="suit ${isRed(suit) ? 'red' : 'black'}" viewBox="0 0 32 32" role="img" aria-label="${suit}"><path d="${SUITS[suit].path}"/></svg>`;
}

function use(suit, x, y, size, extra = '') {
  return `<use href="#s-${SUITS[suit].id}" x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" ${extra}/>`;
}

// Meia figura desenhada até y=140; a outra metade é a mesma, rodada.
function courtHalf(rank, suit) {
  const robe = isRed(suit) ? RED : '#1d4f91';
  const hair = isRed(suit) ? '#8a4b1f' : '#3b2a20';
  const body = `<path d="M50 140V128Q54 110 84 106H116Q146 110 150 128V140Z" fill="${robe}"/>
    <path d="M84 106L100 128L116 106Z" fill="#fbf6ea"/>
    <path d="M50 134H150V140H50Z" fill="${GOLD}"/>`;
  const face = `<path d="M92 94H108V110Q100 116 92 110Z" fill="${SKIN}"/>
    <ellipse cx="100" cy="82" rx="16" ry="18" fill="${SKIN}"/>
    <circle cx="94" cy="80" r="1.9" fill="${INK}"/><circle cx="106" cy="80" r="1.9" fill="${INK}"/>`;
  if (rank === 'Rei') {
    return `${body}${face}
      <path d="M84 84Q84 108 100 110Q116 108 116 84Q110 92 100 90Q90 92 84 84Z" fill="${hair}"/>
      <path d="M95 95H105" stroke="${SKIN}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M82 70V44L91 55L100 40L109 55L118 44V70Q100 64 82 70Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="100" cy="58" r="3" fill="${robe}"/>`;
  }
  if (rank === 'Rainha') {
    return `<path d="M100 58Q76 58 78 84Q78 104 70 114H130Q122 104 122 84Q124 58 100 58Z" fill="${hair}"/>
      ${body}${face}
      <path d="M83 78Q86 64 100 65Q114 64 117 78Q110 68 100 69Q90 68 83 78Z" fill="${hair}"/>
      <path d="M96 91Q100 94 104 91" fill="none" stroke="${RED}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M84 63Q100 55 116 63L113 50L107 56L100 46L93 56L87 50Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="100" cy="116" r="3.4" fill="${GOLD}"/>`;
  }
  return `${body}${face}
    <path d="M83 84Q80 66 100 65Q120 66 117 84Q114 74 108 72H92Q86 74 83 84Z" fill="${hair}"/>
    <path d="M96 91H104" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M78 68Q78 50 102 49Q124 50 122 66Q100 60 78 68Z" fill="${robe}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M114 56Q124 38 138 42Q134 54 118 62Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
}

function centre(card) {
  const { rank, suit } = card;
  if (PIPS[rank]) {
    return PIPS[rank].map(([x, y]) => use(suit, x, y, 42, y > 140 ? `transform="rotate(180 ${x} ${y})"` : '')).join('');
  }
  if (rank === 'Ás') {
    return `<circle cx="100" cy="140" r="58" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="100" cy="140" r="53" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="1 7.33" stroke-linecap="round"/>
      ${use(suit, 100, 140, 74)}`;
  }
  const half = courtHalf(rank, suit);
  return `<rect x="46" y="34" width="108" height="212" rx="5" fill="#f3ead6" stroke="currentColor" stroke-width="1.5"/>
    ${half}<g transform="rotate(180 100 140)">${half}</g>
    ${use(suit, 64, 54, 22)}${use(suit, 136, 226, 22, 'transform="rotate(180 136 226)"')}`;
}

export function cardFace(card) {
  const index = INDEX[card.rank] || card.rank;
  const corner = `<text x="24" y="48" text-anchor="middle" class="index">${index}</text>${use(card.suit, 24, 70, 30)}`;
  const colour = isRed(card.suit) ? RED : INK;
  return `<svg class="card-face" viewBox="0 0 200 280" aria-hidden="true" color="${colour}" fill="${colour}">
    <rect x="1" y="1" width="198" height="278" rx="14" fill="#fffdf6" stroke="#cfc6b2" stroke-width="2"/>
    ${centre(card)}${corner}<g transform="rotate(180 100 140)">${corner}</g></svg>`;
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
