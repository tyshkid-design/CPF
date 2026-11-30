/* ==========================================================================
   Community Peace Foundation (CPF) - site scripts
   Plain JavaScript, no libraries.
   Features: mobile hamburger menu, site-wide search, resource filtering,
   email-based form handling, cookie notice, scroll reveal.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;

  /* ---------------------------------------------------------------
     1. Mobile navigation (hamburger)
     --------------------------------------------------------------- */
  var header = doc.querySelector('.site-header');
  var toggle = doc.querySelector('.nav-toggle');
  var nav = doc.getElementById('primary-nav');

  function setNav(open) {
    if (!header || !toggle) { return; }
    header.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    doc.body.classList.toggle('no-scroll', open);
  }

  if (toggle && nav && header) {
    toggle.addEventListener('click', function () {
      setNav(!header.classList.contains('nav-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { setNav(false); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1100) { setNav(false); }
    });
  }

  /* ---------------------------------------------------------------
     2. Site-wide search
     Add or edit entries below when pages or sections change.
     --------------------------------------------------------------- */
  var SEARCH_INDEX = [
    { title: 'Home', url: 'index.html', text: 'Community Peace Foundation Muslim women-led NGO Kenya self-reliant resilient society compassion equity sustainability' },
    { title: 'About CPF', url: 'about.html', text: 'about profile history mandate vision mission values guiding principles women empowerment equity leadership legacy governance affiliations founded 2012 Fatihiya Abdul Omar chairperson' },
    { title: 'Programmes and focus areas', url: 'programmes.html', text: 'programmes thematic areas community civic engagement peace initiatives policy advocacy human rights transparency accountability environment climate change green energy health WASH livelihoods food security humanitarian education focus groups' },
    { title: 'Projects and impact', url: 'projects.html', text: 'projects impact household social welfare OVC orphans Taru Children\'s Home women youth empowerment community development WASH water sanitation hygiene healthcare medical camps humanitarian relief emergency response drought floods environment conservation climate access to education sponsorship' },
    { title: 'Knowledge and Resource Centre', url: 'resources.html', text: 'resources reports policy briefs research toolkits publications annual reports downloads documents' },
    { title: 'News, events and media', url: 'news.html', text: 'news events press releases media gallery photos video announcements' },
    { title: 'Partners and networks', url: 'partners.html', text: 'partners networks affiliations Islamic Aid Social Care Organisation Muslim World League Darul Arqam Sisters Marhab Foundation Qatar Charity United Arab Emirates Charities collaboration' },
    { title: 'Get involved', url: 'get-involved.html', text: 'get involved volunteer partner collaborate support sponsor orphans donate give' },
    { title: 'Contact us', url: 'contact.html', text: 'contact address phone email office South C Makkah Estate Al-Muntada Building Nextgen Mall Nairobi P.O. Box 7206-00300 social media' },
    { title: 'Feedback and complaints', url: 'feedback.html', text: 'feedback complaints suggestions compliments report concern escalation privacy' },
    { title: 'Privacy and cookie notice', url: 'privacy.html', text: 'privacy cookies data protection Kenya Data Protection Act 2019 personal data rights' }
  ];

  var overlay = null;
  var lastFocus = null;

  function buildSearch() {
    overlay = doc.createElement('div');
    overlay.className = 'search-overlay';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Search the site');
    overlay.innerHTML =
      '<div class="search-box">' +
        '<h2>Search the site</h2>' +
        '<button type="button" class="search-close" aria-label="Close search">&times;</button>' +
        '<form class="search-form" role="search">' +
          '<label class="sr-only" for="site-search-input">Search</label>' +
          '<input id="site-search-input" type="search" placeholder="Search programmes, projects, resources..." autocomplete="off">' +
          '<button type="submit" class="btn btn-gold">Search</button>' +
        '</form>' +
        '<div class="search-results" aria-live="polite"></div>' +
      '</div>';
    doc.body.appendChild(overlay);

    var form = overlay.querySelector('form');
    var input = overlay.querySelector('input');
    var results = overlay.querySelector('.search-results');

    function run() {
      var q = input.value.trim().toLowerCase();
      results.innerHTML = '';
      if (!q) { return; }
      var terms = q.split(/\s+/);
      var hits = SEARCH_INDEX.filter(function (item) {
        var hay = (item.title + ' ' + item.text).toLowerCase();
        return terms.every(function (t) { return hay.indexOf(t) !== -1; });
      });
      if (!hits.length) {
        var msg = doc.createElement('p');
        msg.className = 'search-msg';
        msg.textContent = 'No pages found. Try a different word, such as "water", "youth" or "contact".';
        results.appendChild(msg);
        return;
      }
      hits.forEach(function (item) {
        var a = doc.createElement('a');
        a.href = item.url;
        var s = doc.createElement('strong');
        s.textContent = item.title;
        var p = doc.createElement('span');
        p.textContent = item.url;
        a.appendChild(s);
        a.appendChild(p);
        results.appendChild(a);
      });
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    input.addEventListener('input', run);
    overlay.querySelector('.search-close').addEventListener('click', closeSearch);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) { closeSearch(); } });

    /* Keep keyboard focus inside the dialog while it is open */
    overlay.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') { return; }
      var focusables = overlay.querySelectorAll('a[href], button, input');
      if (!focusables.length) { return; }
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function openSearch() {
    if (!overlay) { buildSearch(); }
    lastFocus = doc.activeElement;
    setNav(false);
    overlay.hidden = false;
    doc.body.classList.add('no-scroll');
    overlay.querySelector('input').focus();
  }

  function closeSearch() {
    if (!overlay || overlay.hidden) { return; }
    overlay.hidden = true;
    doc.body.classList.remove('no-scroll');
    if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
  }

  Array.prototype.forEach.call(doc.querySelectorAll('[data-search-open]'), function (btn) {
    btn.addEventListener('click', openSearch);
  });

  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { setNav(false); closeSearch(); }
  });

  /* ---------------------------------------------------------------
     3. Resource centre: text search + category filter
     --------------------------------------------------------------- */
  var resourceList = doc.getElementById('resource-list');
  if (resourceList) {
    var items = Array.prototype.slice.call(resourceList.querySelectorAll('.resource-item'));
    var searchBox = doc.getElementById('resource-search');
    var filterBtns = Array.prototype.slice.call(doc.querySelectorAll('.filter-btn'));
    var countEl = doc.getElementById('resource-count');
    var emptyEl = doc.getElementById('resource-empty');
    var activeFilter = 'all';

    var applyFilters = function () {
      var q = searchBox ? searchBox.value.trim().toLowerCase() : '';
      var shown = 0;
      items.forEach(function (item) {
        var cat = item.getAttribute('data-category');
        var hay = (item.textContent + ' ' + (item.getAttribute('data-tags') || '')).toLowerCase();
        var okCat = activeFilter === 'all' || cat === activeFilter;
        var okText = !q || q.split(/\s+/).every(function (t) { return hay.indexOf(t) !== -1; });
        var show = okCat && okText;
        item.hidden = !show;
        if (show) { shown += 1; }
      });
      if (countEl) { countEl.textContent = shown + (shown === 1 ? ' resource shown' : ' resources shown'); }
      if (emptyEl) { emptyEl.hidden = shown !== 0; }
    };

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        applyFilters();
      });
    });
    if (searchBox) { searchBox.addEventListener('input', applyFilters); }
    applyFilters();
  }

  /* ---------------------------------------------------------------
     4. Forms
     No server is connected yet, so each form opens the visitor's email
     app with a pre-filled message to CPF. When a form endpoint or CMS
     form handler is added later, remove data-mailto from the <form>
     and point it to the real action.
     --------------------------------------------------------------- */
  Array.prototype.forEach.call(doc.querySelectorAll('form[data-mailto]'), function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var lines = [];
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.type === 'submit' || el.type === 'button') { return; }
        if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) { return; }
        if (!el.value) { return; }
        lines.push((el.getAttribute('data-label') || el.name) + ': ' + el.value);
      });

      var href = 'mailto:' + form.getAttribute('data-mailto') +
        '?subject=' + encodeURIComponent(form.getAttribute('data-subject') || 'Website message') +
        '&body=' + encodeURIComponent(lines.join('\n'));

      var status = form.querySelector('.form-status');
      if (status) { status.textContent = 'Opening your email app. Please press Send there to complete your message.'; }
      window.location.href = href;
    });
  });

  /* ---------------------------------------------------------------
     5. Cookie / storage notice
     --------------------------------------------------------------- */
  var KEY = 'cpf-notice-ack';
  var acknowledged = false;
  try { acknowledged = window.localStorage.getItem(KEY) === '1'; } catch (err) { acknowledged = false; }

  if (!acknowledged) {
    var bar = doc.createElement('div');
    bar.className = 'cookie-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie notice');
    bar.innerHTML =
      '<p>This website currently uses only essential browser storage, such as remembering this notice. ' +
      'Read our <a href="privacy.html">privacy and cookie notice</a>.</p>' +
      '<button type="button" class="btn btn-primary">Got it</button>';
    doc.body.appendChild(bar);
    bar.querySelector('button').addEventListener('click', function () {
      try { window.localStorage.setItem(KEY, '1'); } catch (err) { /* storage unavailable */ }
      bar.parentNode.removeChild(bar);
    });
  }

  /* ---------------------------------------------------------------
     6. Scroll reveal
     --------------------------------------------------------------- */
  var revealEls = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    Array.prototype.forEach.call(revealEls, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(revealEls, function (el) { el.classList.add('in'); });
  }
})();
