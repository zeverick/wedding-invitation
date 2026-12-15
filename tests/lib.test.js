const test = require('node:test');
const assert = require('node:assert');
const { buildMonthGrid, buildMapLinks, wrapIndex } = require('../lib.js');

// Task 2: calendar
test('2027-05: 1일은 토요일이고 6주이며 마지막 주는 [30,31,null x5]', () => {
  const grid = buildMonthGrid(2027, 5);
  assert.deepStrictEqual(grid[0], [null, null, null, null, null, null, 1]);
  assert.strictEqual(grid.length, 6);
  assert.deepStrictEqual(grid[5], [30, 31, null, null, null, null, null]);
});
test('2027-08: 1일이 일요일이면 첫 주가 1부터 시작한다', () => {
  assert.strictEqual(buildMonthGrid(2027, 8)[0][0], 1);
});
test('2028-02: 윤년이라 29일까지 있다', () => {
  assert.strictEqual(buildMonthGrid(2028, 2).flat().filter(Boolean).length, 29);
});
test('2027-02: 28일까지 있다', () => {
  assert.strictEqual(buildMonthGrid(2027, 2).flat().filter(Boolean).length, 28);
});

// Task 3: map links
test('한글과 공백이 인코딩된다', () => {
  const l = buildMapLinks('○○웨딩홀 서울 강남구').kakao;
  assert.ok(l.startsWith('https://map.kakao.com/link/search/'));
  assert.ok(!l.includes(' ') && !l.includes('○'));
});
test('특수문자 &와 #가 쿼리를 깨지 않는다', () => {
  const l = buildMapLinks('A&B #1').naver;
  assert.ok(!l.includes('&') && !l.includes('#'));
  assert.ok(l.includes('%26') && l.includes('%23'));
});
test('세 서비스 링크가 모두 있다', () => {
  assert.deepStrictEqual(Object.keys(buildMapLinks('x')).sort(), ['kakao', 'naver', 'tmap']);
});

// Task 4: gallery wrap
test('wrapIndex는 처음과 끝을 이어 준다', () => {
  assert.strictEqual(wrapIndex(-1, 6), 5);
  assert.strictEqual(wrapIndex(6, 6), 0);
  assert.strictEqual(wrapIndex(3, 6), 3);
});
