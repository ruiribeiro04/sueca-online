// O que se risca na toalha, desenhado em SVG, e as peças dos jogadores.

const NS = 'http://www.w3.org/2000/svg';

export function svg(viewBox, inner, className = '') {
  const node = document.createElementNS(NS, 'svg');
  node.setAttribute('viewBox', viewBox);
  node.setAttribute('aria-hidden', 'true');
  if (className) node.setAttribute('class', className);
  node.innerHTML = inner;
  return node;
}

// Acaso com semente: o mesmo traço sai sempre igual, para não tremer a cada estado.
function dice(seed) {
  let n = seed * 7919 + 17;
  return (size) => {
    n = (n * 16807) % 2147483647;
    return ((n % 1000) / 500 - 1) * size;
  };
}

function curve(points) {
  const f = (v) => v.toFixed(1);
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[i - 1] || points[i], points[i], points[i + 1], points[i + 2] || points[i + 1]];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

// Voltas de caneta à roda de qualquer coisa, numa caixa de 100 por 100
export function loops(seed = 1, turns = 2.3) {
  const r = dice(seed);
  const points = [];
  const steps = Math.round(turns * 10);
  for (let i = 0; i <= steps; i++) {
    const a = -2.1 + (i / 10) * Math.PI * 2;
    const radius = 46 + r(2.6);
    points.push([50 + Math.cos(a) * radius, 50 + Math.sin(a) * (radius - 1)]);
  }
  return curve(points);
}

// Um traço de ponta a ponta, numa caixa de 100 por 20
export function stroke(seed = 1) {
  const r = dice(seed);
  return curve([0, 1, 2, 3, 4].map((i) => [2 + i * 24, 10 + r(2.5)]));
}

// Um risco no papel, numa caixa de 20 por 60
export const mark = (seed) => {
  const r = dice(seed);
  return curve([[12 + r(3), 4 + r(3)], [10 + r(2), 30], [8 + r(3), 56 + r(3)]]);
};

const WHITE = '#fffdf6';

// Nós somos as caricas azuis e eles as vermelhas; uma cara substitui a inicial.
const colour = (mine) => (mine ? 'azul' : 'vermelha');
const picture = (name) => `<image href="/img/${name}.webp" width="100" height="100"/>`;

// O Francisco da Concertina, quando se senta à mesa, traz o instrumento.
export const isChico = (name = '') => /^(o )?chico d[ao] (tina|concertina)$/i.test(name.trim());

// O que se diz com cada cara
export const SAYINGS = {
  clap: 'Boa, carago!', laugh: 'Ahahah!', cry: 'Tamos lixados', pinch: "Qu'é isso, pá?!", fire: 'Toma lá, morcão!', snail: 'Joga lá isso!',
};

const escape = (text) => text.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
export const longestWord = (name) => Math.max(1, ...name.split(/\s+/).map((w) => w.length));
export const initial = (name) => ([...name][0] || '').toLocaleUpperCase('pt-PT');

export function token({ mine, name = '', letter = initial(name), face = '' }) {
  if (face in SAYINGS) return svg('0 0 100 100', picture(`cara-${face}-${colour(mine)}`), 'token');
  if (isChico(name) && letter === initial(name)) return svg('0 0 100 100', picture('concertina'), 'token concertina');
  return svg('0 0 100 100', `${picture(`carica-${colour(mine)}`)}<text x="50" y="65" text-anchor="middle" class="letter" fill="${WHITE}">${escape(letter)}</text>`, 'token');
}

export function loadTokens() {
  for (const c of ['azul', 'vermelha']) {
    for (const name of ['carica', ...Object.keys(SAYINGS).map((id) => `cara-${id}`)]) new Image().src = `/img/${name}-${c}.webp`;
  }
}
