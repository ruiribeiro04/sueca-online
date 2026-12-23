// A mesa de jogo: transforma o estado enviado pelo servidor em DOM. Os elementos
// das cartas são reaproveitados entre estados para as animações serem contínuas.

import { cardFace, cardId, cardName, sortHand, suitIcon } from './cards.js';
import { play } from './sound.js';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const touch = matchMedia('(pointer: coarse)');

export const EMOTES = { clap: '👏', laugh: '😂', cry: '😭', pinch: '🤌', fire: '🔥', snail: '🐌' };
const EMOTE_LABELS = { clap: 'Palmas', laugh: 'Rir', cry: 'Chorar', pinch: 'Ma che', fire: 'Fogo', snail: 'Joga lá isso' };

const position = (seat, you) => (seat - you + 4) % 4; // 0 eu, 1 direita, 2 parceiro, 3 esquerda
const OFFSET = [[0, 1], [1, 0], [0, -1], [-1, 0]];

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

export class Table {
  constructor({ send, leave, toast }) {
    this.send = send;
    this.leave = leave;
    this.toast = toast;
    this.state = null;
    this.pending = null; // Carta que já jogámos mas que o servidor ainda não confirmou
    this.selected = null;
    this.handCards = new Map();
    this.trickCards = new Map();
    this.seats = [...document.querySelectorAll('#game .seat')].map((node) => this.buildSeat(node));
    this.seats.sort((a, b) => a.pos - b.pos);
    this.buildEmotes();
    $('last').addEventListener('click', () => this.showLastTrick());
    setInterval(() => this.tick(), 500);
  }

  buildSeat(node) {
    const name = el('span', 'seat-name');
    const badge = el('span', 'seat-badge');
    const plate = el('div', 'plate');
    const clock = el('i', 'clock');
    const bubble = el('div', 'bubble');
    bubble.hidden = true;
    plate.append(name, badge, clock);
    node.append(plate, bubble);
    const pos = Number(node.dataset.pos);
    const backs = el('div', 'backs');
    const shown = el('div', 'card shown'); // O trunfo virado, se foi este a dar
    shown.hidden = true;
    if (pos !== 0) {
      const tray = el('div', 'tray');
      tray.append(backs, shown);
      node.append(tray);
    }
    return { pos, node, name, badge, clock, bubble, backs, shown };
  }

  buildEmotes() {
    const box = $('emotes');
    const button = $('emote-btn');
    const toggle = (show) => {
      box.hidden = !show;
      button.setAttribute('aria-expanded', String(show));
    };
    for (const [id, icon] of Object.entries(EMOTES)) {
      const b = el('button', 'emote', icon);
      b.type = 'button';
      b.setAttribute('aria-label', EMOTE_LABELS[id]);
      b.addEventListener('click', () => { this.send('EMOTE', { emote: id }); toggle(false); });
      box.append(b);
    }
    button.addEventListener('click', () => toggle(box.hidden));
    document.addEventListener('pointerdown', (e) => {
      if (!box.hidden && !e.target.closest('.emote-wrap')) toggle(false);
    });
  }

  reset() {
    this.state = null;
    this.pending = null;
    this.selected = null;
    this.handCards.clear();
    this.trickCards.clear();
    $('hand').replaceChildren();
    $('my-trump').replaceChildren();
    $('trick').replaceChildren();
    $('panel').hidden = true;
    if ($('last-trick').open) $('last-trick').close();
  }

  rejected() {
    this.pending = null;
  }

  // Antecipa a nossa jogada para que a carta saia da mão no instante do toque,
  // mesmo com a latência do Tor.
  withPending(state) {
    const g = state.game;
    const id = this.pending;
    if (!id) return state;
    const card = g.hand.find((c) => cardId(c) === id);
    if (!card || state.phase !== 'PLAYING' || g.turn !== state.you) {
      this.pending = null;
      return state;
    }
    return {
      ...state,
      timer: null,
      game: {
        ...g,
        hand: g.hand.filter((c) => c !== card).map((c) => ({ ...c, playable: false })),
        trick: [...(g.trick || []), { seat: state.you, card }],
        turn: g.trick?.length === 3 ? -1 : (state.you + 1) % 4,
      },
    };
  }

  render(raw) {
    const before = this.state;
    this.raw = raw;
    const s = this.withPending(raw);
    this.state = s;
    this.receivedAt = performance.now();
    const g = s.game;
    const newHand = before?.game?.handNo !== g.handNo || !before;
    const myTurn = s.phase === 'PLAYING' && g.turn === s.you;
    const wasMyTurn = before && !newHand && before.phase === 'PLAYING' && before.game.turn === s.you;

    if (newHand) {
      this.selected = null;
      if ($('last-trick').open) $('last-trick').close();
      play('deal');
      if (g.handNo === 1 && !g.trick?.length && !g.lastTrick?.length) {
        this.toast(`O teu parceiro é ${s.players[(s.you + 2) % 4].name}`);
      }
    }
    this.renderScore(s);
    this.renderTrump(g);
    this.renderTrick(s, before); // Antes dos lugares: o trunfo voa de onde está virado
    this.renderSeats(s);
    this.renderHand(s, newHand);
    this.renderStatus(s);
    this.renderPanel(s, before);
    $('last').disabled = !g.lastTrick?.length;
    if (myTurn && !wasMyTurn) {
      play('turn');
      navigator.vibrate?.(60);
    }
  }

  renderScore(s) {
    const us = s.you % 2;
    const g = s.game;
    $('score').replaceChildren(...[us, 1 - us].map((team, i) => {
      const box = el('div', `team ${i ? 'them' : 'us'}`);
      const pips = el('span', 'pips');
      const games = Math.min(4, g.games[team]);
      for (let n = 0; n < 4; n++) pips.append(el('i', n < games ? 'on' : ''));
      pips.setAttribute('role', 'img');
      pips.setAttribute('aria-label', `${g.games[team]} jogos`);
      const points = el('b', '', g.points[team]);
      points.setAttribute('aria-label', `${g.points[team]} pontos`);
      box.append(el('span', 'team-name', i ? 'Eles' : 'Nós'), points, pips);
      return box;
    }));
    if (g.carry) $('score').append(el('span', 'carry', `Vale mais ${g.carry}`));
  }

  renderTrump(g) {
    const box = $('trump');
    if (box.dataset.suit === g.trump.suit) return;
    box.dataset.suit = g.trump.suit;
    box.innerHTML = `<span>Trunfo</span>${suitIcon(g.trump.suit)}`;
  }

  renderSeats(s) {
    const g = s.game;
    s.players.forEach((p, seat) => {
      const view = this.seats[position(seat, s.you)];
      const active = s.phase === 'PLAYING' && g.turn === seat;
      view.name.textContent = p.name;
      view.node.classList.toggle('active', active);
      view.node.classList.toggle('away', !p.connected);
      view.node.classList.toggle('winner', g.trickWinner === seat);
      view.node.classList.toggle('team-us', seat % 2 === s.you % 2);
      const role = ['tu', '', 'parceiro', ''][view.pos];
      view.badge.textContent = [role, g.dealer === seat ? 'deu' : ''].filter(Boolean).join(' · ');
      const shows = g.trumpUp && g.dealer === seat && view.pos !== 0;
      if (shows && view.shown.dataset.card !== cardId(g.trump)) {
        view.shown.dataset.card = cardId(g.trump);
        view.shown.innerHTML = cardFace(g.trump);
        view.shown.setAttribute('role', 'img');
        view.shown.setAttribute('aria-label', `Trunfo de ${p.name}: ${cardName(g.trump)}`);
      }
      view.shown.hidden = !shows;
      if (view.backs.childElementCount !== p.cards) {
        view.backs.replaceChildren(...Array.from({ length: p.cards }, () => el('i')));
      }
      view.clock.getAnimations().forEach((a) => a.cancel());
      if (active && s.timer) {
        view.clock.animate(
          [{ transform: `scaleX(${s.timer.leftMs / s.timer.totalMs})` }, { transform: 'scaleX(0)' }],
          { duration: s.timer.leftMs, fill: 'forwards' },
        );
      }
    });
    this.tick();
  }

  // Contagens decrescentes que mudam sem o servidor dizer nada.
  tick() {
    const s = this.state;
    if (!s) return;
    const elapsed = performance.now() - this.receivedAt;
    s.players.forEach((p, seat) => {
      if (!p || p.connected) return;
      const left = Math.max(0, Math.ceil((p.graceMs - elapsed) / 1000));
      this.seats[position(seat, s.you)].badge.textContent = `sem rede · ${left}s`;
    });
    if (s.phase === 'PLAYING' && s.timer) {
      const urgent = s.timer.leftMs - elapsed < 10_000;
      this.seats.forEach((v) => v.node.classList.toggle('urgent', urgent && v.node.classList.contains('active')));
    } else {
      this.seats.forEach((v) => v.node.classList.remove('urgent'));
    }
  }

  renderTrick(s, before) {
    const box = $('trick');
    const g = s.game;
    const live = new Set();
    for (const { seat, card } of g.trick || []) {
      const id = cardId(card);
      live.add(id);
      let node = this.trickCards.get(id);
      if (!node) {
        const pos = position(seat, s.you);
        node = el('div', `card played slot-${pos} ${pos % 2 ? 'team-them' : 'team-us'}`);
        node.innerHTML = cardFace(card);
        node.setAttribute('role', 'img');
        node.setAttribute('aria-label', `${s.players[seat].name}: ${cardName(card)}`);
        box.append(node);
        this.trickCards.set(id, node);
        if (before) {
          this.flyIn(node, id, pos);
          play('card');
        }
      }
      node.classList.toggle('winning', s.phase === 'TRICK_END' && g.trickWinner === seat);
    }
    for (const [id, node] of this.trickCards) {
      if (!live.has(id)) {
        node.remove();
        this.trickCards.delete(id);
      }
    }
    if (s.phase === 'TRICK_END' && before?.phase !== 'TRICK_END' && s.timer) {
      const [x, y] = OFFSET[position(g.trickWinner, s.you)];
      const duration = calm.matches ? 1 : 380;
      for (const node of this.trickCards.values()) {
        node.animate(
          [{}, { translate: `${x * 38}vmin ${y * 38}vmin`, scale: 0.4, opacity: 0 }],
          { duration, delay: Math.max(0, s.timer.leftMs - duration - 60), easing: 'ease-in', fill: 'forwards' },
        );
      }
    }
  }

  flyIn(node, id, pos) {
    if (calm.matches) return;
    const to = node.getBoundingClientRect();
    let [x, y] = OFFSET[pos].map((v) => v * Math.min(innerWidth, innerHeight) * 0.4);
    let scale = 0.7;
    const { shown } = this.seats[pos];
    const source = this.handCards.get(id) || (!shown.hidden && shown.dataset.card === id ? shown : null);
    const from = source?.getBoundingClientRect();
    if (from?.width) {
      x = from.left + from.width / 2 - (to.left + to.width / 2);
      y = from.top + from.height / 2 - (to.top + to.height / 2);
      scale = from.width / to.width;
    }
    node.animate(
      [{ translate: `${x}px ${y}px`, scale }, { translate: '0 0', scale: 1 }],
      { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' },
    );
  }

  renderHand(s, newHand) {
    const g = s.game;
    const myTurn = s.phase === 'PLAYING' && g.turn === s.you;
    const trumpId = g.trumpUp && g.dealer === s.you ? cardId(g.trump) : null;
    // O nosso trunfo virado fica na mesa, fora da mão, mas joga-se da mesma forma
    const sorted = sortHand(g.hand, g.trump.suit)
      .sort((a, b) => (cardId(a) === trumpId) - (cardId(b) === trumpId));
    const live = new Set(sorted.map(cardId));
    for (const [id, node] of this.handCards) {
      if (!live.has(id)) {
        node.parentElement.remove();
        this.handCards.delete(id);
      }
    }
    if (!live.has(this.selected)) this.selected = null;
    sorted.forEach((card, i) => {
      const id = cardId(card);
      let node = this.handCards.get(id);
      if (!node) {
        node = el('button', 'card');
        node.type = 'button';
        node.innerHTML = cardFace(card);
        node.setAttribute('aria-label', cardName(card));
        node.addEventListener('click', () => this.tap(id));
        const slot = el('div', 'slot');
        slot.append(node);
        this.handCards.set(id, node);
        if (newHand && !calm.matches) {
          node.animate(
            [{ translate: '0 -40vh', rotate: '-12deg', opacity: 0 }, { translate: '0 0', rotate: '0deg', opacity: 1 }],
            { duration: 320, delay: i * 45, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' },
          );
        }
      }
      const box = $(id === trumpId ? 'my-trump' : 'hand');
      const index = id === trumpId ? 0 : i;
      if (box.children[index] !== node.parentElement) box.insertBefore(node.parentElement, box.children[index] || null);
      node.classList.toggle('blocked', myTurn && !card.playable);
      node.classList.toggle('playable', myTurn && card.playable);
      node.classList.toggle('selected', this.selected === id);
      node.setAttribute('aria-disabled', String(!(myTurn && card.playable)));
    });
    for (const id of ['hand', 'my-trump']) $(id).classList.toggle('my-turn', myTurn);
  }

  // Com rato joga-se à primeira. Com o dedo, as cartas sobrepostas são fáceis de
  // falhar: o primeiro toque levanta a carta e o segundo joga-a. Fora da vez, o
  // toque deixa a carta preparada.
  tap(id) {
    const s = this.state;
    const g = s?.game;
    const card = g?.hand.find((c) => cardId(c) === id);
    if (!card) return;
    const myTurn = s.phase === 'PLAYING' && g.turn === s.you;
    if (!myTurn) {
      this.selected = this.selected === id ? null : id;
      this.renderHand(s, false);
      return;
    }
    if (!card.playable) {
      const lead = g.trick[0].card.suit;
      this.toast(`Tens de assistir a ${lead}`);
      this.handCards.get(id).animate(
        [{ translate: '0 0' }, { translate: '-5px 0' }, { translate: '5px 0' }, { translate: '0 0' }],
        { duration: 90, iterations: 2 },
      );
      return;
    }
    if (touch.matches && this.selected !== id && g.hand.length > 1) {
      this.selected = id;
      this.renderHand(s, false);
      this.renderStatus(s);
      return;
    }
    if (!this.send('PLAY_CARD', { suit: card.suit, rank: card.rank })) return;
    this.pending = id;
    this.selected = null;
    this.render(this.raw);
  }

  renderStatus(s) {
    const g = s.game;
    let text = '';
    if (s.phase === 'PLAYING' && g.turn === s.you) {
      const lead = g.trick?.[0]?.card.suit;
      const ready = g.hand.find((c) => cardId(c) === this.selected && c.playable);
      if (ready && touch.matches) text = 'Toca outra vez para jogar';
      else if (!lead) text = 'És tu a sair';
      else if (this.onlyTableTrump(g)) text = 'Tens de jogar o trunfo da mesa';
      else if (g.hand.some((c) => c.suit === lead)) text = `É a tua vez. Assiste a ${lead}`;
      else text = `É a tua vez. Não tens ${lead}`;
    } else if (s.phase === 'PLAYING' && g.turn >= 0) {
      text = `Vez de ${s.players[g.turn].name}`;
    } else if (s.phase === 'TRICK_END') {
      const points = g.trick.reduce((sum, p) => sum + p.card.points, 0);
      const who = g.trickWinner === s.you ? 'A vaza é tua' : `Vaza de ${s.players[g.trickWinner].name}`;
      text = `${who}${points ? `, ${points} pontos` : ''}`;
    }
    if ($('status').textContent !== text) $('status').textContent = text;
    $('status').classList.toggle('mine', s.phase === 'PLAYING' && g.turn === s.you);
  }

  onlyTableTrump(g) {
    const playable = g.hand.filter((c) => c.playable);
    return g.trumpUp && g.hand.length > 1 && playable.length === 1 && cardId(playable[0]) === cardId(g.trump);
  }

  renderPanel(s, before) {
    const panel = $('panel');
    const over = s.phase === 'HAND_END' || s.phase === 'MATCH_END';
    if (!over) {
      panel.hidden = true;
      return;
    }
    const fresh = panel.hidden;
    const { result: r, games } = s.game;
    const us = s.you % 2;
    const draw = r.winner === -1;
    const won = r.winner === us;
    const match = s.phase === 'MATCH_END';

    let title;
    if (draw) title = 'Empate a 60';
    else if (match) title = won ? 'Ganhámos a partida!' : 'Perdemos a partida';
    else if (r.points[r.winner] === 120) title = won ? 'Demos bandeira!' : 'Levámos bandeira';
    else title = won ? 'Ganhámos a mão' : 'Perdemos a mão';

    let detail;
    if (draw) detail = 'Ninguém marca. A próxima mão vale mais um jogo.';
    else {
      const count = r.games === 1 ? '1 jogo' : `${r.games} jogos`;
      detail = `${won ? 'Mais' : 'Eles levam'} ${count}`;
      if (r.points[r.winner] === 120) detail += ' pela bandeira';
      else if (r.points[r.winner] > 90) detail += ' por passar dos 90';
      if (r.extra) detail += `, com ${r.extra} do empate`;
      detail += '.';
    }

    const score = el('div', 'panel-score');
    score.append(el('b', '', r.points[us]), el('span', '', 'pontos'), el('b', '', r.points[1 - us]));
    const tally = el('p', 'panel-games', `Jogos: ${games[us]} – ${games[1 - us]}`);
    const mine = s.players[s.you];
    const actions = el('div', 'panel-actions');
    const add = (label, className, fn) => {
      const b = el('button', `btn ${className}`, label);
      b.type = 'button';
      b.disabled = mine.ready;
      b.addEventListener('click', fn);
      actions.append(b);
      return b;
    };
    if (match) {
      add('Desforra', 'primary', () => this.send('READY', { swapPartners: false }));
      add('Trocar parceiros', '', () => this.send('READY', { swapPartners: true }));
    } else {
      const b = add('Próxima mão', 'primary timed', () => this.send('READY'));
      if (s.timer) {
        const fill = el('i', 'fill');
        b.append(fill);
        fill.animate(
          [{ transform: `scaleX(${1 - s.timer.leftMs / s.timer.totalMs})` }, { transform: 'scaleX(1)' }],
          { duration: s.timer.leftMs, fill: 'forwards' },
        );
      }
    }
    const waiting = s.players.filter((p) => !p.ready).map((p) => p.name);
    const wait = el('p', 'panel-wait', mine.ready ? `À espera de ${new Intl.ListFormat('pt-PT').format(waiting)}` : '');
    panel.className = `panel ${draw ? 'draw' : won ? 'won' : 'lost'}`;
    panel.replaceChildren(el('h2', '', title), score, el('p', 'panel-detail', detail), tally, actions, wait);
    panel.hidden = false;
    if (fresh) {
      if (before) play(won ? 'won' : 'lost');
      if (!calm.matches) panel.animate([{ opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1 }], { duration: 200, easing: 'ease-out' });
    }
  }

  showLastTrick() {
    const s = this.state;
    const cards = s?.game.lastTrick;
    if (!cards?.length) return;
    $('last-cards').replaceChildren(...cards.map(({ seat, card }) => {
      const item = el('figure');
      const face = el('div', 'card');
      face.innerHTML = cardFace(card);
      face.setAttribute('role', 'img');
      face.setAttribute('aria-label', cardName(card));
      item.append(face, el('figcaption', '', seat === s.you ? 'Tu' : s.players[seat].name));
      return item;
    }));
    $('last-trick').showModal();
  }

  emote({ seat, emote }) {
    if (!this.state) return;
    const { bubble } = this.seats[position(seat, this.state.you)];
    bubble.textContent = EMOTES[emote] || '';
    bubble.hidden = false;
    bubble.getAnimations().forEach((a) => a.cancel());
    bubble.animate(
      [{ opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1.15, offset: 0.1 }, { opacity: 1, scale: 1, offset: 0.85 }, { opacity: 0, scale: 0.9 }],
      { duration: 2400, easing: 'ease-out' },
    ).onfinish = () => { bubble.hidden = true; };
  }
}
