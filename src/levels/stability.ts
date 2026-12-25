import { Box, Circle, Polygon, RevoluteJoint, RopeJoint, Vec2, WeldJoint, World, type Body } from 'planck';
import { GRAVITY, PPM, STEP } from '../config';
import type { Blueprint } from '../sim/blueprint';
import { FOES, MATERIALS } from '../sim/defs';

export interface Report { drift: number; /** Sideways only; the rest is stones bedding in. */ side: number; tilt: number; /** How far hanging loads swing. */ sway: number; worst: string; ms: number }

/** Lets a blueprint stand on its own and measures how far anything wanders. */
export function standTest(b: Blueprint, seconds = 6, settle = 1, iterations: [number, number] = [8, 4]): Report {
  const m = (v: number) => v / PPM;
  const world = new World({ gravity: new Vec2(0, GRAVITY), allowSleep: true });
  const ground = world.createBody({ type: 'static', position: new Vec2(0, m(40)) });
  ground.createFixture({ shape: new Box(m(4000), m(40)), friction: 0.8 });
  const bodies: Body[] = b.pieces.map((p) => {
    const def = MATERIALS[p.mat];
    const body = world.createBody({ type: 'dynamic', position: new Vec2(m(p.x + p.w / 2), m(-p.y - p.h / 2)), angularDamping: 0.4 });
    const shape = p.shape === 'ball' ? new Circle(m(p.w / 2))
      : p.shape === 'roof' ? new Polygon([new Vec2(-m(p.w / 2), m(p.h / 2)), new Vec2(-m(5), -m(p.h / 2)), new Vec2(m(5), -m(p.h / 2)), new Vec2(m(p.w / 2), m(p.h / 2))])
        : new Box(m(p.w / 2), m(p.h / 2));
    body.createFixture({ shape, density: def.density, friction: def.friction, restitution: def.restitution });
    return body;
  });
  const foes = b.foes.map((f) => {
    const d = FOES[f.kind];
    const body = world.createBody({ type: 'dynamic', position: new Vec2(m(f.x), m(-f.y - d.h / 2)), angularDamping: 2 });
    body.createFixture({ shape: new Box(m(d.w / 2), m(d.h / 2)), density: 1.1, friction: 0.8, restitution: 0.05 });
    return body;
  });
  for (const j of b.joints) {
    const A = j.a === 'world' ? ground : bodies[j.a];
    const B = bodies[j.b];
    const pa = new Vec2(m(j.ax), m(-j.ay));
    const pb = new Vec2(m(j.bx), m(-j.by));
    if (j.kind === 'rope') world.createJoint(new RopeJoint({ maxLength: Math.max(0.05, Vec2.distance(pa, pb)), collideConnected: true }, A, B, A.getLocalPoint(pa), ));
    else if (j.kind === 'weld') world.createJoint(new WeldJoint({}, A, B, pb));
    else world.createJoint(new RevoluteJoint({}, A, B, pb));
  }
  // Rope anchors are set explicitly: the constructor shorthand uses one shared point.
  let rope = 0;
  const ropes = b.joints.filter((j) => j.kind === 'rope');
  const all: RopeJoint[] = [];
  for (let j = world.getJointList(); j; j = j.getNext()) if (j instanceof RopeJoint) all.unshift(j);
  for (const j of ropes) {
    const joint = all[rope++] as unknown as { m_localAnchorA: Vec2; m_localAnchorB: Vec2 };
    const A = j.a === 'world' ? ground : bodies[j.a];
    joint.m_localAnchorA = A.getLocalPoint(new Vec2(m(j.ax), m(-j.ay)));
    joint.m_localAnchorB = bodies[j.b].getLocalPoint(new Vec2(m(j.bx), m(-j.by)));
  }

  const balloons = b.pieces.flatMap((p, i) => (p.mat === 'balloon' ? [i] : []));
  const lift = balloons.length ? liftedMass(b, bodies, foes) * GRAVITY / balloons.length : 0;
  const step = () => {
    for (const i of balloons) bodies[i].applyForceToCenter(new Vec2(0, -lift), true);
    world.step(STEP, ...iterations);
  };
  const t0 = performance.now();
  for (let i = 0; i < settle / STEP; i++) step();
  const hung = new Set(ropes.map((j) => j.b));
  const every = [...bodies, ...foes];
  const start = every.map((q) => ({ x: q.getPosition().x, y: q.getPosition().y, a: q.getAngle() }));
  for (let i = 0; i < seconds / STEP; i++) step();
  const out: Report = { drift: 0, side: 0, tilt: 0, sway: 0, worst: '', ms: performance.now() - t0 };
  every.forEach((q, i) => {
    const d = Math.hypot(q.getPosition().x - start[i].x, q.getPosition().y - start[i].y) * PPM;
    const p = b.pieces[i];
    if (hung.has(i) && p?.mat !== 'balloon') { out.sway = Math.max(out.sway, d); return; }
    if (!hung.has(i)) out.side = Math.max(out.side, Math.abs(q.getPosition().x - start[i].x) * PPM);
    if (d > out.drift) {
      out.drift = d;
      out.worst = p ? `${p.mat} ${p.w}x${p.h} at ${p.x},${p.y}` : `foe ${b.foes[i - bodies.length].kind} at ${b.foes[i - bodies.length].x},${b.foes[i - bodies.length].y}`;
    }
    if (p && p.shape !== 'ball' && !hung.has(i)) out.tilt = Math.max(out.tilt, Math.abs(q.getAngle()));
  });
  return out;
}

/** Everything that hangs from balloons or stands on something that does. */
export function lifted(b: Blueprint): { pieces: Set<number>; foes: Set<number> } {
  const pieces = new Set(b.pieces.flatMap((p, i) => (p.mat === 'balloon' ? [i] : [])));
  const foes = new Set<number>();
  if (!pieces.size) return { pieces, foes };
  const on = (x0: number, x1: number, y: number) => [...pieces].some((i) => {
    const p = b.pieces[i];
    return p.shape !== 'ball' && Math.abs(p.y + p.h - y) < 1 && p.x < x1 && p.x + p.w > x0;
  });
  for (let size = -1; size !== pieces.size;) {
    size = pieces.size;
    for (const j of b.joints) if (j.a !== 'world' && (pieces.has(j.a) || pieces.has(j.b))) { pieces.add(j.a); pieces.add(j.b); }
    b.pieces.forEach((p, i) => { if (on(p.x, p.x + p.w, p.y)) pieces.add(i); });
  }
  b.foes.forEach((f, i) => { if (on(f.x - 5, f.x + 5, f.y)) foes.add(i); });
  return { pieces, foes };
}

function liftedMass(b: Blueprint, bodies: Body[], foes: Body[]): number {
  const up = lifted(b);
  return [...up.pieces].reduce((s, i) => s + bodies[i].getMass(), 0) + [...up.foes].reduce((s, i) => s + foes[i].getMass(), 0);
}
