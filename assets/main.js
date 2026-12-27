(function () {
  'use strict';

  /* ---------- opening hours, in the gym's own time zone ---------- */
  var HOURS = {
    0: [[7, 0], [13, 0]],              // Sunday
    1: [[5, 30], [22, 30]],
    2: [[5, 30], [22, 30]],
    3: [[5, 30], [22, 30]],
    4: [[5, 30], [22, 30]],
    5: [[5, 30], [22, 30]],
    6: [[6, 0], [21, 0]]               // Saturday
  };

  function istParts() {
    var fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit',
      minute: '2-digit', hour12: false
    });
    var parts = fmt.formatToParts(new Date());
    var out = {};
    parts.forEach(function (p) { out[p.type] = p.value; });
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
      day: days[out.weekday],
      mins: (parseInt(out.hour, 10) % 24) * 60 + parseInt(out.minute, 10)
    };
  }

  function clock(mins) {
    var h = Math.floor(mins / 60), m = mins % 60;
    var h12 = h % 12 === 0 ? 12 : h % 12;
    var ap = h < 12 ? 'am' : 'pm';
    return h12 + (m ? ':' + (m < 10 ? '0' + m : m) : '') + ' ' + ap;
  }

  function status() {
    var now = istParts();
    var today = HOURS[now.day];
    if (now.mins >= today[0][0] * 60 + today[0][1] && now.mins < today[1][0] * 60 + today[1][1]) {
      return { open: true, text: 'Open now · till ' + clock(today[1][0] * 60 + today[1][1]) };
    }
    if (now.mins < today[0][0] * 60 + today[0][1]) {
      return { open: false, text: 'Closed · opens ' + clock(today[0][0] * 60 + today[0][1]) + ' today' };
    }
    var next = (now.day + 1) % 7;
    var names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return {
      open: false,
      text: 'Closed · opens ' + clock(HOURS[next][0][0] * 60 + HOURS[next][0][1]) + ' ' + names[next]
    };
  }

  var s = status();
  document.querySelectorAll('[data-open-line]').forEach(function (el) { el.textContent = s.text; });
  document.querySelectorAll('[data-open-dot]').forEach(function (el) { el.setAttribute('data-open', s.open ? 'true' : 'false'); });

  var todayRow = document.querySelector('.hours tr[data-day="' + istParts().day + '"]');
  if (todayRow) { todayRow.setAttribute('data-today', 'true'); }

  /* ---------- drawer ---------- */
  var drawer = document.querySelector('[data-drawer]');
  var scrim = document.querySelector('[data-scrim]');
  var burger = document.querySelector('[data-burger]');
  var closeBtn = document.querySelector('[data-close]');

  function setDrawer(open) {
    if (!drawer) return;
    drawer.setAttribute('data-open', open ? 'true' : 'false');
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (scrim) scrim.setAttribute('data-open', open ? 'true' : 'false');
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', function () { setDrawer(drawer.getAttribute('data-open') !== 'true'); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false); });
  if (scrim) scrim.addEventListener('click', function () { setDrawer(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });
  document.querySelectorAll('[data-drawer] a').forEach(function (a) {
    a.addEventListener('click', function () { setDrawer(false); });
  });

  /* ---------- reveal on scroll ---------- */
  var items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- trial form -> mail ---------- */
  var form = document.querySelector('[data-trial-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var body = [
        'Name: ' + (d.get('name') || ''),
        'Contact: ' + (d.get('contact') || ''),
        'Interested in: ' + (d.get('goal') || ''),
        'Preferred day and time: ' + (d.get('when') || '—'),
        '',
        'Notes: ' + (d.get('note') || '—'),
        '',
        'Sent from the Iron Lane website.'
      ].join('\n');
      window.location.href = 'mailto:frontdesk@ironlane.in?subject=' +
        encodeURIComponent('Trial session request — ' + (d.get('name') || '')) +
        '&body=' + encodeURIComponent(body);
    });
  }
})();

/* ---------- concept demo: forms do not send ---------- */
document.addEventListener('submit', function (e) {
  var form = e.target;
  if (!form || form.tagName !== 'FORM') return;
  e.preventDefault();
  e.stopImmediatePropagation();
  var note = form.querySelector('.concept-note');
  if (!note) {
    note = document.createElement('div');
    note.className = 'concept-note';
    note.setAttribute('role', 'status');
    note.innerHTML = '<strong>This is a concept demo.</strong> The form is not connected and nothing is sent. ' +
      'If you want a site like this for your business, <a href="https://jdstudios-pages.github.io/" target="_blank" rel="noopener">talk to JD Studios &#8599;</a>.';
    form.appendChild(note);
  }
  note.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}, true);
