(function () {
  'use strict';

  /* ---------- 별 (밤하늘) ---------- */
  function makeStars() {
    var sky = document.getElementById('sky');
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 140; i++) {
      var s = document.createElement('i');
      s.className = 'star' + (Math.random() < 0.3 ? ' twinkle' : '');
      var size = Math.random() < 0.85 ? 1 + Math.random() : 2 + Math.random() * 1.2;
      s.style.cssText =
        'left:' + (Math.random() * 100).toFixed(2) + '%;' +
        'top:' + (Math.random() * 100).toFixed(2) + '%;' +
        'width:' + size.toFixed(1) + 'px;height:' + size.toFixed(1) + 'px;' +
        '--d:' + (3 + Math.random() * 4).toFixed(1) + 's;' +
        '--delay:' + (Math.random() * 4).toFixed(1) + 's;' +
        'opacity:' + (0.35 + Math.random() * 0.6).toFixed(2);
      frag.appendChild(s);
    }
    sky.appendChild(frag);
  }

  /* ---------- 달력 ---------- */
  function renderCalendar() {
    var sec = document.getElementById('calendar');
    var year = +sec.dataset.year, month = +sec.dataset.month, day = +sec.dataset.day;
    document.getElementById('cal-title').textContent = year + '년 ' + month + '월';
    var grid = document.getElementById('cal-grid');
    var html = '';
    ['일', '월', '화', '수', '목', '금', '토'].forEach(function (d, i) {
      html += '<div class="dow' + (i === 0 ? ' sun' : '') + '" role="columnheader">' + d + '</div>';
    });
    buildMonthGrid(year, month).forEach(function (week) {
      week.forEach(function (d, i) {
        if (d === null) { html += '<div class="day"></div>'; return; }
        var cls = 'day' + (i === 0 ? ' sun' : '') + (d === day ? ' wedding-day' : '');
        html += '<div class="' + cls + '" role="cell">' + d + '</div>';
      });
    });
    grid.innerHTML = html;
  }

  /* ---------- 길찾기 링크 ---------- */
  function setMapLinks() {
    var sec = document.getElementById('location');
    var links = buildMapLinks(sec.dataset.place);
    document.getElementById('link-naver').href = sec.dataset.naver || links.naver;
    document.getElementById('link-kakao').href = links.kakao;
    document.getElementById('link-tmap').href = links.tmap;
  }

  /* ---------- 네이버 지도 ---------- */
  function initNaverMap() {
    var sec = document.getElementById('location');
    var key = sec.dataset.naverKey;
    if (!key) return; // 키가 없으면 안내 링크를 그대로 둡니다
    var s = document.createElement('script');
    s.src = 'https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=' + encodeURIComponent(key);
    s.onload = function () {
      var pos = new naver.maps.LatLng(parseFloat(sec.dataset.lat), parseFloat(sec.dataset.lng));
      var el = document.getElementById('naver-map');
      el.innerHTML = '';
      var map = new naver.maps.Map(el, { center: pos, zoom: 16, scaleControl: false, mapDataControl: false });
      new naver.maps.Marker({ position: pos, map: map });
    };
    document.head.appendChild(s);
  }

  /* ---------- 갤러리 확대 보기 ---------- */
  var photos = [];
  var current = 0;
  var lightbox, lbImg;

  function showPhoto(index) {
    current = wrapIndex(index, photos.length);
    lbImg.src = photos[current].src;
    lbImg.alt = photos[current].alt;
  }
  function openLightbox(index) {
    showPhoto(index);
    lightbox.hidden = false;
    document.body.classList.add('lb-open');
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.removeAttribute('src');
    document.body.classList.remove('lb-open');
  }
  function initGallery() {
    lightbox = document.getElementById('lightbox');
    lbImg = document.getElementById('lb-img');
    photos = Array.prototype.slice.call(document.querySelectorAll('#gallery-grid img'));
    document.querySelectorAll('#gallery-grid .thumb').forEach(function (btn) {
      btn.addEventListener('click', function () { openLightbox(+btn.dataset.index); });
    });
    document.getElementById('lb-close').addEventListener('click', closeLightbox);
    document.getElementById('lb-prev').addEventListener('click', function () { showPhoto(current - 1); });
    document.getElementById('lb-next').addEventListener('click', function () { showPhoto(current + 1); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') showPhoto(current - 1);
      else if (e.key === 'ArrowRight') showPhoto(current + 1);
    });
    var startX = null;
    lightbox.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) >= 50) showPhoto(current + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- 계좌번호 복사 ---------- */
  function copyText(text) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return Promise.resolve(!!ok);
      } catch (err) {
        return Promise.resolve(false);
      }
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    }
    return fallback();
  }
  function initAccounts() {
    document.querySelectorAll('.copy').forEach(function (btn) {
      btn.addEventListener('click', function () {
        copyText(btn.dataset.account).then(function (ok) {
          var label = btn.textContent;
          if (ok) {
            btn.textContent = '복사됨';
          } else {
            btn.textContent = '길게 눌러 복사';
            var info = btn.parentNode.querySelector('.acc-info');
            var range = document.createRange();
            range.selectNodeContents(info);
            var sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
          }
          setTimeout(function () { btn.textContent = label === '복사됨' ? '복사' : label; }, 1800);
        });
      });
    });
  }

  /* ---------- 스크롤 등장 ---------- */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  // 배경은 사진(images/night-sky.jpg)을 쓰므로 CSS 별은 그리지 않습니다.
  renderCalendar();
  setMapLinks();
  initNaverMap();
  initGallery();
  initAccounts();
  initReveal();
})();
