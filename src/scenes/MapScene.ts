import Phaser from 'phaser';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_W } from '../config';
import { route } from '../run/flow';
import type { MapNode } from '../run/map';
import { checkAchievements } from '../run/progress';
import { choices, enterNode, hash, here, run } from '../run/state';
import type { NodeKind } from '../run/types';
import { FOES, REGIONS } from '../sim/defs';
import { save } from '../store';
import { BANTER } from '../story/script';
import { feelings } from '../story/when';
import { banter } from './Story';
import { ensureTexture } from './textures';
import { centred, enter, go, hideTip, hotspot, pic, RosterBar, showTip, toastAchievements, TopBar } from './ui';

const ABOUT: Record<NodeKind, [string, string]> = {
  battle: ['FORTRESS', 'EVICT EVERY HERO. PICK A REWARD.'],
  elite: ['ELITE FORTRESS', 'BIGGER AND MEANER. ALWAYS PAYS A RELIC.'],
  boss: ['LANDLORD', ''],
  shop: ['BLACK MARKET', 'MONSTERS, RELICS AND A SUSPICIOUS NURSE.'],
  event: ['SOMETHING ODD', 'COULD BE GOOD. COULD BE PAPERWORK.'],
  rest: ['CAMPFIRE', 'HEAL UP OR TRAIN A MONSTER.'],
  treasure: ['UNATTENDED LUGGAGE', 'A RELIC, FREE OF CHARGE.'],
};

export class MapScene extends Phaser.Scene {
  constructor() {
    super('map');
  }

  create(): void {
    const r = run();
    const region = REGIONS[r.region];
    const m = enter(this, 'map');
    new TopBar(m);
    new RosterBar(m, 478);
    this.add.image(0, 0, ensureTexture(this, 'map-paper')).setOrigin(0).setDepth(2);
    // A dark shelf keeps the team readable against the paper.
    this.add.rectangle(VIEW_W / 2, 507, VIEW_W, 70, num(C.night0)).setDepth(3);
    this.add.rectangle(VIEW_W / 2, 472, VIEW_W, 2, num(C.plum)).setDepth(3);
    const loop = r.loop ? `  LEASE ${r.loop + 1}` : r.ascension ? `  RENT +${r.ascension}` : r.mode === 'daily' ? '  DAILY' : '';
    centred(this, VIEW_W / 2, 66, region.name + loop, 3, C.gold1);

    const open = choices(r);
    const at = here(r);
    const visited = new Set(r.path);
    const spot = (n: MapNode) => ({ x: Math.round(80 + n.row * 113 + (n.kind === 'boss' ? 0 : n.jx * 13)), y: Math.round(142 + n.col * 86 + (n.kind === 'boss' ? 0 : n.jy * 11)) });

    const g = this.add.graphics().setDepth(4);
    for (const n of r.map) for (const id of n.next) {
      const a = spot(n);
      const b = spot(r.map[id]);
      const walked = visited.has(n.id) && visited.has(id);
      const ahead = n === at || (!at && n.row === 0);
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      for (let d = 30; d < len - 28; d += 9) {
        const x = Math.round(a.x + ((b.x - a.x) * d) / len);
        const y = Math.round(a.y + ((b.y - a.y) * d) / len + Math.sin((d / len) * Math.PI) * 5);
        const big = walked || ahead ? 4 : 3;
        g.fillStyle(num(walked ? C.imp2 : ahead && at ? C.imp1 : C.cream4), walked || ahead ? 1 : 0.7).fillRect(x - 1, y - 1, big, big);
      }
    }

    let first = true;
    for (const n of r.map) {
      const { x, y } = spot(n);
      const can = open.includes(n.id);
      const past = visited.has(n.id);
      const size = n.kind === 'boss' ? 84 : 48;
      const ring = this.add.graphics().setDepth(5);
      const icon = pic(this, x, y, past && n !== at ? 'node-done' : `node-${n.kind}`, n.kind === 'boss' ? 72 : 40).setDepth(6);
      if (!can && !past && n.row <= (at?.row ?? -1)) icon.setAlpha(0.35);
      const paint = (f: boolean) => {
        ring.clear();
        if (!can && !f) return;
        ring.fillStyle(num(C.ink)).fillCircle(x, y, size / 2 + 3).fillStyle(num(f ? C.gold0 : can ? C.gold1 : C.cream3)).fillCircle(x, y, size / 2 + 1).fillStyle(num(f ? C.plum : C.night1)).fillCircle(x, y, size / 2 - 3);
      };
      paint(false);
      if (can) this.tweens.add({ targets: icon, scale: icon.scale * 1.14, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      const [name, about] = n.kind === 'boss' ? [FOES[region.boss].name, FOES[region.boss].hint] : ABOUT[n.kind];
      const { item } = hotspot(m, x - size / 2, y - size / 2, size, size, {
        paint, onFocus: () => showTip(this, x, y + size / 2 - 4, name, about), onBlur: hideTip,
        press: () => {
          if (!enterNode(r, n.id)) return void audio.denied();
          audio.click();
          route(this);
        },
      });
      if (can && first) { first = false; m.items = [item, ...m.items.filter((i) => i !== item)]; }
    }
    const token = at ? spot(at) : { x: 34, y: 262 };
    const lord = this.add.image(token.x, token.y + (at ? -8 : 20), 'lord-idle').setOrigin(0.5, 1).setDepth(8);
    this.tweens.add({ targets: lord, y: lord.y - 4, duration: 380, yoyo: true, repeat: -1 });
    // Somebody always has something to say on the road, but not at every single stop.
    const talk = BANTER.filter((b) => (b.needs ?? 0) <= feelings(save.story) && feelings(save.story) <= (b.until ?? 9));
    const pick = hash(r.seed, 'banter', r.loop, r.region, r.path.length);
    if (pick % 3) { const b = talk[(pick >>> 3) % talk.length]; banter(this, b.who, b.say); }
    toastAchievements(this, checkAchievements(r), false);
    m.onBack = () => go(this, 'title');
  }
}
