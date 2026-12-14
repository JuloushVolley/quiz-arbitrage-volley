// Schémas du terrain (SVG) pour les questions de placement, rotation, fautes de position et libéro.
// Demi-terrain vu de dessus : filet en haut (y = 0), ligne de fond en bas (y = 9), coordonnées en mètres.
// phase = "question" : on ne montre que la situation (jamais la réponse).
// phase = "answer"   : on montre aussi la solution (rotation effectuée, déplacement, etc.).

const S = 32; // pixels par mètre
const MX = 22,
  MY = 30; // marges (filet au-dessus, joueur au service sous la ligne de fond)
const W = 9 * S + 2 * MX,
  H = 9 * S + MY + 46;
const X = (m) => MX + m * S,
  Y = (m) => MY + m * S;
const CENTER = {
  4: [1.5, 1.8],
  3: [4.5, 1.8],
  2: [7.5, 1.8],
  5: [1.5, 6],
  6: [4.5, 6],
  1: [7.5, 6],
};
const NAME = {
  1: "arrière droit",
  2: "avant droit",
  3: "avant centre",
  4: "avant gauche",
  5: "arrière gauche",
  6: "arrière centre",
};
const after = (p) => (p === 1 ? 6 : p - 1); // sens des aiguilles d'une montre : 2→1, 1→6, 6→5…
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

function frame(inner, caption, label, view) {
  // view : zone à agrandir {x0, y0, x1, y1} en mètres (sinon tout le demi-terrain)
  const vb = view
    ? [X(view.x0), Y(view.y0), (view.x1 - view.x0) * S, (view.y1 - view.y0) * S]
    : [0, 0, W, H];
  const z = W / vb[2],
    f = (n) => +(n / z).toFixed(2);
  return `<figure class="court-fig"><svg class="court-svg" viewBox="${vb.map((v) => v.toFixed(1)).join(" ")}" role="img" aria-label="${esc(label)}" style="--z:${z.toFixed(2)}">
  <defs><marker id="cv-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0 0L10 5L0 10z" fill="var(--red)"/></marker></defs>
  <rect x="${X(0)}" y="${Y(0)}" width="${9 * S}" height="${9 * S}" fill="var(--org)" opacity=".22" stroke="currentColor" stroke-width="${f(2)}"/>
  <line x1="${X(0)}" y1="${Y(3)}" x2="${X(9)}" y2="${Y(3)}" stroke="currentColor" stroke-width="${f(1.5)}" opacity=".6"/>
  <text x="${X(9) + f(3)}" y="${Y(3) + f(4)}" font-size="${f(10)}" fill="currentColor" opacity=".7">3 m</text>
  <line x1="${X(-0.5)}" y1="${Y(0)}" x2="${X(9.5)}" y2="${Y(0)}" stroke="currentColor" stroke-width="${f(4)}"/>
  <text x="${view ? vb[0] + vb[2] / 2 : W / 2}" y="${Y(0) - f(9)}" text-anchor="middle" font-size="${f(11)}" font-weight="700" fill="currentColor">FILET</text>
  ${typeof inner === "function" ? inner(f) : inner}</svg>${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;
}

// Un joueur (rond) placé au centre d'un poste
function player(
  p,
  text,
  { hot = false, libero = false, dim = false, at } = {},
) {
  const [x, y] = at || CENTER[p];
  const fill = libero ? "var(--yel)" : hot ? "var(--red)" : "var(--blue2)";
  const ink = libero ? "#1a0f02" : "#fff";
  return `<g opacity="${dim ? 0.35 : 1}"><circle cx="${X(x)}" cy="${Y(y)}" r="17" fill="${fill}" stroke="${hot ? "var(--yel)" : "none"}" stroke-width="3"/>
    <text x="${X(x)}" y="${Y(y) + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="${ink}">${esc(text)}</text>
    <text x="${X(x)}" y="${Y(y) + 34}" text-anchor="middle" font-size="10" fill="currentColor" opacity=".75">P${p}</text></g>`;
}

const arrow = ([x1, y1], [x2, y2]) =>
  `<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" stroke="var(--red)" stroke-width="3" stroke-dasharray="7 4" marker-end="url(#cv-arr)"/>`;

// Point de départ / d'arrivée d'une flèche entre deux postes, au bord des ronds
function between(a, b) {
  const [x1, y1] = CENTER[a],
    [x2, y2] = CENTER[b];
  const d = Math.hypot(x2 - x1, y2 - y1) || 1,
    r = 0.75;
  return [
    [x1 + ((x2 - x1) * r) / d, y1 + ((y2 - y1) * r) / d],
    [x2 - ((x2 - x1) * r) / d, y2 - ((y2 - y1) * r) / d],
  ];
}

// ---- Les 6 postes (réponse uniquement : le schéma donnerait la réponse)
function positions(d) {
  const hl = new Set(d.highlight || []);
  const boxes = [1, 2, 3, 4, 5, 6]
    .map((p) => {
      const [cx, cy] = CENTER[p],
        top = cy < 3 ? 0 : 3,
        h = cy < 3 ? 3 : 6;
      return `<rect x="${X(cx - 1.5) + 2}" y="${Y(top) + 2}" width="${3 * S - 4}" height="${h * S - 4}" rx="6"
      fill="${hl.has(p) ? "var(--yel)" : "transparent"}" opacity="${hl.has(p) ? 0.45 : 1}"/>
      <text x="${X(cx)}" y="${Y(cy) + 8}" text-anchor="middle" font-size="26" font-weight="700" fill="currentColor">${p}</text>
      <text x="${X(cx)}" y="${Y(cy) + 26}" text-anchor="middle" font-size="10" fill="currentColor" opacity=".8">${NAME[p]}</text>`;
    })
    .join("");
  return frame(
    boxes,
    "Numérotation des postes (vue depuis l'arrière du camp, face au filet).",
    "Schéma des 6 postes",
  );
}

// ---- Rotation : formation de départ, puis après k rotations
function rotation(d, phase) {
  const k = phase === "answer" ? d.k : 0;
  const at = (p) => d.players[(p - 1 + k) % 6];
  let inner = [1, 2, 3, 4, 5, 6]
    .map((p) =>
      player(p, `${at(p)}`, { hot: phase === "answer" && p === d.target }),
    )
    .join("");
  if (phase === "answer") {
    const cyc = [2, 1, 6, 5, 4, 3];
    inner += cyc
      .map((p) => {
        const [a, b] = between(p, after(p));
        return arrow(a, b).replace(
          'stroke-width="3"',
          'stroke-width="1.5" opacity=".45"',
        );
      })
      .join("");
  }
  const cap =
    phase === "answer"
      ? `Après ${d.k} rotation${d.k > 1 ? "s" : ""} (sens des aiguilles d'une montre). En rouge : le poste ${d.target}.`
      : "Placement initial (numéros des joueurs).";
  return frame(inner, cap, cap);
}

// ---- Déplacement d'un joueur après l'échange
function move(d, phase) {
  let inner = [1, 2, 3, 4, 5, 6]
    .map((p) => (p === d.from ? "" : player(p, "", { dim: true })))
    .join("");
  if (phase === "answer" && d.to !== d.from) {
    inner += player(d.from, `${d.number}`, { dim: true });
    const [a, b] = between(d.from, d.to);
    inner += arrow(a, b) + player(d.to, `${d.number}`, { hot: true });
  } else inner += player(d.from, `${d.number}`, { hot: phase === "answer" });
  const cap =
    phase === "answer"
      ? d.to === d.from
        ? `Le n°${d.number} reste en poste ${d.from} (pas de rotation).`
        : `Le n°${d.number} passe du poste ${d.from} au poste ${d.to}.`
      : `Le n°${d.number} au départ, en poste ${d.from}.`;
  return frame(inner, cap, cap);
}

// ---- Placement des pieds (fautes de position) : vue agrandie sur les joueurs concernés
function feet(d) {
  const focus = d.focus || {};
  const colors = ["var(--blue2)", "var(--red)"];
  const shown = Object.keys(focus).map(Number);
  const pts = shown
    .flatMap((p) => focus[p])
    .concat(d.arrow ? [d.arrow.to] : []);
  const xs = pts.map((q) => q[0]),
    ys = pts.map((q) => q[1]);
  let x0 = Math.min(...xs) - 1.3,
    x1 = Math.max(...xs) + 1.6,
    y0 = Math.min(...ys) - 1.1,
    y1 = Math.max(...ys) + 1.1;
  if (x1 - x0 < 5) {
    const c = (x0 + x1) / 2;
    x0 = c - 2.5;
    x1 = c + 2.5;
  }
  if (y1 - y0 < 3.6) {
    const c = (y0 + y1) / 2;
    y0 = c - 1.8;
    y1 = c + 1.8;
  }
  if (y0 < 0.9) {
    y1 += -0.9 - y0 + 0;
    y0 = -0.9;
  } // garder le filet visible s'il est proche
  const view = { x0, y0, x1, y1 };
  const draw = (f) => {
    let inner = "";
    if (d.line) {
      inner +=
        d.line.axis === "y"
          ? `<line x1="${X(-0.5)}" y1="${Y(d.line.value)}" x2="${X(9.5)}" y2="${Y(d.line.value)}" stroke="var(--grn)" stroke-width="${f(1.5)}" stroke-dasharray="${f(5)} ${f(4)}"/>
           <text x="${X(x0) + f(6)}" y="${Y(d.line.value) - f(5)}" font-size="${f(11)}" fill="var(--grn)">${esc(d.line.label)}</text>`
          : `<line x1="${X(d.line.value)}" y1="${Y(-0.5)}" x2="${X(d.line.value)}" y2="${Y(9.5)}" stroke="var(--grn)" stroke-width="${f(1.5)}" stroke-dasharray="${f(5)} ${f(4)}"/>
           <text x="${X(d.line.value) + f(5)}" y="${Y(Math.max(y0, 0)) + f(16)}" font-size="${f(11)}" fill="var(--grn)">${esc(d.line.label)}</text>`;
    }
    shown.forEach((p, i) => {
      const c = colors[i % 2],
        ps = focus[p];
      inner += ps
        .map(
          ([x, y]) =>
            `<ellipse cx="${X(x)}" cy="${Y(y)}" rx="${f(7)}" ry="${f(12)}" fill="${c}" stroke="#fff" stroke-width="${f(1.5)}"/>`,
        )
        .join("");
      const lx = Math.max(...ps.map((q) => q[0])),
        ly = ps.reduce((sum, q) => sum + q[1], 0) / ps.length;
      inner += `<text x="${X(lx) + f(12)}" y="${Y(ly) + f(5)}" font-size="${f(14)}" font-weight="700" fill="${c}">P${p}</text>`;
    });
    if (d.arrow) {
      const from = focus[d.arrow.poste];
      const start = [
        from.reduce((sum, q) => sum + q[0], 0) / from.length,
        from.reduce((sum, q) => sum + q[1], 0) / from.length - 0.5,
      ];
      const [ax, ay] = start,
        [bx, by] = d.arrow.to;
      inner += `<line x1="${X(ax)}" y1="${Y(ay)}" x2="${X(bx)}" y2="${Y(by)}" stroke="var(--red)" stroke-width="${f(3)}" stroke-dasharray="${f(7)} ${f(4)}" marker-end="url(#cv-arr)"/>`;
    }
    return inner;
  };
  const team =
    d.team === "service" ? "Équipe au service" : "Équipe en réception";
  const time =
    {
      whistle: "au coup de sifflet du 1er arbitre",
      moving: "dès le 1er mouvement du serveur",
      after: "juste après la frappe du service",
    }[d.time] || "au moment de la frappe du service";
  const cap = `${team}, ${time} (vue agrandie). Chaque ovale = un pied.${d.line ? " Pointillé vert : repère de comparaison." : ""}`;
  return frame(draw, cap, cap, view);
}

// ---- Libéro
function libero(d) {
  let inner = [1, 2, 3, 4, 5, 6]
    .map((p) =>
      p === d.poste
        ? player(p, `L${d.libero}`, { libero: true })
        : player(p, "", { dim: true }),
    )
    .join("");
  if (d.arrowTo) {
    const [a, b] = between(d.poste, d.arrowTo);
    inner += arrow(a, b);
  }
  const cap = `Le libéro n°${d.libero} (en jaune) en poste ${d.poste}, à la place du n°${d.regular}${d.arrowTo ? ` ; la rotation l'amène en poste ${d.arrowTo}` : ""}.`;
  return frame(inner, cap, cap);
}

const DRAW = { positions, rotation, move, feet, libero };
const ANSWER_ONLY = new Set(["positions"]);

/** HTML du schéma, ou "" si la question n'en a pas (ou s'il ne doit pas être montré à cette phase). */
export function courtSvg(diagram, phase = "question") {
  if (!diagram || !DRAW[diagram.type]) return "";
  if (phase === "question" && ANSWER_ONLY.has(diagram.type)) return "";
  try {
    return DRAW[diagram.type](diagram, phase);
  } catch {
    return "";
  }
}
