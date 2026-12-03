// Στοχαστικά Α΄ Λυκείου: σκηνή WebXR για Magic Leap 2, Meta Quest 3 και tablet Samsung (Maths---AR)
// Οι 8 καταστάσεις αντιστοιχούν στα 8 αρχεία GeoGebra «Στοχαστικά Α΄ Λυκείου - 01 … 08» (ίδια δεδομένα, παράμετροι, κείμενα και χρώματα).
// Πολλαπλό βιβλίο: Ρεκούμης (Στατιστική, Πιθανότητες) και Πουκαμισάς (Στατιστική, Πιθανότητες).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const COL = { blue: 0x4F81BD, red: 0xC00000, green: 0x548235, purple: 0x7030A0, orange: 0xE36C09, teal: 0x00838F, navy: 0x17365D, gray: 0x37474F, lgray: 0x7F7F7F };
const HEX = k => '#' + COL[k].toString(16).padStart(6, '0');
const HX = k => (COL[k] !== undefined ? HEX(k) : k);   // κλειδί χρώματος ή τιμή CSS
const fmt = v => String(Math.round(v * 100) / 100).replace('.', ',').replace('-', '−');
const PI = Math.PI;
const K = 0.1;            // μία μονάδα της γεωμετρίας = 10 cm στη σκηνή
const M0 = p => new THREE.Vector3(p[0], p[2], -p[1]);
const M = p => M0(p).multiplyScalar(K);
const TOK_Y = -0.05;
const CB = '#4F81BD', CO = '#E36C09', CG = '#548235', CR = '#C00000', CP = '#7030A0', CK = '#7F7F7F', CN = '#17365D';

// ------------------------------------------------------------------ Μαθηματικά βοηθητικά
const sum = a => a.reduce((s, v) => s + v, 0);
const mean = a => sum(a) / a.length;
const med = a => { const s = [...a].sort((p, q) => p - q), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const quart = a => { const s = [...a].sort((p, q) => p - q), n = s.length, h = Math.floor(n / 2); return { s, n, Q1: med(s.slice(0, h)), Q2: med(s), Q3: med(s.slice(n - h)) }; };
const sd = a => { const m = mean(a); return Math.sqrt(sum(a.map(v => (v - m) ** 2)) / a.length); };
const r2 = v => Math.round(v * 100) / 100;
const stack = (vals) => { const cnt = {}; return vals.map(v => { cnt[v] = (cnt[v] || 0) + 1; return cnt[v]; }); };

// ------------------------------------------------------------------ Σχεδίαση σε καμβά (συντεταγμένες δεδομένων)
const WORLD = { w: 7.2, h: 4.4, px: 1200 };
function chart(draw) {
  return { t: 'canvas', c: [0, 0], w: WORLD.w, h: WORLD.h, px: WORLD.px, draw: (g, W, H) => { g.fillStyle = '#F2F4F6'; g.fillRect(0, 0, W, H); g.lineJoin = 'round'; g.lineCap = 'round'; draw(g, W, H); } };
}
const L = (g, x1, y1, x2, y2, c, lw = 3, dash) => { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(dash || []); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]); };
const D = (g, x, y, r, f, s = '#37474F') => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fill(); g.lineWidth = 2; g.strokeStyle = s; g.stroke(); };
const T = (g, s, x, y, size, c, al = 'left') => { g.font = `bold ${size}px sans-serif`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
// Οριζόντιος άξονας με υποδιαιρέσεις: x = [lo, hi], px = [pl, pr], y0 η θέση του άξονα
function axisX(g, lo, hi, pl, pr, y0, step) {
  L(g, pl, y0, pr, y0, '#37474F', 2);
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) { const x = pl + (v - lo) / (hi - lo) * (pr - pl); L(g, x, y0, x, y0 + 8, '#37474F', 2); T(g, String(v).replace('-', '−'), x, y0 + 26, 22, '#37474F', 'center'); }
}
function axisY(g, lo, hi, pt, pb, x0, step) {
  L(g, x0, pt, x0, pb, '#37474F', 2);
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) { const y = pb - (v - lo) / (hi - lo) * (pb - pt); L(g, x0 - 8, y, x0, y, '#37474F', 2); T(g, String(v), x0 - 12, y, 22, '#37474F', 'right'); }
}

// ------------------------------------------------------------------ Καταστάσεις (μαθηματικό περιεχόμενο)
const S0 = [4, 6, 6, 7, 7, 8, 8, 8, 9, 9, 10, 10, 11, 12];
const B0 = [20, 22, 23, 24, 25, 26, 27, 29];
const XO = [12, 14, 15, 15, 17, 18, 20, 22];
const NM = 48;
const TT = Array.from({ length: NM }, (_, k) => { const i = k + 1; return 17 + 12 * Math.sin(i * PI / 6) + 1.5 * Math.sin(i * 2.9); });
const SS = TT.map((t, k) => 20 + 4.5 * t + 6 * Math.sin((k + 1) * 1.9));
const AA = TT.map((t, k) => 1 + 0.35 * t + 1.2 * Math.sin((k + 1) * 2.3));
const corrW = (x, y, w) => { const n = sum(w); const mx = sum(x.map((v, i) => w[i] * v)) / n, my = sum(y.map((v, i) => w[i] * v)) / n; const sxy = sum(x.map((v, i) => w[i] * (v - mx) * (y[i] - my))), sxx = sum(x.map((v, i) => w[i] * (v - mx) ** 2)), syy = sum(y.map((v, i) => w[i] * (y[i] - my) ** 2)); return sxy / Math.sqrt(sxx * syy); };
const CAT = ['Πόδια', 'Ποδήλατο', 'Λεωφορείο', 'Ι.Χ.', 'Άλλο'], CATC = [CG, CB, CO, CR, CK];
const PRESET = [[2, 3], [0, 1], [0, 1, 4], [3], [2, 3, 4]];
const PRESET_T = ['Λεωφορείο ή Ι.Χ.', 'Πόδια ή ποδήλατο', 'Πόδια, ποδήλατο ή άλλο', 'Ι.Χ.', 'Λεωφορείο, Ι.Χ. ή άλλο'];
const EVT = ['Τουλάχιστον μία από τις δύο μπάλες είναι κόκκινη', 'Καμία μπάλα δεν είναι κόκκινη', 'Ακριβώς μία μπάλα είναι κόκκινη', 'Οι δύο μπάλες έχουν το ίδιο χρώμα', 'Η πρώτη μπάλα είναι κόκκινη και η δεύτερη όχι', 'Το άθροισμα των αριθμών των δύο μπαλών είναι άρτιος'];
const BALL = ['Κόκκινη 1', 'Κόκκινη 2', 'Μπλε 3', 'Πράσινη 4'], BALLC = [CR, CR, CB, CG];

const STATES = [
  {
    id: 'thikogramma', short: 'Θηκόγραμμα', title: 'Τεταρτημόρια, φράχτες και οριακές τιμές',
    params: [{ key: 't', label: 'Τελευταία παρατήρηση t', min: 8, max: 30, step: 1, val: 13 }],
    compute(P) {
      const data = [...S0, P.t]; const q = quart(data); const iqr = q.Q3 - q.Q1; const lf = q.Q1 - 1.5 * iqr, uf = q.Q3 + 1.5 * iqr;
      const inside = q.s.filter(v => v >= lf && v <= uf); const Lm = Math.min(...inside), Um = Math.max(...inside); const out = q.s.filter(v => v < lf || v > uf);
      const lo = 0, hi = 32, pl = 70, pr = 1150, X = v => pl + (v - lo) / (hi - lo) * (pr - pl), y0 = 640;
      const op = chart((g) => {
        axisX(g, lo, hi, pl, pr, y0, 2);
        const st = stack(q.s); q.s.forEach((v, i) => D(g, X(v), y0 - 28 - (st[i] - 1) * 26, 11, CB));
        const stt = q.s.slice(0, q.s.indexOf(P.t) + 1).filter(v => v === P.t).length; D(g, X(P.t), y0 - 28 - (stt - 1) * 26, 14, CO);
        const yc = 300, h = 70;
        L(g, X(lf), yc - 130, X(lf), yc + 130, CK, 3, [10, 8]); L(g, X(uf), yc - 130, X(uf), yc + 130, CK, 3, [10, 8]);
        g.fillStyle = 'rgba(79,129,189,0.25)'; g.fillRect(X(q.Q1), yc - h, X(q.Q3) - X(q.Q1), 2 * h); g.strokeStyle = CB; g.lineWidth = 4; g.strokeRect(X(q.Q1), yc - h, X(q.Q3) - X(q.Q1), 2 * h);
        L(g, X(q.Q2), yc - h, X(q.Q2), yc + h, CP, 7);
        L(g, X(Lm), yc, X(q.Q1), yc, CN, 4); L(g, X(q.Q3), yc, X(Um), yc, CN, 4);
        L(g, X(Lm), yc - 30, X(Lm), yc + 30, CN, 4); L(g, X(Um), yc - 30, X(Um), yc + 30, CN, 4);
        out.forEach(v => D(g, X(v), yc, 13, CR));
        T(g, 'Φράχτες', X(lf), yc - 150, 24, CK, 'center'); T(g, 'Φράχτες', X(uf), yc - 150, 24, CK, 'center');
      });
      const lines = [{ t: 'Q₁ = ' + fmt(q.Q1) + '    δ = Q₂ = ' + fmt(q.Q2) + '    Q₃ = ' + fmt(q.Q3), c: CB }, { t: 'IQR = Q₃ − Q₁ = ' + fmt(iqr), c: CN },
        { t: 'Q₁ − 1,5·IQR = ' + fmt(lf) + '    Q₃ + 1,5·IQR = ' + fmt(uf), c: CK }, { t: 'Οριακές τιμές:  L = ' + fmt(Lm) + '    U = ' + fmt(Um), c: CN },
        { t: 'Ακραίες τιμές (εκτός φραγμάτων): ' + out.length, c: CR }, { t: 'Οι διακεκομμένες γραμμές δείχνουν τους φράχτες. Οι κόκκινες τελείες είναι οι ακραίες τιμές.', c: CK }];
      return { formula: 'Q₁ − 1,5·IQR και Q₃ + 1,5·IQR', ops: [op], lines, lines3: lines.slice(0, 5) };
    },
  },
  {
    id: 'apomakri', short: 'Απόμακρη τιμή', title: 'Επίδραση μιας απόμακρης τιμής στα μέτρα θέσης και διασποράς',
    params: [{ key: 't', label: 'Πωλήσεις της 9ης ημέρας t (σε εκατοντάδες €)', min: 20, max: 70, step: 1, val: 56 }],
    compute(P) {
      const all = [...B0, P.t]; const m0 = mean(B0), m1 = mean(all), d0 = med(B0), d1 = med(all), s0 = sd(B0), s1 = sd(all);
      const q0 = quart(B0), q1 = quart(all); const i0 = q0.Q3 - q0.Q1, i1 = q1.Q3 - q1.Q1;
      const lo = 10, hi = 70, pl = 70, pr = 1150, X = v => pl + (v - lo) / (hi - lo) * (pr - pl), y0 = 600;
      const op = chart((g) => {
        axisX(g, lo, hi, pl, pr, y0, 5);
        const st = stack(B0); B0.forEach((v, i) => D(g, X(v), y0 - 34 - (st[i] - 1) * 30, 12, CB)); D(g, X(P.t), y0 - 34, 15, CR);
        L(g, X(m0), 120, X(m0), y0, CO, 4, [12, 8]); L(g, X(m1), 120, X(m1), y0, CO, 7);
        L(g, X(d0), 120, X(d0), y0, CP, 4, [12, 8]); L(g, X(d1), 120, X(d1), y0, CP, 7);
        T(g, 'x̄', X(m1) + 10, 100, 28, CO, 'left'); T(g, 'δ', X(d1) - 10, 100, 28, CP, 'right');
      });
      const lines = [{ t: 'Διακεκομμένες γραμμές: χωρίς την 9η τιμή. Συνεχείς γραμμές: με την 9η τιμή.', c: CK },
        { t: 'x̄:  ' + fmt(m0) + '  →  ' + fmt(m1), c: CO }, { t: 'δ:  ' + fmt(d0) + '  →  ' + fmt(d1), c: CP }, { t: 's:  ' + fmt(s0) + '  →  ' + fmt(s1), c: CO }, { t: 'IQR:  ' + fmt(i0) + '  →  ' + fmt(i1), c: CP },
        { t: 'Μεταβολή του x̄: ' + fmt(m1 - m0) + '    Μεταβολή της δ: ' + fmt(d1 - d0), c: CN }];
      return { formula: 'Η x̄ και η s επηρεάζονται έντονα. Η δ και το IQR ελάχιστα.', ops: [op], lines, lines3: lines.slice(1, 5) };
    },
  },
  {
    id: 'metasximatismos', short: 'Μετασχηματισμός', title: 'Γραμμικός μετασχηματισμός των παρατηρήσεων: y = c·x + b',
    params: [{ key: 'c', label: 'Συντελεστής κλίμακας c', min: 0.5, max: 3, step: 0.1, val: 1.8 }, { key: 'b', label: 'Σταθερά μετατόπισης b', min: -10, max: 40, step: 1, val: 32 }],
    compute(P) {
      const yo = XO.map(v => P.c * v + P.b); const mx = mean(XO), my = mean(yo), sx = sd(XO), sy = sd(yo), cvx = sx / Math.abs(mx), cvy = sy / Math.abs(my);
      const lo = -10, hi = 110, pl = 70, pr = 1150, X = v => pl + (v - lo) / (hi - lo) * (pr - pl), y0 = 640;
      const row = (g, vals, base, col, m, s) => { const st = stack(vals.map(v => Math.round(v * 100) / 100)); vals.forEach((v, i) => D(g, X(v), base - 30 - (st[i] - 1) * 26, 11, col)); L(g, X(m - s), base + 14, X(m + s), base + 14, col, 7); L(g, X(m), base - 130, X(m), base + 24, CN, 4); };
      const op = chart((g) => { axisX(g, lo, hi, pl, pr, y0, 10); row(g, XO, 330, CB, mx, sx); row(g, yo, 590, CO, my, sy); T(g, 'Αρχικές παρατηρήσεις x (θερμοκρασίες σε °C)', 70, 60, 28, CB); T(g, 'Μετασχηματισμένες παρατηρήσεις y = c·x + b', 70, 380, 28, CO); });
      const lines = [{ t: 'ȳ = c·x̄ + b = ' + fmt(P.c) + '·' + fmt(mx) + ' + ' + fmt(P.b) + ' = ' + fmt(my), c: CN }, { t: 'sy = |c|·sx = ' + fmt(Math.abs(P.c)) + '·' + fmt(sx) + ' = ' + fmt(sy), c: CN },
        { t: 'CVx = sx/|x̄| = ' + fmt(cvx * 100) + '%', c: CB }, { t: 'CVy = sy/|ȳ| = ' + fmt(cvy * 100) + '%', c: CO },
        { t: P.b === 0 ? 'Για b = 0 ο συντελεστής μεταβλητότητας δεν αλλάζει: CVy = CVx.' : 'Για b ≠ 0 ο συντελεστής μεταβλητότητας αλλάζει, επειδή η μέση τιμή μετατοπίζεται.', c: CK },
        { t: 'Για c = 1,8 και b = 32 οι °C γίνονται °F.', c: CK }];
      return { formula: 'ȳ = c·x̄ + b,    sy = |c|·sx,    CV = s/|x̄|', ops: [op], lines, lines3: lines.slice(0, 5) };
    },
  },
  {
    id: 'triti', short: 'Τρίτη μεταβλητή', title: 'Συσχέτιση δεν σημαίνει αιτιότητα: η επίδραση μιας τρίτης μεταβλητής',
    params: [{ key: 'th', label: 'Κατώτατη θερμοκρασία της ζώνης θ (σε °C)', min: 3, max: 31, step: 1, val: 6 }],
    compute(P) {
      const w = TT.map(t => (t >= P.th && t < P.th + 5 ? 1 : 0)); const nw = sum(w); const rall = corrW(SS, AA, SS.map(() => 1)); const rb = nw >= 4 ? corrW(SS, AA, w) : NaN;
      const pl = 120, pr = 1150, pt = 70, pb = 600, X = v => pl + v / 200 * (pr - pl), Y = v => pb - v / 14 * (pb - pt);
      const op = chart((g) => {
        axisX(g, 0, 200, pl, pr, pb, 20); axisY(g, 0, 14, pt, pb, pl, 2);
        SS.forEach((s, i) => { if (!w[i]) D(g, X(s), Y(AA[i]), 8, CB); }); SS.forEach((s, i) => { if (w[i]) D(g, X(s), Y(AA[i]), 12, CO); });
        T(g, 'Πωλήσεις παγωτών (σε εκατοντάδες €)', (pl + pr) / 2, pb + 62, 26, CN, 'center'); T(g, 'Περιστατικά πνιγμού', pl + 14, pt - 20, 26, CN);
      });
      const lines = [{ t: 'Ολόκληρο δείγμα: r = ' + fmt(rall), c: CB }, { t: 'Μόνο οι μήνες με θερμοκρασία από ' + P.th + ' έως ' + (P.th + 5) + ' °C (' + nw + ' παρατηρήσεις)', c: CO },
        { t: nw < 4 ? 'Πολύ λίγες παρατηρήσεις στη ζώνη.' : 'r στη ζώνη = ' + fmt(rb), c: CO }, { t: 'Η συσχέτιση προκύπτει από την κοινή εξάρτηση των δύο μεταβλητών από τη θερμοκρασία.', c: CK },
        { t: 'Όταν η θερμοκρασία παραμένει περίπου σταθερή, η συσχέτιση σχεδόν εξαφανίζεται.', c: CK }];
      return { formula: 'r: συντελεστής γραμμικής συσχέτισης', ops: [op], lines, lines3: lines.slice(0, 4) };
    },
  },
  {
    id: 'klirotida', short: 'Κληρωτίδα', title: 'Δύο διαδοχικές κληρώσεις χωρίς επανατοποθέτηση',
    params: [{ key: 'ev', label: 'Ενδεχόμενο Α (επιλογή 1 έως 6)', min: 1, max: 6, step: 1, val: 1 }],
    compute(P) {
      const red = u => u <= 2; const colr = u => (u <= 2 ? 1 : u);
      const test = (f, g) => (P.ev === 1 ? red(f) || red(g) : P.ev === 2 ? !red(f) && !red(g) : P.ev === 3 ? red(f) !== red(g) : P.ev === 4 ? colr(f) === colr(g) : P.ev === 5 ? red(f) && !red(g) : (f + g) % 2 === 0);
      let NA = 0; const NO = 12;
      const px = 330, py0 = 560, sx = 190, sy = 115;
      const op = chart((g) => {
        for (let f = 1; f <= 4; f++) for (let s = 1; s <= 4; s++) {
          const x = px + (f - 1) * sx, y = py0 - (s - 1) * sy;
          if (f === s) { L(g, x - 12, y - 12, x + 12, y + 12, CK, 4); L(g, x - 12, y + 12, x + 12, y - 12, CK, 4); continue; }
          const inA = test(f, s); if (inA) NA++; D(g, x, y, inA ? 20 : 13, inA ? CO : CK);
        }
        BALL.forEach((nm, i) => { T(g, nm, px + i * sx, py0 + 52, 24, BALLC[i], 'center'); T(g, nm, px - 60, py0 - i * sy, 24, BALLC[i], 'right'); });
        T(g, 'Πρώτη μπάλα', px + 1.5 * sx, py0 + 100, 28, CN, 'center'); T(g, 'Δεύτερη μπάλα', 80, 70, 28, CN);
      });
      const lines = [{ t: 'Α: ' + EVT[P.ev - 1], c: CO }, { t: 'N(Ω) = ' + NO + '    N(Α) = ' + NA, c: CN }, { t: 'P(Α) = N(Α)/N(Ω) = ' + NA + '/' + NO + ' ≈ ' + fmt(NA / NO), c: CO },
        { t: "P(Α′) = 1 − P(Α) = (" + NO + ' − ' + NA + ')/' + NO + ' = ' + (NO - NA) + '/' + NO, c: CK }, { t: 'Τα 12 ζεύγη του Ω είναι ισοπίθανα. Η διαγώνιος δεν ανήκει στο Ω.', c: CK }];
      return { formula: 'Ω = ζεύγη διαφορετικών μπαλών,  N(Ω) = 12', ops: [op], lines, lines3: lines.slice(0, 4) };
    },
  },
  {
    id: 'syxnotites', short: 'Πίνακας συχνοτήτων', title: 'Μη ισοπίθανα απλά ενδεχόμενα: πιθανότητες από πίνακα συχνοτήτων',
    params: [{ key: 'c1', label: 'Πλήθος: με τα πόδια', min: 0, max: 80, step: 1, val: 30 }, { key: 'c2', label: 'Πλήθος: με ποδήλατο', min: 0, max: 80, step: 1, val: 12 }, { key: 'c3', label: 'Πλήθος: με λεωφορείο', min: 0, max: 80, step: 1, val: 45 },
      { key: 'c4', label: 'Πλήθος: με Ι.Χ.', min: 0, max: 80, step: 1, val: 50 }, { key: 'c5', label: 'Πλήθος: με άλλο τρόπο', min: 0, max: 80, step: 1, val: 13 }, { key: 'ev', label: 'Ενδεχόμενο Α (επιλογή 1 έως 5)', min: 1, max: 5, step: 1, val: 1 }],
    compute(P) {
      const c = [P.c1, P.c2, P.c3, P.c4, P.c5]; const N = Math.max(1, sum(c)); const p = c.map(v => v / N); const set = PRESET[P.ev - 1]; const NA = sum(set.map(i => c[i])); const PA = NA / N;
      const pl = 90, pb = 560, bw = 150, sp = 215;
      const op = chart((g) => {
        L(g, 60, pb, 1160, pb, '#37474F', 3);
        p.forEach((v, i) => { const x = pl + 40 + i * sp, h = v * 6 * 85; g.fillStyle = set.includes(i) ? CATC[i] : CATC[i] + '66'; g.fillRect(x, pb - h, bw, h); g.strokeStyle = CATC[i]; g.lineWidth = set.includes(i) ? 7 : 3; g.strokeRect(x, pb - h, bw, h);
          T(g, 'p' + (i + 1) + ' = ' + fmt(Math.round(v * 1000) / 1000), x + bw / 2, pb + 36, 26, CATC[i], 'center'); T(g, CAT[i], x + bw / 2, pb + 74, 26, CATC[i], 'center'); });
        T(g, 'Ύψος ράβδου: 6·p. Έντονο περίγραμμα: κατηγορίες του Α.', 70, 50, 24, CK);
      });
      const lines = [{ t: 'Σύνολο μαθητών N(Ω) = ' + N + '    Άθροισμα πιθανοτήτων: ' + fmt(sum(p)), c: CN }, { t: 'Α: ' + PRESET_T[P.ev - 1], c: CO }, { t: 'N(Α) = ' + NA + '    N(Ω) = ' + N, c: CN },
        { t: 'P(Α) = N(Α)/N(Ω) = ' + NA + '/' + N + ' ≈ ' + fmt(Math.round(PA * 1000) / 1000), c: CO }, { t: "P(Α′) = 1 − P(Α) ≈ " + fmt(Math.round((1 - PA) * 1000) / 1000), c: CK },
        { t: 'Η πιθανότητα κάθε απλού ενδεχομένου είναι η σχετική συχνότητά του. Τα απλά ενδεχόμενα δεν είναι ισοπίθανα.', c: CK }];
      return { formula: 'P(ω) = σχετική συχνότητα,   P(Α) = Σ P(ω), ω ∈ Α', ops: [op], lines, lines3: lines.slice(0, 5) };
    },
  },
  {
    id: 'tria', short: 'Τρία ενδεχόμενα', title: 'Τρία ενδεχόμενα: η πιθανότητα της ένωσης P(A ∪ B ∪ Γ)',
    params: [{ key: 'nA', label: 'N(A) Αγγλικά', min: 0, max: 60, step: 1, val: 40 }, { key: 'nB', label: 'N(B) Γαλλικά', min: 0, max: 60, step: 1, val: 35 }, { key: 'nG', label: 'N(Γ) Γερμανικά', min: 0, max: 60, step: 1, val: 30 },
      { key: 'nAB', label: 'N(A ∩ B)', min: 0, max: 60, step: 1, val: 15 }, { key: 'nAG', label: 'N(A ∩ Γ)', min: 0, max: 60, step: 1, val: 12 }, { key: 'nBG', label: 'N(B ∩ Γ)', min: 0, max: 60, step: 1, val: 10 }, { key: 'nABG', label: 'N(A ∩ B ∩ Γ)', min: 0, max: 60, step: 1, val: 5 }],
    compute(P) {
      const { nA, nB, nG, nAB, nAG, nBG, nABG } = P;
      const oA = nA - nAB - nAG + nABG, oB = nB - nAB - nBG + nABG, oG = nG - nAG - nBG + nABG, xAB = nAB - nABG, xAG = nAG - nABG, xBG = nBG - nABG;
      const U = nA + nB + nG - nAB - nAG - nBG + nABG, nO = 100 - U; const ok = [oA, oB, oG, xAB, xAG, xBG, nO].every(v => v >= 0);
      const R = 215, cA = [440, 250], cB = [700, 250], cG = [570, 450];
      const op = chart((g) => {
        [[cA, CB], [cB, CO], [cG, CG]].forEach(([c, col]) => { g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.arc(c[0], c[1], R, 0, 2 * PI); g.stroke(); });
        T(g, 'A', cA[0] - R + 10, cA[1] - R + 20, 38, CB); T(g, 'B', cB[0] + R - 30, cB[1] - R + 20, 38, CO); T(g, 'Γ', cG[0], cG[1] + R + 38, 38, CG, 'center');
        [[oA, 350, 180], [oB, 790, 180], [oG, 570, 560], [xAB, 570, 140], [xAG, 450, 410], [xBG, 690, 410], [nABG, 570, 320]].forEach(([v, x, y]) => T(g, String(v), x, y, 40, CN, 'center'));
        T(g, 'Καμία γλώσσα: ' + nO, 1110, 690, 28, CK, 'right');
      });
      const lines = [{ t: 'P(A∪B∪Γ) = P(A) + P(B) + P(Γ) − P(A∩B) − P(A∩Γ) − P(B∩Γ) + P(A∩B∩Γ)', c: CN },
        { t: '= (' + nA + ' + ' + nB + ' + ' + nG + ' − ' + nAB + ' − ' + nAG + ' − ' + nBG + ' + ' + nABG + ')/100 = ' + U + '/100 = ' + fmt(U / 100), c: CO },
        { t: 'P(καμία γλώσσα) = 1 − P(A∪B∪Γ) = ' + fmt(1 - U / 100), c: CK }, { t: ok ? 'Τα δεδομένα είναι συνεπή: όλες οι περιοχές έχουν μη αρνητικό πλήθος.' : 'Τα δεδομένα δεν είναι συνεπή: κάποια περιοχή έχει αρνητικό πλήθος.', c: ok ? CK : CR }];
      return { formula: 'Σύνολο: 100 μαθητές', ops: [op], lines, lines3: lines };
    },
  },
  {
    id: 'ogive', short: 'Αθροιστική', title: 'Πολύγωνο αθροιστικών σχετικών συχνοτήτων και τεταρτημόρια',
    params: [1, 2, 3, 4, 5].map((i, k) => ({ key: 'f' + i, label: 'Συχνότητα της κλάσης [' + 20 * (i - 1) + ', ' + 20 * i + ')', min: 0, max: 40, step: 1, val: [6, 14, 22, 12, 6][k] })),
    compute(P) {
      const f = [P.f1, P.f2, P.f3, P.f4, P.f5]; const N = Math.max(1, sum(f)); const Fc = f.map((_, i) => 100 * sum(f.slice(0, i + 1)) / N); const Fp = Fc.map((_, i) => (i ? Fc[i - 1] : 0));
      const qf = p => { for (let i = 0; i < 5; i++) if (Fp[i] <= p && p < Fc[i]) return { i: i + 1, v: 20 * i + 20 * (p - Fp[i]) / (Fc[i] - Fp[i]) }; return { i: 5, v: 100 }; };
      const Q = [25, 50, 75].map(qf);
      const pl = 120, pr = 1100, pt = 60, pb = 600, X = v => pl + v / 100 * (pr - pl), Y = v => pb - v / 100 * (pb - pt);
      const op = chart((g) => {
        axisX(g, 0, 100, pl, pr, pb, 20); axisY(g, 0, 100, pt, pb, pl, 10);
        Q.forEach((q, k) => { const c = k === 1 ? CP : CB; const p = [25, 50, 75][k]; L(g, pl, Y(p), X(q.v), Y(p), c, 4, [12, 9]); L(g, X(q.v), Y(p), X(q.v), pb, c, 4, [12, 9]); });
        g.strokeStyle = CN; g.lineWidth = 7; g.beginPath(); g.moveTo(X(0), Y(0)); Fc.forEach((v, i) => g.lineTo(X(20 * (i + 1)), Y(v))); g.stroke();
        D(g, X(0), Y(0), 9, CN, CN); Fc.forEach((v, i) => D(g, X(20 * (i + 1)), Y(v), 9, CN, CN));
        T(g, 'Χρόνος μελέτης (σε λεπτά)', (pl + pr) / 2, pb + 62, 26, CN, 'center'); T(g, 'Αθροιστική σχετική συχνότητα F (%)', pl + 14, pt - 24, 26, CN);
      });
      const nm = ['Q₁', 'Q₂ = δ', 'Q₃'], pp = [25, 50, 75];
      const lines = Q.map((q, k) => ({ t: nm[k] + ' = ' + 20 * (q.i - 1) + ' + 20·(' + pp[k] + ' − ' + fmt(Fp[q.i - 1]) + ')/(' + fmt(Fc[q.i - 1]) + ' − ' + fmt(Fp[q.i - 1]) + ') = ' + fmt(q.v), c: k === 1 ? CP : CB }));
      lines.push({ t: 'IQR = Q₃ − Q₁ = ' + fmt(Q[2].v - Q[0].v) + '    N = ' + N, c: CN });
      return { formula: 'Γραμμική παρεμβολή μέσα στην κλάση όπου η F φτάνει το p%', ops: [op], lines, lines3: lines };
    },
  },
];

// ------------------------------------------------------------------ Βοηθητικά γραφικά
const texCache = new Map();
function canvasTex(key, w, h, drawFn) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; drawFn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; texCache.set(key, tex); return tex;
}
function labelTexture(text, color = '#37474F', size = 64) { return canvasTex('l' + text + color + size, 256, 128, (g) => { g.font = `bold ${size}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, 128, 64); }); }
const measure = (() => { const g = document.createElement('canvas').getContext('2d'); return (t, px) => { g.font = `bold ${px}px sans-serif`; return g.measureText(t).width; }; })();
function textMesh(s, color, h, align) {
  const PXH = 96, w = Math.ceil(measure(s, 64) + 28), tex = canvasTex('t' + s + color, w, PXH, (g, W, H) => { g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, W / 2, H / 2 + 3); });
  const wU = h * w / PXH;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(wU, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  return { m, wU };
}
function makeTextPlane(w, h, pxW, pxH) {
  const c = document.createElement('canvas'); c.width = pxW; c.height = pxH;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  mesh.userData.draw = (lines, opts = {}) => {
    const g = c.getContext('2d'); g.clearRect(0, 0, pxW, pxH);
    if (opts.bg) { g.fillStyle = opts.bg; g.fillRect(0, 0, pxW, pxH); }
    const n = Math.max(1, lines.length); const lh = pxH / n;
    lines.forEach((ln, i) => {
      let fs = Math.min(opts.maxFont || 40, lh * 0.72);
      g.font = `${ln.bold === false ? '' : 'bold '}${fs}px sans-serif`;
      while (g.measureText(ln.t).width > pxW - 24 && fs > 12) { fs -= 1; g.font = `${ln.bold === false ? '' : 'bold '}${fs}px sans-serif`; }
      g.fillStyle = HX(ln.c || 'gray'); g.textBaseline = 'middle'; g.textAlign = 'left';
      g.fillText(ln.t, 12, lh * (i + 0.5));
    });
    tex.needsUpdate = true;
  };
  return mesh;
}
function disposeTree(o) { o.traverse(ch => { if (ch.geometry) ch.geometry.dispose(); if (ch.material) { /* οι υφές των μαρκών και των κειμένων είναι κοινές (cache) */ ch.material.dispose(); } }); }

// Σχήματα σε μαθηματικές συντεταγμένες → σκηνή
function buildOps(ops, grp) {
  for (const o of ops) {
    if (o.t === 'canvas') {
      const W = o.px, H = Math.round(o.px * o.h / o.w); const c = document.createElement('canvas'); c.width = W; c.height = H; o.draw(c.getContext('2d'), W, H);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w * K, o.h * K), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
      m.position.copy(M([o.c[0], 0, o.c[1]])); m.userData.ownTex = true; grp.add(m);
    } else if (o.t === 'tok') {
      const key = 'k' + o.n + o.fill + o.stroke + (o.ring ? 1 : 0);
      const tex = canvasTex(key, 128, 128, (g) => {
        g.fillStyle = o.fill; g.beginPath(); g.arc(64, 64, 56, 0, 2 * PI); g.fill(); g.lineWidth = 6; g.strokeStyle = o.stroke; g.stroke();
        if (o.ring) { g.strokeStyle = '#EF6C00'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 61, 0, 2 * PI); g.stroke(); }
        g.fillStyle = '#37474F'; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = String(o.n); g.font = `bold ${s.length > 1 ? 54 : 62}px sans-serif`; g.fillText(s, 64, 68);
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * o.r * K * 1.1, 2 * o.r * K * 1.1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
      m.position.copy(M(o.p)); grp.add(m);
    } else if (o.t === 'txt') {
      const { m, wU } = textMesh(o.s, HX(o.c), o.h * K, o.a); const p = M([o.p[0], o.p[1] === 0 ? -0.5 : o.p[1], o.p[2]]);
      if (o.a === 'l') p.x += wU / 2; m.position.copy(p); grp.add(m);
    }
  }
}

// ------------------------------------------------------------------ Εκκίνηση
export function start() {
  const url = new URL(location.href);
  const forcePanel = url.searchParams.get('panel') === '1';
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: url.searchParams.get('shot') === '1' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.xr.enabled = true;
  renderer.domElement.id = 'gl';
  document.body.prepend(renderer.domElement);
  const scene = new THREE.Scene(); const BG = new THREE.Color(0xF4F6F8); scene.background = BG;
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.01, 50); camera.position.set(0, 0.05, 1.35);
  const controls = new OrbitControls(camera, renderer.domElement); controls.target.set(0, 0, 0); controls.enableDamping = true; controls.minDistance = 0.5; controls.maxDistance = 3; controls.update();

  const root = new THREE.Group(); root.scale.setScalar(1.6); scene.add(root);
  const dyn = new THREE.Group(); root.add(dyn);                // δυναμικά σχήματα
  const panel = new THREE.Group(); root.add(panel);            // 3D πίνακας ελέγχου για τα γυαλιά
  const interactives = [];

  const titlePlane = makeTextPlane(0.36, 0.05, 1600, 220); titlePlane.position.set(0, 0.32, 0); root.add(titlePlane);
  const infoPlane = makeTextPlane(0.36, 0.14, 1600, 560); infoPlane.position.set(0, -0.3, 0); root.add(infoPlane);

  let cur = 0;
  const S = () => STATES[cur];
  let lastResult = null;

  function refresh() {
    const st = S(); const r = st.compute(st.P);
    while (dyn.children.length) { const c = dyn.children[0]; dyn.remove(c); disposeTree(c); if (c.userData.ownTex && c.material.map) c.material.map.dispose(); }
    buildOps(r.ops, dyn);
    titlePlane.userData.draw([{ t: st.title, c: 'navy' }], { maxFont: 64 });
    infoPlane.userData.draw([{ t: r.formula, c: 'navy', bold: true }, ...(r.lines3 || r.lines).filter(l => l.t)], { maxFont: 40 });
    lastResult = r; syncUI();
  }

  // ------------------------------------------------------------------ 3D πίνακας ελέγχου (γυαλιά)
  const rowsGrp = new THREE.Group(); panel.add(rowsGrp);
  function makeButton(label, w, h, bg, onClick, fg = '#ffffff') {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
    const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    let fs = c.height * 0.5; g.font = `bold ${fs}px sans-serif`; while (g.measureText(label).width > c.width - 16 && fs > 10) { fs -= 1; g.font = `bold ${fs}px sans-serif`; }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, c.width / 2, c.height / 2 + 2);
    mesh.material.map.colorSpace = THREE.SRGBColorSpace; mesh.material.map.needsUpdate = true;
    mesh.userData = { onClick, label };
    interactives.push(mesh); return mesh;
  }
  function stepParam(q, dir) {
    const st = S(); let v = st.P[q.key];
    v = Math.min(q.max, Math.max(q.min, Math.round((v + dir * q.step) / q.step) * q.step));
    st.P[q.key] = Math.round(v * 1000) / 1000; refresh();
  }
  const PW = 0.36;
  function buildPanel() {
    while (rowsGrp.children.length) { const c = rowsGrp.children[0]; rowsGrp.remove(c); const i = interactives.indexOf(c); if (i >= 0) interactives.splice(i, 1); disposeTree(c); }
    rowLabels.length = 0;
    const per = 5, w = (PW - (per - 1) * 0.008) / per; const y0 = -0.415;
    STATES.forEach((s, i) => {
      const r = Math.floor(i / per), cc = i % per;
      const b = makeButton(s.short, w, 0.04, i === cur ? HEX('navy') : '#78909C', () => setState(i));
      b.position.set(-PW / 2 + w / 2 + cc * (w + 0.008), y0 - r * 0.046, 0.002); rowsGrp.add(b);
    });
    let yy = y0 - 2 * 0.046 - 0.02;
    const pitch = Math.min(0.042, 0.19 / Math.max(1, S().params.length));
    S().params.forEach(q => {
      const lab = makeTextPlane(0.26, 0.036, 1040, 90); lab.position.set(-PW / 2 + 0.13, yy, 0.002); rowsGrp.add(lab); rowLabels.push([lab, q]);
      const mi = makeButton('−', 0.036, 0.036, HEX('orange'), () => stepParam(q, -1)); mi.position.set(PW / 2 - 0.1, yy, 0.002); rowsGrp.add(mi);
      const pl = makeButton('+', 0.036, 0.036, HEX('orange'), () => stepParam(q, +1)); pl.position.set(PW / 2 - 0.04, yy, 0.002); rowsGrp.add(pl);
      yy -= pitch;
    });
    updatePanelLabels();
  }
  const rowLabels = [];
  function updatePanelLabels() {
    for (const [lab, q] of rowLabels) lab.userData.draw([{ t: `${q.label} = ${fmt(S().P[q.key])}`, c: 'orange' }], { maxFont: 40 });
  }

  // ------------------------------------------------------------------ Περιβάλλον DOM (υπολογιστής και tablet)
  const ui = document.getElementById('ui');
  const uiTitle = ui.querySelector('#ui-title'), uiSub = ui.querySelector('#ui-sub'), uiStates = ui.querySelector('#ui-states'), uiParams = ui.querySelector('#ui-params'), uiInfo = ui.querySelector('#ui-info');
  uiSub.textContent = 'Κέντρο Καινοτομίας Θεσσαλίας, Στοχαστικά Α΄ Λυκείου, πολλαπλό βιβλίο (Ρεκούμης, Πουκαμισάς)';
  STATES.forEach((s, i) => { const b = document.createElement('button'); b.textContent = s.short; b.dataset.i = i; b.onclick = () => setState(i); uiStates.appendChild(b); });
  let sliderEls = [];
  function buildUIParams() {
    uiParams.innerHTML = ''; sliderEls = [];
    S().params.forEach(q => {
      const row = document.createElement('label'); row.className = 'row';
      const sp = document.createElement('span'); const inp = document.createElement('input'); inp.type = 'range'; inp.min = q.min; inp.max = q.max; inp.step = q.step; inp.value = S().P[q.key];
      inp.oninput = () => { S().P[q.key] = parseFloat(inp.value); refresh(); updatePanelLabels(); };
      row.appendChild(sp); row.appendChild(inp); uiParams.appendChild(row); sliderEls.push([sp, inp, q]);
    });
  }
  function syncUI() {
    uiTitle.textContent = S().title; [...uiStates.children].forEach((b, i) => b.classList.toggle('on', i === cur));
    for (const [sp, inp, q] of sliderEls) { sp.textContent = `${q.label} = ${fmt(S().P[q.key])}`; if (parseFloat(inp.value) !== S().P[q.key]) inp.value = S().P[q.key]; }
    uiInfo.innerHTML = ''; const fl = document.createElement('div'); fl.className = 'formula'; fl.textContent = lastResult.formula; uiInfo.appendChild(fl);
    for (const l of lastResult.lines) { if (!l.t) continue; const d = document.createElement('div'); d.textContent = l.t; d.style.color = HX(l.c); uiInfo.appendChild(d); }
    updatePanelLabels();
  }
  function setState(i) { cur = i; buildUIParams(); refresh(); buildPanel(); }

  // ------------------------------------------------------------------ Αλληλεπίδραση (ακτίνα ελεγκτή ή δείκτης)
  const raycaster = new THREE.Raycaster(); const tmpM = new THREE.Matrix4();
  function pick() { const hits = raycaster.intersectObjects(interactives.filter(m => m.parent && panel.visible), false); return hits.length ? hits[0].object : null; }
  renderer.domElement.addEventListener('pointerdown', ev => {
    if (!panel.visible || renderer.xr.isPresenting) return;
    const r = renderer.domElement.getBoundingClientRect(); const v = new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(v, camera); const o = pick(); if (o) o.userData.onClick();
  });
  ['0', '1'].forEach(i => {
    const c = renderer.xr.getController(+i); scene.add(c);
    const ray = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1.6)]), new THREE.LineBasicMaterial({ color: 0x00ACC1 })); ray.name = 'ray'; c.add(ray);
    c.addEventListener('selectstart', () => {
      if (handheld) return;
      tmpM.identity().extractRotation(c.matrixWorld); raycaster.ray.origin.setFromMatrixPosition(c.matrixWorld); raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tmpM);
      const o = pick(); if (o) o.userData.onClick();
    });
    c.addEventListener('select', () => { if (handheld && reticle.visible) placeAtReticle(); });
  });

  // ------------------------------------------------------------------ Συνεδρίες XR
  let handheld = false; let hitSource = null; let session = null;
  const reticle = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.08, 32).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: COL.teal })); reticle.matrixAutoUpdate = false; reticle.visible = false; scene.add(reticle);
  function placeAtReticle() {
    const p = new THREE.Vector3().setFromMatrixPosition(reticle.matrix); root.position.copy(p); root.position.y += 0.2 * root.scale.y;
    const cp = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld); root.rotation.set(0, Math.atan2(cp.x - p.x, cp.z - p.z), 0);
  }
  async function startXR(mode) {
    const ar = mode === 'ar';
    const init = ar ? { requiredFeatures: ['local'], optionalFeatures: ['hit-test', 'dom-overlay', 'hand-tracking'], domOverlay: { root: ui } } : { optionalFeatures: ['local-floor', 'hand-tracking'] };
    const s = await navigator.xr.requestSession(ar ? 'immersive-ar' : 'immersive-vr', init);
    renderer.xr.setReferenceSpaceType('local'); await renderer.xr.setSession(s); session = s;
    handheld = ar && (s.interactionMode === 'screen-space' || (s.interactionMode === undefined && /Android/.test(navigator.userAgent) && !/OculusBrowser|Quest|Magic Leap|Helio|Wolvic/i.test(navigator.userAgent)));
    scene.background = ar ? null : new THREE.Color(0xEEF2F5);
    root.rotation.set(0, 0, 0);
    if (handheld) { root.scale.setScalar(1.6); root.position.set(0, -0.05, -0.7); ui.classList.add('inxr'); }
    else { root.scale.setScalar(1.6); root.position.set(0, -0.1, -1.3); ui.style.display = 'none'; }
    setMode();
    if (ar && handheld) { try { const vs = await s.requestReferenceSpace('viewer'); hitSource = await s.requestHitTestSource({ space: vs }); } catch (e) { hitSource = null; } }
    s.addEventListener('end', () => { session = null; hitSource = null; reticle.visible = false; scene.background = BG; ui.style.display = ''; ui.classList.remove('inxr'); root.scale.setScalar(1.6); root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); handheld = false; setMode(); });
  }
  ui.addEventListener('beforexrselect', e => e.preventDefault());
  const bar = document.getElementById('ui-xr');
  async function addXRButtons() {
    if (!navigator.xr) { const n = document.createElement('span'); n.className = 'note'; n.textContent = 'Το WebXR δεν υποστηρίζεται σε αυτόν τον περιηγητή'; bar.appendChild(n); return; }
    for (const [mode, label, type] of [['ar', 'Είσοδος σε AR', 'immersive-ar'], ['vr', 'Είσοδος σε VR', 'immersive-vr']]) {
      let ok = false; try { ok = await navigator.xr.isSessionSupported(type); } catch (e) { ok = false; }
      if (!ok) continue;
      const b = document.createElement('button'); b.className = 'xr'; b.textContent = label; b.onclick = () => startXR(mode).catch(err => { console.error(err); b.textContent = 'Η συνεδρία δεν ξεκίνησε'; }); bar.appendChild(b);
    }
    const ex = document.createElement('button'); ex.textContent = 'Έξοδος'; ex.className = 'exit'; ex.onclick = () => session && session.end(); bar.appendChild(ex);
  }
  addXRButtons();

  // ------------------------------------------------------------------ Βρόχος
  renderer.setAnimationLoop((time, frame) => {
    if (frame && hitSource && handheld) {
      const hits = frame.getHitTestResults(hitSource); const rs = renderer.xr.getReferenceSpace();
      if (hits.length) { const pose = hits[0].getPose(rs); reticle.visible = !!pose; if (pose) reticle.matrix.fromArray(pose.transform.matrix); } else reticle.visible = false;
    }
    if (!renderer.xr.isPresenting) controls.update();
    renderer.render(scene, camera);
  });
  window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); setMode(); });

  function setMode() {
    const inX = renderer.xr.isPresenting;
    infoPlane.visible = (inX && !handheld) || forcePanel;
    panel.visible = (inX && !handheld) || forcePanel;
    if (!inX) {
      const W = window.innerWidth, H = window.innerHeight; const portrait = H > W;
      camera.setViewOffset(W, H, 0, Math.round(H * (portrait ? 0.27 : 0.23)), W, H);
      const dist = Math.max(1.95, 0.62 / (Math.tan(25 * PI / 180) * (W / H)));
      camera.position.set(dist * 0.04, dist * 0.07, dist * 0.99); controls.target.set(0, 0.02, 0); controls.update();   // σχεδόν μετωπική θέαση του διαγράμματος
    } else camera.clearViewOffset();
  }

  for (const st of STATES) st.P = Object.fromEntries(st.params.map(q => [q.key, q.val]));
  setMode();
  const k0 = parseInt(url.searchParams.get('k'), 10);
  setState(Number.isInteger(k0) && k0 >= 0 && k0 < STATES.length ? k0 : 0);

  // βοηθητικά για αυτοματοποιημένο έλεγχο
  window.__syn = {
    setState, states: STATES, refresh, getResult: () => lastResult, interactives, camera, panel, root, dyn, THREE,
    setParam(key, v) { S().P[key] = v; refresh(); updatePanelLabels(); },
    click(label, idx = 0) { const m = interactives.filter(x => x.parent && x.userData.label === label)[idx]; if (m) m.userData.onClick(); return !!m; },
    cur: () => cur,
  };
}
