// 🎨 Arte del taller dibujado por código: texturas (madera, metal, ladrillo),
// el fondo de tablero perforado y los cursores de cada herramienta.

export type Textures = {
  madera: CanvasPattern;
  metal: CanvasPattern;
  ladrillo: CanvasPattern;
  goma: CanvasPattern;
};

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

// Generador pseudoaleatorio con semilla (así las texturas siempre salen iguales)
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function makeTextures(ctx: CanvasRenderingContext2D): Textures {
  const r = rng(7);

  // Madera: vetas onduladas + algunos nudos
  const wood = canvas(256, 128);
  const w = wood.getContext("2d")!;
  w.fillStyle = "#c98a4b";
  w.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 34; i++) {
    const y0 = r() * 128;
    w.strokeStyle = r() > 0.5 ? "rgba(140,85,38,0.45)" : "rgba(226,170,110,0.5)";
    w.lineWidth = 0.6 + r() * 1.6;
    w.beginPath();
    for (let x = 0; x <= 256; x += 8) {
      const y = y0 + Math.sin((x / 256) * Math.PI * 2 + i) * 2.2;
      if (x === 0) w.moveTo(x, y);
      else w.lineTo(x, y);
    }
    w.stroke();
  }
  for (let k = 0; k < 2; k++) {
    const kx = 40 + r() * 170;
    const ky = 20 + r() * 88;
    for (let j = 4; j > 0; j--) {
      w.strokeStyle = `rgba(110,62,24,${0.18 + j * 0.08})`;
      w.lineWidth = 1;
      w.beginPath();
      w.ellipse(kx, ky, j * 3.2, j * 1.6, 0, 0, Math.PI * 2);
      w.stroke();
    }
  }

  // Metal cepillado
  const metal = canvas(128, 64);
  const m = metal.getContext("2d")!;
  const mg = m.createLinearGradient(0, 0, 0, 64);
  mg.addColorStop(0, "#c6cad1");
  mg.addColorStop(0.5, "#9aa0aa");
  mg.addColorStop(1, "#b5b9c1");
  m.fillStyle = mg;
  m.fillRect(0, 0, 128, 64);
  for (let i = 0; i < 90; i++) {
    m.strokeStyle = r() > 0.5 ? "rgba(255,255,255,0.25)" : "rgba(40,44,52,0.15)";
    m.lineWidth = 0.5;
    const y = r() * 64;
    const x = r() * 128;
    m.beginPath();
    m.moveTo(x, y);
    m.lineTo(x + 20 + r() * 60, y);
    m.stroke();
  }

  // Ladrillo: dos hileras con junta de mortero
  const brick = canvas(96, 48);
  const b = brick.getContext("2d")!;
  b.fillStyle = "#d8cfc4";
  b.fillRect(0, 0, 96, 48);
  const rows = [0, 24];
  rows.forEach((y, ri) => {
    for (let x = ri ? -24 : 0; x < 96; x += 48) {
      const shade = 150 + Math.floor(r() * 40);
      b.fillStyle = `rgb(${shade + 30},${Math.floor(shade * 0.45)},${Math.floor(shade * 0.32)})`;
      b.fillRect(x + 1.5, y + 1.5, 45, 21);
      for (let d = 0; d < 14; d++) {
        b.fillStyle = `rgba(0,0,0,${0.06 + r() * 0.08})`;
        b.fillRect(x + 2 + r() * 42, y + 2 + r() * 18, 1.5, 1.5);
      }
    }
  });

  // Goma de llanta
  const rubber = canvas(32, 32);
  const g = rubber.getContext("2d")!;
  g.fillStyle = "#2b2c31";
  g.fillRect(0, 0, 32, 32);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(255,255,255,${r() * 0.05})`;
    g.fillRect(r() * 32, r() * 32, 1, 1);
  }

  return {
    madera: ctx.createPattern(wood, "repeat")!,
    metal: ctx.createPattern(metal, "repeat")!,
    ladrillo: ctx.createPattern(brick, "repeat")!,
    goma: ctx.createPattern(rubber, "repeat")!,
  };
}

// Fondo: tablero perforado, siluetas de herramientas colgadas, letrero y banco.
export function makeBackground(W: number, H: number, benchTop: number, dpr: number) {
  const c = canvas(Math.round(W * dpr), Math.round(H * dpr));
  const x = c.getContext("2d")!;
  x.scale(dpr, dpr);

  const bg = x.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#3a3d45");
  bg.addColorStop(1, "#2c2e34");
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);

  // Agujeros del tablero
  x.fillStyle = "rgba(10,11,13,0.55)";
  for (let yy = 14; yy < benchTop; yy += 24) {
    for (let xx = 14; xx < W; xx += 24) {
      x.beginPath();
      x.arc(xx, yy, 2.3, 0, Math.PI * 2);
      x.fill();
    }
  }

  // Siluetas de herramientas colgadas (decoración, no interactúan)
  x.save();
  x.fillStyle = "rgba(10,11,13,0.28)";
  x.strokeStyle = "rgba(10,11,13,0.28)";
  const hooks = [W * 0.16, W * 0.3, W * 0.5, W * 0.66, W * 0.84];
  // llave
  x.save();
  x.translate(hooks[0], 46);
  x.rotate(0.15);
  x.lineWidth = 9;
  x.lineCap = "round";
  x.beginPath();
  x.moveTo(0, 10);
  x.lineTo(0, 92);
  x.stroke();
  x.beginPath();
  x.arc(0, 4, 13, 0.35 * Math.PI, 2.65 * Math.PI);
  x.lineWidth = 8;
  x.stroke();
  x.restore();
  // martillo
  x.save();
  x.translate(hooks[1], 40);
  x.fillRect(-4, 8, 8, 86);
  x.fillRect(-20, 0, 40, 14);
  x.restore();
  // serrucho
  x.save();
  x.translate(hooks[2], 34);
  x.beginPath();
  x.moveTo(-12, 0);
  x.lineTo(16, 0);
  x.lineTo(16, 26);
  x.lineTo(8, 110);
  x.lineTo(-12, 110);
  x.closePath();
  x.fill();
  x.restore();
  // alicate
  x.save();
  x.translate(hooks[3], 44);
  x.lineWidth = 7;
  x.lineCap = "round";
  x.beginPath();
  x.moveTo(-4, 0);
  x.lineTo(6, 40);
  x.lineTo(-6, 88);
  x.moveTo(6, 0);
  x.lineTo(-6, 40);
  x.lineTo(8, 88);
  x.stroke();
  x.restore();
  // rollo de cinta
  x.save();
  x.translate(hooks[4], 70);
  x.beginPath();
  x.arc(0, 0, 26, 0, Math.PI * 2);
  x.arc(0, 0, 12, 0, Math.PI * 2, true);
  x.fill();
  x.restore();
  x.restore();

  // Letrero
  const sx = W - 190;
  if (W > 520) {
    x.save();
    x.font = displayFont(600, 18);
    const signW = Math.max(168, Math.ceil(x.measureText("TALLER UYUNI").width) + 28);
    x.translate(Math.min(sx, W - signW - 22), 22);
    x.fillStyle = "#f15a0f";
    x.fillRect(0, 0, signW, 40);
    x.fillStyle = "#1b1c20";
    x.fillRect(0, 34, signW, 6);
    x.fillStyle = "#fff";
    x.textBaseline = "middle";
    x.fillText("TALLER UYUNI", 14, 18);
    x.restore();
  }

  // Banco de trabajo
  const top = x.createLinearGradient(0, benchTop, 0, H);
  top.addColorStop(0, "#a8703b");
  top.addColorStop(0.12, "#8c5a2b");
  top.addColorStop(1, "#5f3d1d");
  x.fillStyle = top;
  x.fillRect(0, benchTop, W, H - benchTop);
  x.fillStyle = "rgba(255,255,255,0.18)";
  x.fillRect(0, benchTop, W, 2);
  x.strokeStyle = "rgba(60,35,12,0.5)";
  x.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const yy = benchTop + 8 + i * 6;
    if (yy > H) break;
    x.beginPath();
    x.moveTo(0, yy);
    for (let xx = 0; xx <= W; xx += 30) x.lineTo(xx, yy + Math.sin(xx / 60 + i) * 1.5);
    x.stroke();
  }
  return c;
}

// ---------------------------------------------------------------------------
// Cursores de herramienta (se dibujan en el canvas, sobre el puntero)
// ---------------------------------------------------------------------------

export type ToolDrawState = {
  swing: number; // martillo: 0 = levantado, 1 = golpe
  spin: number; // taladro: ángulo de giro de la broca
  drilling: number; // 0..1 progreso de atornillado
  sawPhase: number; // vaivén del serrucho
  active: boolean;
  paint: string;
};

function rr(x: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, r: number) {
  x.beginPath();
  x.moveTo(X + r, Y);
  x.arcTo(X + w, Y, X + w, Y + h, r);
  x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r);
  x.arcTo(X, Y, X + w, Y, r);
  x.closePath();
}

export function drawTool(x: CanvasRenderingContext2D, tool: string, px: number, py: number, s: ToolDrawState) {
  x.save();
  x.translate(px, py);
  x.lineJoin = "round";
  x.lineCap = "round";
  x.shadowColor = "rgba(0,0,0,0.35)";
  x.shadowBlur = 6;
  x.shadowOffsetY = 3;

  if (tool === "martillo") {
    // Pivote en la mano; la cara de la cabeza golpea en el puntero.
    const a = -0.9 + s.swing * 0.9;
    x.translate(34, 30);
    x.rotate(a);
    x.translate(-34, -30);
    x.strokeStyle = "#1b1c20";
    x.lineWidth = 9;
    x.beginPath();
    x.moveTo(36, 32);
    x.lineTo(20, 20);
    x.stroke();
    x.strokeStyle = "#f15a0f";
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(22, 21);
    x.lineTo(6, 6);
    x.stroke();
    x.save();
    x.translate(2, 2);
    x.rotate(Math.atan2(16, 16) - Math.PI / 2);
    x.fillStyle = "#6b6f7a";
    rr(x, -17, -7, 34, 14, 3);
    x.fill();
    x.fillStyle = "#b7b9c0";
    rr(x, -17, -7, 34, 4, 2);
    x.fill();
    x.restore();
  } else if (tool === "taladro") {
    x.rotate(-0.6);
    // broca con espiral que gira
    x.fillStyle = "#b7b9c0";
    x.fillRect(0, -2.5, 20, 5);
    x.strokeStyle = "#53565f";
    x.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) {
      const o = ((i * 4 + s.spin * 6) % 20 + 20) % 20;
      x.beginPath();
      x.moveTo(o, -2.5);
      x.lineTo(o + 3, 2.5);
      x.stroke();
    }
    x.fillStyle = "#1b1c20";
    rr(x, 18, -6, 10, 12, 2);
    x.fill();
    x.fillStyle = "#f15a0f";
    rr(x, 27, -11, 40, 22, 6);
    x.fill();
    x.fillStyle = "#1b1c20";
    x.fillRect(58, -11, 9, 22);
    x.fillStyle = "#f15a0f";
    x.beginPath();
    x.moveTo(44, 8);
    x.lineTo(56, 8);
    x.lineTo(60, 38);
    x.lineTo(48, 38);
    x.closePath();
    x.fill();
    x.fillStyle = "#2c2e34";
    rr(x, 40, 36, 26, 11, 3);
    x.fill();
    if (s.drilling > 0) {
      x.rotate(0.6);
      x.shadowBlur = 0;
      x.strokeStyle = "rgba(255,255,255,0.25)";
      x.lineWidth = 4;
      x.beginPath();
      x.arc(0, 0, 17, 0, Math.PI * 2);
      x.stroke();
      x.strokeStyle = "#fcd34d";
      x.beginPath();
      x.arc(0, 0, 17, -Math.PI / 2, -Math.PI / 2 + s.drilling * Math.PI * 2);
      x.stroke();
    }
  } else if (tool === "sierra") {
    x.rotate(-0.55);
    x.translate(Math.sin(s.sawPhase) * (s.active ? 7 : 0), 0);
    x.fillStyle = "#d9dade";
    x.beginPath();
    x.moveTo(0, -3);
    x.lineTo(68, -12);
    x.lineTo(68, 9);
    x.lineTo(0, 4);
    x.closePath();
    x.fill();
    x.strokeStyle = "#8d919b";
    x.lineWidth = 1;
    x.stroke();
    x.beginPath();
    for (let i = 0; i <= 13; i++) {
      const tx = i * 5;
      const ty = 4 + (i / 13) * 5;
      x.lineTo(tx, ty);
      x.lineTo(tx + 2.5, ty + 3);
    }
    x.stroke();
    x.fillStyle = "#c98a4b";
    rr(x, 64, -16, 30, 30, 8);
    x.fill();
    x.fillStyle = "rgba(0,0,0,0.35)";
    rr(x, 72, -8, 15, 14, 5);
    x.fill();
  } else if (tool === "brocha") {
    x.rotate(0.35);
    x.fillStyle = s.paint;
    rr(x, -9, -16, 18, 16, 3);
    x.fill();
    x.fillStyle = "rgba(0,0,0,0.15)";
    for (let i = -7; i < 9; i += 3) x.fillRect(i, -16, 1, 12);
    x.fillStyle = "#b7b9c0";
    x.fillRect(-10, -25, 20, 10);
    x.fillStyle = "#c98a4b";
    rr(x, -4.5, -56, 9, 33, 4);
    x.fill();
  } else if (tool === "iman") {
    x.translate(0, -2);
    x.strokeStyle = "#dc2626";
    x.lineWidth = 11;
    x.lineCap = "butt";
    x.beginPath();
    x.moveTo(-15, -6);
    x.lineTo(-15, -26);
    x.arc(0, -26, 15, Math.PI, 0);
    x.lineTo(15, -6);
    x.stroke();
    x.strokeStyle = "#d9dade";
    x.beginPath();
    x.moveTo(-15, -6);
    x.lineTo(-15, 2);
    x.moveTo(15, -6);
    x.lineTo(15, 2);
    x.stroke();
  } else if (tool === "barreta") {
    x.rotate(-0.5);
    x.strokeStyle = "#dc2626";
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(0, 0);
    x.quadraticCurveTo(-2, -10, 8, -12);
    x.lineTo(72, -12);
    x.stroke();
    x.strokeStyle = "#1b1c20";
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(72, -12);
    x.lineTo(80, -10);
    x.stroke();
  }
  x.restore();
}

/** Familia de la fuente de títulos (Oswald) ya resuelta, porque el canvas no entiende var(). */
let cachedDisplay: string | null = null;
export function displayFont(weight: number, px: number): string {
  if (cachedDisplay === null) {
    let fam = "";
    try {
      if (typeof document !== "undefined" && typeof getComputedStyle === "function") {
        fam = getComputedStyle(document.body).getPropertyValue("--font-oswald").trim();
      }
    } catch {
      fam = "";
    }
    cachedDisplay = fam ? `${fam}, sans-serif` : "Oswald, sans-serif";
  }
  return `${weight} ${px}px ${cachedDisplay}`;
}
