// Tudo o que está em cima da toalha: traços de caneta, caricas, rolhas e caras.
// É desenhado aqui, em SVG, para não depender de imagens nem dos emojis do sistema.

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

function capEdge() {
  const teeth = 21;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const at = (k, radius) => {
      const a = ((i + k) / teeth) * Math.PI * 2;
      return `${(50 + Math.cos(a) * radius).toFixed(1)} ${(50 + Math.sin(a) * radius).toFixed(1)}`;
    };
    d += `${i ? 'L' : 'M'}${at(0, 45)}Q${at(0.12, 50)} ${at(0.3, 49.5)}Q${at(0.5, 50.5)} ${at(0.7, 49.5)}Q${at(0.88, 50)} ${at(1, 45)}`;
  }
  return `${d}Z`;
}
const CAP = capEdge();

// Nós somos caricas
const cap = () => `
  <path d="${CAP}" fill="#1836a3"/>
  <circle cx="50" cy="50" r="42" fill="#0f2478"/>
  <circle cx="50" cy="49" r="40.500" fill="#2347c9"/>
  <circle cx="50" cy="49" r="35" fill="none" stroke="${WHITE}" stroke-width="1.600" stroke-dasharray="1 4.500" stroke-linecap="round"/>
  <path d="M17 38A36 36 0 0 1 46 13" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>`;

// Eles são rolhas, do lado que esteve no tinto
const cork = () => `
  <path d="M4 50V60C6 84 26 99 50 99S94 84 96 60V50Z" fill="#9a6a38"/>
  <path d="M50 2C76 2 96 20 96 47S77 92 49 92 4 73 4 47 23 2 50 2Z" fill="#d9ad76"/>
  <g fill="#a87642"><ellipse cx="15" cy="34" rx="4" ry="1.700" transform="rotate(-50 15 34)"/><ellipse cx="84" cy="70" rx="4" ry="1.600" transform="rotate(-45 84 70)"/><circle cx="50" cy="6.500" r="1.700"/><circle cx="11" cy="54" r="1.600"/><circle cx="90" cy="36" r="1.900"/><circle cx="34" cy="87" r="1.800"/><circle cx="68" cy="86" r="1.300"/><circle cx="27" cy="12" r="1.500"/><circle cx="77" cy="15" r="1.400"/></g>
  <path d="M48 11C62 8 74 14 80 25S88 43 84 56 76 77 62 81 38 86 27 77 11 60 13 45 19 25 28 18 38 13 48 11Z" fill="#8d1238"/>
  <path d="M54 15C68 15 78 27 80 42C70 30 58 24 40 21Q44 15 54 15Z" fill="#b03a61"/>
  <g fill="#5d0a24"><ellipse cx="24" cy="38" rx="3.500" ry="1.500" transform="rotate(30 24 38)"/><ellipse cx="74" cy="66" rx="3.500" ry="1.500" transform="rotate(-40 74 66)"/><circle cx="35" cy="77" r="1.700"/><circle cx="70" cy="22" r="1.500"/></g>`;

// O Francisco da Concertina, quando se senta à mesa
const concertina = (mine) => {
  const ink = mine ? '#1836a3' : '#8d1238';
  const folds = [0, 1, 2, 3].map((i) => `<path d="M${33 + i * 9} 22L${37.5 + i * 9} 16L${42 + i * 9} 22V78L${37.5 + i * 9} 84L${33 + i * 9} 78Z" fill="${i % 2 ? '#d92b1c' : '#ffc21a'}"/>`).join('');
  return `<g class="bellows">${folds}</g>
    <g class="left"><path d="M4 24L30 14V86L4 76Z" fill="${ink}"/><path d="M9 30L25 24V76L9 70Z" fill="none" stroke="#fff" stroke-width="2"/><g fill="#fff"><circle cx="17" cy="38" r="3"/><circle cx="17" cy="50" r="3"/><circle cx="17" cy="62" r="3"/></g></g>
    <g class="right"><path d="M96 24L70 14V86L96 76Z" fill="${ink}"/><path d="M91 30L75 24V76L91 70Z" fill="none" stroke="#fff" stroke-width="2"/><g fill="#fff"><circle cx="83" cy="38" r="3"/><circle cx="83" cy="50" r="3"/><circle cx="83" cy="62" r="3"/></g></g>`;
};
export const isChico = (name = '') => /^(o )?chico d[ao] (tina|concertina)$/i.test(name.trim());

// Caras para as reações: a peça do jogador ganha vida
const FACES = {
  clap: `<path d="M27 42Q33 34 39 42M61 42Q67 34 73 42"/><path d="M28 55Q50 86 72 55Z" fill="${WHITE}"/>`,
  laugh: `<path d="M27 37L38 42L27 47M73 37L62 42L73 47"/><path d="M28 56Q50 90 72 56Z" fill="${WHITE}"/><path d="M20 52Q14 62 20 65T22 52M80 52Q86 62 80 65T78 52" fill="#7fd0ff" stroke="none"/>`,
  cry: `<path d="M26 40Q33 47 40 40M60 40Q67 47 74 40"/><path d="M34 74Q50 58 66 74"/><path d="M30 48V66M70 48V66" stroke="#7fd0ff" stroke-width="7"/>`,
  pinch: `<path d="M25 33L41 38M60 29Q68 24 75 31"/><circle cx="34" cy="46" r="4.500" fill="${WHITE}"/><circle cx="67" cy="42" r="6" fill="${WHITE}"/><path d="M37 69Q50 62 64 70"/>`,
  fire: `<path d="M24 45Q31 38 40 45Z" fill="${WHITE}"/><path d="M60 45Q69 38 76 45Z" fill="${WHITE}"/><path d="M22 34L40 38M78 34L60 38"/><path d="M29 60Q52 74 73 56"/><path d="M54 67V76Q61 82 65 74V63Z" fill="#ff7b6b" stroke="none"/>`,
  snail: `<path d="M26 45H40M60 45H74"/><ellipse cx="50" cy="66" rx="7" ry="8" fill="${WHITE}"/><path d="M70 22H80L70 33H80" stroke-width="4"/>`,
};
export const SAYINGS = {
  clap: 'Boa!', laugh: 'Ahahah!', cry: 'Estamos tramados', pinch: 'Ma che?!', fire: 'Toma lá!', snail: 'Joga lá isso!',
};

const escape = (text) => text.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
export const longestWord = (name) => Math.max(1, ...name.split(/\s+/).map((w) => w.length));
export const initial = (name) => ([...name][0] || '').toLocaleUpperCase('pt-PT');

export function token({ mine, name = '', letter = initial(name), face = '' }) {
  const chico = isChico(name);
  let top = '';
  if (FACES[face]) top = `<g fill="none" stroke="${WHITE}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${FACES[face]}</g>`;
  else if (!chico || letter !== initial(name)) top = `<text x="50" y="${mine ? 65 : 63}" text-anchor="middle" class="letter" fill="${WHITE}">${escape(letter)}</text>`;
  const base = chico && !top ? concertina(mine) : mine ? cap() : cork();
  return svg('0 0 100 100', base + top, `token ${chico && !top ? 'concertina' : ''}`);
}
