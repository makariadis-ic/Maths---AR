const isPrimeN = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const pfac = (n) => { const f = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { f.push(p); n /= p; } if (n > 1) f.push(n); return f; };
const nDiv = (n) => { let c = 0; for (let i = 1; i <= n; i++) if (n % i === 0) c++; return c; };
const bits = (n, w) => n.toString(2).padStart(w, '0');
const primesList = (m) => { const a = []; for (let n = 2; a.length < m + 1; n++) if (isPrimeN(n)) a.push(n); return a; };
const SC = [
{ // 0
  title: 'Ο αριθμός ως κουτί από κύβους', para: '§1.3 Πρώτοι και σύνθετοι αριθμοί',
  params: [{ k: 'n', n: 'Αριθμός n', min: 2, max: 120, step: 1, v: 60, u: '' }],
  build(g, P) {
    base(g, 62, 36);
    const pf = pfac(P.n).sort((a, b) => b - a), d = [1, 1, 1];
    pf.forEach(f => { const i = d.indexOf(Math.min(...d)); d[i] *= f; });
    d.sort((a, b) => b - a);
    const prime = pf.length === 1, s = Math.min(3.4, 50 / d[0], 22 / d[1], 18 / d[2]);
    const col = prime ? COL.red : COL.blue;
    for (let i = 0; i < d[0]; i++) for (let j = 0; j < d[1]; j++) for (let k = 0; k < d[2]; k++)
      box(g, s * 0.9, s * 0.9, s * 0.9, (i + j + k) % 2 ? col : light(col, .35), V((i - (d[0] - 1) / 2) * s, 1 + s * 0.45 + k * s, (j - (d[1] - 1) / 2) * s));
    label(g, prime ? `${P.n} = ${P.n} × 1` : `${P.n} = ${d.filter(x => x > 1).join(' × ')}`, V(0, 1 + d[2] * s + 5, 0), prime ? COL.red : COL.purple, 3);
  },
  info(P) { const pf = pfac(P.n), pr = pf.length === 1;
    return [[[`Ο ${P.n} είναι ${pr ? 'πρώτος αριθμός' : 'σύνθετος αριθμός'}.`, pr ? UI.red : UI.blue]],
      [[pr ? 'Μπορεί να γίνει μόνο ένας κύβος σε σειρά: 1 × ' + P.n + '.' : 'Μπορεί να γίνει κουτί με περισσότερες από μία διαστάσεις.', UI.ink]],
      [[`Πρώτοι παράγοντες: ${pf.join(' × ')}`, UI.purple]]]; }
},
{ // 1
  title: 'Η σπείρα των αριθμών', para: '§1.3 Πρώτοι και σύνθετοι αριθμοί',
  params: [{ k: 's', n: 'Πλευρά σπείρας', min: 7, max: 25, step: 2, v: 15, u: '' }],
  build(g, P) {
    const S = P.s, p = Math.min(2.4, 52 / S); base(g, S * p + 6, S * p + 6);
    let x = 0, z = 0, dx = 1, dz = 0, len = 1, cnt = 0, turn = 0;
    for (let n = 1; n <= S * S; n++) {
      const pr = isPrimeN(n), h = pr ? 4 : 0.5;
      box(g, p * 0.86, h, p * 0.86, pr ? COL.blue : '#C9D0D6', V(x * p, 1 + h / 2, z * p));
      if (n === 1) label(g, '1', V(0, 7.5, 0), COL.dark, 1.8);
      x += dx; z += dz; cnt++;
      if (cnt === len) { cnt = 0; [dx, dz] = [-dz, dx]; turn++; if (turn % 2 === 0) len++; }
    }
  },
  info(P) { let c = 0; for (let n = 1; n <= P.s * P.s; n++) if (isPrimeN(n)) c++;
    return [[[`Οι αριθμοί από 1 έως ${P.s * P.s} γράφονται σε σπείρα.`, UI.ink]],
      [[`Πρώτοι αριθμοί: ${c}`, UI.blue]], [['Οι ψηλοί μπλε κύβοι είναι οι πρώτοι.', UI.dim]]]; }
},
{ // 2
  title: 'Τα κενά ανάμεσα στους πρώτους', para: '§1.3 Πρώτοι και σύνθετοι αριθμοί',
  params: [{ k: 'm', n: 'Πλήθος πρώτων', min: 5, max: 40, step: 1, v: 15, u: '' }],
  build(g, P) {
    base(g, 62, 22);
    const L = primesList(P.m), w = Math.min(4.2, 56 / P.m), x0 = -(P.m - 1) * w / 2;
    for (let i = 0; i < P.m; i++) {
      const gap = L[i + 1] - L[i], h = gap * 2.2;
      box(g, w * 0.8, h, w * 0.8, gap === 2 ? COL.red : COL.blue, V(x0 + i * w, 1 + h / 2, 0));
      if (P.m <= 24) { label(g, String(L[i]), V(x0 + i * w, 0.2, 5), COL.dark, 1.5); label(g, String(gap), V(x0 + i * w, 1 + h + 1.8, 0), gap === 2 ? COL.red : COL.blue, 1.6); }
    }
  },
  info(P) { const L = primesList(P.m); let tw = 0, mx = 0; for (let i = 0; i < P.m; i++) { const g = L[i + 1] - L[i]; if (g === 2) tw++; mx = Math.max(mx, g); }
    return [[[`Οι πρώτοι ${P.m} πρώτοι αριθμοί φτάνουν μέχρι τον ${L[P.m - 1]}.`, UI.ink]],
      [[`Κάθε ράβδος: η διαφορά από τον επόμενο πρώτο.`, UI.blue]],
      [[`Διαφορά 2 (δίδυμοι πρώτοι): ${tw}`, UI.red], ['   ', UI.ink], [`Μεγαλύτερη διαφορά: ${mx}`, UI.purple]]]; }
},
{ // 3
  title: 'Πλήθος διαιρετών', para: '§1.3 Πρώτοι και σύνθετοι αριθμοί',
  params: [{ k: 'N', n: 'Μέχρι τον αριθμό N', min: 20, max: 100, step: 1, v: 60, u: '' }],
  build(g, P) {
    base(g, 62, 22);
    const w = 56 / P.N, x0 = -28 + w / 2;
    for (let n = 1; n <= P.N; n++) {
      const d = nDiv(n), h = d * 1.6, pr = d === 2;
      box(g, w * 0.8, h, w * 0.8 * 3, pr ? COL.orange : COL.blue, V(x0 + (n - 1) * w, 1 + h / 2, 0));
      if (n % 10 === 0) label(g, String(n), V(x0 + (n - 1) * w, 0.2, 5.5), COL.dark, 1.6);
    }
  },
  info(P) { let pr = 0, mx = 0, mn = 1; for (let n = 1; n <= P.N; n++) { const d = nDiv(n); if (d === 2) pr++; if (d > mx) { mx = d; mn = n; } }
    return [[['Οι πρώτοι αριθμοί έχουν ακριβώς 2 διαιρέτες.', UI.orange]],
      [[`Πρώτοι μέχρι τον ${P.N}: ${pr}`, UI.orange]],
      [[`Περισσότεροι διαιρέτες: ο ${mn} με ${mx}`, UI.blue]]]; }
},
{ // 4
  title: 'Δυαδικά ψηφία και βάρη', para: '§1.5 Δυαδικό σύστημα αρίθμησης',
  params: [{ k: 'N', n: 'Αριθμός N', min: 0, max: 255, step: 1, v: 181, u: '' }],
  build(g, P) {
    base(g, 62, 24);
    for (let i = 0; i < 8; i++) {
      const b = (P.N >> (7 - i)) & 1, wgt = 1 << (7 - i), h = 1.5 + wgt / 128 * 22, x = -24.5 + i * 7;
      box(g, 5, h, 5, b ? COL.orange : '#B8C2CC', V(x, 1 + h / 2, 0));
      label(g, String(b), V(x, 1 + h + 2.2, 0), b ? COL.orange : COL.grey, 2.6);
      label(g, String(wgt), V(x, 0.2, 6), COL.blue, 1.9);
    }
    label(g, `${bits(P.N, 8)}  =  ${P.N}`, V(0, 33, 0), COL.purple, 3);
  },
  info(P) { const w = []; for (let i = 7; i >= 0; i--) if ((P.N >> i) & 1) w.push(1 << i);
    return [[[`Δυαδική γραφή: ${bits(P.N, 8)}`, UI.orange]],
      [[`Το ύψος κάθε ράβδου είναι το βάρος της θέσης του.`, UI.ink]],
      [[w.length ? `${P.N} = ${w.join(' + ')}` : 'N = 0: κανένα βάρος', UI.purple]]]; }
},
{ // 5
  title: 'Το δυαδικό δέντρο', para: '§1.5 Δυαδικό σύστημα αρίθμησης',
  params: [{ k: 'n', n: 'Πλήθος ψηφίων n', min: 1, max: 5, step: 1, v: 3, u: '' }, { k: 'm', n: 'Αριθμός m', min: 0, max: 31, step: 1, v: 5, u: '' }],
  build(g, P) {
    base(g, 62, 14);
    const n = P.n, m = P.m % (1 << n), pos = (l, i) => V(-27 + (i + 0.5) / (1 << l) * 54, 30 - l * 5.2, 0);
    for (let l = 0; l < n; l++) for (let i = 0; i < (1 << l); i++) for (const c of [0, 1]) {
      const j = 2 * i + c, on = (m >> (n - 1 - l)) === j;
      rod(g, pos(l, i), pos(l + 1, j), on ? COL.orange : '#9AA5B1', on ? 0.45 : 0.22);
      if (n <= 4) label(g, String(c), pos(l, i).lerp(pos(l + 1, j), 0.5).add(V(c ? 0.9 : -0.9, 0, 0.5)), on ? COL.orange : COL.grey, 1.5);
    }
    for (let l = 0; l <= n; l++) for (let i = 0; i < (1 << l); i++) { const on = (m >> (n - l)) === i; ball(g, pos(l, i), on ? COL.orange : COL.blue, on ? 0.9 : 0.55); }
    for (let i = 0; i < (1 << n); i++) label(g, String(i), pos(n, i).add(V(0, -2.6, 0)), i === m ? COL.orange : COL.dark, n === 5 ? 1.4 : 1.8);
  },
  info(P) { const n = P.n, m = P.m % (1 << n);
    return [[[`Με ${n} ψηφία υπάρχουν ${1 << n} αριθμοί: από 0 έως ${(1 << n) - 1}.`, UI.ink]],
      [[`Αριστερά γράφουμε 0, δεξιά 1.`, UI.dim]],
      [[`Ο ${m} έχει δυαδική γραφή ${bits(m, n)}.`, UI.orange]]]; }
},
{ // 6
  title: 'Το δυαδικό ρολόι', para: '§1.5 Δυαδικό σύστημα αρίθμησης',
  params: [{ k: 'h', n: 'Ώρα', min: 0, max: 23, step: 1, v: 14, u: '' }, { k: 'mi', n: 'Λεπτά', min: 0, max: 59, step: 1, v: 35, u: '' }],
  build(g, P) {
    base(g, 62, 26);
    const row = (val, nb, z, color) => { for (let i = 0; i < nb; i++) { const b = (val >> (nb - 1 - i)) & 1, x = -22.5 + (i + 6 - nb) * 9;
      const r = b ? 3.4 : 1.8; ball(g, V(x, 1 + r + 1.5, z), b ? color : '#B8C2CC', r);
      label(g, String(1 << (nb - 1 - i)), V(x, 14, z), COL.grey, 1.8); } };
    row(P.h, 5, -6, COL.blue); row(P.mi, 6, 7, COL.green);
    label(g, 'Ώρα', V(28, 6, -6), COL.blue, 2.4, { ax: 0 }); label(g, 'Λεπτά', V(28, 6, 7), COL.green, 2.4, { ax: 0 });
    label(g, `${String(P.h).padStart(2, '0')}:${String(P.mi).padStart(2, '0')}`, V(0, 24, 0), COL.purple, 3.4);
  },
  info(P) { return [[[`Ώρα ${P.h} = ${bits(P.h, 5)} στο δυαδικό`, UI.blue]], [[`Λεπτά ${P.mi} = ${bits(P.mi, 6)} στο δυαδικό`, UI.green]],
    [['Μεγάλη σφαίρα: το ψηφίο είναι 1.', UI.dim]]]; }
},
{ // 7
  title: 'Διπλασιασμός και δυνάμεις του 2', para: '§1.5 Δυαδικό σύστημα αρίθμησης',
  params: [{ k: 'n', n: 'Εκθέτης n', min: 1, max: 8, step: 1, v: 5, u: '' }],
  build(g, P) {
    base(g, 62, 18);
    const n = P.n, c = 28 / (1 << (n + 1)), w = Math.min(5, 40 / (n + 2));
    const x = (i) => -26 + i * (52 / (n + 2));
    for (let i = 0; i <= n; i++) { const h = (1 << i) * c + 0.4; box(g, w, h, w, COL.blue, V(x(i), 1 + h / 2, 0)); label(g, String(1 << i), V(x(i), 0.2, 6), COL.blue, 1.9); }
    const sh = ((1 << (n + 1)) - 1) * c, nh = (1 << (n + 1)) * c;
    box(g, w, sh, w, COL.purple, V(x(n + 1), 1 + sh / 2, 0)); box(g, w, nh, w, COL.red, V(x(n + 2), 1 + nh / 2, 0), { opacity: 0.3 });
    label(g, String((1 << (n + 1)) - 1), V(x(n + 1), 0.2, 6), COL.purple, 1.9); label(g, String(1 << (n + 1)), V(x(n + 2), 0.2, 6), COL.red, 1.9);
  },
  info(P) { const n = P.n, t = []; for (let i = 0; i <= n; i++) t.push(1 << i);
    return [[[`Κάθε ράβδος είναι διπλάσια από την προηγούμενη.`, UI.ink]],
      [[`${t.join(' + ')} = ${(1 << (n + 1)) - 1}`, UI.purple]],
      [[`Το άθροισμα είναι κατά 1 μικρότερο από το επόμενο βάρος ${1 << (n + 1)}.`, UI.red]]]; }
}
];
