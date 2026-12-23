// As cartas são montadas em SVG a partir das gravuras de /img: os números são
// texto, para se lerem bem em qualquer tamanho.

const RED = '#c8201c';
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

const PAPER = '#fbf3e2';

export const cardId = (c) => `${c.suit}-${c.rank}`;
export const cardName = (c) => `${c.rank} de ${c.suit}`;
export const isRed = (suit) => SUITS[suit].red;

export function suitIcon(suit) {
  return `<svg class="suit ${isRed(suit) ? 'red' : 'black'}" viewBox="0 0 32 32" role="img" aria-label="${suit}"><path d="${SUITS[suit].path}"/></svg>`;
}

const shape = (suit, x, y, size, extra = '') =>
  `<path d="${SUITS[suit].path}" transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 32})" ${extra}/>`;

// As figuras são a gente do café: o patrão, a patroa e o azeiteiro.
const FIGURES = { Rei: 'rei', Rainha: 'dama', Valete: 'valete' };
const image = (name, x, y, w, h) =>
  `<image href="/img/${name}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
const portrait = (rank, suit) => `${FIGURES[rank]}-${isRed(suit) ? 'vermelho' : 'preto'}`;

// Cada ás tem a sua vista do Porto: altura da gravura e onde cabe o naipe
const VIEWS = {
  Espadas: [101, 118, 106, 118], // A ponte
  Copas: [148, 134, 82, 104], // A igreja
  Paus: [194, 100, 146, 84], // Os Clérigos
  Ouros: [123, 116, 94, 112], // O rabelo
};

const [L, M, R] = [82, 121, 160];
const PIPS = {
  2: [[M, 82], [M, 198]],
  3: [[M, 62], [M, 140], [M, 218]],
  4: [[L, 82], [R, 82], [L, 198], [R, 198]],
  5: [[L, 68], [R, 68], [M, 140], [L, 212], [R, 212]],
  6: [[L, 62], [R, 62], [L, 140], [R, 140], [L, 218], [R, 218]],
  7: [[L, 62], [R, 62], [M, 101], [L, 140], [R, 140], [L, 218], [R, 218]],
};

export function cardFace({ suit, rank }) {
  const pip = (x, y, size) => image(`naipe-${SUITS[suit].id}`, x - size / 2, y - size / 2, size, size);
  const figure = rank in FIGURES;
  let art;
  if (figure) {
    art = image(portrait(rank, suit), 7, 7, 186, 266);
  } else {
    art = '<rect x="7" y="7" width="186" height="266" rx="11" fill="none" stroke="#26407f" stroke-width="1.800" stroke-opacity=".75"/>';
    if (rank === 'Ás') {
      const [height, x, y, size] = VIEWS[suit];
      art += image(`as-${SUITS[suit].id}`, 8, 272 - height * 0.92, 184, height * 0.92) + pip(x, y, size);
    } else {
      art += PIPS[rank].map(([x, y]) => pip(x, y, 41)).join('');
    }
  }
  const index = figure ? shape(suit, 37, 90, 34, `fill="${PAPER}"`) : pip(36, 88, 36);
  return `<svg class="card-face" viewBox="0 0 200 280" aria-hidden="true">
    ${image('papel-carta', 0, 0, 200, 280)}${art}
    <text x="37" y="63" text-anchor="middle" class="index" fill="${figure ? PAPER : isRed(suit) ? RED : BLACK}">${INDEX[rank] || rank}</text>${index}
  </svg>`;
}

// Descarrega as gravuras antes de serem precisas, para nenhuma carta aparecer vazia.
export function loadCards() {
  const names = ['papel-carta', 'costas-azul', 'costas-vermelha'];
  for (const { id } of Object.values(SUITS)) names.push(`naipe-${id}`, `as-${id}`);
  for (const rank of Object.keys(FIGURES)) names.push(portrait(rank, 'Copas'), portrait(rank, 'Paus'));
  for (const name of names) new Image().src = `/img/${name}.webp`;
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
