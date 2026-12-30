/* «من بحر» — monthly report per business (for screenshots). Owner-only: needs the report key. */
(function () {
  'use strict';
  var C = window.MNB || {};
  var root = document.getElementById('report');
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var LOGO = window.MNB_LOGO || '../assets/min-bahr-logo-light.svg';
  var LOGO_PNG = window.MNB_LOGO_PNG || '../assets/min-bahr-logo-on-navy.png';
  var S = { key: '', data: null, names: {}, code: '', month: '' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function monthLabel(m) { var p = m.split('-'); return MONTHS[(+p[1]) - 1] + ' ' + p[0]; }
  function prevMonth(m) { var p = m.split('-'), y = +p[0], n = +p[1] - 1; if (n < 1) { n = 12; y--; } return y + '-' + (n < 10 ? '0' : '') + n; }
  function thisMonth() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1); }
  function logo() { return '<img src="' + esc(LOGO) + '" alt="من بحر" data-png="' + esc(LOGO_PNG) + '" onerror="if(!this.dataset.f){this.dataset.f=1;this.src=this.dataset.png}else{this.outerHTML=\'<span class=wordmark>من بحر</span>\'}">'; }

  function parseCSV(text) {
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    var head = rows.shift() || [];
    return rows.map(function (r) { var o = {}; head.forEach(function (h, j) { o[h.trim()] = (r[j] || '').trim(); }); return o; });
  }
  function loadNames() {
    if (window.MNB_SAMPLE && !C.SHEET_ID) { window.MNB_SAMPLE.businesses.forEach(function (b) { S.names[b['الرمز']] = b['اسم النشاط']; }); return Promise.resolve(); }
    if (!C.SHEET_ID) return Promise.resolve();
    return fetch('https://docs.google.com/spreadsheets/d/' + C.SHEET_ID + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent('المشاريع'))
      .then(function (r) { return r.text(); }).then(function (t) { parseCSV(t).forEach(function (b) { if (b['الرمز']) S.names[b['الرمز']] = b['اسم النشاط']; }); })
      .catch(function () {});
  }
  function loadCounts() {
    if (window.MNB_REPORT_DEMO) return Promise.resolve(window.MNB_REPORT_DEMO);
    return fetch(C.COUNTER_URL + '?key=' + encodeURIComponent(S.key)).then(function (r) { return r.json(); });
  }

  function login(msg) {
    root.innerHTML = '<div class="r-panel"><h1 class="hand">تقارير «من بحر»</h1><p>هذه الصفحة لك فقط. اكتب كلمة سر التقرير (نفس اللي في العدّاد).</p>' +
      (msg ? '<p class="r-err">' + esc(msg) + '</p>' : '') +
      '<form id="kf"><input id="key" type="password" autocomplete="current-password" placeholder="كلمة السر"><button class="btn-water" type="submit">دخول</button></form></div>';
    document.getElementById('kf').addEventListener('submit', function (e) { e.preventDefault(); S.key = document.getElementById('key').value.trim(); store('mnb-report-key', S.key); start(); });
  }

  function start() {
    if (!window.MNB_REPORT_DEMO && !C.COUNTER_URL) { root.innerHTML = '<div class="r-panel"><p>العدّاد غير مربوط بعد: الصق رابطه في assets/config.js (COUNTER_URL).</p></div>'; return; }
    S.key = S.key || store('mnb-report-key') || '';
    if (!S.key && !window.MNB_REPORT_DEMO) return login();
    root.innerHTML = '<div class="r-panel"><p>جاري التحميل…</p></div>';
    Promise.all([loadCounts(), loadNames()]).then(function (r) {
      var res = r[0];
      if (!res || !res.ok) { store('mnb-report-key', null); S.key = ''; return login('كلمة السر غير صحيحة.'); }
      S.data = res.data || {}; S.updated = res.updated;
      var codes = Object.keys(S.data);
      Object.keys(S.names).forEach(function (c) { if (codes.indexOf(c) < 0) codes.push(c); });
      S.codes = codes;
      S.code = S.code || codes[0] || '';
      S.month = S.month || thisMonth();
      render();
    }).catch(function () { root.innerHTML = '<div class="r-panel"><p>تعذّر الاتصال بالعدّاد. جرّب بعد شوي.</p></div>'; });
  }

  function stats(code, month) {
    var m = (S.data[code] || {})[month] || { wa: 0, call: 0, link: 0, items: {} };
    var link = m.link || 0, short = m.short || 0; // v2.7: page openings = view + short (short = mnbahr.com/CODE)
    return { wa: m.wa || 0, call: m.call || 0, link: link, total: (m.wa || 0) + (m.call || 0) + link, open: (m.view || 0) + short, short: short, items: m.items || {} };
  }
  // v3.5: the card opens with one friendly sentence. The counter knows visits and presses, not people:
  // never write "40 people", or that the same visitors pressed the button.
  function times(n) { return n === 1 ? 'مرة وحدة' : n === 2 ? 'مرتين' : n + (few(n) ? ' مرات' : ' مرة'); }
  function few(n) { var h = n % 100; return h >= 3 && h <= 10; }
  function say(s, month) {
    var m = 'في ' + MONTHS[(+month.split('-')[1]) - 1] + '، ';
    if (s.open) return m + 'زار الناس صفحتكم ' + times(s.open) + (s.total ? '، وضغطوا زر التواصل معكم ' + times(s.total) : '') + '.';
    if (s.total) return m + 'ضغط الناس زر التواصل معكم ' + times(s.total) + '.';
    return m + 'ما وصلت صفحتكم زيارات بعد.';
  }
  function trend(now, before) {
    if (!before) return now ? '<span class="r-up">أول شهر</span>' : '';
    var d = now - before, pct = Math.round(Math.abs(d) / before * 100);
    if (!d) return '<span>نفس الشهر الماضي</span>';
    return d > 0 ? '<span class="r-up">▲ ' + pct + '% عن الشهر الماضي</span>' : '<span class="r-down">▼ ' + pct + '% عن الشهر الماضي</span>';
  }

  function render() {
    var months = {}; months[thisMonth()] = 1; months[prevMonth(thisMonth())] = 1;
    Object.keys(S.data).forEach(function (c) { Object.keys(S.data[c]).forEach(function (m) { months[m] = 1; }); });
    var mlist = Object.keys(months).sort().reverse();
    var cur = stats(S.code, S.month), prev = stats(S.code, prevMonth(S.month));
    var top = Object.keys(cur.items).map(function (k) { return [k, cur.items[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3);
    var name = S.names[S.code] || S.code;
    var nocount = store('mnb-nocount') === '1';

    var all = S.codes.map(function (c) { var s = stats(c, S.month); return '<tr><td>' + esc(S.names[c] || c) + '</td><td>' + s.open + '</td><td>' + s.wa + '</td><td>' + s.call + '</td><td>' + s.link + '</td><td><b>' + s.total + '</b></td></tr>'; }).join('');

    root.innerHTML =
      '<div class="r-controls"><label>النشاط <select id="code">' + S.codes.map(function (c) { return '<option value="' + esc(c) + '"' + (c === S.code ? ' selected' : '') + '>' + esc(S.names[c] || c) + '</option>'; }).join('') + '</select></label>' +
      '<label>الشهر <select id="month">' + mlist.map(function (m) { return '<option value="' + m + '"' + (m === S.month ? ' selected' : '') + '>' + monthLabel(m) + '</option>'; }).join('') + '</select></label></div>' +

      '<div class="r-card" id="card">' +
        '<div class="r-top"><div class="logo">' + logo() + '</div><span>التفاعل على صفحتكم</span></div>' +
        '<div class="r-body">' +
          '<p class="r-month">' + monthLabel(S.month) + '</p>' +
          '<h1 class="hand">' + esc(name) + '</h1>' +
          '<p class="hand" style="font-size:19px;font-weight:600;line-height:1.7;color:var(--deep)">' + esc(say(cur, S.month)) + '</p>' +
          (cur.open ? '<div class="r-big"><b>' + cur.open + '</b><span>' + (few(cur.open) ? 'زيارات' : 'زيارة') + ' لصفحتكم على «من بحر»</span>' +
            (cur.short ? '<span>منها ' + cur.short + ' من عنوانكم القصير <bdi dir="ltr">' + esc(C.DOMAIN || 'mnbahr.com') + '/' + esc(S.code) + '</bdi></span>' : '') + trend(cur.open, prev.open) + '</div>' +
            '<div class="r-tiles"><div style="grid-column:1/-1"><span>ضغطوا زر التواصل معكم</span><b>' + cur.total + '</b>' + (prev.total ? trend(cur.total, prev.total) : '') + '</div></div>'
          : '<div class="r-big"><b>' + cur.total + '</b><span>' + (few(cur.total) ? 'مرات' : 'مرة') + ' ضغطوا زر التواصل معكم من «من بحر»</span>' + trend(cur.total, prev.total) + '</div>') +
          '<div class="r-tiles"><div><span>واتساب</span><b>' + cur.wa + '</b></div><div><span>اتصال</span><b>' + cur.call + '</b></div>' + (cur.link ? '<div style="grid-column:1/-1"><span>رابط الطلب (انستقرام، جاهز…)</span><b>' + cur.link + '</b></div>' : '') + '</div>' +
          (top.length ? '<div class="r-top3"><p>أكثر المنتجات اللي ضغطوا زر طلبها</p>' + top.map(function (t, i) { return '<div><span class="n">' + (i + 1) + '</span><span>' + esc(t[0]) + '</span><b>' + t[1] + '</b></div>'; }).join('') + '</div>' : '') +
          '<p class="r-note">' + (cur.open ? 'نحسب زيارة الصفحة وكل زر مرة وحدة لكل جهاز في اليوم.' : 'نحسب كل زر مرة وحدة لكل جهاز في اليوم.') + ' الطلبات الفعلية تعرفونها من الرسائل اللي تبدأ بـ «' + esc(C.WA_PREFILL || 'مرحبًا، شفت صفحتك على «من بحر»') + '».</p>' +
        '</div>' +
        '<div class="r-foot"><span dir="ltr">' + esc(C.DOMAIN || 'mnbahr.com') + '</span><span dir="ltr">@' + esc(C.INSTAGRAM || 'mn.bahr') + '</span></div>' +
      '</div>' +
      '<p class="r-hint">خذ لقطة شاشة للبطاقة وأرسلها لصاحب النشاط على واتساب.' + (S.updated ? ' آخر تحديث: ' + esc(S.updated) : '') + '</p>' +

      '<div class="r-panel"><h2 class="hand">كل المشاريع · ' + monthLabel(S.month) + '</h2><table class="r-table"><thead><tr><th>النشاط</th><th>فتح الصفحة</th><th>واتساب</th><th>اتصال</th><th>رابط</th><th>مجموع الضغطات</th></tr></thead><tbody>' + all + '</tbody></table>' +
        '<div class="r-actions"><button type="button" class="chip" id="nc" aria-pressed="' + nocount + '">' + (nocount ? '✓ ضغطاتي من هذا الجهاز ما تنحسب' : 'لا تحسب ضغطاتي من هذا الجهاز') + '</button>' +
        '<button type="button" class="chip" id="out">خروج</button></div></div>';

    document.getElementById('code').addEventListener('change', function (e) { S.code = e.target.value; render(); });
    document.getElementById('month').addEventListener('change', function (e) { S.month = e.target.value; render(); });
    document.getElementById('nc').addEventListener('click', function () { store('mnb-nocount', nocount ? null : '1'); render(); });
    document.getElementById('out').addEventListener('click', function () { store('mnb-report-key', null); S.key = ''; login(); });
  }

  start();
})();
