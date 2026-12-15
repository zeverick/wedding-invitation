// 화면과 무관한 순수 함수 모음. 브라우저에서는 전역 함수로, Node 테스트에서는 require로 쓴다.

/** 달력 칸. month는 1~12, 주는 일요일부터, 달에 속하지 않는 칸은 null. */
function buildMonthGrid(year, month) {
  var firstDay = new Date(year, month - 1, 1).getDay();
  var daysInMonth = new Date(year, month, 0).getDate();
  var cells = [];
  for (var i = 0; i < firstDay; i++) cells.push(null);
  for (var d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  var weeks = [];
  for (var w = 0; w < cells.length; w += 7) weeks.push(cells.slice(w, w + 7));
  return weeks;
}

/** 길찾기 링크. 검색어는 반드시 인코딩한다. */
function buildMapLinks(query) {
  var q = encodeURIComponent(query);
  return {
    naver: 'https://map.naver.com/p/search/' + q,
    kakao: 'https://map.kakao.com/link/search/' + q,
    tmap: 'tmap://search?name=' + q
  };
}

/** 범위를 벗어난 인덱스를 처음과 끝으로 이어 준다. */
function wrapIndex(index, length) {
  return ((index % length) + length) % length;
}

if (typeof module !== 'undefined') {
  module.exports = { buildMonthGrid: buildMonthGrid, buildMapLinks: buildMapLinks, wrapIndex: wrapIndex };
}
