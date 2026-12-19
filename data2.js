'use strict';
/* ================= GRADE 6 ================= */

topic({
  id: 'order-ops', grade: 6, name: 'Order of Operations (PEMDAS)', icon: '🧮', color: '#f4745c',
  blurb: 'Know which operation to do first — and why the answer depends on it.',
  concept: {
    title: 'PEMDAS: The Order of Operations',
    body: [
      'Mathematicians agreed on one order so everyone gets the same answer: <b>P</b>arentheses, <b>E</b>xponents, <b>M</b>ultiply/<b>D</b>ivide (left to right), <b>A</b>dd/<b>S</b>ubtract (left to right).',
      'Multiplication and division are "stronger" than addition and subtraction — they get done first, even when they appear later in the expression.'
    ],
    bullets: [
      '1) Parentheses first.',
      '2) Multiply & divide, left to right.',
      '3) Add & subtract, left to right.',
      '2 + 3 × 4 = 14, NOT 20 — multiply before adding!'
    ],
    demo: {
      prompt: 'Evaluate 4 + 3 × 5',
      explain: 'Multiplication first: 3 × 5 = 15. Then 4 + 15 = 19. Adding first would wrongly give 35.',
      build: () => V.numLine({ min: 0, max: 40, marks: [19, 35], title: 'Order decides: 4 + 3 × 5 = 19, but (4 + 3) × 5 = 35', pointer: 19 })
    }
  },
  gen(level) {
    if (level === 1) {
      const a = rint(2, 20), b = rint(2, 9), c = rint(2, 9);
      const ans = a + b * c;
      return {
        promptHTML: `Evaluate: <b>${a} + ${b} × ${c}</b>`,
        inputs: [{ type: 'number', key: 'v', label: 'Your answer' }],
        answer: { v: ans },
        steps: [
          { title: 'Step 1 — Pick the order', html: 'No parentheses, no exponents. Multiply & divide beat add & subtract, so do <b>' + b + ' × ' + c + '</b> first.' },
          { title: 'Step 2 — Multiply', html: `${b} × ${c} = <b>${b * c}</b>. The expression becomes ${a} + ${b * c}.` },
          { title: 'Step 3 — Add', html: `${a} + ${b * c} = <b>${ans}</b>.` },
          { title: 'Wrong way (for contrast)', html: `If we added first: (${a} + ${b}) × ${c} = ${(a + b) * c} — a different answer! Order matters.` }
        ],
        explain: 'PEMDAS: multiplication before addition. The order changes the answer.'
      };
    }
    if (level === 2) {
      const e = rint(2, 9), q = rint(2, 12), d = e * q;
      const a = rint(5, 30), b = rint(2, 9), c = rint(2, 9);
      const expr = `${a} + ${b} × ${c} − ${d} ÷ ${e}`;
      const ans = a + b * c - q;
      return {
        promptHTML: `Evaluate: <b>${expr}</b>`,
        inputs: [{ type: 'number', key: 'v', label: 'Your answer' }],
        answer: { v: ans },
        steps: [
          { title: 'Step 1 — Do all multiplication & division first', html: `Two strong operations: <b>${b} × ${c} = ${b * c}</b> and <b>${d} ÷ ${e} = ${q}</b>.` },
          { title: 'Step 2 — Rewrite', html: `The expression becomes ${a} + ${b * c} − ${q}.` },
          { title: 'Step 3 — Add & subtract left to right', html: `${a} + ${b * c} = ${a + b * c}, then ${a + b * c} − ${q} = <b>${ans}</b>.` },
          { title: 'Answer', html: `<b>${expr} = ${ans}</b>` }
        ],
        explain: 'Handle every × and ÷ first (left to right), then every + and − (left to right).'
      };
    }
    // level 3: parentheses
    const a = rint(3, 15), b = rint(2, 12), c = rint(2, 9), d2 = rint(1, 20);
    const expr = `(${a} + ${b}) × ${c} − ${d2}`;
    const ans = (a + b) * c - d2;
    return {
      promptHTML: `Evaluate: <b>${expr}</b>`,
      inputs: [{ type: 'number', key: 'v', label: 'Your answer' }],
      answer: { v: ans },
      steps: [
        { title: 'Step 1 — Parentheses FIRST', html: `${a} + ${b} = <b>${a + b}</b>. The expression becomes ${a + b} × ${c} − ${d2}.` },
        { title: 'Step 2 — Multiply next', html: `${a + b} × ${c} = <b>${(a + b) * c}</b>.` },
        { title: 'Step 3 — Subtract last', html: `${(a + b) * c} − ${d2} = <b>${ans}</b>.` },
        { title: 'Answer', html: `<b>${expr} = ${ans}</b>` }
      ],
      explain: 'Parentheses override everything inside them — they are computed first, then the expression continues with PEMDAS.'
    };
  },
  concepts: [
    { q: 'What is 6 + 4 × 2?', options: ['20', '14', '12'], a: 1, why: 'Multiply first: 4 × 2 = 8. Then 6 + 8 = 14. (20 would mean adding first — wrong order.)' },
    { q: 'Which expression equals 21?', options: ['(3 + 4) × 3', '3 + 4 × 3', '3 × 4 + 3 × 2'], a: 0, why: '(3+4)×3 = 7×3 = 21. While 3+4×3 = 15 and 3×4+3×2 = 18.' }
  ]
});

topic({
  id: 'ratios', grade: 6, name: 'Ratios & Unit Rates', icon: '🏷️', color: '#31b06d',
  blurb: 'Find the price of ONE item or the speed — the unit rate.',
  concept: {
    title: 'Ratios & Unit Rates',
    body: [
      'A <b>ratio</b> compares two amounts ("3 packs for $12"). A <b>unit rate</b> rescales it so the second amount is ONE ("$4 per pack").',
      'To find a unit rate, <b>divide</b>: total ÷ number of units. Tape diagrams make it visible: split the total into equal pieces, one per unit.'
    ],
    bullets: [
      'Unit rate = total ÷ how many.',
      'Unit rates let you compare deals: cheapest per item wins.',
      'Multiply a unit rate by any amount to find its total.'
    ],
    demo: {
      prompt: '$12 for 3 notebooks — price per notebook?',
      explain: 'Split $12 into 3 equal parts: each part is $4. Unit rate = $4 per notebook.',
      build: () => V.tapeDiagram(['$4', '$4', '$4'], 'Total: $12 for 3 notebooks')
    }
  },
  gen(level) {
    if (level === 1) {
      const r = rint(3, 25), u = rint(2, 8);
      const total = r * u;
      const kinds = [
        { a: 'notebooks', b: 'notebook' },
        { a: 'miles', b: 'mile' },
        { a: 'candies', b: 'candy' }
      ];
      const k = pick(kinds);
      const isSpeed = k.b === 'mile';
      return {
        promptHTML: isSpeed
          ? `A car drives <b>${total} ${k.a}</b> in <b>${u} hours</b>. What is its speed in ${k.b}s per hour?`
          : `A pack deal: <b>${u} ${k.a} cost $${total}</b>. What is the price <b>per ${k.b}</b>?`,
        inputs: [{ type: 'number', key: 'v', label: 'Unit rate' }],
        answer: { v: r },
        steps: [
          { title: 'Step 1 — Write the ratio', html: isSpeed ? `${total} ${k.a} : ${u} hours` : `$${total} : ${u} ${k.a}` },
          { title: 'Step 2 — Divide to get ONE unit', html: `${total} ÷ ${u} = <b>${r}</b>.${isSpeed ? ` Speed = <b>${r} ${k.b} per hour</b>.` : ` Price = <b>$${r} per ${k.b}</b>.`}`, viz: V.tapeDiagram(Array(u).fill(isSpeed ? `${r} mi` : `$${r}`), `Split ${total} into ${u} equal pieces`) },
          { title: 'Step 3 — Check', html: `${r} × ${u} = ${total} ✓` },
          { title: 'Answer', html: `<b>$${r} per ${k.b}</b>${isSpeed ? ` — ${r} mph` : ''}` }
        ],
        explain: 'A unit rate always has "per 1" at the end. Divide the total by the number of units.'
      };
    }
    if (level === 2) {
      const r = rint(3, 15), u = rint(2, 12);
      const total = r * u;
      return {
        promptHTML: `A notebook costs <b>$${r}</b>. What do <b>${u}</b> notebooks cost?`,
        inputs: [{ type: 'number', key: 'v', label: 'Total cost ($)' }],
        answer: { v: total },
        steps: [
          { title: 'Step 1 — Use the unit rate', html: `Each notebook = $${r}.` },
          { title: 'Step 2 — Multiply by the amount', html: `$${r} × ${u} = <b>$${total}</b>.`, viz: V.tapeDiagram(Array(u).fill(`$${r}`), `${u} notebooks at $${r} each`) },
          { title: 'Answer', html: `<b>$${total}</b>` }
        ],
        explain: 'Going from unit rate to total: multiply. Going from total to unit rate: divide.'
      };
    }
    // level 3: compare two deals
    const r1 = rint(3, 12), u1 = rint(2, 6);
    let r2 = rint(3, 12), u2 = rint(2, 6);
    let guard = 0;
    while (r2 === r1 && guard++ < 10) r2 = rint(3, 12);
    const t1 = r1 * u1, t2 = r2 * u2;
    const ansIdx = r1 < r2 ? 0 : r2 < r1 ? 1 : 2;
    const options = [`Store A ($${t1} for ${u1})`, `Store B ($${t2} for ${u2})`, 'Same price per item'];
    return {
      promptHTML: `Store A sells <b>${u1} granola bars for $${t1}</b>. Store B sells <b>${u2} for $${t2}</b>. Which store has the cheaper price <b>per bar</b>?`,
      inputs: [{ type: 'choice', key: 'c', label: 'Pick the better deal', options }],
      answer: { c: ansIdx },
      steps: [
        { title: 'Step 1 — Find each unit rate', html: `Store A: $${t1} ÷ ${u1} = <b>$${r1} per bar</b>. Store B: $${t2} ÷ ${u2} = <b>$${r2} per bar</b>.`, viz: V.tapeDiagram([`$${r1}`], 'Store A unit rate') },
        { title: 'Step 2 — Compare', html: r1 === r2 ? `Both are $${r1} per bar — <b>the same</b>.` : `$${Math.min(r1, r2)} per bar is cheaper — that is <b>Store ${r1 < r2 ? 'A' : 'B'}</b>.` },
        { title: 'Answer', html: ansIdx === 2 ? `<b>Same price per bar ($${r1})</b>` : `<b>${options[ansIdx]}</b> is the better deal.` }
      ],
      explain: 'Total prices can trick you — always compare UNIT rates (price per one item).'
    };
  },
  concepts: [
    { q: 'Why do we divide to find a unit rate?', options: ['To spread the total equally so each single unit gets its share', 'Because division is always faster', 'To make the number bigger'], a: 0, why: 'A unit rate means "per 1". Dividing total ÷ units splits the total into equal pieces — one piece per unit.' },
    { q: '5 pencils cost $10, 8 pencils cost $16. Which is cheaper per pencil?', options: ['The 5-pack', 'The 8-pack', 'Same: $2 each'], a: 2, why: '10 ÷ 5 = $2 and 16 ÷ 8 = $2. Same unit rate — bigger pack is not automatically cheaper.' }
  ]
});

topic({
  id: 'percent', grade: 6, name: 'Percent of a Number', icon: '💯', color: '#f5a623',
  blurb: 'Percent means "per 100" — turn it into a decimal or fraction, then multiply.',
  concept: {
    title: 'Percents',
    body: [
      '<b>Percent</b> literally means "per 100". 25% = 25/100 = 0.25. Finding "25% of 80" means multiplying: 0.25 × 80.',
      'Friendly percents have friendly fractions: 50% = 1/2, 25% = 1/4, 10% = 1/10, 1% = 1/100. Use them for fast mental math.'
    ],
    bullets: [
      'percent → decimal: divide by 100 (move the point 2 places left).',
      '"of" means multiply.',
      '10% of a number = move the decimal one place left.'
    ],
    demo: {
      prompt: 'What is 50% of 60?',
      explain: '50% = 1/2. Half of 60 is 30. The grid shows half the 100-square shaded.',
      build: () => V.hundredGrid(50)
    }
  },
  gen(level) {
    if (level === 1) {
      const p = pick([10, 20, 25, 50]);
      const N = rint(2, 20) * (p === 25 ? 4 : p === 20 ? 5 : 10);
      const ans = N * p / 100;
      return {
        promptHTML: `What is <b>${p}% of ${N}</b>?`,
        inputs: [{ type: 'number', key: 'v', label: 'Your answer', tol: 0.0001 }],
        answer: { v: ans },
        steps: [
          { title: 'Step 1 — Percent means per 100', html: `${p}% = ${p}/100${p === 50 ? ' = 1/2' : p === 25 ? ' = 1/4' : p === 20 ? ' = 1/5' : ' = 1/10'}.` },
          { title: 'Step 2 — "Of" means multiply', html: `${p}/100 × ${N} = ${N * p}/100 = <b>${ans}</b>.${p === 50 ? ` Faster: half of ${N} = ${N / 2}.` : p === 25 ? ` Faster: a quarter of ${N} = ${N} ÷ 4 = ${N / 4}.` : p === 20 ? ` Faster: ${N} ÷ 5 = ${N / 5}.` : ` Faster: 10% of ${N} moves the decimal: ${N / 10}.`}`, viz: V.hundredGrid(p) },
          { title: 'Answer', html: `<b>${p}% of ${N} = ${ans}</b>` }
        ],
        explain: 'Convert the percent to a fraction or decimal, then multiply — "of" always means multiply.'
      };
    }
    if (level === 2) {
      const p = pick([5, 15, 35, 45, 60, 75, 80]);
      const N = rint(4, 60) * 10;
      const ans = p * N / 100;
      const dec = p / 100;
      return {
        promptHTML: `What is <b>${p}% of ${N}</b>?`,
        inputs: [{ type: 'number', key: 'v', label: 'Your answer', tol: 0.0001 }],
        answer: { v: ans },
        steps: [
          { title: 'Step 1 — Convert percent to decimal', html: `${p}% = ${p}/100 = <b>${dec}</b> (move the decimal point two places left).` },
          { title: 'Step 2 — Multiply', html: `${dec} × ${N} = <b>${ans}</b>.` },
          { title: 'Mental-math shortcut', html: `10% of ${N} = ${N / 10}. Build ${p}% up from there — or simply multiply ${dec} × ${N} = <b>${ans}</b>.` },
          { title: 'Answer', html: `<b>${p}% of ${N} = ${ans}</b>` }
        ],
        explain: 'Any percent: divide by 100 to get a decimal, then multiply. The decimal point moves two places left.'
      };
    }
    // level 3: reverse — part is p% of unknown whole
    const p = pick([20, 25, 50]);
    const whole = rint(4, 40) * (p === 25 ? 4 : 2);
    const part = p * whole / 100;
    return {
      promptHTML: `<b>${part}</b> is <b>${p}%</b> of what number?`,
      inputs: [{ type: 'number', key: 'v', label: 'The whole number', tol: 0.0001 }],
      answer: { v: whole },
      steps: [
        { title: 'Step 1 — Write it as an equation', html: `${p}% × ? = ${part} ⇒ ${p / 100} × ? = ${part}.` },
        { title: 'Step 2 — Undo the multiplication (divide)', html: `? = ${part} ÷ ${p / 100} = ${part} × ${100 / p} = <b>${whole}</b>.` },
        { title: 'Step 3 — Check', html: `${p}% of ${whole} = ${p / 100} × ${whole} = ${part} ✓` },
        { title: 'Answer', html: `<b>${whole}</b>` }
      ],
      explain: 'When the whole is unknown, set up (percent) × (whole) = part and divide to undo.'
    };
  },
  concepts: [
    { q: 'What does 30% mean?', options: ['30 parts out of 100', '30 out of 10', '3 parts out of 100'], a: 0, why: 'Percent = per 100. 30% = 30/100 = 0.3.' },
    { q: 'Quick mental math: what is 10% of 240?', options: ['24', '2.4', '2400'], a: 0, why: '10% means divide by 10 — move the decimal point one place left: 240 → 24.' }
  ]
});

topic({
  id: 'equations', grade: 6, name: 'One & Two-Step Equations', icon: '⚖️', color: '#7a68f0',
  blurb: 'Solve for x by keeping a balance scale even.',
  concept: {
    title: 'Equations are Balance Scales',
    body: [
      'An equation is like a <b>balance scale</b>: whatever is on the left weighs the same as the right. To solve, undo operations one at a time — and whatever you do to one side, do to the <b>other side</b>.',
      'The goal is always: <b>x alone on one side</b>. Use inverse operations: undo + with −, undo × with ÷.'
    ],
    bullets: [
      'Balance rule: do the SAME thing to both sides.',
      'Undo addition with subtraction; undo multiplication with division.',
      'Two-step equations: undo +/− first, then ×/÷.',
      'Check your answer by plugging it back in.'
    ],
    demo: {
      prompt: 'Solve x + 5 = 12',
      explain: 'Subtract 5 from both sides: x = 7. Check: 7 + 5 = 12 ✓',
      build: () => V.balance('x + 5', '12', 'Subtract 5 from BOTH sides to keep the scale balanced')
    }
  },
  gen(level) {
    if (level === 1) {
      const x = rint(3, 25);
      const form = rint(0, 2);
      let lhs, rhs, ansText, steps;
      if (form === 0) {
        const a = rint(2, 20);
        lhs = `x + ${a}`; rhs = `${x + a}`;
        steps = [
          { title: 'Step 1 — Identify what touches x', html: `<b>+ ${a}</b> is added to x. Its inverse is subtraction.` },
          { title: 'Step 2 — Subtract from both sides', html: `x + ${a} − ${a} = ${x + a} − ${a} ⇒ <b>x = ${x}</b>.`, viz: V.balance(`x + ${a}`, `${x + a}`, `Subtract ${a} from both sides`) },
          { title: 'Step 3 — Check', html: `${x} + ${a} = ${x + a} ✓` }
        ];
      } else if (form === 1) {
        const a = rint(2, 20);
        lhs = `x − ${a}`; rhs = `${x - a}`;
        steps = [
          { title: 'Step 1 — Identify', html: `<b>− ${a}</b> is subtracted from x. Its inverse is addition.` },
          { title: 'Step 2 — Add to both sides', html: `x − ${a} + ${a} = ${x - a} + ${a} ⇒ <b>x = ${x}</b>.`, viz: V.balance(`x − ${a}`, `${x - a}`, `Add ${a} to both sides`) },
          { title: 'Step 3 — Check', html: `${x} − ${a} = ${x - a} ✓` }
        ];
      } else {
        const a = rint(2, 9);
        lhs = `${a}x`; rhs = `${a * x}`;
        steps = [
          { title: 'Step 1 — Identify', html: `x is <b>multiplied by ${a}</b>. Its inverse is division.` },
          { title: 'Step 2 — Divide both sides', html: `${a}x ÷ ${a} = ${a * x} ÷ ${a} ⇒ <b>x = ${x}</b>.`, viz: V.balance(`${a}x`, `${a * x}`, `Divide both sides by ${a}`) },
          { title: 'Step 3 — Check', html: `${a} × ${x} = ${a * x} ✓` }
        ];
      }
      steps.push({ title: 'Answer', html: `<b>x = ${x}</b>` });
      return {
        promptHTML: `Solve for <b>x</b>:&nbsp; <b>${lhs} = ${rhs}</b>`,
        inputs: [{ type: 'number', key: 'v', label: 'x =' }],
        answer: { v: x },
        steps,
        explain: 'One step: use the inverse operation on both sides to free x.'
      };
    }
    const a = rint(2, 9);
    if (level === 2) {
      const x = rint(2, 12);
      const b = rint(3, 25);
      const c = a * x + b;
      return {
        promptHTML: `Solve for <b>x</b>:&nbsp; <b>${a}x + ${b} = ${c}</b>`,
        inputs: [{ type: 'number', key: 'v', label: 'x =' }],
        answer: { v: x },
        steps: [
          { title: 'Step 1 — Undo the addition first', html: `Subtract <b>${b}</b> from both sides: ${a}x + ${b} − ${b} = ${c} − ${b} ⇒ <b>${a}x = ${c - b}</b>.`, viz: V.balance(`${a}x + ${b}`, `${c}`, `Step 1: subtract ${b} from both sides`) },
          { title: 'Step 2 — Undo the multiplication', html: `Divide both sides by ${a}: ${a}x ÷ ${a} = ${c - b} ÷ ${a} ⇒ <b>x = ${x}</b>.` },
          { title: 'Step 3 — Check', html: `${a} × ${x} + ${b} = ${a * x + b} ✓` },
          { title: 'Answer', html: `<b>x = ${x}</b>` }
        ],
        explain: 'Two-step order: undo +/− first, then undo ×/÷. Same operation on both sides keeps the balance.'
      };
    }
    // level 3: variables on both sides
    const x = rint(1, 10);
    const aa = rint(4, 9), cc = rint(1, aa - 1);
    const b = rint(2, 15);
    const d = (aa - cc) * x + b;
    return {
      promptHTML: `Solve for <b>x</b>:&nbsp; <b>${aa}x + ${b} = ${cc}x + ${d}</b>`,
      inputs: [{ type: 'number', key: 'v', label: 'x =' }],
      answer: { v: x },
      steps: [
        { title: 'Step 1 — Get x-terms on one side', html: `Subtract <b>${cc}x</b> from both sides: ${aa}x − ${cc}x + ${b} = ${d} ⇒ <b>${aa - cc}x + ${b} = ${d}</b>.` },
        { title: 'Step 2 — Undo the addition', html: `Subtract ${b}: ${aa - cc}x = ${d - b}.` },
        { title: 'Step 3 — Undo the multiplication', html: `Divide by ${aa - cc}: x = ${d - b} ÷ ${aa - cc} = <b>${x}</b>.` },
        { title: 'Step 4 — Check', html: `Left: ${aa}×${x} + ${b} = ${aa * x + b}. Right: ${cc}×${x} + ${d} = ${cc * x + d}. Equal ✓` },
        { title: 'Answer', html: `<b>x = ${x}</b>` }
      ],
      explain: 'With variables on both sides, first move the smaller x-term across (subtract it from both sides), then solve normally.'
    };
  },
  concepts: [
    { q: 'To solve x − 8 = 15, what do you do to BOTH sides?', options: ['Subtract 8', 'Add 8', 'Multiply by 8'], a: 1, why: 'The inverse of −8 is +8. Adding 8 to both sides gives x = 23. Check: 23 − 8 = 15 ✓' },
    { q: 'Why must you do the same thing to both sides of an equation?', options: ['To keep the two sides equal — like keeping a balance scale level', 'Because teachers check it', 'It makes the numbers bigger'], a: 0, why: 'An equation is a balanced scale. If you change only one side, it tips. Same change to both sides keeps it balanced.' }
  ]
});

topic({
  id: 'integers', grade: 6, name: 'Adding & Subtracting Integers', icon: '➕', color: '#0e9e9e',
  blurb: 'Positive and negative numbers on a number line — arrows show the way.',
  concept: {
    title: 'Integers on a Number Line',
    body: [
      'Positive numbers push you <b>right</b> on the number line; negative numbers push you <b>left</b>. Adding means moving forward; subtracting means moving back.',
      'Subtracting a negative is the same as <b>adding</b>: 7 − (−3) = 7 + 3 = 10. Two negatives cancel out.'
    ],
    bullets: [
      'Add a positive → move RIGHT.',
      'Add a negative → move LEFT.',
      'Minus a negative → move RIGHT (double negative = add).',
      'Same signs when adding? Keep the sign, add sizes. Different signs? Subtract sizes, keep the bigger sign.'
    ],
    demo: {
      prompt: '−4 + 7',
      explain: 'Start at −4, move 7 to the right: −4 → −3 → … → 3. Answer: 3.',
      build: () => V.numLine({ min: -6, max: 9, marks: [-4, 3], pointer: -4, pointerLabel: 'start at −4', distances: [{ from: -4, to: 3, label: 'move +7' }], title: '−4 + 7 = 3' })
    }
  },
  gen(level) {
    if (level === 1) {
      const a = rint(2, 15), b = rint(2, 15);
      const neg = Math.random() < 0.5;
      const A = neg ? -a : a, B = neg ? -b : b;
      const res = A + B;
      const sign = neg ? '−' : '+';
      return {
        promptHTML: `<b>(${A}) + (${B})</b> = ?`,
        inputs: [{ type: 'number', key: 'v', label: 'Your answer' }],
        answer: { v: res },
        steps: [
          { title: 'Step 1 — Same signs', html: `Both numbers are <b>${neg ? 'negative' : 'positive'}</b>.` },
          { title: 'Step 2 — Add the sizes, keep the sign', html: `${a} + ${b} = ${a + b}, and the shared sign is <b>${neg ? 'negative' : 'positive'}</b> ⇒ <b>${res}</b>.` },
          { title: 'Step — See it on the number line', html: neg ? `Start at −${a} and move ${b} more to the LEFT.` : `Start at ${a} and move ${b} to the RIGHT.`, viz: V.numLine({ min: Math.min(A, res) - 2, max: Math.max(A, res) + 2, marks: [A, res], pointer: A, pointerLabel: `start ${A}`, distances: [{ from: A, to: res, label: `move ${B}` }] }) }
        ],
        explain: 'Same signs: add the amounts, keep the sign. On the number line, negative moves left, positive moves right.'
      };
    }
    if (level === 2) {
      const flip = Math.random() < 0.5;
      let A, B, res;
      if (flip) { // subtracting a negative
        const a = rint(2, 15), b = rint(2, 12);
        A = a; B = -b; res = a + b;
        return {
          promptHTML: `<b>${a} − (${-b})</b> = ?`,
          inputs: [{ type: 'number', key: 'v', label: 'Your answer' }],
          answer: { v: res },
          steps: [
            { title: 'Step 1 — Double negative becomes plus', html: `Subtracting −${b} is the same as <b>adding +${b}</b>: ${a} − (−${b}) = ${a} + ${b}.` },
            { title: 'Step 2 — Add', html: `${a} + ${b} = <b>${res}</b>.` },
            { title: 'Step — Number line', html: `Start at ${a}, move ${b} to the RIGHT.`, viz: V.numLine({ min: Math.min(A, res) - 2, max: Math.max(A, res) + 2, marks: [A, res], pointer: A, pointerLabel: `start ${A}`, distances: [{ from: A, to: res, label: `+${b}` }] }) }
          ],
          explain: 'Two negatives cancel: minus a negative = plus. It moves you RIGHT.'
        };
      }
      // adding a negative / subtracting a positive across zero
      const a = rint(3, 18), b = rint(2, a + 5);
      A = a; B = -b; res = a - b;
      return {
        promptHTML: `<b>${a} + (${-b})</b> = ?`,
        inputs: [{ type: 'number', key: 'v', label: 'Your answer' }],
        answer: { v: res },
        steps: [
          { title: 'Step 1 — Different signs', html: `One positive (${a}), one negative (−${b}). Subtract the sizes: ${a} − ${b} = ${Math.abs(res)}, and keep the sign of the <b>bigger</b> number (${Math.abs(a) >= Math.abs(b) ? 'positive' : 'negative'}).` },
          { title: 'Step 2 — Result', html: `Answer: <b>${res}</b>.` },
          { title: 'Step — Number line', html: `Start at ${a} and move ${b} to the LEFT.`, viz: V.numLine({ min: Math.min(A, res) - 2, max: Math.max(A, res) + 2, marks: [A, res], pointer: A, pointerLabel: `start ${A}`, distances: [{ from: A, to: res, label: `move −${b}` }] }) }
        ],
        explain: 'Different signs: subtract sizes, keep the sign of the number with the bigger size.'
      };
    }
    // level 3: word problem with integers
    const temp0 = rint(-5, 10);
    const drop = rint(3, 15);
    const rise = rint(1, drop - 1);
    const finalT = temp0 - drop + rise;
    return {
      promptHTML: `The temperature was <b>${temp0}°F</b> at noon. It dropped <b>${drop}°</b> by midnight, then rose <b>${rise}°</b> before dawn. What was the temperature before dawn?`,
      inputs: [{ type: 'number', key: 'v', label: 'Temperature (°F)' }],
      answer: { v: finalT },
      steps: [
        { title: 'Step 1 — Translate words to math', html: `Start ${temp0}, a drop of ${drop} means <b>+ ${-drop}</b> (or − ${drop}), a rise of ${rise} means <b>+ ${rise}</b>.` },
        { title: 'Step 2 — Compute', html: `${temp0} − ${drop} = ${temp0 - drop}, then ${temp0 - drop} + ${rise} = <b>${finalT}</b>.` },
        { title: 'Step 3 — Number line', html: `Move LEFT ${drop}, then RIGHT ${rise}.`, viz: V.numLine({ min: Math.min(temp0, finalT, temp0 - drop) - 3, max: Math.max(temp0, finalT) + 3, marks: [temp0, temp0 - drop, finalT], pointer: temp0, pointerLabel: 'noon', distances: [{ from: temp0, to: temp0 - drop, label: `−${drop}` }, { from: temp0 - drop, to: finalT, label: `+${rise}` }] }) },
        { title: 'Answer', html: `<b>${finalT}°F</b>` }
      ],
      explain: 'Word problems: "dropped" = add a negative, "rose" = add a positive. Then walk the number line.'
    };
  },
  concepts: [
    { q: 'What is 6 − (−4)?', options: ['2', '10', '−10'], a: 1, why: 'Minus a negative = plus: 6 − (−4) = 6 + 4 = 10. It moves RIGHT on the number line.' },
    { q: 'What is (−8) + 3?', options: ['−5', '5', '−11'], a: 0, why: 'Different signs: subtract sizes (8 − 3 = 5) and keep the sign of the bigger one (negative) ⇒ −5.' }
  ]
});

topic({
  id: 'triangle-area', grade: 6, name: 'Area of Triangles', icon: '🔺', color: '#f4745c',
  blurb: 'A triangle is half of its rectangle — that is where the ½ comes from.',
  concept: {
    title: 'Area of a Triangle',
    body: [
      'Every triangle fits inside a rectangle with the <b>same base and height</b> — and takes up exactly <b>half</b> of it. That is why the formula is <b>Area = ½ × base × height</b>.',
      'The height must be the <b>perpendicular</b> height: the straight-up distance from the base to the top corner, not a slanted side.'
    ],
    bullets: [
      'Area = ½ × b × h.',
      'Height is perpendicular to the base — always 90°.',
      'Double a triangle = one rectangle: divide by 2 at the end.'
    ],
    demo: {
      prompt: 'Base 6, height 4 — find the area',
      explain: 'The rectangle would be 6 × 4 = 24. The triangle is half: 24 ÷ 2 = 12 square units.',
      build: () => V.triangleGrid(6, 4)
    }
  },
  gen(level) {
    let b, h;
    if (level === 1) { b = rint(4, 12); h = rint(3, 10); if ((b * h) % 2 !== 0) h += 1; }
    else { b = rint(5, 16); h = rint(4, 14); }
    if (level === 3) {
      // reverse: given area and height, find base
      const area = b * h / 2;
      return {
        promptHTML: `A triangle has area <b>${area}</b> square cm and height <b>${h}</b> cm. What is its <b>base</b>?`,
        inputs: [{ type: 'number', key: 'v', label: 'Base (cm)', tol: 0.0001 }],
        answer: { v: b },
        steps: [
          { title: 'Step 1 — Write the formula', html: `Area = ½ × b × h ⇒ ${area} = ½ × b × ${h}.` },
          { title: 'Step 2 — Undo the ½ (multiply by 2)', html: `b × h = ${area} × 2 = <b>${area * 2}</b>.` },
          { title: 'Step 3 — Undo the × h (divide)', html: `b = ${area * 2} ÷ ${h} = <b>${b}</b>. Check: ½ × ${b} × ${h} = ${area} ✓` },
          { title: 'Answer', html: `<b>Base = ${b} cm</b>` }
        ],
        explain: 'Working backwards: double the area to get the rectangle, then divide by the known dimension.'
      };
    }
    const area = b * h / 2;
    const whole = (b * h) % 2 === 0;
    return {
      promptHTML: `Find the area of a triangle with base <b>${b}</b> cm and height <b>${h}</b> cm.`,
      inputs: [{ type: 'number', key: 'v', label: 'Area (square cm)', tol: 0.0001 }],
      answer: { v: area },
      steps: [
        { title: 'Step 1 — Rectangle first', html: `A rectangle with the same base and height would have area ${b} × ${h} = <b>${b * h}</b> square cm.` },
        { title: 'Step 2 — Triangle is HALF', html: `Area = ½ × ${b} × ${h} = ${b * h} ÷ 2 = <b>${area}</b> square cm.`, viz: V.triangleGrid(b, h) },
        { title: 'Step 3 — Check', html: `½ × ${b} × ${h} = ${area} ✓${whole ? '' : ' (A .5 answer is normal when b × h is odd.)'}` },
        { title: 'Answer', html: `<b>${area} square cm</b>` }
      ],
      explain: 'Area = ½ × base × height. The height must be perpendicular to the base.'
    };
  },
  concepts: [
    { q: 'Why is there a ½ in the triangle area formula?', options: ['Because a triangle fills exactly half of its base × height rectangle', 'Because triangles are smaller than rectangles', 'It is just a rule with no reason'], a: 0, why: 'Two identical triangles can always be put together to form a rectangle with the same base and height — so one triangle is half.' },
    { q: 'A triangle has base 8 cm and height 5 cm. What is its area?', options: ['40 cm²', '20 cm²', '13 cm²'], a: 1, why: '½ × 8 × 5 = 20 cm². (40 would be the full rectangle — don\'t forget to halve!)' }
  ]
});