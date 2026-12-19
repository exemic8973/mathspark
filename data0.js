'use strict';
/* ================= K–3 topics (loaded after data1.js which defines helpers) ================= */

/* --- local visual helpers --- */
function dotGrid(rows, cols, emoji, dotR) {
  dotR = dotR || 13;
  const gap = dotR * 2 + 14;
  const W = cols * gap + 20, H = rows * gap + 20;
  let s = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = 10 + gap / 2 + c * gap, y = 10 + gap / 2 + r * gap;
      if (emoji) s += '<text x="' + x + '" y="' + (y + 7) + '" text-anchor="middle" font-size="' + (dotR * 1.7) + '">' + emoji + '</text>';
      else s += '<circle cx="' + x + '" cy="' + y + '" r="' + dotR + '" fill="#0e9e9e"/>';
    }
  }
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block;max-width:430px">' + s + '</svg>';
}
function rectSvg(w, h, mode, label) {
  const W = 360, H = 230;
  const scale = Math.min(250 / Math.max(w, h), 26);
  const rw = w * scale, rh = h * scale;
  const x0 = (W - rw) / 2, y0 = (H - rh) / 2 + 10;
  let s = '';
  if (mode === 'area') {
    s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + rw + '" height="' + rh + '" fill="#dff3e8" stroke="#31b06d" stroke-width="3" rx="4"/>';
    for (let i = 1; i < w; i++) s += '<line x1="' + (x0 + i * scale) + '" y1="' + y0 + '" x2="' + (x0 + i * scale) + '" y2="' + (y0 + rh) + '" stroke="#9fd4b6" stroke-width="1.5"/>';
    for (let j = 1; j < h; j++) s += '<line x1="' + x0 + '" y1="' + (y0 + j * scale) + '" x2="' + (x0 + rw) + '" y2="' + (y0 + j * scale) + '" stroke="#9fd4b6" stroke-width="1.5"/>';
  } else {
    s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + rw + '" height="' + rh + '" fill="#e3ecfd" stroke="#3aa0ff" stroke-width="3" rx="4"/>';
  }
  s += '<text x="' + (x0 + rw / 2) + '" y="' + (y0 - 10) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#243044">' + w + ' cm</text>';
  s += '<text x="' + (x0 - 10) + '" y="' + (y0 + rh / 2 + 5) + '" text-anchor="end" font-size="15" font-weight="700" fill="#243044">' + h + ' cm</text>';
  if (label) s += '<text x="' + (W / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#0e9e9e">' + label + '</text>';
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block">' + s + '</svg>';
}
function tensOnesSvg(t, o) {
  const barW = 13, barH = 66, gap = 9;
  let s = '';
  for (let i = 0; i < t; i++) {
    const x = 14 + i * (barW + gap);
    s += '<rect x="' + x + '" y="16" width="' + barW + '" height="' + barH + '" rx="3" fill="#7a68f0"/>';
    s += '<line x1="' + x + '" y1="' + (16 + barH / 3) + '" x2="' + (x + barW) + '" y2="' + (16 + barH / 3) + '" stroke="#fff" stroke-width="1.5"/>';
    s += '<line x1="' + x + '" y1="' + (16 + 2 * barH / 3) + '" x2="' + (x + barW) + '" y2="' + (16 + 2 * barH / 3) + '" stroke="#fff" stroke-width="1.5"/>';
  }
  const ox = 14 + t * (barW + gap) + 20;
  for (let i = 0; i < o; i++) {
    s += '<circle cx="' + (ox + (i % 5) * 20) + '" cy="' + (28 + Math.floor(i / 5) * 22) + '" r="8" fill="#f5a623"/>';
  }
  const W = Math.max(ox + Math.max(1, Math.min(o, 5)) * 20 + 12, 220), H = 100;
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block;max-width:430px">' + s + '</svg>';
}

/* ================= KINDERGARTEN ================= */

topic({
  id: 'counting', grade: 0, name: 'Counting & Numbers', icon: '🔢', color: '#f4745c',
  blurb: 'Count objects, find the number that comes next, and spot which group has more.',
  concept: {
    title: 'Counting Everything',
    body: [
      'Numbers tell us <b>how many</b> things there are. When we count, we point to <b>one thing at a time</b> and say the numbers in order: 1, 2, 3…',
      'The <b>last number</b> you say tells how many there are in all. That is the total — the answer to "how many?"'
    ],
    bullets: [
      'Count one at a time — never skip.',
      'The last number you say is the total.',
      'Numbers grow in order: after 7 comes 8, after 9 comes 10!'
    ],
    demo: {
      prompt: 'How many stars do you see?',
      explain: 'Point to each star and count: 1, 2, 3, 4, 5. There are 5 stars — the last number you say (5) is the total.',
      build: () => dotGrid(1, 5, '⭐')
    }
  },
  gen(level) {
    if (level === 1) {
      const n = rint(1, 10), em = pick(['⭐', '🍎', '🎈', '🐶', '🚗', '🌸']);
      return {
        promptHTML: 'How many ' + em + ' do you see?<div style="font-size:30px;letter-spacing:10px;margin-top:10px">' + em.repeat(n) + '</div>',
        inputs: [{ type: 'number', key: 'v', label: 'How many?' }],
        answer: { v: n },
        steps: [
          { title: 'Point and count', html: 'Point to each ' + em + ' one at a time and say the numbers out loud: 1, 2, 3…' },
          { title: 'Find the total', html: 'There are <b>' + n + '</b> ' + em + 's. The <b>last number</b> you say is always the total.', viz: dotGrid(1, n, em) }
        ],
        explain: 'Count one at a time — the last number you say tells how many there are.'
      };
    }
    if (level === 2) {
      const n = rint(1, 18), after = pick([true, false]);
      const ans = after ? n + 1 : n - 1;
      return {
        promptHTML: 'What number comes right <b>' + (after ? 'after' : 'before') + '</b> ' + n + '?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: ans },
        steps: [
          { title: 'Say the counting chain', html: 'Say the numbers in order around ' + n + ': … ' + (n - 1) + ', <b>' + n + '</b>, ' + (n + 1) + ' …' },
          { title: 'Pick the right neighbor', html: after
            ? 'Counting goes UP, so after ' + n + ' comes <b>' + (n + 1) + '</b>.'
            : 'Counting goes in order, so before ' + n + ' comes <b>' + (n - 1) + '</b>.' }
        ],
        explain: 'Counting goes 1, 2, 3… in order. The number after is one bigger; the number before is one smaller.'
      };
    }
    const em = pick(['🍎', '⭐', '🎈']);
    const a = rint(2, 9);
    let b = rint(2, 9);
    while (b === a) b = rint(2, 9);
    const bigIdx = a > b ? 0 : 1;
    return {
      promptHTML: 'Which group has <b>MORE</b>?<div style="margin-top:10px;line-height:2"><b>A:</b> ' + em.repeat(a) + '<br><b>B:</b> ' + em.repeat(b) + '</div>',
      inputs: [{ type: 'choice', key: 'c', label: 'Which group is bigger?', options: ['A — ' + a + ' ' + em + 's', 'B — ' + b + ' ' + em + 's'] }],
      answer: { c: bigIdx },
      steps: [
        { title: 'Count group A', html: 'Count the ' + em + 's in group A one at a time: there are <b>' + a + '</b>.', viz: dotGrid(1, a, em) },
        { title: 'Count group B', html: 'Now count group B: there are <b>' + b + '</b>.', viz: dotGrid(1, b, em) },
        { title: 'Compare the totals', html: a > b ? '<b>' + a + '</b> is more than <b>' + b + '</b>, so group A has more.' : '<b>' + b + '</b> is more than <b>' + a + '</b>, so group B has more.' }
      ],
      explain: 'Count each group, then compare the totals — the bigger total has more.'
    };
  },
  concepts: [
    { q: 'You count your toys: 1, 2, 3, 4. How many toys do you have?', options: ['4 — the last number you count is the total', '2', 'You have to start over'], a: 0, why: 'When you finish counting, the LAST number you say tells the total. You counted up to 4, so there are 4 toys.' },
    { q: 'What number comes right after 9?', options: ['10', '8', '11'], a: 0, why: 'Counting goes … 8, 9, 10. After 9 comes 10!' }
  ]
});

topic({
  id: 'add10', grade: 0, name: 'Adding to 10', icon: '➕', color: '#31b06d',
  blurb: 'Add small numbers by counting up on a number line.',
  concept: {
    title: 'Addition Means Putting Together',
    body: [
      'Adding means <b>putting things together</b> to find how many there are in all. The plus sign (+) means "put together."',
      'A great trick: start at the <b>bigger</b> number on a number line and <b>count up</b> by the other number.'
    ],
    bullets: [
      'Start at the bigger number.',
      'Count up — one jump at a time.',
      'Where you land is the answer.'
    ],
    demo: {
      prompt: '3 + 2 = ?',
      explain: 'Start at 3 on the number line. Count up 2 jumps: 4, then 5. So 3 + 2 = 5.',
      build: () => V.numLine({ min: 0, max: 10, marks: [3, 5], pointer: 3, distances: [{ from: 3, to: 5, label: '+2 → 5' }], title: 'Start at 3, count up 2' })
    }
  },
  gen(level) {
    let a, b;
    if (level === 1) { a = rint(1, 4); b = rint(1, 5 - a); }
    else if (level === 2) { a = rint(1, 8); b = rint(1, 10 - a); }
    else {
      a = rint(1, 8);
      const c = rint(a + 1, 10);
      return {
        promptHTML: a + ' + <b>?</b> = ' + c + '<div style="font-size:14px;color:#67758c;margin-top:8px">What number makes it true?</div>',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: c - a },
        steps: [
          { title: 'Count up from ' + a, html: 'Start at <b>' + a + '</b> and count up until you reach <b>' + c + '</b>: ' + Array.from({ length: c - a }, (_, i) => a + 1 + i).join(', ') + '.' },
          { title: 'Count the jumps', html: 'You made <b>' + (c - a) + '</b> jumps, so ' + a + ' + ' + (c - a) + ' = ' + c + '.', viz: V.numLine({ min: 0, max: 10, marks: [a, c], pointer: a, distances: [{ from: a, to: c, label: '+' + (c - a) }] }) }
        ],
        explain: 'To find the missing number, count up from the number you have until you reach the total.'
      };
    }
    const sum = a + b;
    const big = Math.max(a, b), small = Math.min(a, b);
    return {
      promptHTML: '<b>' + a + ' + ' + b + '</b> = ?',
      inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
      answer: { v: sum },
      steps: [
        { title: 'Start at the bigger number', html: 'Start at <b>' + big + '</b> on the number line.', viz: V.numLine({ min: 0, max: 10, marks: [big], pointer: big, title: 'Start here' }) },
        { title: 'Count up ' + small, html: 'Count up <b>' + small + '</b> jumps: ' + Array.from({ length: small }, (_, i) => big + 1 + i).join(', ') + '.', viz: V.numLine({ min: 0, max: 10, marks: [big, sum], pointer: big, distances: [{ from: big, to: sum, label: '+' + small + ' → ' + sum }] }) },
        { title: 'You landed on the answer', html: '<b>' + a + ' + ' + b + ' = ' + sum + '</b>' }
      ],
      explain: 'Start at the bigger number and count up — where you land is the total.'
    };
  },
  concepts: [
    { q: 'What does 3 + 2 mean?', options: ['Put 3 and 2 together to find how many in all', 'Take 2 away from 3', 'Count how many fingers are up'], a: 0, why: 'The plus sign means put together. 3 and 2 together make 5.' },
    { q: 'To add 6 + 3 on a number line, where do you start?', options: ['At 6, then count up 3', 'At 1, then count up 9', 'At 9, then count down'], a: 0, why: 'Start at the bigger number (6) and count up by the smaller one (3): 7, 8, 9. The answer is 9.' }
  ]
});

topic({
  id: 'sub10', grade: 0, name: 'Taking Away (to 10)', icon: '➖', color: '#3aa0ff',
  blurb: 'Subtract small numbers by counting back on a number line.',
  concept: {
    title: 'Subtraction Means Taking Away',
    body: [
      'Subtraction means <b>taking away</b> to find how many are left. The minus sign (−) means "take away."',
      'On a number line, subtraction means <b>moving left</b> — counting back, one step at a time.'
    ],
    bullets: [
      'Start at the first number.',
      'Move LEFT by the number being taken away.',
      'Where you land is how many are left.'
    ],
    demo: {
      prompt: '7 − 3 = ?',
      explain: 'Start at 7 on the number line. Move left 3 steps: 6, 5, 4. So 7 − 3 = 4.',
      build: () => V.numLine({ min: 0, max: 10, marks: [7, 4], pointer: 7, distances: [{ from: 7, to: 4, label: '−3 → 4' }], title: 'Start at 7, count back 3' })
    }
  },
  gen(level) {
    if (level === 3) {
      const total = rint(4, 10), eaten = rint(1, total - 1);
      const name = pick(['Mia', 'Leo', 'Ava', 'Sam']);
      return {
        promptHTML: 'There are <b>' + total + '</b> cookies on the plate. ' + name + ' eats <b>' + eaten + '</b> cookie' + (eaten > 1 ? 's' : '') + '. How many cookies are left?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: total - eaten },
        steps: [
          { title: 'Find the starting amount', html: 'There are <b>' + total + '</b> cookies to start.' },
          { title: 'Take away', html: name + ' eats <b>' + eaten + '</b>, so count back ' + eaten + ' from ' + total + ': ' + Array.from({ length: eaten }, (_, i) => total - 1 - i).join(', ') + '.', viz: V.numLine({ min: 0, max: 10, marks: [total, total - eaten], pointer: total, distances: [{ from: total, to: total - eaten, label: '−' + eaten }] }) },
          { title: 'How many are left', html: '<b>' + total + ' − ' + eaten + ' = ' + (total - eaten) + '</b> cookies left.' }
        ],
        explain: 'Start with the total and count back by the amount taken away.'
      };
    }
    const a = level === 1 ? rint(2, 5) : rint(3, 10);
    const b = rint(1, a - 1);
    return {
      promptHTML: '<b>' + a + ' − ' + b + '</b> = ?',
      inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
      answer: { v: a - b },
      steps: [
        { title: 'Start at ' + a, html: 'Put your finger on <b>' + a + '</b> on the number line.', viz: V.numLine({ min: 0, max: 10, marks: [a], pointer: a, title: 'Start here' }) },
        { title: 'Count back ' + b, html: 'Move LEFT <b>' + b + '</b> step' + (b > 1 ? 's' : '') + ': ' + Array.from({ length: b }, (_, i) => a - 1 - i).join(', ') + '.', viz: V.numLine({ min: 0, max: 10, marks: [a, a - b], pointer: a, distances: [{ from: a, to: a - b, label: '−' + b + ' → ' + (a - b) }] }) },
        { title: 'You landed on the answer', html: '<b>' + a + ' − ' + b + ' = ' + (a - b) + '</b>' }
      ],
      explain: 'Subtraction means counting back — start at the first number and move left.'
    };
  },
  concepts: [
    { q: 'What does subtraction mean?', options: ['Taking away to find how many are left', 'Putting things together', 'Counting up'], a: 0, why: 'The minus sign means take away. Subtraction tells how many are left.' },
    { q: 'There are 8 birds. 3 fly away. How many are left?', options: ['5', '11', '3'], a: 0, why: 'Start at 8 and count back 3: 7, 6, 5. So 5 birds are left. (11 would mean adding!)' }
  ]
});

/* ================= GRADE 1 ================= */

topic({
  id: 'add20', grade: 1, name: 'Adding to 20', icon: '➕', color: '#f5a623',
  blurb: 'Add numbers up to 20 using the make-ten strategy.',
  concept: {
    title: 'Make Ten to Add',
    body: [
      'Ten is a special number — almost everything we use is built from tens. When adding and crossing ten, the easiest trick is <b>make ten</b>.',
      'To make ten, take a little from the second number to finish the first number up to 10, then add what is left over.'
    ],
    bullets: [
      'Example: 8 + 7 → 8 needs 2 to make 10.',
      'Take 2 from 7 → 7 becomes 5.',
      'Now 10 + 5 = 15. That is the answer!'
    ],
    demo: {
      prompt: '8 + 7 = ?',
      explain: '8 needs 2 to make 10. Take 2 from 7 (leaving 5). Then 10 + 5 = 15. So 8 + 7 = 15.',
      build: () => V.numLine({ min: 0, max: 20, marks: [8, 10, 15], pointer: 8, distances: [{ from: 8, to: 10, label: '+2 (make 10)' }, { from: 10, to: 15, label: '+5' }], title: '8 + 7: make ten first' })
    }
  },
  gen(level) {
    if (level === 1) {
      const a = rint(10, 17), b = rint(1, 19 - a);
      return {
        promptHTML: '<b>' + a + ' + ' + b + '</b> = ?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: a + b },
        steps: [
          { title: 'Keep the teen number', html: 'Start at <b>' + a + '</b> — it is already a teen number.' },
          { title: 'Count on ' + b, html: 'Count on <b>' + b + '</b> more: ' + Array.from({ length: b }, (_, i) => a + 1 + i).join(', ') + '.', viz: V.numLine({ min: 0, max: 20, marks: [a, a + b], pointer: a, distances: [{ from: a, to: a + b, label: '+' + b }] }) },
          { title: 'The answer', html: '<b>' + a + ' + ' + b + ' = ' + (a + b) + '</b>' }
        ],
        explain: 'Start at the bigger number and count on — no regrouping needed here.'
      };
    }
    if (level === 2) {
      let a, b, guard = 0;
      do { a = rint(5, 12); b = rint(2, 12); guard++; } while ((a + b > 20 || (a % 10) + (b % 10) < 10) && guard < 40);
      const need = 10 - a, left = b - need;
      return {
        promptHTML: '<b>' + a + ' + ' + b + '</b> = ?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: a + b },
        steps: [
          { title: 'Make a ten', html: '<b>' + a + '</b> needs <b>' + need + '</b> to make 10. Take ' + need + ' from ' + b + ' — that leaves <b>' + left + '</b>.' },
          { title: 'Add what is left', html: 'Now add: <b>10 + ' + left + ' = ' + (a + b) + '</b>.', viz: V.numLine({ min: 0, max: 20, marks: [a, 10, a + b], pointer: a, distances: [{ from: a, to: 10, label: '+' + need + ' (make 10)' }, { from: 10, to: a + b, label: '+' + left }] }) },
          { title: 'The answer', html: '<b>' + a + ' + ' + b + ' = ' + (a + b) + '</b>' }
        ],
        explain: 'Make ten first, then add the leftovers — that is the make-ten strategy.'
      };
    }
    const given = rint(3, 9), total = rint(11, 19);
    const name = pick(['Maya', 'Leo', 'Zoe', 'Ben']);
    return {
      promptHTML: name + ' has <b>' + given + '</b> stickers. Then ' + name + ' gets some more and now has <b>' + total + '</b>. How many stickers did ' + name + ' get?',
      inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
      answer: { v: total - given },
      steps: [
        { title: 'Write it as an equation', html: given + ' + <b>?</b> = ' + total + '. We need the missing number.' },
        { title: 'Count up from ' + given, html: 'Start at <b>' + given + '</b> and count up to <b>' + total + '</b>: ' + Array.from({ length: total - given }, (_, i) => given + 1 + i).join(', ') + '.' },
        { title: 'Count the jumps', html: 'That is <b>' + (total - given) + '</b> jumps, so ' + name + ' got <b>' + (total - given) + '</b> stickers. Check: ' + given + ' + ' + (total - given) + ' = ' + total + ' ✓' }
      ],
      explain: 'A missing number story becomes an equation — count up from what you have to find what is missing.'
    };
  },
  concepts: [
    { q: 'To add 9 + 6 with make-ten, how much do you take from 6?', options: ['1 — because 9 needs 1 to make 10', '6 — take all of it', '3 — because 6 is even'], a: 0, why: '9 needs 1 to reach 10. Take 1 from 6 (leaving 5), then 10 + 5 = 15.' },
    { q: 'Maya had 7 stickers and got some more. Now she has 13. How many did she get?', options: ['6', '20', '5'], a: 0, why: '7 + ? = 13. Count up from 7 to 13: that is 6 jumps. Check: 7 + 6 = 13 ✓' }
  ]
});

topic({
  id: 'sub20', grade: 1, name: 'Subtracting from 20', icon: '➖', color: '#e0559b',
  blurb: 'Subtract numbers up to 20 by counting up or back.',
  concept: {
    title: 'Subtract by Thinking Addition',
    body: [
      'Subtraction asks: how many are left, or how many MORE one group has than another.',
      'A powerful trick is <b>think addition</b>: to find 12 − 5, ask "5 plus what equals 12?" Counting up from 5 to 12 gives the answer.'
    ],
    bullets: [
      '12 − 5 → count up from 5: 5 → 10 is 5, 10 → 12 is 2.',
      '5 + 2 = 7, so 12 − 5 = 7.',
      'Counting UP is often easier than counting back.'
    ],
    demo: {
      prompt: '12 − 5 = ?',
      explain: 'Count up from 5 to 12: 5 → 10 is 5 steps, 10 → 12 is 2 steps. That is 7 steps, so 12 − 5 = 7.',
      build: () => V.numLine({ min: 0, max: 20, marks: [5, 12], pointer: 5, distances: [{ from: 5, to: 10, label: '+5' }, { from: 10, to: 12, label: '+2' }], title: 'Count up from 5 to 12 = 7 steps' })
    }
  },
  gen(level) {
    if (level === 1) {
      const a = rint(11, 19), b = rint(1, a % 10);
      return {
        promptHTML: '<b>' + a + ' − ' + b + '</b> = ?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: a - b },
        steps: [
          { title: 'Split the teen number', html: '<b>' + a + '</b> is ' + Math.floor(a / 10) + ' tens and ' + (a % 10) + ' ones.' },
          { title: 'Take from the ones', html: 'Take <b>' + b + '</b> from the ones: ' + (a % 10) + ' − ' + b + ' = ' + (a % 10 - b) + '. Then ' + Math.floor(a / 10) + ' tens + ' + (a % 10 - b) + ' = <b>' + (a - b) + '</b>.' }
        ],
        explain: 'For teen numbers, take away from the ones place — no borrowing needed.'
      };
    }
    if (level === 2) {
      const a = rint(12, 18), b = rint((a % 10) + 1, 9);
      const up1 = 10 - b, up2 = a - 10;
      return {
        promptHTML: '<b>' + a + ' − ' + b + '</b> = ?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: a - b },
        steps: [
          { title: 'Count up to ten', html: 'Start at <b>' + b + '</b> and count up to 10: that is <b>' + up1 + '</b> steps.', viz: V.numLine({ min: 0, max: 20, marks: [b, 10], pointer: b, distances: [{ from: b, to: 10, label: '+' + up1 }] }) },
          { title: 'Count up to the target', html: 'From 10 to ' + a + ': that is <b>' + up2 + '</b> more step' + (up2 > 1 ? 's' : '') + '.', viz: V.numLine({ min: 0, max: 20, marks: [10, a], pointer: 10, distances: [{ from: 10, to: a, label: '+' + up2 }] }) },
          { title: 'Add the jumps', html: up1 + ' + ' + up2 + ' = <b>' + (up1 + up2) + '</b>, so ' + a + ' − ' + b + ' = ' + (up1 + up2) + '. Check: ' + b + ' + ' + (up1 + up2) + ' = ' + a + ' ✓' }
        ],
        explain: 'Think addition: count up from the smaller number in easy jumps to reach the bigger one.'
      };
    }
    const a = rint(11, 19), b = rint(2, a - 2);
    const nA = pick(['Sam', 'Ana', 'Leo', 'Ivy']);
    let nB = pick(['Ana', 'Ben', 'Zoe', 'Max']);
    while (nB === nA) nB = pick(['Ana', 'Ben', 'Zoe', 'Max']);
    return {
      promptHTML: nA + ' has <b>' + a + '</b> marbles. ' + nB + ' has <b>' + b + '</b> marbles. How many <b>MORE</b> marbles does ' + nA + ' have than ' + nB + '?',
      inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
      answer: { v: a - b },
      steps: [
        { title: 'Compare the two amounts', html: '"How many more" means we compare: line up ' + a + ' and ' + b + ' and find the gap between them.' },
        { title: 'Count the gap', html: 'Count up from <b>' + b + '</b> to <b>' + a + '</b>: ' + Array.from({ length: a - b }, (_, i) => b + 1 + i).join(', ') + ' — that is <b>' + (a - b) + '</b> steps.', viz: V.numLine({ min: 0, max: 20, marks: [b, a], pointer: b, distances: [{ from: b, to: a, label: '+' + (a - b) }] }) },
        { title: 'The answer', html: nA + ' has <b>' + (a - b) + '</b> more marbles. Check: ' + b + ' + ' + (a - b) + ' = ' + a + ' ✓' }
      ],
      explain: '"How many more" is a comparison — count the gap between the two numbers.'
    };
  },
  concepts: [
    { q: 'To solve 13 − 6 by thinking addition, you count up from 6. What is the answer?', options: ['7', '9', '6'], a: 0, why: '6 → 10 is 4 steps, 10 → 13 is 3 steps. 4 + 3 = 7, so 13 − 6 = 7. Check: 6 + 7 = 13 ✓' },
    { q: 'Tom has 14 cars. He gives 5 to Ben. How many does Tom have left?', options: ['9', '19', '10'], a: 0, why: '14 − 5: count back or think 5 + ? = 14. The answer is 9. (19 would mean adding!)' }
  ]
});

topic({
  id: 'placevalue', grade: 1, name: 'Tens and Ones', icon: '🧱', color: '#7a68f0',
  blurb: 'Break numbers into tens and ones, build numbers, and compare them.',
  concept: {
    title: 'Every Two-Digit Number Is Tens + Ones',
    body: [
      'In a two-digit number, the <b>left digit</b> tells how many tens there are and the <b>right digit</b> tells how many ones.',
      'For example, 47 means 4 tens (40) and 7 ones — 40 + 7 = 47. Base-ten blocks picture it: long bars are tens, small squares are ones.'
    ],
    bullets: [
      '47 = 4 tens + 7 ones = 40 + 7.',
      'To build a number from tens and ones, add them.',
      'To compare numbers, look at the TENS first — more tens means bigger.'
    ],
    demo: {
      prompt: 'How many tens and ones are in 47?',
      explain: 'The 4 is in the tens place (4 tens = 40) and the 7 is in the ones place (7 ones). So 47 = 4 tens + 7 ones.',
      build: () => tensOnesSvg(4, 7)
    }
  },
  gen(level) {
    if (level === 1) {
      const n = rint(11, 99), t = Math.floor(n / 10), o = n % 10;
      return {
        promptHTML: 'How many <b>tens</b> and how many <b>ones</b> are in <b>' + n + '</b>?',
        inputs: [
          { type: 'number', key: 't', label: 'Tens' },
          { type: 'number', key: 'o', label: 'Ones' }
        ],
        answer: { t: t, o: o },
        steps: [
          { title: 'Look at the places', html: 'In <b>' + n + '</b>, the digit <b>' + String(n)[0] + '</b> is in the tens place and <b>' + String(n)[1] + '</b> is in the ones place.', viz: tensOnesSvg(t, o) },
          { title: 'Read the places', html: 'So <b>' + n + ' = ' + t + ' tens + ' + o + ' ones</b>. Check: ' + t + ' × 10 + ' + o + ' = ' + n + ' ✓' }
        ],
        explain: 'The left digit counts tens, the right digit counts ones.'
      };
    }
    if (level === 2) {
      const t = rint(2, 9), o = rint(0, 9), n = t * 10 + o;
      return {
        promptHTML: 'Write the number that has <b>' + t + ' tens</b> and <b>' + o + ' ones</b>.',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: n },
        steps: [
          { title: 'Picture the blocks', html: t + ' tens bars and ' + o + ' ones squares.', viz: tensOnesSvg(t, o) },
          { title: 'Add them up', html: t + ' tens = <b>' + (t * 10) + '</b>, plus ' + o + ' ones = <b>' + n + '</b>.' }
        ],
        explain: 'Tens first (multiply by 10), then add the ones.'
      };
    }
    const x = rint(11, 99);
    let y = rint(11, 99);
    while (y === x) y = rint(11, 99);
    const bigIdx = x > y ? 0 : 1;
    return {
      promptHTML: 'Which number is <b>GREATER</b>: <b>' + x + '</b> or <b>' + y + '</b>?',
      inputs: [{ type: 'choice', key: 'c', label: 'Pick the greater number', options: [String(x), String(y)] }],
      answer: { c: bigIdx },
      steps: [
        { title: 'Compare the tens', html: '<b>' + x + '</b> has ' + Math.floor(x / 10) + ' tens. <b>' + y + '</b> has ' + Math.floor(y / 10) + ' tens.', viz: tensOnesSvg(Math.floor(x / 10), x % 10) + tensOnesSvg(Math.floor(y / 10), y % 10) },
        { title: 'More tens means bigger', html: Math.floor(x / 10) > Math.floor(y / 10)
          ? '<b>' + x + '</b> has more tens, so ' + x + ' > ' + y + '.'
          : Math.floor(x / 10) < Math.floor(y / 10)
            ? '<b>' + y + '</b> has more tens, so ' + y + ' > ' + x + '.'
            : 'Same tens — compare the ones: ' + (x % 10) + ' vs ' + (y % 10) + ', so <b>' + Math.max(x, y) + '</b> is greater.' }
      ],
      explain: 'Compare tens first; if they are equal, compare ones.'
    };
  },
  concepts: [
    { q: 'In the number 47, what is the 4 worth?', options: ['4 tens — that is 40', '4 ones — that is 4', '4 hundreds — that is 400'], a: 0, why: 'The 4 sits in the tens place, so it means 4 tens = 40. The 7 in the ones place means 7.' },
    { q: 'Which is greater: 53 or 35?', options: ['53 — it has more tens', '35 — 5 is bigger than 3', 'They are equal'], a: 0, why: '53 has 5 tens (50); 35 has only 3 tens (30). More tens means a bigger number, even though the digit 5 appears in 35 too — but in the ones place there.' }
  ]
});

/* ================= GRADE 2 ================= */

topic({
  id: 'addsub100', grade: 2, name: 'Adding & Subtracting to 100', icon: '📚', color: '#0e9e9e',
  blurb: 'Two-digit addition and subtraction with stacking and regrouping.',
  concept: {
    title: 'Stack and Regroup',
    body: [
      'For two-digit addition and subtraction, <b>stack the numbers</b> so ones are under ones and tens are under tens, then work column by column.',
      'If a column is too big (adding) or too small (subtracting), <b>regroup</b>: carry a ten up, or borrow a ten down.'
    ],
    bullets: [
      'Always line up: ones under ones, tens under tens.',
      'Adding: if ones reach 10 or more, carry 1 ten.',
      'Subtracting: if the top ones are smaller, borrow 1 ten.'
    ],
    demo: {
      prompt: '47 + 35 = ?',
      explain: 'Ones: 7 + 5 = 12 → write 2, carry 1 ten. Tens: 4 + 3 + 1 (carried) = 8. So 47 + 35 = 82.',
      build: () => '<pre class="align-pre">  47\n+ 35\n----\n  82</pre>'
    }
  },
  gen(level) {
    const mkAdd = (carry) => {
      let a, b, guard = 0;
      do { a = rint(11, 88); b = rint(11, 88); guard++; }
      while (guard < 50 && ((a % 10) + (b % 10) >= 10) !== carry);
      return { a, b, op: '+' };
    };
    const mkSub = (borrow) => {
      let a, b, guard = 0;
      do { a = rint(21, 98); b = rint(11, a - 1); guard++; }
      while (guard < 50 && ((a % 10) < (b % 10)) !== borrow);
      return { a, b, op: '-' };
    };
    if (level === 1) {
      const { a, b } = mkAdd(false);
      return {
        promptHTML: '<b>' + a + ' + ' + b + '</b> = ?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: a + b },
        steps: [
          { title: 'Stack the numbers', html: '<pre class="align-pre">  ' + a + '\n+ ' + b + '\n----</pre>', viz: '' },
          { title: 'Add the ones', html: (a % 10) + ' + ' + (b % 10) + ' = <b>' + ((a % 10) + (b % 10)) + '</b> — no regrouping needed.' },
          { title: 'Add the tens', html: Math.floor(a / 10) + ' + ' + Math.floor(b / 10) + ' = <b>' + (Math.floor(a / 10) + Math.floor(b / 10)) + '</b> tens. So the answer is <b>' + (a + b) + '</b>.' }
        ],
        explain: 'Stack, add ones, add tens — regroup only when a column reaches 10.'
      };
    }
    if (level === 2) {
      const q = pick(['add-carry', 'sub-borrow']);
      const { a, b, op } = q === 'add-carry' ? mkAdd(true) : mkSub(true);
      if (op === '+') {
        const ones = (a % 10) + (b % 10), carry = Math.floor(ones / 10), onesD = ones % 10;
        const tens = Math.floor(a / 10) + Math.floor(b / 10) + carry;
        return {
          promptHTML: '<b>' + a + ' + ' + b + '</b> = ?',
          inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
          answer: { v: a + b },
          steps: [
            { title: 'Add the ones — regroup!', html: (a % 10) + ' + ' + (b % 10) + ' = ' + ones + '. That is ' + carry + ' ten and ' + onesD + ' ones: write <b>' + onesD + '</b> and carry 1.', viz: '<pre class="align-pre">  ' + a + '\n+ ' + b + '  (carry 1)\n----</pre>' },
            { title: 'Add the tens with the carry', html: Math.floor(a / 10) + ' + ' + Math.floor(b / 10) + ' + 1 = <b>' + tens + '</b> tens.' },
            { title: 'The answer', html: tens + ' tens and ' + onesD + ' ones = <b>' + (a + b) + '</b>.' }
          ],
          explain: 'When ones reach 10 or more, carry 1 ten into the tens column.'
        };
      }
      const borrow = 1, topO = (a % 10) + 10, tensA = Math.floor(a / 10) - 1;
      return {
        promptHTML: '<b>' + a + ' − ' + b + '</b> = ?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: a - b },
        steps: [
          { title: 'Ones — borrow!', html: (a % 10) + ' is smaller than ' + (b % 10) + ', so borrow 1 ten: ones become ' + topO + '.', viz: '<pre class="align-pre">  ' + a + '\n− ' + b + '\n----</pre>' },
          { title: 'Subtract the ones', html: topO + ' − ' + (b % 10) + ' = <b>' + (topO - (b % 10)) + '</b>.' },
          { title: 'Subtract the tens', html: '(' + Math.floor(a / 10) + ' − 1 borrowed) − ' + Math.floor(b / 10) + ' = <b>' + (tensA - Math.floor(b / 10)) + '</b> tens. The answer is <b>' + (a - b) + '</b>.' }
        ],
        explain: 'When the top ones are smaller, borrow 1 ten to make them big enough.'
      };
    }
    const op = pick(['+', '-']);
    if (op === '+') {
      const a = rint(15, 70), b = rint(12, 100 - a);
      const lib = pick(['The school library', 'The book club', 'Classroom shelf']);
      return {
        promptHTML: lib + ' has <b>' + a + '</b> books. People donate <b>' + b + '</b> more books. How many books are there now?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: a + b },
        steps: [
          { title: 'Find the equation', html: '"Donated more" means adding: <b>' + a + ' + ' + b + '</b>.' },
          { title: 'Stack and solve', html: '<pre class="align-pre">  ' + a + '\n+ ' + b + '\n----</pre>' },
          { title: 'The answer', html: 'There are <b>' + (a + b) + '</b> books now.' }
        ],
        explain: 'Translate the story into an equation, then stack and solve.'
      };
    }
    const a = rint(30, 95), b = rint(11, a - 10);
    const shop = pick(['The bakery', 'The toy store', 'The flower shop']);
    return {
      promptHTML: shop + ' had <b>' + a + '</b> items. They sell <b>' + b + '</b> during the day. How many items are left?',
      inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
      answer: { v: a - b },
      steps: [
        { title: 'Find the equation', html: '"Sell" means taking away: <b>' + a + ' − ' + b + '</b>.' },
        { title: 'Stack and solve', html: '<pre class="align-pre">  ' + a + '\n− ' + b + '\n----</pre>' },
        { title: 'The answer', html: 'There are <b>' + (a - b) + '</b> items left.' }
      ],
      explain: 'Translate the story into an equation, then stack and solve.'
    };
  },
  concepts: [
    { q: 'When adding 47 + 35, what do you do first?', options: ['Add the ones (7 + 5), and regroup if they reach 10', 'Add the tens first (4 + 3)', 'It does not matter — any order works the same'], a: 0, why: 'We stack numbers and work from the ones column. 7 + 5 = 12 means write 2 and carry 1 ten.' },
    { q: 'Why do we line up ones under ones and tens under tens?', options: ['So digits of the same value are combined together', 'To make the numbers look bigger', 'So we can use a ruler'], a: 0, why: 'Only digits with the same place value can be added or subtracted directly — that is why they must be stacked.' }
  ]
});

topic({
  id: 'arrays', grade: 2, name: 'Arrays & Repeated Addition', icon: '🔲', color: '#31b06d',
  blurb: 'See multiplication as rows of objects — arrays and repeated addition.',
  concept: {
    title: 'Arrays: Rows × Columns',
    body: [
      'An <b>array</b> is objects arranged in equal rows. If every row has the same number of objects, you can count them fast: <b>rows × objects per row</b>.',
      'Adding the same number over and over is called <b>repeated addition</b> — multiplication is the shortcut: 4 + 4 + 4 = 3 × 4.'
    ],
    bullets: [
      'Array = equal rows. Count one row, then multiply by the number of rows.',
      '4 + 4 + 4 = 3 groups of 4 = 3 × 4 = 12.',
      'The order of the factors does not change the answer.'
    ],
    demo: {
      prompt: 'How many dots are in this array? (3 rows of 4)',
      explain: 'One row has 4 dots and there are 3 rows: 4 + 4 + 4 = 12, which is the same as 3 × 4 = 12.',
      build: () => dotGrid(3, 4, '', 10)
    }
  },
  gen(level) {
    if (level === 1) {
      const rows = rint(2, 5), cols = rint(2, 6);
      const em = pick(['⭐', '🍎', '⚽']);
      return {
        promptHTML: 'These ' + em + 's are in an array:<div style="margin:10px 0">' + dotGrid(rows, cols, em, 11) + '</div>There are <b>' + rows + '</b> rows with <b>' + cols + '</b> ' + em + 's in each row. How many ' + em + 's are there in all?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: rows * cols },
        steps: [
          { title: 'Count one row', html: 'One row has <b>' + cols + '</b> ' + em + 's.', viz: dotGrid(1, cols, em, 11) },
          { title: 'Count the rows', html: 'There are <b>' + rows + '</b> equal rows: ' + Array.from({ length: rows }, (_, i) => cols).join(' + ') + ' = <b>' + (rows * cols) + '</b>.' },
          { title: 'Use multiplication', html: rows + ' rows × ' + cols + ' per row = <b>' + (rows * cols) + '</b>.' }
        ],
        explain: 'Count one row, then multiply by the number of rows.'
      };
    }
    if (level === 2) {
      const c = rint(3, 9), g = rint(2, 6);
      const addends = Array.from({ length: g }, () => c).join(' + ');
      return {
        promptHTML: 'Fill in the missing number:<div style="font-size:22px;margin-top:10px"><b>' + addends + ' = ' + c + ' × ?</b></div>',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: g },
        steps: [
          { title: 'Count the groups', html: 'The sum adds <b>' + c + '</b> exactly <b>' + g + '</b> times.' },
          { title: 'Rewrite as multiplication', html: addends + ' = ' + g + ' groups of ' + c + ' = <b>' + c + ' × ' + g + '</b>. The missing number is <b>' + g + '</b>.' }
        ],
        explain: 'Repeated addition counts how many equal groups there are — that count is the missing factor.'
      };
    }
    const k = rint(2, 6), c = rint(3, 9);
    const item = pick(['pencils', 'crayons', 'cookies', 'marbles']);
    const holder = pick(['boxes', 'bags', 'trays', 'packs']);
    return {
      promptHTML: 'There are <b>' + k + '</b> ' + holder + ' with <b>' + c + '</b> ' + item + ' in each ' + holder.slice(0, -1) + '. How many ' + item + ' are there in all?',
      inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
      answer: { v: k * c },
      steps: [
        { title: 'Picture the array', html: k + ' groups of ' + c + ' is an array with ' + k + ' rows of ' + c + ':', viz: dotGrid(k, c, '⚪', 9) },
        { title: 'Repeated addition', html: Array.from({ length: k }, () => c).join(' + ') + ' = <b>' + (k * c) + '</b>.' },
        { title: 'Multiplication shortcut', html: k + ' × ' + c + ' = <b>' + (k * c) + '</b> ' + item + ' in all.' }
      ],
      explain: 'Equal groups become an array — repeated addition is multiplication.'
    };
  },
  concepts: [
    { q: '3 rows of 4 dots is the same as which sum?', options: ['4 + 4 + 4 = 12', '4 + 4 + 4 + 4 = 16', '3 + 4 = 7'], a: 0, why: 'Each of the 3 rows has 4 dots, so you add 4 three times: 4 + 4 + 4 = 12 = 3 × 4.' },
    { q: 'Why is multiplication a useful shortcut?', options: ['It counts equal groups in one step instead of adding again and again', 'It makes the numbers smaller', 'It removes the need to count'], a: 0, why: 'Repeated addition like 7 + 7 + 7 + 7 is the same as 4 × 7 — multiplication counts the groups for you.' }
  ]
});

topic({
  id: 'sharing', grade: 2, name: 'Equal Sharing (Intro to Division)', icon: '🤝', color: '#f4745c',
  blurb: 'Share things equally — the meaning of division.',
  concept: {
    title: 'Division Means Sharing Equally',
    body: [
      'Sharing equally means every person gets <b>the same amount</b>. Division is the math of equal sharing.',
      'Division is also the opposite of multiplication: if 3 friends each get 4 cookies, that is 3 × 4 = 12 cookies — so 12 ÷ 3 = 4.'
    ],
    bullets: [
      'Equal sharing = every group gets the same number.',
      '12 ÷ 3 = 4 because 3 × 4 = 12.',
      'To check a division answer, multiply it back.'
    ],
    demo: {
      prompt: 'Share 12 cookies among 3 friends. How many each?',
      explain: 'Give out cookies one at a time in a circle until all are gone. Each friend ends with 4 — because 3 × 4 = 12.',
      build: () => dotGrid(3, 4, '🍪', 11)
    }
  },
  gen(level) {
    const k = level === 3 ? rint(2, 6) : rint(2, 5);
    const per = level === 3 ? rint(3, 9) : rint(2, 8);
    const n = k * per;
    const em = pick(['🍪', '🍎', '⭐']);
    if (level === 1) {
      const name = pick(['Mia', 'Leo', 'Ava', 'Sam']);
      return {
        promptHTML: name + ' has <b>' + n + '</b> ' + em + 's and wants to share them <b>equally</b> among <b>' + k + '</b> friends. How many ' + em + 's does each friend get?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: per },
        steps: [
          { title: 'Picture the sharing', html: 'Hand out ' + em + 's one at a time in a circle — each round gives every friend 1:', viz: dotGrid(k, per, em, 11) },
          { title: 'Each row is one friend', html: 'Every friend ends with the same amount: <b>' + per + '</b> ' + em + 's each.' },
          { title: 'Check with multiplication', html: k + ' friends × ' + per + ' each = <b>' + n + '</b> ✓ That is all the ' + em + 's.' }
        ],
        explain: 'Share in a circle until everything is gone — each person gets the same amount.'
      };
    }
    if (level === 2) {
      return {
        promptHTML: 'How many groups of <b>' + k + '</b> can you make from <b>' + n + '</b> objects?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: per },
        steps: [
          { title: 'Circle groups of ' + k, html: 'Take ' + k + ' objects at a time and circle them: you can make <b>' + per + '</b> full circles.' },
          { title: 'That is division', html: n + ' ÷ ' + k + ' = <b>' + per + '</b>, because ' + k + ' × ' + per + ' = ' + n + ' ✓' }
        ],
        explain: '"How many groups of ___" is division — circle equal groups and count them.'
      };
    }
    const name = pick(['Zoe', 'Ben', 'Ivy', 'Max']);
    return {
      promptHTML: name + ' has <b>' + n + '</b> stickers to share equally with <b>' + k + '</b> friends (including ' + name + '). How many stickers does each person get?',
      inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
      answer: { v: per },
      steps: [
        { title: 'Equal sharing means division', html: 'Share ' + n + ' stickers among ' + k + ' people equally: <b>' + n + ' ÷ ' + k + '</b>.' },
        { title: 'Use the multiplication fact', html: 'Ask: ' + k + ' × ? = ' + n + '. Since ' + k + ' × ' + per + ' = ' + n + ', the answer is <b>' + per + '</b>.' },
        { title: 'Check', html: k + ' people × ' + per + ' stickers = ' + n + ' ✓ every sticker is shared.' }
      ],
      explain: 'Division undoes multiplication — find the factor that makes the sharing work.'
    };
  },
  concepts: [
    { q: '12 cookies are shared equally among 3 friends. How many does each friend get?', options: ['4', '9', '3'], a: 0, why: '12 ÷ 3 = 4, because 3 × 4 = 12. Every friend gets the same — that is what equal sharing means.' },
    { q: 'Division is the opposite of…', options: ['Multiplication', 'Addition', 'Counting'], a: 0, why: 'Multiplication builds equal groups (3 × 4 = 12); division splits them back apart (12 ÷ 3 = 4).' }
  ]
});

/* ================= GRADE 3 ================= */

topic({
  id: 'mult3', grade: 3, name: 'Multiplication Strategies', icon: '✖️', color: '#7a68f0',
  blurb: 'Multiply with facts, split strategies, and word problems.',
  concept: {
    title: 'Break It Apart to Multiply',
    body: [
      'Hard multiplications become easy when you <b>split</b> a number into tens and ones, multiply each part, and add the results. This is the partial-products strategy.',
      'Example: 23 × 4 = (20 × 4) + (3 × 4) = 80 + 12 = 92. Splitting works because of place value.'
    ],
    bullets: [
      'Split: 23 = 20 + 3.',
      'Multiply each part: 20 × 4 = 80 and 3 × 4 = 12.',
      'Add the parts: 80 + 12 = 92.'
    ],
    demo: {
      prompt: '23 × 4 = ?',
      explain: 'Split 23 into 20 + 3. Then 20 × 4 = 80 and 3 × 4 = 12. Adding: 80 + 12 = 92.',
      build: () => '<pre class="align-pre">23 × 4\n= (20 × 4) + (3 × 4)\n= 80 + 12\n= 92</pre>'
    }
  },
  gen(level) {
    if (level === 1) {
      const a = rint(2, 10), b = rint(2, 10);
      return {
        promptHTML: '<b>' + a + ' × ' + b + '</b> = ?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: a * b },
        steps: [
          { title: 'Use a fact or skip-count', html: 'Skip-count by ' + a + ', ' + b + ' times: ' + Array.from({ length: b }, (_, i) => a * (i + 1)).join(', ') + '.' },
          { title: 'The answer', html: '<b>' + a + ' × ' + b + ' = ' + (a * b) + '</b>.' }
        ],
        explain: 'Multiplication facts come from skip-counting — or use a known fact to find a new one.'
      };
    }
    if (level === 2) {
      const a = rint(12, 59), b = rint(2, 9);
      const t = Math.floor(a / 10) * 10, o = a % 10;
      return {
        promptHTML: '<b>' + a + ' × ' + b + '</b> = ?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: a * b },
        steps: [
          { title: 'Split into tens and ones', html: '<b>' + a + ' = ' + t + ' + ' + o + '</b>.' },
          { title: 'Multiply each part', html: t + ' × ' + b + ' = <b>' + (t * b) + '</b> and ' + o + ' × ' + b + ' = <b>' + (o * b) + '</b>.' },
          { title: 'Add the parts', html: (t * b) + ' + ' + (o * b) + ' = <b>' + (a * b) + '</b>.' }
        ],
        explain: 'Split the bigger number by place value, multiply each part, then add.'
      };
    }
    const k = rint(12, 29), c = rint(3, 9);
    const item = pick(['markers', 'pencils', 'notebooks', 'crayon boxes']);
    return {
      promptHTML: 'A school orders <b>' + k + '</b> ' + (c === 1 ? 'box' : 'boxes') + ' of ' + item + ', with <b>' + c + '</b> in each box. How many ' + item + ' are there in all?',
      inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
      answer: { v: k * c },
      steps: [
        { title: 'Find the equation', html: k + ' boxes × ' + c + ' per box = <b>' + k + ' × ' + c + '</b>.' },
        { title: 'Split to multiply', html: k + ' = ' + (Math.floor(k / 10) * 10) + ' + ' + (k % 10) + '. Then (' + (Math.floor(k / 10) * 10) + ' × ' + c + ') + (' + (k % 10) + ' × ' + c + ') = ' + (Math.floor(k / 10) * 10 * c) + ' + ' + (k % 10 * c) + ' = <b>' + (k * c) + '</b>.' },
        { title: 'The answer', html: 'There are <b>' + (k * c) + '</b> ' + item + ' in all.' }
      ],
      explain: 'Turn the story into k × c, then split one factor to multiply in pieces.'
    };
  },
  concepts: [
    { q: 'Why does 23 × 4 = (20 × 4) + (3 × 4)?', options: ['Because 23 can be split into 20 + 3, and each part is multiplied by 4', 'Because 4 is a small number', 'Because addition and multiplication are the same thing'], a: 0, why: 'Place value lets us split 23 into 20 + 3. Multiplying each part and adding gives the same answer: 80 + 12 = 92.' },
    { q: 'What is 6 × 8?', options: ['48', '42', '54'], a: 0, why: '6 × 8 = 48. A trick: 6 × 8 = (5 × 8) + (1 × 8) = 40 + 8 = 48.' }
  ]
});

topic({
  id: 'divfacts', grade: 3, name: 'Division & Remainders', icon: '➗', color: '#3aa0ff',
  blurb: 'Division facts, dividing with remainders, and checking your work.',
  concept: {
    title: 'Division with Remainders',
    body: [
      'Sometimes things do not split evenly. The leftover pieces are called the <b>remainder</b>.',
      'Every division answer can be checked: <b>divisor × quotient + remainder = dividend</b>. If that equation is true, the answer is right.'
    ],
    bullets: [
      '27 ÷ 4 = 6 remainder 3, because 4 × 6 = 24 and 27 − 24 = 3.',
      'The remainder is always SMALLER than the divisor.',
      'Check: divisor × quotient + remainder = dividend.'
    ],
    demo: {
      prompt: '27 ÷ 4 = ?',
      explain: '4 × 6 = 24, which is the biggest multiple of 4 that fits in 27. 27 − 24 = 3 is left over. So 27 ÷ 4 = 6 remainder 3.',
      build: () => '<pre class="align-pre">27 ÷ 4 = 6 R 3\nCheck: 4 × 6 + 3 = 27 ✓</pre>'
    }
  },
  gen(level) {
    if (level === 1) {
      const b = rint(2, 10), q = rint(2, 10), n = b * q;
      return {
        promptHTML: '<b>' + n + ' ÷ ' + b + '</b> = ?',
        inputs: [{ type: 'number', key: 'v', label: 'Answer' }],
        answer: { v: q },
        steps: [
          { title: 'Think multiplication', html: 'Ask: ' + b + ' × ? = ' + n + '.' },
          { title: 'Use a fact', html: b + ' × ' + q + ' = ' + n + ', so <b>' + n + ' ÷ ' + b + ' = ' + q + '</b>. Check: ' + b + ' × ' + q + ' = ' + n + ' ✓' }
        ],
        explain: 'Division facts are multiplication facts backwards.'
      };
    }
    const b = rint(2, 9);
    let n, q, r;
    do { n = rint(13, 95); q = Math.floor(n / b); r = n % b; } while (r === 0);
    if (level === 2) {
      return {
        promptHTML: 'Divide: <b>' + n + ' ÷ ' + b + '</b>. Find the quotient <b>and</b> the remainder.',
        inputs: [
          { type: 'number', key: 'q', label: 'Quotient' },
          { type: 'number', key: 'r', label: 'Remainder' }
        ],
        answer: { q: q, r: r },
        steps: [
          { title: 'Find the biggest multiple', html: 'What is the biggest multiple of ' + b + ' that fits inside ' + n + '? It is ' + b + ' × ' + q + ' = <b>' + (b * q) + '</b>.' },
          { title: 'Subtract to find the remainder', html: n + ' − ' + (b * q) + ' = <b>' + r + '</b>. Since ' + r + ' < ' + b + ', we stop: the answer is <b>' + q + ' remainder ' + r + '</b>.' },
          { title: 'Check', html: b + ' × ' + q + ' + ' + r + ' = ' + (b * q + r) + ' = ' + n + ' ✓', viz: V.longDivisionHTML(n, b, q) }
        ],
        explain: 'Divide, multiply back, subtract — the leftover is the remainder. Always check.'
      };
    }
    const k = rint(2, 8), per = rint(3, 9), rem = rint(1, k - 1);
    const nn = k * per + rem;
    const item = pick(['stickers', 'trading cards', 'crayons']);
    const name = pick(['Zoe', 'Ben', 'Ivy', 'Max']);
    return {
      promptHTML: name + ' has <b>' + nn + '</b> ' + item + ' to share equally among <b>' + k + '</b> friends. How many does each friend get, and how many are left over?',
      inputs: [
        { type: 'number', key: 'q', label: 'Each friend gets' },
        { type: 'number', key: 'r', label: 'Left over' }
      ],
      answer: { q: per, r: rem },
      steps: [
        { title: 'Share as evenly as possible', html: nn + ' ÷ ' + k + ': the biggest equal share is ' + k + ' × ' + per + ' = <b>' + (k * per) + '</b>.' },
        { title: 'Find the leftover', html: nn + ' − ' + (k * per) + ' = <b>' + rem + '</b> left over (smaller than ' + k + ' ✓).' },
        { title: 'The answer', html: 'Each friend gets <b>' + per + '</b> ' + item + 's and <b>' + rem + '</b> are left over. Check: ' + k + ' × ' + per + ' + ' + rem + ' = ' + nn + ' ✓' }
      ],
      explain: 'Share as evenly as possible; the leftover is the remainder — always smaller than the number of sharers.'
    };
  },
  concepts: [
    { q: '27 ÷ 4 = 6 remainder 3. Which check is correct?', options: ['4 × 6 + 3 = 27', '4 × 6 − 3 = 27', '4 + 6 + 3 = 13'], a: 0, why: 'Every division checks out with divisor × quotient + remainder = dividend: 4 × 6 + 3 = 24 + 3 = 27 ✓' },
    { q: 'If 5 friends share 21 stickers equally, how many are left over?', options: ['1', '2', '0'], a: 0, why: '5 × 4 = 20, which is the biggest multiple of 5 inside 21. 21 − 20 = 1 left over. (Remainder 1 is smaller than 5 ✓)' }
  ]
});

topic({
  id: 'perimarea', grade: 3, name: 'Perimeter & Area', icon: '📐', color: '#f5a623',
  blurb: 'Measure the distance around a rectangle and the space inside it.',
  concept: {
    title: 'Around vs. Inside',
    body: [
      '<b>Perimeter</b> is the distance <b>around</b> the outside of a shape — like walking along the fence. For a rectangle: add all four sides, or 2 × (width + length).',
      '<b>Area</b> is the space <b>inside</b> — how many unit squares fit. For a rectangle: area = width × length.'
    ],
    bullets: [
      'Perimeter = w + h + w + h = 2 × (w + h). Measured in cm (a length).',
      'Area = w × h. Measured in square cm (a count of squares).',
      'Perimeter walks the fence; area fills the floor.'
    ],
    demo: {
      prompt: 'A rectangle is 6 cm wide and 4 cm tall. Find its perimeter and area.',
      explain: 'Perimeter = 6 + 4 + 6 + 4 = 20 cm (walking around). Area = 6 × 4 = 24 square cm (24 unit squares fit inside).',
      build: () => rectSvg(6, 4, 'area', 'Perimeter = 20 cm · Area = 24 sq cm')
    }
  },
  gen(level) {
    if (level === 1) {
      const w = rint(3, 12), h = rint(3, 12);
      return {
        promptHTML: 'Find the <b>perimeter</b> of a rectangle that is <b>' + w + ' cm</b> wide and <b>' + h + ' cm</b> tall.',
        inputs: [{ type: 'number', key: 'v', label: 'Perimeter (cm)' }],
        answer: { v: 2 * (w + h) },
        steps: [
          { title: 'Picture the rectangle', html: 'Perimeter is the distance around all four sides:', viz: rectSvg(w, h, 'perimeter') },
          { title: 'Add all four sides', html: w + ' + ' + h + ' + ' + w + ' + ' + h + ' = <b>' + (2 * w + 2 * h) + ' cm</b>.' },
          { title: 'Shortcut', html: '2 × (' + w + ' + ' + h + ') = 2 × ' + (w + h) + ' = <b>' + (2 * (w + h)) + ' cm</b> ✓' }
        ],
        explain: 'Perimeter walks around the outside — add all four sides.'
      };
    }
    if (level === 2) {
      const w = rint(3, 12), h = rint(3, 12);
      return {
        promptHTML: 'Find the <b>area</b> of a rectangle that is <b>' + w + ' cm</b> wide and <b>' + h + ' cm</b> tall.',
        inputs: [{ type: 'number', key: 'v', label: 'Area (sq cm)' }],
        answer: { v: w * h },
        steps: [
          { title: 'Picture the squares', html: 'Area counts how many 1 cm × 1 cm squares fit inside:', viz: rectSvg(w, h, 'area') },
          { title: 'Multiply', html: 'Area = width × height = ' + w + ' × ' + h + ' = <b>' + (w * h) + ' square cm</b>.' }
        ],
        explain: 'Area fills the inside — width times height gives the number of unit squares.'
      };
    }
    const w = rint(2, 12), h = rint(2, 12), P = 2 * (w + h);
    return {
      promptHTML: 'A rectangle has perimeter <b>' + P + ' cm</b> and width <b>' + w + ' cm</b>. What is its <b>length (height)</b>?',
      inputs: [{ type: 'number', key: 'v', label: 'Length (cm)' }],
      answer: { v: h },
      steps: [
        { title: 'Write the perimeter equation', html: 'Perimeter = w + h + w + h, so <b>' + P + ' = ' + w + ' + h + ' + w + ' + h</b>, which means ' + P + ' = ' + (2 * w) + ' + 2h.' },
        { title: 'Undo step by step', html: 'Subtract the two widths: ' + P + ' − ' + (2 * w) + ' = <b>' + (P - 2 * w) + '</b>. That is 2 × h.' },
        { title: 'Divide', html: (P - 2 * w) + ' ÷ 2 = <b>' + h + '</b>. Check: ' + w + ' + ' + h + ' + ' + w + ' + ' + h + ' = ' + P + ' ✓' }
      ],
      explain: 'Undo the perimeter formula: subtract both known widths, then halve what is left.'
    };
  },
  concepts: [
    { q: 'What does perimeter mean?', options: ['The distance around the outside of a shape', 'The space inside a shape', 'Half of the area'], a: 0, why: 'Perimeter walks around the outside (like a fence). Area is the space inside (like the floor).' },
    { q: 'A rectangle is 6 cm by 4 cm. What is its perimeter?', options: ['20 cm — add all four sides: 6 + 4 + 6 + 4', '24 cm — that is the area', '10 cm — just 6 + 4'], a: 0, why: 'Perimeter adds all four sides: 6 + 4 + 6 + 4 = 20 cm. (24 is the AREA: 6 × 4.)' }
  ]
});