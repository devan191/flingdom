import Phaser from 'phaser';
import { C } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_W } from '../config';
import { ACHIEVEMENTS } from '../run/progress';
import { FOE_KINDS, FOES, MONSTER_KINDS, MONSTERS } from '../sim/defs';
import { RELICS } from '../sim/relics';
import { save } from '../store';
import { MEMORIES, type SceneId } from '../story/script';
import { backdrop, box, button, centred, enter, go, label, RARITY_COLOR, tile } from './ui';

interface Entry { icon: string; known: boolean; name: string; lines: string; color: string; hint: string; scene?: SceneId | 'legend' }
const TABS = ['MONSTERS', 'HEROES', 'RELICS', 'FEATS', 'MEMORIES'] as const;

function entries(tab: number): Entry[] {
  const { seen } = save;
  if (tab === 0) return MONSTER_KINDS.flatMap((k): Entry[] => {
    const d = MONSTERS[k];
    const base = { color: RARITY_COLOR[d.rarity] };
    return [
      { ...base, icon: `${k}-idle`, known: seen.monsters.includes(k), name: d.name, lines: `${d.ability}: ${d.hint}`, hint: 'Somewhere out there, waiting to be thrown.' },
      { ...base, icon: `${k}3-idle`, known: seen.evolved.includes(k), name: d.evolved, lines: `${d.ability}: ${d.evolvedHint}`, hint: seen.monsters.includes(k) ? `${d.name} has some growing to do.` : 'One mystery at a time.' },
    ];
  });
  if (tab === 1) return FOE_KINDS.map((k) => ({ icon: `${k}-idle`, known: seen.foes.includes(k), name: FOES[k].name, lines: `${FOES[k].hint}\nHEALTH ${FOES[k].hp}   WORTH ${FOES[k].value} GOLD`, color: FOES[k].boss ? C.gold1 : C.blue0, hint: 'You have not met one of these yet.' }));
  if (tab === 2) return RELICS.map((x) => ({ icon: `relic-${x.id}`, known: seen.relics.includes(x.id), name: x.name, lines: x.text, color: RARITY_COLOR[x.rarity], hint: 'Still lost. Somebody will have it in a cupboard.' }));
  if (tab === 4) return [{ id: 'legend' as const, icon: 'heart-on', name: 'HOW THEY TELL IT' }, ...MEMORIES].map(({ id, icon, name }) => ({ icon, known: save.story.includes(id) || save.remembered.includes(id), name, lines: 'Press to remember it again.', color: C.lord0, hint: id.startsWith('fire') ? 'Told by the fire, after a bad day.' : 'You have a feeling there was something here.', scene: id }));
  return ACHIEVEMENTS.map((a) => ({ icon: 'medal', known: save.achievements.includes(a.id), name: a.name, lines: a.text, color: C.gold1, hint: a.text }));
}

export class Codex extends Phaser.Scene {
  constructor() {
    super('codex');
  }
  create(data: { tab?: number }): void {
    const tab = data.tab ?? 0;
    backdrop(this, 3, 0.65);
    const m = enter(this, 'title');
    button(m, 10, 8, 100, 44, { label: 'BACK', tone: 'quiet', onPress: () => go(this, 'title') });
    m.onBack = () => go(this, 'title');
    const list = entries(tab);
    centred(this, VIEW_W / 2, 14, `CODEX  ${list.filter((e) => e.known).length}/${list.length}`, 3, C.gold1);
    TABS.forEach((t, i) => button(m, 24 + i * 184, 56, 176, 44, { label: t, tone: i === tab ? 'main' : 'plain', onPress: () => { if (i !== tab) this.scene.restart({ tab: i }); } }));

    box(this.add.graphics().setDepth(10), 20, 424, 920, 102, { edge: C.gold2 });
    let text: Phaser.GameObjects.GameObject[] = [];
    const show = (e: Entry) => {
      text.forEach((t) => t.destroy());
      const secret = !e.known && tab !== 3;
      text = [label(this, 42, 438, secret ? 'NOT YET DISCOVERED' : e.name, 3, e.known ? e.color : C.cream3), label(this, 42, 474, e.known ? e.lines : e.hint, 2, C.cream1, 870)];
    };
    const cols = tab === 2 || tab === 4 ? 14 : tab === 3 ? 10 : tab === 1 ? 10 : 12;
    const size = tab === 1 ? 84 : tab === 3 ? 72 : tab === 0 ? 70 : 56;
    const gap = tab === 2 ? 6 : 8;
    const left = (VIEW_W - cols * (size + gap) + gap) / 2;
    list.forEach((e, i) => {
      const t = tile(m, left + (i % cols) * (size + gap), 124 + Math.floor(i / cols) * (size + gap), size, { icon: e.icon, dark: !e.known, edge: e.known ? e.color : C.night1, onPress: () => { audio.click(); if (e.scene === 'legend' && e.known) go(this, 'opening', { codex: true }); else if (e.scene && e.known) go(this, 'world', { scene: e.scene, codex: true }); else show(e); }, onFocus: () => show(e) });
      if (!e.known) t.root.setAlpha(0.7);
    });
    show(list.find((e) => e.known) ?? list[0]);
  }
}
