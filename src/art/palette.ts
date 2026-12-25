/** The one fixed palette. Every pixel in the game comes from here. */
export const C = {
  ink: '#1a1026',
  night0: '#241738', night1: '#3b2356', plum: '#653471', rose: '#a3477b',
  coral: '#e06c6c', peach: '#f7a56c', butter: '#ffdc8c',
  cream0: '#fff6dc', cream1: '#ecdabb', cream2: '#c9ae98', cream3: '#937a7c', cream4: '#5f4d61',
  wood0: '#f2b26a', wood1: '#cb7d43', wood2: '#96502f', wood3: '#5f2f2d',
  glass0: '#dcfff4', glass1: '#8ae6da', glass2: '#41a5b7', glass3: '#2a6587',
  blue0: '#9cc4ff', blue1: '#5285e6', blue2: '#3151b0', blue3: '#232c6b',
  gold0: '#fff0a0', gold1: '#ffcf3f', gold2: '#d98a22', gold3: '#8c4a1e',
  slime0: '#eaff8f', slime1: '#8fdc42', slime2: '#3f9c48', slime3: '#205c4c',
  imp0: '#ffa06a', imp1: '#ee473f', imp2: '#a8254b', imp3: '#5d1541',
  ghost0: '#ffffff', ghost1: '#d8dcff', ghost2: '#9a98ea', ghost3: '#5f57b4',
  lord0: '#d79bff', lord1: '#9a55d6', lord2: '#653099', lord3: '#3b1b63',
  grass0: '#a6c25a', grass1: '#5d8f4e', grass2: '#33604d', grass3: '#1f3b42',
  dirt0: '#7a4650', dirt1: '#573140', dirt2: '#3d2234', dirt3: '#2b182b',
  steel0: '#eef4ff', steel1: '#b4c0de', steel2: '#7580aa', steel3: '#464c78',
  frost0: '#f2fbff', frost1: '#c4e2f5', frost2: '#86b3dc', frost3: '#4f78ad', frost4: '#2d4674',
  sand0: '#ffe3a8', sand1: '#e0b271', sand2: '#b27d52', sand3: '#7a5142', sand4: '#4c3236',
  royal0: '#a79cc9', royal1: '#7a6ca6', royal2: '#574b82', royal3: '#3b3160', royal4: '#271f45',
  aur0: '#b4ffd2', aur1: '#4fdba4', aur2: '#238a8c', deep0: '#101a3a', deep1: '#17315a', deep2: '#1f5575',
  storm0: '#2a2036', storm1: '#4b3444', storm2: '#7d5350',
  glow: '#f0d2ff', fur0: '#c99a6b', fur1: '#8f5d45', fur2: '#5c3a38', pink: '#ff9fae',
  skin0: '#ffd3a6', skin1: '#dc9470', hair: '#7b3f2b',
} as const;

export const num = (hex: string): number => parseInt(hex.slice(1), 16);
