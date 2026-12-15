// =============================================================
// 🧰 MOTOR DEL TALLER (minijuego sandbox)
// -------------------------------------------------------------
// Física con matter-js (cuerpos rígidos, uniones y colisiones) y todo el
// dibujo en un <canvas> 2D propio. La interfaz (botones, retos) vive en
// Workshop.tsx; este archivo solo sabe de física, herramientas y dibujo.
//
// Herramientas:
//   mano     → arrastrar piezas
//   martillo → clavo: une dos piezas de forma RÍGIDA (o clava a la pared)
//   taladro  → tornillo: une como BISAGRA (gira). Mantén presionado.
//   sierra   → arrastra una línea a través de piezas para cortarlas
//   brocha   → pinta piezas
//   iman     → mantén presionado para atraer piezas de metal
//   barreta  → retira piezas
// Materiales: tabla, viga, ladrillo, caja, rueda, tuercas.
// =============================================================

import Matter from "matter-js";
import { Sfx } from "./sfx";
import { makeBackground, makeTextures, drawTool, displayFont, type Textures } from "./art";
import type { AchievementId } from "./achievements";

const { Engine, Composite, Bodies, Body, Constraint, Vertices, Vector, Events, Bounds } = Matter;
type MBody = Matter.Body;
type MConstraint = Matter.Constraint;
type V = { x: number; y: number };

export type ToolId = "mano" | "martillo" | "taladro" | "sierra" | "brocha" | "iman" | "barreta";
export type MaterialId = "tabla" | "viga" | "ladrillo" | "caja" | "rueda" | "tuercas";
export type ItemId = ToolId | MaterialId;
export type GravityMode = "tierra" | "luna" | "cero";
type Mat = "madera" | "metal" | "ladrillo" | "goma";

export const TOOLS: ToolId[] = ["mano", "martillo", "taladro", "sierra", "brocha", "iman", "barreta"];
export const MATERIALS: MaterialId[] = ["tabla", "viga", "ladrillo", "caja", "rueda", "tuercas"];
export const PAINTS = ["#f15a0f", "#2563eb", "#dc2626", "#16a34a", "#facc15", "#f7f7f8", "#1b1c20"];

export const PX_PER_M = 200; // 1 metro = 200 px en el taller
const MAX_PIECES = 200;
const MAX_PARTICLES = 700;
const STEP = 1000 / 60;

interface Piece {
  id: number;
  kind: MaterialId;
  mat: Mat;
  paint: string | null;
  texOff: number;
  intact: boolean;
  shape?: "tuerca" | "arandela" | "perno";
  length?: number; // largo original de tablas/vigas
  rest: number; // segundos quieta (para medir la torre)
}

interface Joint {
  id: number;
  type: "clavo" | "tornillo";
  a: MBody;
  b: MBody | null;
  cons: MConstraint[];
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  kind: "spark" | "dust" | "drop" | "ring";
}

export interface Stats {
  piezas: number;
  clavos: number;
  tornillos: number;
  cortes: number;
  altura: number;
  record: number;
}

export interface Callbacks {
  onStats: (s: Stats) => void;
  onToast: (msg: string) => void;
  onAchievement: (id: AchievementId) => void;
}

// ---------- utilidades de vectores ----------
const sub = (a: V, b: V): V => ({ x: a.x - b.x, y: a.y - b.y });
const add = (a: V, b: V): V => ({ x: a.x + b.x, y: a.y + b.y });
const len = (a: V) => Math.hypot(a.x, a.y);
const cross = (a: V, b: V) => a.x * b.y - a.y * b.x;
const rot = (v: V, a: number): V => ({
  x: v.x * Math.cos(a) - v.y * Math.sin(a),
  y: v.x * Math.sin(a) + v.y * Math.cos(a),
});

function piece(b: MBody): Piece {
  return (b.plugin as { piece: Piece }).piece;
}

function segInter(p: V, p2: V, q: V, q2: V) {
  const r = sub(p2, p);
  const s = sub(q2, q);
  const den = cross(r, s);
  if (Math.abs(den) < 1e-9) return false;
  const qp = sub(q, p);
  const t = cross(qp, s) / den;
  const u = cross(qp, r) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

// Corta un polígono convexo con la recta que pasa por a→b.
// Solo corta si el segmento atraviesa la pieza de lado a lado.
function splitConvex(verts: V[], a: V, b: V): [V[], V[]] | null {
  const n = verts.length;
  let hits = 0;
  for (let i = 0; i < n; i++) if (segInter(a, b, verts[i], verts[(i + 1) % n])) hits++;
  if (hits < 2) return null;
  const d = sub(b, a);
  const side = (p: V) => cross(d, sub(p, a));
  const A: V[] = [];
  const B: V[] = [];
  for (let i = 0; i < n; i++) {
    const cur = verts[i];
    const nxt = verts[(i + 1) % n];
    const sc = side(cur);
    const sn = side(nxt);
    if (sc >= 0) A.push({ ...cur });
    if (sc <= 0) B.push({ ...cur });
    if ((sc > 0 && sn < 0) || (sc < 0 && sn > 0)) {
      const t = sc / (sc - sn);
      const ip = { x: cur.x + (nxt.x - cur.x) * t, y: cur.y + (nxt.y - cur.y) * t };
      A.push(ip);
      B.push({ ...ip });
    }
  }
  if (A.length < 3 || B.length < 3) return null;
  return [A, B];
}

function distToSeg(p: V, a: V, b: V) {
  const ab = sub(b, a);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * ab.x + (p.y - a.y) * ab.y) / (ab.x * ab.x + ab.y * ab.y || 1)));
  return len(sub(p, { x: a.x + ab.x * t, y: a.y + ab.y * t }));
}

// Distancia de un punto al borde de una pieza (0 si está adentro)
function distToBody(b: Matter.Body, p: V) {
  if (b.circleRadius) return Math.max(0, len(sub(p, b.position)) - b.circleRadius);
  if (Vertices.contains(b.vertices, p as Matter.Vector)) return 0;
  let d = Infinity;
  const v = b.vertices;
  for (let i = 0; i < v.length; i++) d = Math.min(d, distToSeg(p, v[i], v[(i + 1) % v.length]));
  return d;
}

function polyArea(v: V[]) {
  let a = 0;
  for (let i = 0; i < v.length; i++) a += cross(v[i], v[(i + 1) % v.length]);
  return Math.abs(a) / 2;
}

const MAT_OPTS: Record<Mat, { density: number; friction: number; restitution: number }> = {
  madera: { density: 0.0011, friction: 0.7, restitution: 0.08 },
  metal: { density: 0.0035, friction: 0.45, restitution: 0.12 },
  ladrillo: { density: 0.0024, friction: 0.85, restitution: 0.02 },
  goma: { density: 0.0016, friction: 0.98, restitution: 0.2 },
};

export class Workshop {
  private engine = Engine.create({ enableSleeping: false });
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cb: Callbacks;
  private tex: Textures;
  private bg: HTMLCanvasElement | null = null;
  private W = 800;
  private H = 500;
  private dpr = 1;
  private benchTop = 450;
  private statics: MBody[] = [];
  private pieces: MBody[] = [];
  private joints: Joint[] = [];
  private particles: Particle[] = [];
  private nextId = 1;
  private raf = 0;
  private lastT = 0;
  private acc = 0;
  private reduced: boolean;
  private lastStats = 0;

  sfx = new Sfx();
  item: ItemId = "mano";
  paint = PAINTS[0];
  paused = false;
  gravity: GravityMode = "tierra";

  // estado de entrada
  private pointer = { x: -999, y: -999, inside: false, down: false, mouse: true };
  private drag: MConstraint | null = null;
  private dragBody: MBody | null = null;
  private anchor: V | null = null; // inicio de tabla o de corte
  private drillT = -1;
  private drillOn: { body: MBody; off: V; ang: number } | null = null;
  private swing = 1;
  private shake = 0;
  private spin = 0;
  private sawPhase = 0;
  private hover: MBody | null = null;
  private lastPaintSound = 0;

  // contadores y retos
  private cuts = 0;
  private removed = 0;
  private painted = new Set<number>();
  private record = 0;
  private height = 0;
  unlocked: Set<string>;

  constructor(canvas: HTMLCanvasElement, cb: Callbacks, opts: { reduced: boolean; unlocked: string[] }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.cb = cb;
    this.reduced = opts.reduced;
    this.unlocked = new Set(opts.unlocked);
    this.tex = makeTextures(this.ctx);
    this.engine.positionIterations = 8;
    this.engine.velocityIterations = 6;
    this.engine.constraintIterations = 4;
    this.setGravity("tierra");
    Events.on(this.engine, "collisionStart", this.onCollide);
    this.bindInput();
  }

  // ------------------------------------------------------------ ciclo de vida
  start() {
    this.lastT = performance.now();
    const loop = (t: number) => {
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(t - this.lastT, 100);
      this.lastT = t;
      this.frame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.unbindInput();
    this.sfx.dispose();
    Events.off(this.engine, "collisionStart", this.onCollide);
    Composite.clear(this.engine.world, false);
    Engine.clear(this.engine);
  }

  resize(w: number, h: number) {
    const firstTime = this.statics.length === 0;
    this.W = w;
    this.H = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.benchTop = h - 46;
    Composite.remove(this.engine.world, this.statics);
    const opt = { isStatic: true, friction: 0.9, restitution: 0.05, label: "static" };
    this.statics = [
      Bodies.rectangle(w / 2, this.benchTop + 200, w + 600, 400, opt),
      Bodies.rectangle(-200, h / 2 - 600, 400, h * 2 + 1600, opt),
      Bodies.rectangle(w + 200, h / 2 - 600, 400, h * 2 + 1600, opt),
    ];
    Composite.add(this.engine.world, this.statics);
    this.bg = makeBackground(w, h, this.benchTop, this.dpr);
    for (const b of this.pieces) {
      const x = Math.min(Math.max(b.position.x, 20), w - 20);
      const y = Math.min(b.position.y, this.benchTop - 20);
      if (x !== b.position.x || y !== b.position.y) Body.setPosition(b, { x, y });
    }
    if (firstTime) this.buildStarterScene();
  }

  // ------------------------------------------------------------ API para la UI
  setItem(id: ItemId) {
    this.releaseDrag();
    this.anchor = null;
    this.drillT = -1;
    this.sfx.stopAll();
    this.item = id;
  }

  setPaint(c: string) {
    this.paint = c;
  }

  setPaused(p: boolean) {
    this.paused = p;
  }

  setGravity(g: GravityMode) {
    this.gravity = g;
    this.engine.gravity.y = g === "tierra" ? 1 : g === "luna" ? 0.28 : 0;
    for (const b of this.pieces) b.frictionAir = g === "cero" ? 0.02 : 0.01;
    if (g === "cero") for (const b of this.pieces) Body.setVelocity(b, { x: b.velocity.x, y: b.velocity.y - 1.5 });
  }

  clear() {
    for (const j of this.joints) Composite.remove(this.engine.world, j.cons);
    this.joints = [];
    for (const b of this.pieces) {
      this.poof(b.position, piece(b).mat, 6);
      Composite.remove(this.engine.world, b);
    }
    this.pieces = [];
    this.releaseDrag();
    this.sfx.remove();
  }

  // Ejemplo listo: tabla con dos ruedas atornilladas
  buildCart() {
    const x = this.W / 2 + (Math.random() - 0.5) * 120;
    const y = Math.max(80, this.benchTop - 160);
    const plank = this.addPiece(this.makePlank({ x: x - 100, y }, { x: x + 100, y }, "madera"));
    const crate = this.addPiece(this.makeBox({ x, y: y - 35 }));
    const w1 = this.addPiece(this.makeWheel({ x: x - 72, y: y + 20 }));
    const w2 = this.addPiece(this.makeWheel({ x: x + 72, y: y + 20 }));
    if (!plank || !w1 || !w2) return;
    this.joinBodies("tornillo", w1, plank, w1.position);
    this.joinBodies("tornillo", w2, plank, w2.position);
    if (crate) this.joinBodies("clavo", crate, plank, { x, y: y - 10 });
    this.sfx.pop();
    this.cb.onToast("Carretilla armada: empújala con la mano 🛒");
  }

  // ------------------------------------------------------------ creación de piezas
  private baseOpts(mat: Mat, kind: MaterialId, extra: Partial<Piece> = {}) {
    const p: Piece = {
      id: this.nextId++,
      kind,
      mat,
      paint: null,
      texOff: Math.random() * 0.2 - 0.1,
      intact: true,
      rest: 0,
      ...extra,
    };
    return {
      ...MAT_OPTS[mat],
      frictionStatic: 0.9,
      frictionAir: this.gravity === "cero" ? 0.02 : 0.01,
      slop: 0.04,
      plugin: { piece: p },
    };
  }

  private makePlank(a: V, b: V, mat: "madera" | "metal") {
    let d = sub(b, a);
    let L = len(d);
    if (L < 30) {
      d = { x: 1, y: 0 };
      L = mat === "metal" ? 180 : 160;
      a = { x: a.x - L / 2, y: a.y };
    }
    L = Math.min(Math.max(L, 40), 460);
    const ang = Math.atan2(d.y, d.x);
    const c = add(a, rot({ x: L / 2, y: 0 }, ang));
    const t = mat === "metal" ? 14 : 18;
    return Bodies.rectangle(c.x, c.y, L, t, {
      angle: ang,
      chamfer: { radius: 2 },
      ...this.baseOpts(mat, mat === "metal" ? "viga" : "tabla", { length: L }),
    });
  }

  private makeBrick(p: V) {
    return Bodies.rectangle(p.x, p.y, 64, 30, { chamfer: { radius: 2 }, ...this.baseOpts("ladrillo", "ladrillo") });
  }

  private makeBox(p: V) {
    return Bodies.rectangle(p.x, p.y, 58, 58, { chamfer: { radius: 3 }, ...this.baseOpts("madera", "caja") });
  }

  private makeWheel(p: V) {
    return Bodies.circle(p.x, p.y, 26, this.baseOpts("goma", "rueda"));
  }

  private makeNut(p: V) {
    const r = Math.random();
    if (r < 0.45) return Bodies.polygon(p.x, p.y, 6, 9, this.baseOpts("metal", "tuercas", { shape: "tuerca" }));
    if (r < 0.75)
      return Bodies.rectangle(p.x, p.y, 30, 8, {
        angle: Math.random() * Math.PI,
        chamfer: { radius: 2 },
        ...this.baseOpts("metal", "tuercas", { shape: "perno" }),
      });
    return Bodies.circle(p.x, p.y, 8, this.baseOpts("metal", "tuercas", { shape: "arandela" }));
  }

  private addPiece(b: MBody) {
    if (this.pieces.length >= MAX_PIECES) {
      this.cb.onToast("El banco está lleno: usa la barreta o Limpiar.");
      return null;
    }
    Composite.add(this.engine.world, b);
    this.pieces.push(b);
    return b;
  }

  private spawnAt(kind: MaterialId, p: V) {
    const q = { x: p.x, y: Math.min(p.y, this.benchTop - 32) };
    if (kind === "ladrillo") this.addPiece(this.makeBrick(q));
    else if (kind === "caja") this.addPiece(this.makeBox(q));
    else if (kind === "rueda") this.addPiece(this.makeWheel(q));
    else if (kind === "tuercas") {
      for (let i = 0; i < 7; i++) {
        const b = this.addPiece(this.makeNut({ x: q.x + (Math.random() - 0.5) * 40, y: q.y - Math.random() * 30 }));
        if (b) Body.setVelocity(b, { x: (Math.random() - 0.5) * 6, y: -Math.random() * 4 });
      }
    }
    this.sfx.pop();
    this.ring(q, "#fcd34d");
  }

  private buildStarterScene() {
    const W = this.W;
    const bt = this.benchTop;
    const cx = W * 0.36;
    this.addPiece(this.makeBox({ x: cx - 90, y: bt - 29 }));
    this.addPiece(this.makeBox({ x: cx + 90, y: bt - 29 }));
    this.addPiece(this.makePlank({ x: cx - 140, y: bt - 70 }, { x: cx + 140, y: bt - 70 }, "madera"));
    this.addPiece(this.makeWheel({ x: cx, y: bt - 110 }));
    for (let i = 0; i < 3; i++) this.addPiece(this.makeBrick({ x: W * 0.78, y: bt - 15 - i * 31 }));
    for (let i = 0; i < 6; i++) this.addPiece(this.makeNut({ x: W * 0.6 + i * 14, y: bt - 20 }));
    // repisa clavada a la pared con una viga encima
    if (this.H > 380) {
      const sy = Math.max(110, bt - 250);
      const shelf = this.addPiece(this.makePlank({ x: W * 0.62, y: sy }, { x: W * 0.62 + 200, y: sy }, "madera"));
      if (shelf) {
        this.joinBodies("clavo", shelf, null, { x: W * 0.62 + 20, y: sy });
        this.joinBodies("clavo", shelf, null, { x: W * 0.62 + 180, y: sy });
        this.addPiece(this.makePlank({ x: W * 0.62 + 30, y: sy - 18 }, { x: W * 0.62 + 170, y: sy - 18 }, "metal"));
      }
    }
  }

  // ------------------------------------------------------------ consultas
  private bodiesAt(p: V): MBody[] {
    const out: MBody[] = [];
    for (let i = this.pieces.length - 1; i >= 0; i--) {
      const b = this.pieces[i];
      if (Bounds.contains(b.bounds, p) && Vertices.contains(b.vertices, p as Matter.Vector)) out.push(b);
    }
    if (!out.length && !this.pointer.mouse) {
      // en pantallas táctiles, tolerancia para piezas chicas
      let best: MBody | null = null;
      let bd = 18;
      for (const b of this.pieces) {
        const d = len(sub(b.position, p));
        if (d < bd) {
          bd = d;
          best = b;
        }
      }
      if (best) out.push(best);
    }
    return out;
  }

  // Elige qué unir: la pieza bajo el punto y la vecina más cercana que la toque
  // (a menos de `reach` px). Si apuntas al centro de una rueda, el alcance
  // crece para que el eje se agarre a la tabla de al lado.
  private pickPair(p: V, reach = 14): { a: MBody | null; b: MBody | null; p: V } {
    const scored = this.pieces
      .map((b, i) => ({ b, i, d: distToBody(b, p) }))
      .filter((x) => x.d <= reach)
      .sort((u, v) => u.d - v.d || v.i - u.i);
    const a = scored[0]?.b ?? null;
    if (!a) return { a: null, b: null, p };
    let q = p;
    let r = reach;
    const axle = !!a.circleRadius && piece(a).kind === "rueda" && len(sub(p, a.position)) < a.circleRadius * 0.55;
    if (axle) {
      q = { ...a.position };
      r = (a.circleRadius ?? 0) + 16;
    }
    let b: MBody | null = null;
    let best = Infinity;
    for (const o of this.pieces) {
      if (o === a) continue;
      const d = distToBody(o, q);
      if (d > r) continue;
      // para un eje de rueda gana la pieza de ARRIBA (el chasis), no una
      // tuerca suelta ni lo que está en el piso; para lo demás, la más cercana
      const score = axle
        ? d + (piece(o).kind === "tuercas" ? 1e6 : 0) + (o.position.y > q.y + 4 ? 400 : 0) + (o.circleRadius ? 100 : 0)
        : d;
      if (score < best) {
        best = score;
        b = o;
      }
    }
    return { a, b, p: q };
  }

  // ------------------------------------------------------------ uniones
  private joinBodies(type: "clavo" | "tornillo", a: MBody, b: MBody | null, p: V) {
    const mk = (pt: V) =>
      b
        ? Constraint.create({
            bodyA: a,
            pointA: sub(pt, a.position),
            bodyB: b,
            pointB: sub(pt, b.position),
            length: 0,
            stiffness: 1,
            damping: 0.05,
          })
        : Constraint.create({
            pointA: { ...pt },
            bodyB: a,
            pointB: sub(pt, a.position),
            length: 0,
            stiffness: 1,
            damping: 0.05,
          });
    const cons = [mk(p)];
    if (type === "clavo") {
      // segundo punto: bloquea el giro (unión rígida)
      const dir = rot({ x: 14, y: 0 }, a.angle);
      cons.push(mk(add(p, dir)));
    }
    Composite.add(this.engine.world, cons);
    const j: Joint = { id: this.nextId++, type, a, b, cons };
    this.joints.push(j);
    this.recomputeGroups();
    return j;
  }

  private jointPos(j: Joint): V {
    const c = j.cons[0];
    return c.bodyB ? add(c.bodyB.position, c.pointB) : c.pointA;
  }

  // Las piezas unidas entre sí no chocan entre ellas (si no, temblarían).
  private recomputeGroups() {
    const parent = new Map<MBody, MBody>();
    const find = (x: MBody): MBody => {
      let r = x;
      while (parent.get(r) && parent.get(r) !== r) r = parent.get(r)!;
      return r;
    };
    for (const b of this.pieces) parent.set(b, b);
    for (const j of this.joints) if (j.b) parent.set(find(j.a), find(j.b));
    const groups = new Map<MBody, MBody[]>();
    for (const b of this.pieces) {
      const r = find(b);
      if (!groups.has(r)) groups.set(r, []);
      groups.get(r)!.push(b);
    }
    let g = 1;
    groups.forEach((list) => {
      const id = list.length > 1 ? -g++ : 0;
      for (const b of list) b.collisionFilter.group = id;
    });
  }

  private anchoredSet() {
    // piezas conectadas (directa o indirectamente) a un clavo/tornillo en la pared
    const adj = new Map<MBody, MBody[]>();
    const seeds: MBody[] = [];
    for (const j of this.joints) {
      if (!j.b) seeds.push(j.a);
      else {
        if (!adj.has(j.a)) adj.set(j.a, []);
        if (!adj.has(j.b)) adj.set(j.b, []);
        adj.get(j.a)!.push(j.b);
        adj.get(j.b)!.push(j.a);
      }
    }
    const seen = new Set<MBody>(seeds);
    const stack = [...seeds];
    while (stack.length) {
      const b = stack.pop()!;
      for (const n of adj.get(b) ?? []) if (!seen.has(n)) seen.add(n), stack.push(n);
    }
    return seen;
  }

  private nail(p: V) {
    const { a, b, p: q } = this.pickPair(p);
    this.swing = 0;
    if (!this.reduced) this.shake = 5;
    if (!a) {
      this.sfx.hammer(null);
      this.dust(p, "#6b6f7a", 6);
      return;
    }
    this.joinBodies("clavo", a, b, q);
    const mat = piece(a).mat;
    this.sfx.hammer(mat);
    this.ring(q, "#fcd34d");
    if (mat === "metal" || (b && piece(b).mat === "metal")) this.sparks(q, 22);
    else this.dust(q, mat === "ladrillo" ? "#d8cfc4" : "#e7b57d", 10);
    this.unlock("clavo");
    if (!b && this.joints.filter((j) => !j.b).length === 3) this.cb.onToast("Tip: si clavas donde se tocan dos piezas, quedan unidas entre sí.");
  }

  private screw(p: V) {
    const { a, b, p: q } = this.pickPair(p);
    if (!a) {
      this.cb.onToast("Atornilla sobre una pieza (o donde se tocan dos, para una bisagra).");
      return;
    }
    this.joinBodies("tornillo", a, b, q);
    this.sfx.screwIn();
    this.ring(q, "#fb7a2e");
    if (b) this.unlock("bisagra");
    if (b && (piece(a).kind === "rueda" || piece(b).kind === "rueda")) this.unlock("mecanico");
  }

  private removeBody(b: MBody) {
    const keep: Joint[] = [];
    for (const j of this.joints) {
      if (j.a === b || j.b === b) Composite.remove(this.engine.world, j.cons);
      else keep.push(j);
    }
    this.joints = keep;
    Composite.remove(this.engine.world, b);
    this.pieces = this.pieces.filter((x) => x !== b);
    if (this.dragBody === b) this.releaseDrag();
    if (this.hover === b) this.hover = null;
    this.recomputeGroups();
  }

  // ------------------------------------------------------------ sierra
  private cut(a: V, b: V) {
    if (len(sub(b, a)) < 24) return;
    let n = 0;
    let lastMat: Mat = "madera";
    let skippedRound = false;
    for (const body of [...this.pieces]) {
      const pc = piece(body);
      if (pc.kind === "tuercas") continue;
      if (body.circleRadius) {
        if (Bounds.contains(body.bounds, a) || Bounds.contains(body.bounds, b) || segInter(a, b, body.bounds.min, body.bounds.max))
          skippedRound = true;
        continue;
      }
      const verts = body.vertices.map((v) => ({ x: v.x, y: v.y }));
      const res = splitConvex(verts, a, b);
      if (!res) continue;
      n++;
      lastMat = pc.mat;
      const newBodies: MBody[] = [];
      for (const poly of res) {
        const area = polyArea(poly);
        const centre = Vertices.centre(poly as Matter.Vector[]);
        if (area < 140) {
          this.dust(centre, pc.mat === "metal" ? "#b7b9c0" : "#e7b57d", 8);
          continue;
        }
        const nb = Body.create({
          position: centre,
          vertices: poly as Matter.Vector[],
          ...MAT_OPTS[pc.mat],
          frictionStatic: 0.9,
          frictionAir: body.frictionAir,
          slop: 0.04,
          plugin: { piece: { ...pc, id: this.nextId++, intact: false, texOff: pc.texOff + body.angle, rest: 0 } },
        });
        Body.setVelocity(nb, body.velocity);
        Body.setAngularVelocity(nb, body.angularVelocity);
        newBodies.push(nb);
      }
      // reasigna los clavos/tornillos de la pieza original a la mitad que los contiene
      for (const j of this.joints) {
        if (j.a !== body && j.b !== body) continue;
        const ref = j.cons[0];
        const w = ref.bodyA === body ? add(body.position, ref.pointA) : add(body.position, ref.pointB);
        let target = newBodies.find((nb) => Vertices.contains(nb.vertices, w as Matter.Vector)) ?? null;
        if (!target && newBodies.length) {
          target = newBodies.reduce((best, nb) =>
            len(sub(nb.position, w)) < len(sub(best.position, w)) ? nb : best,
          );
        }
        if (!target) continue;
        for (const c of j.cons) {
          if (c.bodyA === body) {
            const wp = add(body.position, c.pointA);
            c.bodyA = target;
            c.pointA = sub(wp, target.position);
            (c as unknown as { angleA: number }).angleA = target.angle;
          }
          if (c.bodyB === body) {
            const wp = add(body.position, c.pointB);
            c.bodyB = target;
            c.pointB = sub(wp, target.position);
            (c as unknown as { angleB: number }).angleB = target.angle;
          }
        }
        if (j.a === body) j.a = target;
        if (j.b === body) j.b = target;
      }
      // quita uniones que quedaron huérfanas
      this.joints = this.joints.filter((j) => {
        const dead = j.a === body || j.b === body;
        if (dead) Composite.remove(this.engine.world, j.cons);
        return !dead;
      });
      if (this.dragBody === body) this.releaseDrag();
      const idx = this.pieces.indexOf(body);
      Composite.remove(this.engine.world, body);
      this.pieces.splice(idx, 1, ...newBodies);
      Composite.add(this.engine.world, newBodies);
    }
    if (n) {
      this.recomputeGroups();
      this.cuts += n;
      this.sfx.saw(0.5, lastMat);
      // aserrín a lo largo del corte
      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const p = add(a, { x: ((b.x - a.x) * i) / steps, y: ((b.y - a.y) * i) / steps });
        if (this.bodiesAt(p).length || i % 3 === 0) {
          if (lastMat === "metal") this.sparks(p, 3);
          else this.dust(p, lastMat === "ladrillo" ? "#d8cfc4" : "#e7b57d", 3);
        }
      }
      if (this.cuts >= 5) this.unlock("carpintero");
    } else if (skippedRound) {
      this.cb.onToast("Las ruedas no se cortan 😅");
    }
  }

  // ------------------------------------------------------------ entrada
  private toWorld(e: PointerEvent): V {
    const r = this.canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * this.W, y: ((e.clientY - r.top) / r.height) * this.H };
  }

  private onDown = (e: PointerEvent) => {
    if (e.button > 0) return;
    e.preventDefault();
    this.canvas.setPointerCapture(e.pointerId);
    this.sfx.unlock();
    const p = this.toWorld(e);
    Object.assign(this.pointer, { x: p.x, y: p.y, down: true, inside: true, mouse: e.pointerType === "mouse" });
    const it = this.item;
    if (it === "mano") {
      const b = this.bodiesAt(p)[0];
      if (b) {
        this.dragBody = b;
        this.drag = Constraint.create({
          pointA: { ...p },
          bodyB: b,
          pointB: sub(p, b.position),
          length: 0,
          stiffness: 0.18,
          damping: 0.12,
        });
        Composite.add(this.engine.world, this.drag);
        this.canvas.style.cursor = "grabbing";
      }
    } else if (it === "martillo") this.nail(p);
    else if (it === "taladro") {
      this.drillT = 0;
      this.sfx.drillStart();
    } else if (it === "sierra" || it === "tabla" || it === "viga") this.anchor = p;
    else if (it === "brocha") this.paintAt(p, true);
    else if (it === "iman") this.sfx.magnetStart();
    else if (it === "barreta") {
      const b = this.bodiesAt(p)[0];
      if (b) {
        this.poof(b.position, piece(b).mat, 14);
        this.removeBody(b);
        this.sfx.remove();
        this.removed++;
        if (this.removed >= 10) this.unlock("demoledor");
      }
    } else this.spawnAt(it as MaterialId, p);
  };

  private onMove = (e: PointerEvent) => {
    const p = this.toWorld(e);
    Object.assign(this.pointer, { x: p.x, y: p.y, inside: true, mouse: e.pointerType === "mouse" });
    if (this.drag) this.drag.pointA = { ...p };
    if (this.pointer.down && this.item === "brocha") this.paintAt(p, false);
  };

  private onUp = (e: PointerEvent) => {
    const p = this.toWorld(e);
    this.pointer.down = false;
    const it = this.item;
    if (it === "mano") this.releaseDrag();
    else if (it === "sierra" && this.anchor) this.cut(this.anchor, p);
    else if ((it === "tabla" || it === "viga") && this.anchor) {
      const a = { x: this.anchor.x, y: Math.min(this.anchor.y, this.benchTop - 14) };
      const b = { x: p.x, y: Math.min(p.y, this.benchTop - 14) };
      const pl = this.addPiece(this.makePlank(a, b, it === "viga" ? "metal" : "madera"));
      if (pl) {
        this.sfx.pop();
        this.ring(pl.position, "#fcd34d");
      }
    } else if (it === "taladro") {
      this.drillT = -1;
      this.sfx.drillStop();
    } else if (it === "iman") this.sfx.magnetStop();
    this.anchor = null;
  };

  private onLeave = () => {
    this.pointer.inside = false;
  };

  private releaseDrag() {
    if (this.drag) Composite.remove(this.engine.world, this.drag);
    this.drag = null;
    this.dragBody = null;
    this.canvas.style.cursor = "";
  }

  private bindInput() {
    const c = this.canvas;
    c.addEventListener("pointerdown", this.onDown);
    c.addEventListener("pointermove", this.onMove);
    c.addEventListener("pointerup", this.onUp);
    c.addEventListener("pointercancel", this.onUp);
    c.addEventListener("pointerleave", this.onLeave);
  }

  private unbindInput() {
    const c = this.canvas;
    c.removeEventListener("pointerdown", this.onDown);
    c.removeEventListener("pointermove", this.onMove);
    c.removeEventListener("pointerup", this.onUp);
    c.removeEventListener("pointercancel", this.onUp);
    c.removeEventListener("pointerleave", this.onLeave);
  }

  private paintAt(p: V, click: boolean) {
    const b = this.bodiesAt(p)[0];
    if (!b) return;
    const pc = piece(b);
    if (pc.paint === this.paint && !click) return;
    pc.paint = this.paint;
    this.painted.add(pc.id);
    const now = performance.now();
    if (now - this.lastPaintSound > 120) {
      this.sfx.splat();
      this.lastPaintSound = now;
    }
    for (let i = 0; i < 6; i++)
      this.emit({
        x: p.x,
        y: p.y,
        vx: (Math.random() - 0.5) * 120,
        vy: -Math.random() * 120,
        life: 0.8,
        max: 0.8,
        size: 2 + Math.random() * 2.5,
        color: this.paint,
        kind: "drop",
      });
    if (this.painted.size >= 6) this.unlock("pintor");
  }

  // ------------------------------------------------------------ partículas
  private emit(p: Particle) {
    if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
    this.particles.push(p);
  }

  private sparks(p: V, n: number) {
    const k = this.reduced ? Math.ceil(n / 3) : n;
    for (let i = 0; i < k; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
      const s = 150 + Math.random() * 320;
      const max = 0.25 + Math.random() * 0.45;
      this.emit({ x: p.x, y: p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: max, max, size: 1.5, color: "", kind: "spark" });
    }
  }

  private dust(p: V, color: string, n: number) {
    const k = this.reduced ? Math.ceil(n / 2) : n;
    for (let i = 0; i < k; i++) {
      const max = 0.5 + Math.random() * 0.7;
      this.emit({
        x: p.x + (Math.random() - 0.5) * 6,
        y: p.y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 90,
        vy: -Math.random() * 70,
        life: max,
        max,
        size: 1.2 + Math.random() * 2.2,
        color,
        kind: "dust",
      });
    }
  }

  private poof(p: V, mat: Mat, n: number) {
    this.dust(p, mat === "metal" ? "#b7b9c0" : mat === "ladrillo" ? "#c0563a" : mat === "goma" ? "#53565f" : "#e7b57d", n);
    this.ring(p, "rgba(255,255,255,0.7)");
  }

  private ring(p: V, color: string) {
    this.emit({ x: p.x, y: p.y, vx: 0, vy: 0, life: 0.35, max: 0.35, size: 22, color, kind: "ring" });
  }

  private onCollide = (e: Matter.IEventCollision<Matter.Engine>) => {
    for (const pair of e.pairs) {
      const A = pair.bodyA;
      const B = pair.bodyB;
      const pa = (A.plugin as { piece?: Piece }).piece;
      const pb = (B.plugin as { piece?: Piece }).piece;
      if (!pa && !pb) continue;
      const rel = len(sub(A.velocity, B.velocity));
      if (rel < 4.5) continue;
      const sp = pair.collision.supports?.[0];
      const at = sp ? { x: sp.x, y: sp.y } : { x: (A.position.x + B.position.x) / 2, y: (A.position.y + B.position.y) / 2 };
      const mat = (pa ?? pb)!.mat;
      const other = pa && pb ? pb.mat : "madera";
      if (mat === "metal" && (other === "metal" || other === "ladrillo") && rel > 6) this.sparks(at, 6);
      else if (mat === "ladrillo" || other === "ladrillo") this.dust(at, "#d8cfc4", 4);
      else if (rel > 7) this.dust(at, "#e7b57d", 3);
      this.sfx.impact(rel, mat);
    }
  };

  // ------------------------------------------------------------ logros
  private unlock(id: AchievementId) {
    if (this.unlocked.has(id)) return;
    this.unlocked.add(id);
    this.sfx.chime();
    this.cb.onAchievement(id);
  }

  // ------------------------------------------------------------ simulación
  private frame(dt: number) {
    const sec = dt / 1000;
    const p = this.pointer;

    // herramientas con tiempo
    if (this.item === "taladro" && this.drillT >= 0) {
      this.drillT += sec;
      this.spin += sec * 40;
      const under = this.bodiesAt(p)[0];
      if (Math.random() < 0.6) {
        if (under && piece(under).mat === "metal") this.sparks(p, 1);
        else if (under) this.dust(p, "#e7b57d", 1);
      }
      if (this.drillT >= 0.45) {
        // si la pieza se movió mientras taladrabas, el tornillo la sigue
        const d = this.drillOn;
        const at = d && this.pieces.includes(d.body) ? add(d.body.position, rot(d.off, d.body.angle - d.ang)) : { x: p.x, y: p.y };
        this.drillOn = null;
        this.screw(at);
        this.drillT = -1;
        this.sfx.drillStop();
      }
    }
    if (this.item === "sierra" && this.anchor) this.sawPhase += sec * 26;
    this.swing = Math.min(1, this.swing + sec * 6);
    this.shake *= 0.85;

    if (!this.paused) {
      if (this.item === "iman" && p.down) this.applyMagnet(p);
      this.acc += dt;
      let steps = 0;
      while (this.acc >= STEP && steps < 3) {
        Engine.update(this.engine, STEP);
        // tope de velocidad: evita que algo atraviese las paredes
        for (const b of this.pieces) {
          const v = len(b.velocity);
          if (v > 40) Body.setVelocity(b, { x: (b.velocity.x / v) * 40, y: (b.velocity.y / v) * 40 });
          if (Math.abs(b.angularVelocity) > 0.6) Body.setAngularVelocity(b, Math.sign(b.angularVelocity) * 0.6);
        }
        this.acc -= STEP;
        steps++;
      }
      if (steps === 3) this.acc = 0;
      this.updateParticles(sec);
      // limpia piezas que se fueron del taller
      for (const b of [...this.pieces]) {
        const { x: bx, y: by } = b.position;
        if (by > this.H + 300 || by < -2000 || bx < -300 || bx > this.W + 300) this.removeBody(b);
      }
    }

    this.hover =
      p.inside && p.mouse && ["martillo", "taladro", "barreta", "brocha", "mano", "sierra"].includes(this.item)
        ? this.bodiesAt(p)[0] ?? null
        : null;

    this.measureTower(sec);
    this.render();

    const now = performance.now();
    if (now - this.lastStats > 250) {
      this.lastStats = now;
      this.cb.onStats({
        piezas: this.pieces.length,
        clavos: this.joints.filter((j) => j.type === "clavo").length,
        tornillos: this.joints.filter((j) => j.type === "tornillo").length,
        cortes: this.cuts,
        altura: this.height,
        record: this.record,
      });
    }
  }

  private applyMagnet(p: V) {
    const R = 230;
    let close = 0;
    for (const b of this.pieces) {
      if (piece(b).mat !== "metal" || b === this.dragBody) continue;
      const d = sub(p, b.position);
      const dist = len(d);
      if (dist > R) continue;
      if (dist < 70) close++;
      const strength = b.mass * 0.0045 * (1 - dist / R) + b.mass * 0.0011;
      const f = dist > 1 ? { x: (d.x / dist) * strength, y: (d.y / dist) * strength } : { x: 0, y: 0 };
      Body.applyForce(b, b.position, f);
      if (dist < 45) Body.setVelocity(b, { x: b.velocity.x * 0.86, y: b.velocity.y * 0.86 });
    }
    if (close >= 8) this.unlock("iman");
  }

  // Altura de la torre: solo cuenta lo que está apoyado (en cadena) sobre el
  // banco y quieto; lo clavado a la pared o apoyado en eso no vale.
  private measureTower(sec: number) {
    const anchored = this.anchoredSet();
    const floor = this.statics[0];
    const adj = new Map<MBody, MBody[]>();
    const link = (a: MBody, b: MBody) => {
      if (!adj.has(a)) adj.set(a, []);
      adj.get(a)!.push(b);
    };
    for (const pair of this.engine.pairs.list) {
      if (!pair.isActive) continue;
      link(pair.bodyA, pair.bodyB);
      link(pair.bodyB, pair.bodyA);
    }
    for (const j of this.joints) {
      if (j.b) {
        link(j.a, j.b);
        link(j.b, j.a);
      }
    }
    const reached = new Set<MBody>();
    const stack = [...(adj.get(floor) ?? [])].filter((b) => !anchored.has(b) && b.plugin && (b.plugin as { piece?: Piece }).piece);
    stack.forEach((b) => reached.add(b));
    while (stack.length) {
      const b = stack.pop()!;
      for (const n of adj.get(b) ?? []) {
        if (reached.has(n) || anchored.has(n) || !(n.plugin as { piece?: Piece }).piece) continue;
        reached.add(n);
        stack.push(n);
      }
    }
    let minY = this.benchTop;
    for (const b of this.pieces) {
      const pc = piece(b);
      const still = len(b.velocity) < 0.25 && Math.abs(b.angularVelocity) < 0.02 && b !== this.dragBody;
      pc.rest = still ? pc.rest + sec : 0;
      if (pc.rest > 0.8 && reached.has(b) && this.gravity !== "cero") minY = Math.min(minY, b.bounds.min.y);
    }
    this.height = Math.max(0, (this.benchTop - minY) / PX_PER_M);
    if (this.height > this.record + 0.005) this.record = this.height;
    if (this.height >= 1.2) this.unlock("torre");
  }

  private updateParticles(sec: number) {
    const g = 900 * (this.engine.gravity.y || 0.15);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const q = this.particles[i];
      q.life -= sec;
      if (q.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (q.kind === "ring") continue;
      q.vy += (q.kind === "dust" ? g * 0.35 : g) * sec;
      q.vx *= q.kind === "dust" ? 0.96 : 0.99;
      q.x += q.vx * sec;
      q.y += q.vy * sec;
      if (q.y > this.benchTop && q.kind !== "spark") {
        q.y = this.benchTop;
        q.vy *= -0.2;
        q.vx *= 0.5;
      }
    }
  }

  // ------------------------------------------------------------ dibujo
  private render() {
    const x = this.ctx;
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    x.clearRect(0, 0, this.W, this.H);
    if (this.shake > 0.3) x.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    if (this.bg) x.drawImage(this.bg, 0, 0, this.W, this.H);

    this.drawTape(x);
    for (const b of this.pieces) this.drawBody(x, b);
    for (const j of this.joints) this.drawJoint(x, j);
    this.drawPreview(x);
    this.drawParticles(x);
    this.drawCursor(x);
  }

  private drawTape(x: CanvasRenderingContext2D) {
    const bt = this.benchTop;
    const top = 8;
    x.save();
    x.fillStyle = "#fcd34d";
    x.fillRect(6, top, 18, bt - top);
    x.fillStyle = "#1b1c20";
    x.font = displayFont(600, 9);
    for (let cm = 0; ; cm += 5) {
      const y = bt - (cm / 100) * PX_PER_M;
      if (y < top) break;
      const big = cm % 50 === 0;
      x.fillRect(6, y, cm % 10 === 0 ? (big ? 12 : 8) : 4, 1);
      if (big && cm > 0) {
        x.save();
        x.translate(21, y + 2);
        x.rotate(-Math.PI / 2);
        x.fillText(`${(cm / 100).toFixed(1)}`, 0, 0);
        x.restore();
      }
    }
    // récord de altura
    if (this.record > 0.05) {
      const y = bt - this.record * PX_PER_M;
      x.strokeStyle = "rgba(241,90,15,0.85)";
      x.setLineDash([6, 6]);
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(26, y);
      x.lineTo(this.W, y);
      x.stroke();
      x.setLineDash([]);
      x.fillStyle = "#f15a0f";
      x.fillRect(28, y - 16, 92, 15);
      x.fillStyle = "#fff";
      x.font = displayFont(600, 10);
      x.fillText(`RÉCORD ${this.record.toFixed(2)} m`, 33, y - 5);
    }
    if (this.height > 0.02) {
      const y = bt - this.height * PX_PER_M;
      x.fillStyle = "#1b1c20";
      x.beginPath();
      x.moveTo(24, y);
      x.lineTo(32, y - 5);
      x.lineTo(32, y + 5);
      x.closePath();
      x.fill();
    }
    x.restore();
  }

  private drawBody(x: CanvasRenderingContext2D, b: MBody) {
    const pc = piece(b);
    x.save();
    x.translate(b.position.x, b.position.y);
    x.rotate(b.angle);
    const pattern = this.tex[pc.mat];
    const m = new DOMMatrix().rotateSelf((pc.texOff * 180) / Math.PI);
    pattern.setTransform(m);

    x.beginPath();
    if (b.circleRadius) x.arc(0, 0, b.circleRadius, 0, Math.PI * 2);
    else {
      const cos = Math.cos(-b.angle);
      const sin = Math.sin(-b.angle);
      b.vertices.forEach((v, i) => {
        const dx = v.x - b.position.x;
        const dy = v.y - b.position.y;
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        if (i === 0) x.moveTo(lx, ly);
        else x.lineTo(lx, ly);
      });
      x.closePath();
    }
    if (pc.paint) {
      x.fillStyle = pc.paint;
      x.fill();
      x.globalAlpha = 0.22;
      x.fillStyle = pattern;
      x.fill();
      x.globalAlpha = 1;
    } else {
      x.fillStyle = pattern;
      x.fill();
    }
    const edge = pc.mat === "madera" ? "#6e4219" : pc.mat === "metal" ? "#4b4f57" : pc.mat === "ladrillo" ? "#6d2a1a" : "#111";
    x.strokeStyle = this.hover === b ? (this.item === "barreta" ? "#ef4444" : "#fcd34d") : edge;
    x.lineWidth = this.hover === b ? 2.5 : 1.2;
    x.stroke();

    // detalles por tipo
    if (pc.kind === "caja" && pc.intact) {
      x.strokeStyle = "rgba(110,66,25,0.8)";
      x.lineWidth = 4;
      x.strokeRect(-25, -25, 50, 50);
      x.beginPath();
      x.moveTo(-24, -24);
      x.lineTo(24, 24);
      x.stroke();
    } else if (pc.kind === "viga" && pc.intact) {
      const half = (pc.length ?? 120) / 2;
      x.fillStyle = "rgba(27,28,32,0.75)";
      for (let hx = -half + 12; hx < half - 6; hx += 22) {
        x.beginPath();
        x.arc(hx, 0, 2.6, 0, Math.PI * 2);
        x.fill();
      }
    } else if (pc.kind === "rueda" && b.circleRadius) {
      const r = b.circleRadius;
      x.fillStyle = "#b7b9c0";
      x.beginPath();
      x.arc(0, 0, r * 0.62, 0, Math.PI * 2);
      x.fill();
      x.strokeStyle = "#6b6f7a";
      x.lineWidth = 3;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58);
        x.stroke();
      }
      x.fillStyle = pc.paint ?? "#f15a0f";
      x.beginPath();
      x.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      x.fill();
      x.strokeStyle = "rgba(255,255,255,0.08)";
      x.lineWidth = 2;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        x.beginPath();
        x.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78);
        x.lineTo(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97);
        x.stroke();
      }
    } else if (pc.kind === "tuercas") {
      x.fillStyle = "rgba(27,28,32,0.85)";
      if (pc.shape === "tuerca" || pc.shape === "arandela") {
        x.beginPath();
        x.arc(0, 0, pc.shape === "tuerca" ? 3.6 : 3.2, 0, Math.PI * 2);
        x.fill();
      } else {
        x.fillStyle = "#6b6f7a";
        x.fillRect(-15, -5.5, 6, 11);
        x.strokeStyle = "rgba(27,28,32,0.5)";
        x.lineWidth = 1;
        for (let t = -7; t < 14; t += 3) {
          x.beginPath();
          x.moveTo(t, -4);
          x.lineTo(t + 2, 4);
          x.stroke();
        }
      }
    }
    x.restore();
  }

  private drawJoint(x: CanvasRenderingContext2D, j: Joint) {
    const p = this.jointPos(j);
    const host = j.cons[0].bodyB ?? j.cons[0].bodyA ?? j.a;
    x.save();
    x.translate(p.x, p.y);
    if (j.type === "clavo") {
      x.fillStyle = "#53565f";
      x.beginPath();
      x.arc(0, 0, 4.6, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = "#d9dade";
      x.beginPath();
      x.arc(-0.8, -0.8, 3.4, 0, Math.PI * 2);
      x.fill();
    } else {
      x.rotate(host.angle);
      x.fillStyle = "#8d919b";
      x.beginPath();
      x.arc(0, 0, 6, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = "#e5e7eb";
      x.beginPath();
      x.arc(-1, -1, 4.6, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = "#53565f";
      x.fillRect(-3.6, -0.9, 7.2, 1.8);
      x.fillRect(-0.9, -3.6, 1.8, 7.2);
    }
    x.restore();
  }

  private drawPreview(x: CanvasRenderingContext2D) {
    const p = this.pointer;
    if (!this.anchor || !p.down) return;
    const a = this.anchor;
    if (this.item === "sierra") {
      x.save();
      x.strokeStyle = "rgba(252,211,77,0.95)";
      x.lineWidth = 2;
      x.setLineDash([8, 6]);
      x.lineDashOffset = -this.sawPhase * 3;
      x.beginPath();
      x.moveTo(a.x, a.y);
      x.lineTo(p.x, p.y);
      x.stroke();
      x.restore();
    } else if (this.item === "tabla" || this.item === "viga") {
      const d = sub(p, a);
      let L = len(d);
      if (L < 30) return;
      L = Math.min(Math.max(L, 40), 460);
      const ang = Math.atan2(d.y, d.x);
      x.save();
      x.translate(a.x, a.y);
      x.rotate(ang);
      x.globalAlpha = 0.55;
      x.fillStyle = this.tex[this.item === "viga" ? "metal" : "madera"];
      const t = this.item === "viga" ? 14 : 18;
      x.fillRect(0, -t / 2, L, t);
      x.globalAlpha = 1;
      x.strokeStyle = "#fcd34d";
      x.setLineDash([5, 4]);
      x.strokeRect(0, -t / 2, L, t);
      x.restore();
      x.save();
      x.fillStyle = "#1b1c20";
      x.font = displayFont(600, 12);
      const label = `${Math.round((L / PX_PER_M) * 100)} cm`;
      const tw = x.measureText(label).width + 10;
      x.fillRect(p.x + 12, p.y - 26, tw, 18);
      x.fillStyle = "#fcd34d";
      x.fillText(label, p.x + 17, p.y - 13);
      x.restore();
    }
  }

  private drawParticles(x: CanvasRenderingContext2D) {
    x.save();
    for (const q of this.particles) {
      const t = q.life / q.max;
      if (q.kind === "spark") {
        x.globalCompositeOperation = "lighter";
        const c = t > 0.7 ? "255,250,220" : t > 0.4 ? "255,200,90" : "241,90,15";
        x.strokeStyle = `rgba(${c},${Math.min(1, t * 1.6)})`;
        x.lineWidth = 1 + t * 1.5;
        x.beginPath();
        x.moveTo(q.x - q.vx * 0.03, q.y - q.vy * 0.03);
        x.lineTo(q.x, q.y);
        x.stroke();
        x.globalCompositeOperation = "source-over";
      } else if (q.kind === "ring") {
        x.strokeStyle = q.color;
        x.globalAlpha = t;
        x.lineWidth = 2.5;
        x.beginPath();
        x.arc(q.x, q.y, q.size * (1.2 - t), 0, Math.PI * 2);
        x.stroke();
        x.globalAlpha = 1;
      } else {
        x.globalAlpha = Math.min(1, t * 1.5);
        x.fillStyle = q.color;
        x.beginPath();
        x.arc(q.x, q.y, q.size, 0, Math.PI * 2);
        x.fill();
        x.globalAlpha = 1;
      }
    }
    x.restore();
  }

  private drawCursor(x: CanvasRenderingContext2D) {
    const p = this.pointer;
    const it = this.item;
    // campo del imán
    if (it === "iman" && p.down) {
      x.save();
      const t = performance.now() / 1000;
      for (let k = 0; k < 3; k++) {
        const r = ((t * 120 + k * 76) % 230) + 10;
        x.strokeStyle = `rgba(239,68,68,${0.45 * (1 - r / 240)})`;
        x.lineWidth = 2;
        x.beginPath();
        x.arc(p.x, p.y, r, 0, Math.PI * 2);
        x.stroke();
      }
      x.restore();
    }
    if (!p.inside) return;
    if (!p.mouse && !p.down) return;
    if (it === "mano") return;
    if ((MATERIALS as string[]).includes(it)) {
      if (it === "tabla" || it === "viga") {
        if (this.anchor && p.down) return;
      }
      this.drawGhost(x, it as MaterialId, p);
      return;
    }
    drawTool(x, it, p.x, p.y, {
      swing: this.swing,
      spin: this.spin,
      drilling: this.drillT >= 0 ? Math.min(1, this.drillT / 0.45) : 0,
      sawPhase: this.sawPhase,
      active: !!this.anchor,
      paint: this.paint,
    });
  }

  private drawGhost(x: CanvasRenderingContext2D, kind: MaterialId, p: V) {
    x.save();
    x.translate(p.x, p.y);
    x.globalAlpha = 0.5;
    x.strokeStyle = "#fcd34d";
    x.setLineDash([4, 4]);
    x.lineWidth = 1.5;
    if (kind === "tabla" || kind === "viga") {
      x.fillStyle = this.tex[kind === "viga" ? "metal" : "madera"];
      x.fillRect(-60, -8, 120, kind === "viga" ? 14 : 18);
      x.strokeRect(-60, -8, 120, kind === "viga" ? 14 : 18);
    } else if (kind === "ladrillo") {
      x.fillStyle = this.tex.ladrillo;
      x.fillRect(-32, -15, 64, 30);
      x.strokeRect(-32, -15, 64, 30);
    } else if (kind === "caja") {
      x.fillStyle = this.tex.madera;
      x.fillRect(-29, -29, 58, 58);
      x.strokeRect(-29, -29, 58, 58);
    } else if (kind === "rueda") {
      x.fillStyle = "#2b2c31";
      x.beginPath();
      x.arc(0, 0, 26, 0, Math.PI * 2);
      x.fill();
      x.stroke();
    } else {
      x.fillStyle = "#b7b9c0";
      for (let i = 0; i < 5; i++) {
        x.beginPath();
        x.arc(Math.cos(i * 1.3) * 14, Math.sin(i * 1.3) * 10, 6, 0, Math.PI * 2);
        x.fill();
      }
    }
    x.restore();
  }
}
