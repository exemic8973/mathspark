'use strict';
/* ================= Utilities ================= */
function rint(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[rint(0, arr.length - 1)]; }
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; }
function lcm(a, b) { return a * b / gcd(a, b); }
function frac(n, d) { const g = gcd(n, d); return { n: n / g, d: d / g }; }
function sameFrac(x, y) { return x.n * y.d === y.n * x.d; }
function fmtF(x) { return x.n + '/' + x.d; }

const TOPICS = [];
function topic(t) { TOPICS.push(t); }

/* ================= GRADE 4 ================= */

topic({
  id: 'rounding', grade: 4, name: 'Rounding Numbers', icon: '🎯', color: '#0e9e9e',
  blurb: 'Round to the nearest 10, 100 or 1,000 using a number line.',
  concept: {
    title: 'How Rounding Works',
    body: [
      'Rounding means finding the <b>nearest</b> ten, hundred or thousand. Picture a number line: is our number closer to the smaller multiple or the bigger one?',
      'The shortcut: look at the digit <b>right next door</b> (one place to the right). If it is <b>5 or more</b>, round UP. If it is <b>4 or less</b>, round DOWN.'
    ],
    bullets: [
      'Rounding to tens → check the ones digit.',
      'Rounding to hundreds → check the tens digit.',
      '5 or more ⇒ go UP.  4 or less ⇒ stay LOW.'
    ],
    demo: {
      prompt: 'Round 237 to the nearest 10',
      explain: '237 sits between 230 and 240. The ones digit is 7, and 7 ≥ 5, so we round UP to 240.',
      build: () => V.numLine({ min: 225, max: 245, marks: [230, 240], pointer: 237, distances: [{ from: 237, to: 230, label: '7 away' }, { from: 237, to: 240, label: '3 away' }], title: '237 is closer to 240' })
    }
  },
  gen(level) {
    const places = level === 1 ? [10, 100] : level === 2 ? [10, 100, 1000] : [100, 1000, 10000];
    const place = pick(places);
    const n = place * rint(1, 9) + rint(1, place - 1);
    const lower = Math.floor(n / place) * place;
    const upper = lower + place;
    const up = (n - lower) >= place / 2;
    const ans = up ? upper : lower;
    const placeName = place === 10 ? 'tens' : place === 100 ? 'hundreds' : place === 1000 ? 'thousands' : 'ten-thousands';
    const checkName = place === 10 ? 'ones' : place === 100 ? 'tens' : 'hundreds';
    const checkVal = place === 10 ? n % 10 : Math.floor(n / 10) % 10;
    const targetDigit = place === 10 ? Math.floor(n / 10) % 10 : place === 100 ? Math.floor(n / 100) % 10 : Math.floor(n / 1000) % 10;
    return {
      promptHTML: `Round <b>${n.toLocaleString()}</b> to the nearest <b>${place.toLocaleString()}</b>.`,
      inputs: [{ type: 'number', key: 'v', label: 'Your answer' }],
      answer: { v: ans },
      steps: [
        { title: `Step 1 — Find the ${placeName} place`, html: `In <b>${n.toLocaleString()}</b>, the digit in the ${placeName} place is <b>${targetDigit}</b>. Underline it — this is the digit that may change.` },
        { title: 'Step 2 — Look at the digit to its right', html: `The ${checkName} digit is <b>${checkVal}</b>. This digit decides everything.` },
        {
          title: 'Step 3 — 5 or more? Round up. 4 or less? Stay low.',
          html: `${checkVal} is ${checkVal >= 5 ? '<b>5 or more</b> ⇒ round <b>UP</b> to ' + upper.toLocaleString() : '<b>4 or less</b> ⇒ round <b>DOWN</b> to ' + lower.toLocaleString()}.`,
          viz: V.numLine({ min: lower - place, max: upper + place, marks: [lower, upper], pointer: n, distances: [{ from: n, to: lower, label: `${n - lower} away` }, { from: n, to: upper, label: `${upper - n} away` }], title: `Where is ${n.toLocaleString()}?` })
        },
        { title: 'Step 4 — Write the answer', html: `Replace every digit to the right with zeros: <b>${n.toLocaleString()} ≈ ${ans.toLocaleString()}</b> (nearest ${place.toLocaleString()}).` }
      ],
      explain: 'Only the digit in the rounding place can change, and the digit immediately to its right decides whether it rounds up or stays.'
    };
  },
  concepts: [
    { q: 'When rounding 462 to the nearest TEN, which digit do you look at to decide?', options: ['The ones digit (2)', 'The tens digit (6)', 'The hundreds digit (4)'], a: 0, why: 'You keep the tens place and look ONE digit to the right — the ones digit. 2 < 5, so 462 rounds down to 460.' },
    { q: 'Round 350 to the nearest hundred. What happens?', options: ['Round down to 300', 'Round UP to 400 — 5 always rounds up', 'It stays 350'], a: 1, why: 'When the deciding digit is exactly 5, the rule says round UP. So 350 → 400.' }
  ]
});

topic({
  id: 'multiplication', grade: 4, name: 'Multiplication: Area Model', icon: '✖️', color: '#f4745c',
  blurb: 'Multiply bigger numbers by splitting them into place-value pieces.',
  concept: {
    title: 'The Area Model',
    body: [
      'Multiplying big numbers is easier when you <b>split</b> them into place-value pieces (tens and ones), multiply each piece, and add the results up. These are called <b>partial products</b>.',
      'The area model draws this as a rectangle cut into smaller rectangles — each small rectangle is one partial product.'
    ],
    bullets: [
      'Split each number into tens + ones (like 47 → 40 + 7).',
      'Multiply every piece: 40×20, 40×7, 7×20, 7×7…',
      'Add all the partial products to get the answer.'
    ],
    demo: {
      prompt: '47 × 23 using the area model',
      explain: 'Split 47 into 40 + 7 and 23 into 20 + 3. Multiply each pair: 800 + 120 + 140 + 21 = 1,081.',
      build: () => V.areaModel([40, 7], [20, 3], '47 × 23')
    }
  },
  gen(level) {
    let a, b;
    if (level === 1) { a = rint(12, 99); b = rint(2, 9); }
    else if (level === 2) { a = rint(11, 99); b = rint(11, 99); }
    else { a = rint(101, 899); b = rint(11, 99); }
    const partsOf = (x) => {
      const p = [];
      if (x >= 100) { const h = Math.floor(x / 100) * 100; if (h) p.push(h); x %= 100; }
      if (x >= 10) { const t = Math.floor(x / 10) * 10; if (t) p.push(t); x %= 10; }
      if (x) p.push(x);
      return p;
    };
    const aParts = partsOf(a);
    const bParts = level === 1 ? [b] : partsOf(b);
    const prods = [];
    aParts.forEach(pa => bParts.forEach(pb => prods.push(`${pa} × ${pb} = ${pa * pb}`)));
    const sum = prods.reduce((s, t) => s + (a * b), 0) && a * b;
    return {
      promptHTML: `Multiply: <b>${a} × ${b}</b> = ?`,
      inputs: [{ type: 'number', key: 'v', label: 'Your answer' }],
      answer: { v: a * b },
      steps: [
        { title: 'Step 1 — Split into place-value parts', html: `<b>${a}</b> = ${aParts.join(' + ')}${level > 1 ? ` &nbsp;and&nbsp; <b>${b}</b> = ${bParts.join(' + ')}` : ` &nbsp;(${b} stays as it is)`}.` },
        { title: 'Step 2 — Multiply every pair (partial products)', html: prods.join(';&nbsp; ') + '.' },
        { title: 'Step 3 — Add the partial products', html: `${aParts.map(pa => bParts.map(pb => pa * pb)).flat().join(' + ')} = <b>${a * b}</b>.`, viz: V.areaModel(aParts, bParts, `${a} × ${b}`) },
        { title: 'Answer', html: `<b>${a} × ${b} = ${a * b}</b>` }
      ],
      explain: 'The area model works because (tens + ones) × (tens + ones) expands into four (or fewer) smaller multiplications that are easy to add.'
    };
  },
  concepts: [
    { q: 'In the area model for 34 × 25, what two numbers do we split 34 into?', options: ['30 and 4', '3 and 4', '300 and 4'], a: 0, why: 'We split into place-value parts: 34 = 30 + 4. Then multiply 30×25 and 4×25 and add.' },
    { q: 'Why does the area model give the right answer?', options: ['Because it uses estimation', 'Because multiplying each part and adding counts every pair exactly once (distributive property)', 'Because calculators check it'], a: 1, why: 'It is the distributive property: (30+4)×25 = 30×25 + 4×25. Every piece gets multiplied exactly once.' }
  ]
});

topic({
  id: 'division', grade: 4, name: 'Division & Remainders', icon: '➗', color: '#7a68f0',
  blurb: 'Divide with long division and understand what a remainder means.',
  concept: {
    title: 'Long Division',
    body: [
      'Division asks: <b>how many times does the divisor fit into the dividend?</b> Long division does it one digit at a time: <b>divide, multiply, subtract, bring down</b> — repeat until every digit is used.',
      'If something is left over at the end that is smaller than the divisor, that leftover is the <b>remainder</b>.'
    ],
    bullets: [
      'D-M-S-B: Divide → Multiply → Subtract → Bring down.',
      'Remainder must always be SMALLER than the divisor.',
      'Check your work: divisor × quotient + remainder = dividend.'
    ],
    demo: {
      prompt: '96 ÷ 4',
      explain: '4 goes into 9 two times (2×4=8). 9−8=1, bring down the 6 → 16. 4 goes into 16 four times. Answer: 24, no remainder.',
      build: () => V.longDivisionHTML(96, 4, 24)
    }
  },
  gen(level) {
    let d, q, r;
    if (level === 1) { d = rint(2, 9); q = rint(11, 99); r = 0; }
    else if (level === 2) { d = rint(3, 9); q = rint(11, 99); r = rint(1, d - 1); }
    else { d = rint(4, 9); q = rint(100, 899); r = rint(1, d - 1); }
    const n = d * q + r;
    // simulate long division
    const s = String(n);
    let cur = 0; const sim = [];
    for (let i = 0; i < s.length; i++) {
      cur = cur * 10 + Number(s[i]);
      const digit = Math.floor(cur / d);
      sim.push({ cur, digit, prod: digit * d, rem: cur - digit * d });
      cur = cur - digit * d;
    }
    const realSteps = sim.filter(st => st.cur > 0 || st.digit > 0);
    const steps = [{ title: 'Step 1 — Set up the problem', html: `Divide <b>${n}</b> by <b>${d}</b>. Set up long division:`, viz: V.longDivisionHTML(n, d, q) }];
    realSteps.forEach((st, i) => {
      steps.push({
        title: `Step ${i + 2} — Divide, multiply, subtract${i < realSteps.length - 1 ? ', bring down' : ''}`,
        html: `${d} goes into <b>${st.cur}</b> <b>${st.digit}</b> time(s). ${st.digit} × ${d} = ${st.prod}. ${st.cur} − ${st.prod} = <b>${st.rem}</b>.${i < realSteps.length - 1 ? ' Bring down the next digit.' : ''}`
      });
    });
    steps.push({
      title: 'Step — Read the answer & check',
      html: `Quotient = <b>${q}</b>, remainder = <b>${r}</b>. Check: ${d} × ${q} + ${r} = ${d * q + r} = ${n}. ✓${r ? ` The remainder ${r} is smaller than ${d}, so the division is done.` : ' Nothing is left over — it divides evenly.'}`
    });
    const inputs = r === 0 && level === 1
      ? [{ type: 'number', key: 'v', label: 'Quotient' }]
      : [{ type: 'number', key: 'q', label: 'Quotient' }, { type: 'number', key: 'r', label: 'Remainder' }];
    return {
      promptHTML: r === 0
        ? `Divide: <b>${n} ÷ ${d}</b> = ?`
        : `Divide: <b>${n} ÷ ${d}</b>. Find the quotient <b>and</b> the remainder.`,
      inputs,
      answer: r === 0 && level === 1 ? { v: q } : { q, r },
      steps,
      explain: 'Long division repeats divide → multiply → subtract → bring down. When the leftover is smaller than the divisor and no digits remain, you are done.'
    };
  },
  concepts: [
    { q: 'In 47 ÷ 5 = 9 remainder 2, why must the remainder be smaller than 5?', options: ['Because the teacher said so', 'If 5 or more were left over, 5 could fit one more time — so division would not be finished', 'Remainders are always smaller than 10'], a: 1, why: 'A leftover of 5 or more means the divisor fits at least once more, so we would keep dividing.' },
    { q: 'Which check proves 84 ÷ 6 = 14 is correct?', options: ['6 × 14 = 84', '84 + 6 = 90', '14 − 6 = 8'], a: 0, why: 'Division and multiplication are opposites: divisor × quotient (+ remainder) must give back the dividend. 6 × 14 = 84 ✓' }
  ]
});

/* ================= GRADE 5 ================= */

topic({
  id: 'fraction-equivalent', grade: 5, name: 'Equivalent & Comparing Fractions', icon: '🟰', color: '#31b06d',
  blurb: 'Make equivalent fractions, fill in the blank, and compare sizes.',
  concept: {
    title: 'Equivalent Fractions',
    body: [
      'Equivalent fractions look different but name the <b>same amount</b>. Multiplying (or dividing) the top AND bottom by the same number gives an equivalent fraction.',
      'To compare fractions with different denominators, rewrite them with a <b>common denominator</b> first — then the bigger numerator wins.'
    ],
    bullets: [
      'Multiply top and bottom by the same number ⇒ same value.',
      '2/3 = 4/6 = 8/12 — same amount, different names.',
      'To compare: find a common denominator, then compare numerators.'
    ],
    demo: {
      prompt: 'Is 3/4 bigger than 5/8?',
      explain: 'Rewrite 3/4 as 6/8. Now compare: 6/8 > 5/8, so 3/4 is bigger.',
      build: () => V.fracBarsCompare([
        { label: '3/4 →', bars: [{ n: 3, d: 4, color: '#31b06d' }] },
        { label: 'as 6/8 →', bars: [{ n: 6, d: 8, color: '#31b06d' }], caption: 'same amount, new name' },
        { label: '5/8 →', bars: [{ n: 5, d: 8, color: '#f4745c' }] }
      ])
    }
  },
  gen(level) {
    if (level === 1) {
      const b = rint(2, 9), a = rint(1, b - 1), k = rint(2, 9);
      return {
        promptHTML: `Find the missing numerator:&nbsp; <b>${a}/${b} = ?/${b * k}</b>`,
        inputs: [{ type: 'number', key: 'v', label: 'Missing numerator' }],
        answer: { v: a * k },
        steps: [
          { title: 'Step 1 — How did the denominator grow?', html: `The bottom went from ${b} to ${b * k}. That is ${b} × ${k} = ${b * k}, so it was multiplied by <b>${k}</b>.` },
          { title: 'Step 2 — Do the same to the top', html: `Equivalent fractions multiply top AND bottom by the same number: ${a} × ${k} = <b>${a * k}</b>.` },
          { title: 'Step 3 — Check with a picture', html: 'Both bars below shade the same amount of the whole:', viz: V.fracBarsCompare([{ label: `${a}/${b} =`, bars: [{ n: a, d: b, color: '#31b06d' }] }, { label: `${a * k}/${b * k} =`, bars: [{ n: a * k, d: b * k, color: '#31b06d' }], caption: 'same shaded amount' }]) },
          { title: 'Answer', html: `<b>${a}/${b} = ${a * k}/${b * k}</b>` }
        ],
        explain: 'Whatever you multiply the denominator by, multiply the numerator by the same number — the fraction keeps the same value.'
      };
    }
    if (level === 2) {
      let b = rint(2, 9), a = rint(1, b - 1), d = rint(2, 9), c = rint(1, d - 1);
      let guard = 0;
      while ((a * d === c * b) && guard++ < 20) { c = rint(1, d - 1); }
      if (a * d === c * b) { c = c === 1 ? 2 : 1; }
      const L = lcm(b, d);
      const na = a * (L / b), nb = c * (L / d);
      const eq = na === nb;
      const ansIdx = eq ? 2 : (na > nb ? 0 : 1);
      const options = [`${a}/${b}`, `${c}/${d}`, 'They are equal'];
      return {
        promptHTML: `Which is larger: <b>${a}/${b}</b> or <b>${c}/${d}</b>?`,
        inputs: [{ type: 'choice', key: 'c', label: 'Pick one', options }],
        answer: { c: ansIdx },
        steps: [
          { title: 'Step 1 — Find a common denominator', html: `LCM of ${b} and ${d} is <b>${L}</b>.` },
          { title: 'Step 2 — Rewrite both fractions', html: `${a}/${b} = <b>${na}/${L}</b>&nbsp;&nbsp;and&nbsp;&nbsp;${c}/${d} = <b>${nb}/${L}</b>.`, viz: V.fracBarsCompare([{ label: `${a}/${b} →`, bars: [{ n: na, d: L, color: '#31b06d' }] }, { label: `${c}/${d} →`, bars: [{ n: nb, d: L, color: '#f4745c' }] }]) },
          { title: 'Step 3 — Compare the numerators', html: eq ? `${na} = ${nb}, so the fractions are <b>equal</b>.` : `${na} ${na > nb ? '>' : '<'} ${nb}, so <b>${na > nb ? a + '/' + b : c + '/' + d}</b> is larger.` },
          { title: 'Answer', html: eq ? `<b>${a}/${b} = ${c}/${d}</b>` : `<b>${na > nb ? a + '/' + b + ' > ' + c + '/' + d : c + '/' + d + ' > ' + a + '/' + b}</b>` }
        ],
        explain: 'You can only compare fractions fairly once they are cut into the same-sized pieces (same denominator).'
      };
    }
    // level 3: simplest form
    const d0 = rint(3, 12), a0 = rint(1, d0 - 1);
    const g = gcd(a0, d0);
    const mult = g > 1 ? g : rint(2, 4);
    const A = a0 * (g > 1 ? 1 : mult), D = d0 * (g > 1 ? 1 : mult);
    const base = g > 1 ? { n: a0 / g, d: d0 / g } : frac(a0 * mult, d0 * mult);
    const shown = g > 1 ? { n: a0, d: d0 } : { n: a0 * mult, d: d0 * mult };
    return {
      promptHTML: `Write <b>${shown.n}/${shown.d}</b> in simplest form.`,
      inputs: [{ type: 'fraction', key: 'f', label: 'Simplest form' }],
      answer: { f: base },
      steps: [
        { title: 'Step 1 — Find the greatest common factor', html: `Factors of ${shown.n}: 1${a0 > 1 ? ', …' : ''}. Factors of ${shown.d}: 1${d0 > 1 ? ', …' : ''}. The GCF is <b>${gcd(shown.n, shown.d)}</b>.` },
        { title: 'Step 2 — Divide top and bottom by the GCF', html: `${shown.n} ÷ ${gcd(shown.n, shown.d)} = <b>${base.n}</b>,&nbsp; ${shown.d} ÷ ${gcd(shown.n, shown.d)} = <b>${base.d}</b>.`, viz: V.fracBarsCompare([{ label: `${shown.n}/${shown.d} =`, bars: [{ n: base.n, d: base.d, color: '#31b06d' }] }, { label: `simplest:`, bars: [{ n: base.n, d: base.d, color: '#0e9e9e' }], caption: 'dividing top and bottom by the GCF keeps the same amount' }]) },
        { title: 'Answer', html: `<b>${shown.n}/${shown.d} = ${base.n}/${base.d}</b>` }
      ],
      explain: 'A fraction is in simplest form when the top and bottom share no common factor except 1.'
    };
  },
  concepts: [
    { q: 'Why is 2/3 equal to 6/9?', options: ['Because 6 is bigger than 2', 'Because top and bottom were both multiplied by 3 — the same amount is just cut into more pieces', 'Because 9 − 3 = 6'], a: 1, why: '2×3=6 and 3×3=9. Multiplying top and bottom by the same number changes the name, not the amount.' },
    { q: 'Which fraction is larger: 5/6 or 7/8?', options: ['5/6', '7/8', 'Equal'], a: 1, why: 'Common denominator 24: 5/6 = 20/24 and 7/8 = 21/24. 21 > 20, so 7/8 is larger.' }
  ]
});

topic({
  id: 'fraction-ops', grade: 5, name: 'Adding & Subtracting Fractions', icon: '➕', color: '#f5a623',
  blurb: 'Add and subtract fractions — same denominators first, then different ones.',
  concept: {
    title: 'Adding & Subtracting Fractions',
    body: [
      'Fractions can only be added or subtracted directly when they have the <b>same denominator</b> (same-sized pieces). Then you just add or subtract the top numbers.',
      'When denominators differ, first rewrite each fraction with a <b>common denominator</b> (usually the least common multiple), then add or subtract the numerators.'
    ],
    bullets: [
      'Same denominator ⇒ add/subtract the numerators only.',
      'Different denominators ⇒ find the LCD first.',
      'Always simplify your final answer.'
    ],
    demo: {
      prompt: '1/4 + 2/4',
      explain: 'Same denominator: add the tops. 1 + 2 = 3, so the answer is 3/4.',
      build: () => V.fracBarsCompare([{ label: '1/4 +', bars: [{ n: 1, d: 4, color: '#31b06d' }] }, { label: '2/4 +', bars: [{ n: 2, d: 4, color: '#f5a623' }] }, { label: '= 3/4', bars: [{ n: 3, d: 4, color: '#0e9e9e' }] }])
    }
  },
  gen(level) {
    if (level === 1) {
      const d = rint(3, 10);
      const sub = Math.random() < 0.4;
      let a, b;
      if (sub) { a = rint(2, d - 1); b = rint(1, a - 1); }
      else { a = rint(1, d - 2); b = rint(1, d - a); }
      const res = sub ? { n: a - b, d } : { n: a + b, d };
      const red = frac(res.n, res.d);
      return {
        promptHTML: `<b>${a}/${d} ${sub ? '−' : '+'} ${b}/${d}</b> = ?`,
        inputs: [{ type: 'fraction', key: 'f', label: 'Answer (any equivalent form is OK)' }],
        answer: { f: res },
        steps: [
          { title: 'Step 1 — Check the denominators', html: `Both fractions are cut into <b>${d}</b> pieces — the same size. Great, no rewriting needed.` },
          { title: `Step 2 — ${sub ? 'Subtract' : 'Add'} the numerators`, html: `${a} ${sub ? '−' : '+'} ${b} = <b>${res.n}</b>. The denominator stays ${d}.` },
          { title: 'Step 3 — See it / simplify', html: red.n !== res.n ? `Simplify: ${fmtF(res)} = <b>${fmtF(red)}</b> (divide top and bottom by ${gcd(res.n, res.d)}).` : `${fmtF(res)} is already in simplest form.`, viz: V.fracBarsCompare([{ label: `${a}/${d} ${sub ? '−' : '+'} ${b}/${d} =`, bars: [{ n: res.n, d, color: '#0e9e9e' }] }]) },
          { title: 'Answer', html: `<b>${fmtF(res)}</b>${red.n !== res.n ? ` = <b>${fmtF(red)}</b>` : ''}` }
        ],
        explain: 'With the same denominator, the pieces are already the same size — only count them (numerators).'
      };
    }
    if (level === 2) {
      let b = rint(2, 9), d = rint(2, 9);
      let guard = 0;
      while (b === d && guard++ < 20) d = rint(2, 9);
      let a = rint(1, b - 1), c = rint(1, d - 1);
      const sub = Math.random() < 0.4;
      const L = lcm(b, d);
      let na = a * (L / b), nc = c * (L / d);
      if (sub && nc > na) { // keep the result non-negative
        const tb = b; b = d; d = tb;
        const ta = a; a = c; c = ta;
        na = a * (L / b); nc = c * (L / d);
      }
      const realN = sub ? na - nc : na + nc;
      const red = frac(realN, L);
      return {
        promptHTML: `<b>${a}/${b} ${sub ? '−' : '+'} ${c}/${d}</b> = ?`,
        inputs: [{ type: 'fraction', key: 'f', label: 'Answer' }],
        answer: { f: { n: realN, d: L } },
        steps: [
          { title: 'Step 1 — Find the LCD', html: `Denominators ${b} and ${d} are different. Least common multiple of ${b} and ${d} is <b>${L}</b>.` },
          { title: 'Step 2 — Rewrite both fractions', html: `${a}/${b} = <b>${na}/${L}</b>&nbsp;&nbsp;and&nbsp;&nbsp;${c}/${d} = <b>${nc}/${L}</b>.`, viz: V.fracBarsCompare([{ label: `${a}/${b} →`, bars: [{ n: na, d: L, color: '#31b06d' }] }, { label: `${c}/${d} →`, bars: [{ n: nc, d: L, color: '#f5a623' }] }]) },
          { title: 'Step 3 — Combine the numerators', html: `${na} ${sub ? '−' : '+'} ${nc} = <b>${realN}</b>, over ${L}: ${fmtF({ n: realN, d: L })}.` },
          { title: 'Step 4 — Simplify', html: red.d === L ? 'Already in simplest form.' : `${fmtF({ n: realN, d: L })} = <b>${fmtF(red)}</b> (divide top and bottom by ${gcd(realN, L)}).` },
          { title: 'Answer', html: `<b>${fmtF(red)}</b>` }
        ],
        explain: 'Different denominators = different piece sizes. Convert to the LCD so all pieces match, then combine.'
      };
    }
    // level 3: subtract from one whole
    const d = rint(4, 12), a = rint(1, d - 2);
    const res = { n: d - a, d };
    return {
      promptHTML: `Mia has a pizza cut into <b>${d}</b> equal slices. She eats <b>${a}</b> slices. What fraction of the pizza is <b>left</b>?`,
      inputs: [{ type: 'fraction', key: 'f', label: 'Fraction left' }],
      answer: { f: res },
      steps: [
        { title: 'Step 1 — Write the whole as a fraction', html: `The whole pizza = ${d}/${d} (all ${d} slices).` },
        { title: 'Step 2 — Subtract what was eaten', html: `${d}/${d} − ${a}/${d} = <b>${d - a}/${d}</b>. Same denominator ⇒ subtract the tops: ${d} − ${a} = ${d - a}.`, viz: V.fracBarsCompare([{ label: `whole ${d}/${d} −`, bars: [{ n: a, d, color: '#f4745c' }] }, { label: `left =`, bars: [{ n: d - a, d, color: '#31b06d' }] }]) },
        { title: 'Answer', html: `<b>${d - a}/${d}</b> of the pizza is left.` }
      ],
      explain: 'A whole number can always be written as d/d. Subtracting removes shaded pieces from the same-sized whole.'
    };
  },
  concepts: [
    { q: 'Why can’t we add 1/2 + 1/3 by just adding the tops (2/5)?', options: ['The pieces are different sizes — we must first rewrite them with a common denominator', 'Because 5 is too small', 'You can, 2/5 is correct'], a: 0, why: '1/2 = 3/6 and 1/3 = 2/6, so 1/2 + 1/3 = 5/6 — not 2/5. Pieces must be the same size before counting.' },
    { q: 'What is 3/4 + 1/4?', options: ['4/8', '1 (the whole)', '4/16'], a: 1, why: '3 + 1 = 4 fourths = 4/4 = 1 whole. Keep the denominator, add the tops, then simplify.' }
  ]
});

topic({
  id: 'fraction-multiply', grade: 5, name: 'Multiplying Fractions', icon: '✖️', color: '#3aa0ff',
  blurb: 'Multiply fractions with an area model picture — times of a fraction makes it smaller.',
  concept: {
    title: 'Multiplying Fractions',
    body: [
      'Multiplying fractions is simpler than you think: multiply the <b>top numbers</b>, then the <b>bottom numbers</b>, then simplify.',
      'The area model shows WHY: "2/3 of 1/2" means taking 2/3 of a strip that is already half-shaded — the overlap is the answer.'
    ],
    bullets: [
      'Multiply numerators, multiply denominators: (a/b) × (c/d) = ac/bd.',
      'Simplify at the end (or cross-simplify first).',
      'A fraction × a fraction smaller than 1 makes the result SMALLER.'
    ],
    demo: {
      prompt: '1/2 × 1/2',
      explain: '1×1 = 1 on top, 2×2 = 4 on the bottom: the overlap is 1/4 of the whole.',
      build: () => V.fracMulViz(1, 2, 1, 2)
    }
  },
  gen(level) {
    if (level === 1) {
      const b = rint(2, 8), a = rint(1, b - 1), c = rint(2, 6);
      const res = { n: a * c, d: b };
      const red = frac(res.n, res.d);
      return {
        promptHTML: `<b>${a}/${b} × ${c}</b> = ?`,
        inputs: [{ type: 'fraction', key: 'f', label: 'Answer' }],
        answer: { f: res },
        steps: [
          { title: 'Step 1 — Write the whole number as a fraction', html: `${c} = ${c}/1.` },
          { title: 'Step 2 — Multiply tops, then bottoms', html: `${a} × ${c} = <b>${res.n}</b>,&nbsp; ${b} × 1 = <b>${res.d}</b> ⇒ ${fmtF(res)}.` },
          { title: 'Step 3 — Simplify', html: red.d === res.d ? 'Already simplest.' : `Divide top and bottom by ${gcd(res.n, res.d)}: <b>${fmtF(red)}</b>.${res.n > res.d ? ` That is ${Math.floor(red.n / red.d)} whole(s) and ${red.n % red.d}/${red.d} — a mixed number.` : ''}` },
          { title: 'Answer', html: `<b>${fmtF(red)}</b>` }
        ],
        explain: 'Multiplying a fraction by c copies it c times: a/b × c = (a×c)/b.'
      };
    }
    const b = rint(2, 7), a = rint(1, b - 1), d = rint(2, 7), c = rint(1, d - 1);
    const res = { n: a * c, d: b * d };
    const red = frac(res.n, res.d);
    const story = level === 3
      ? `A recipe needs <b>${a}/${b}</b> cup of oats for one batch. Mira makes <b>${c}/${d}</b> of the batch. How many cups does she use?`
      : `Multiply:`;
    return {
      promptHTML: level === 3 ? story : `<b>${a}/${b} × ${c}/${d}</b> = ?`,
      inputs: [{ type: 'fraction', key: 'f', label: 'Answer' }],
      answer: { f: res },
      steps: [
        { title: 'Step 1 — Set up: top × top, bottom × bottom', html: `Numerators: ${a} × ${c}. Denominators: ${b} × ${d}.`, viz: V.fracMulViz(a, b, c, d) },
        { title: 'Step 2 — Multiply', html: `${a} × ${c} = <b>${res.n}</b>,&nbsp; ${b} × ${d} = <b>${res.d}</b> ⇒ ${fmtF(res)}.` },
        { title: 'Step 3 — Simplify', html: red.d === res.d ? 'Already simplest.' : `GCF is ${gcd(res.n, res.d)}: <b>${fmtF(red)}</b>.` },
        { title: 'Answer', html: `<b>${fmtF(red)}</b>${level === 3 ? ' of a cup.' : ''}` }
      ],
      explain: 'The area model picture shows the overlap region — that overlap IS "of" means multiply.'
    };
  },
  concepts: [
    { q: 'What is 1/2 × 1/3?', options: ['2/5', '1/6', '1/5'], a: 1, why: 'Tops: 1×1=1. Bottoms: 2×3=6. Answer 1/6. Notice the result is SMALLER than both — multiplying by a fraction "takes part of" it.' },
    { q: 'Why is 1/2 × 3/4 smaller than 3/4?', options: ['Because we take only HALF of 3/4 — "of" means multiply', 'Because 1 is smaller than 3', 'It is not smaller'], a: 0, why: '1/2 × 3/4 asks for half of 3/4, which is less than all of 3/4. Multiplying by a number less than 1 shrinks it.' }
  ]
});

topic({
  id: 'decimals', grade: 5, name: 'Decimals: Add, Subtract, Multiply', icon: '🔟', color: '#7a68f0',
  blurb: 'Line up the decimal point, then compute — and know where the point goes.',
  concept: {
    title: 'Working with Decimals',
    body: [
      'For adding and subtracting decimals, the golden rule is: <b>line up the decimal points</b>. Then add or subtract column by column, exactly like whole numbers, and drop the decimal point straight down.',
      'For multiplying decimals, count the total decimal places in both factors — the answer must have that many decimal places.'
    ],
    bullets: [
      'Add/Subtract: stack the decimal points, then compute.',
      'Pad with zeros to make columns match: 3.4 = 3.40.',
      'Multiply: decimal places in answer = places in factor 1 + factor 2.'
    ],
    demo: {
      prompt: '3.4 + 12.56',
      explain: 'Write 3.4 as 3.40 so the decimal points line up, then add: 16.0 — wait, carefully: 3.40 + 12.56 = 15.96.',
      build: () => V.decimalAlign(3.4, 12.56, '+')
    }
  },
  gen(level) {
    if (level <= 2) {
      const sub = Math.random() < 0.45;
      let A, B; // integers in hundredths
      if (level === 1) {
        A = rint(11, 999); B = rint(11, 999);
      } else {
        const two = rint(105, 995); // exactly two decimal places
        const one = rint(11, 99);   // exactly one decimal place
        if (Math.random() < 0.5) { A = two; B = one * 10; } else { A = one * 10; B = two; }
      }
      if (sub && B > A) { const t = A; A = B; B = t; }
      const scale = 100;
      const a = A / scale, b = B / scale;
      const resInt = sub ? A - B : A + B;
      const res = resInt / scale;
      return {
        promptHTML: `<b>${a} ${sub ? '−' : '+'} ${b}</b> = ?`,
        inputs: [{ type: 'number', key: 'v', label: 'Your answer', tol: 0.0001 }],
        answer: { v: res },
        steps: [
          { title: 'Step 1 — Line up the decimal points', html: 'Stack the numbers so each decimal point is directly above the other. Add trailing zeros if needed:', html2: V.decimalAlign(a, b, sub ? '−' : '+') },
          { title: 'Step 2 — Compute column by column', html: `Treat them as whole numbers: ${A} ${sub ? '−' : '+'} ${B} = <b>${resInt}</b>.` },
          { title: 'Step 3 — Place the decimal point', html: `The answer keeps the same decimal places as the problem — the point goes two places from the right: <b>${Number(res.toFixed(2))}</b>.` },
          { title: 'Answer', html: `<b>${a} ${sub ? '−' : '+'} ${b} = ${Number(res.toFixed(2))}</b>` }
        ],
        explain: 'Aligning decimal points lines up tenths with tenths, ones with ones — then it is ordinary column arithmetic.'
      };
    }
    // level 3: decimal × whole number
    const dec = rint(1, 2);
    const scale = Math.pow(10, dec);
    let A = rint(11, 999);
    if (dec === 2 && A % 100 === 0) A += rint(1, 99);
    else if (dec === 1 && A % 10 === 0) A += rint(1, 9);
    const c = rint(2, 9);
    const resInt = A * c;
    const res = resInt / scale;
    const a = A / scale;
    return {
      promptHTML: `<b>${a} × ${c}</b> = ?`,
      inputs: [{ type: 'number', key: 'v', label: 'Your answer', tol: 0.0001 }],
      answer: { v: res },
      steps: [
        { title: 'Step 1 — Ignore the decimal point', html: `Multiply as whole numbers: ${A} × ${c} = <b>${resInt}</b>.` },
        { title: 'Step 2 — Count decimal places', html: `<b>${a}</b> has ${dec} decimal place(s); ${c} has 0. Total = <b>${dec}</b>.` },
        { title: 'Step 3 — Put the point back', html: `The answer needs ${dec} decimal place(s): <b>${Number(res.toFixed(dec))}</b>.` },
        { title: 'Answer', html: `<b>${a} × ${c} = ${Number(res.toFixed(dec))}</b>` }
      ],
      explain: 'Decimal places add up: 1 place × 1 place = 2 places in the product. Then the digits are ordinary multiplication.'
    };
  },
  concepts: [
    { q: 'Why must decimal points be lined up when adding decimals?', options: ['So tenths align with tenths and ones with ones', 'It looks prettier', 'So the answer is always bigger'], a: 0, why: 'Each column is a place value. If points are misaligned, you would add tenths to ones — like adding apples to oranges.' },
    { q: 'What is 0.3 × 0.4?', options: ['1.2', '0.12', '0.012'], a: 1, why: '3 × 4 = 12, and there are 2 decimal places total (1 + 1), so the answer is 0.12.' }
  ]
});