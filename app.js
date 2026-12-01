/* ==========================================================================
   ZBVK Semestral Project — Advanced Google Hacking
   Scroll-driven 3-Act Theme Engine + Interactive Security Lab
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. BINARY MATRIX CANVAS (ACTIVE ONLY DURING HACKER MODE: SECTIONS 4 & 5)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('binary-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let canvasRunning = false;
  let canvasTimer = null;
  let columns = [];
  const fontSize = 15;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colCount = Math.ceil(canvas.width / (fontSize * 1.45));
    columns = Array.from({ length: colCount }, () => Math.floor(Math.random() * 40));
  }

  function drawBinaryFrame() {
    if (!ctx || !canvas) return;
    ctx.fillStyle = 'rgba(2, 8, 4, 0.14)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#39ff14';
    ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;

    for (let i = 0; i < columns.length; i++) {
      const bit = Math.random() > 0.5 ? '1' : '0';
      const x = i * fontSize * 1.45;
      const y = columns[i] * fontSize;
      ctx.fillText(bit, x, y);

      if (y > canvas.height && Math.random() > 0.975) {
        columns[i] = 0;
      } else {
        columns[i]++;
      }
    }
  }

  function startBinaryCanvas() {
    if (reducedMotion || canvasRunning || !ctx) return;
    canvasRunning = true;
    resizeCanvas();
    canvasTimer = window.setInterval(drawBinaryFrame, 80);
  }

  function stopBinaryCanvas() {
    if (!canvasRunning) return;
    canvasRunning = false;
    if (canvasTimer) {
      window.clearInterval(canvasTimer);
      canvasTimer = null;
    }
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  window.addEventListener('resize', () => {
    if (canvasRunning) resizeCanvas();
  });

  /* Subtle live binary refresh in the 4-quadrant HUD top-left panel */
  const hudStream = document.getElementById('hud-binary-stream');
  const hackedZone = document.getElementById('hacked-zone');
  const siteHeader = document.getElementById('site-header');
  let zoneVisible = false;

  if (hudStream && !reducedMotion) {
    window.setInterval(() => {
      if (!zoneVisible) return;
      const rows = [];
      for (let r = 0; r < 5; r++) {
        const blocks = [
          Math.random() > 0.5 ? '1' : '0',
          (Math.random() > 0.5 ? '01' : '10'),
          Math.random() > 0.5 ? '0' : '1',
          Math.floor(Math.random() * 8).toString(2).padStart(3, '0'),
          Math.random() > 0.5 ? '1' : '0',
          Math.floor(Math.random() * 16).toString(2).padStart(4, '0'),
          Math.floor(Math.random() * 4).toString(2).padStart(2, '0'),
          Math.floor(Math.random() * 8).toString(2).padStart(3, '0')
        ];
        rows.push(blocks.join(' '));
      }
      hudStream.innerHTML = rows.join('<br>');
    }, 900);
  }

  /* ------------------------------------------------------------------------
     2. HARD-CUT SCROLL ENGINE (NO FADE)
        - Header snaps instantaneously at the exact pixel it crosses #hacked-zone
        - Binary canvas runs only while #hacked-zone is visible in the viewport
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('reading-progress');
  const navLinks = Array.from(document.querySelectorAll('.main-nav a'));
  const trackedSections = Array.from(document.querySelectorAll('main section[id]'));

  let headerInHacker = false;
  let scrollTicking = false;

  function updateScrollState() {
    scrollTicking = false;
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

    if (progressBar) {
      progressBar.style.width = `${progress.toFixed(2)}%`;
    }

    if (hackedZone) {
      const rect = hackedZone.getBoundingClientRect();
      const headerH = siteHeader ? siteHeader.offsetHeight : 64;

      // Binary canvas runs whenever any part of #hacked-zone is on screen
      const nowVisible = rect.bottom > 0 && rect.top < window.innerHeight;
      if (nowVisible !== zoneVisible) {
        zoneVisible = nowVisible;
        if (zoneVisible) {
          startBinaryCanvas();
        } else {
          stopBinaryCanvas();
        }
      }

      // Sticky header snaps cleanly at the exact top/bottom green cut of #hacked-zone
      const nowInHacker = rect.top <= headerH && rect.bottom > headerH;
      if (nowInHacker !== headerInHacker) {
        headerInHacker = nowInHacker;
        document.body.classList.toggle('hacker-mode', headerInHacker);
        document.body.classList.toggle('google-mode', !headerInHacker);
      }
    }

    // Highlight active section in sticky navigation
    let activeId = 'section-1';
    for (const sec of trackedSections) {
      const secTop = sec.getBoundingClientRect().top + scrollY;
      if (scrollY + 140 >= secTop) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === activeId);
    });
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollState);
      scrollTicking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateScrollState);
  updateScrollState();

  /* Mobile Nav Toggle */
  const navToggle = document.getElementById('nav-toggle');
  const mainNav = document.querySelector('.main-nav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      mainNav.classList.toggle('open');
    });
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. HERO GOOGLE SEARCH BAR TYPING ANIMATION
     ------------------------------------------------------------------------ */
  const heroTyped = document.getElementById('hero-dork-typed');
  const heroQueries = [
    'site:example.edu filetype:pdf "confidential" OR "internal"',
    'intitle:"index of" "/backup" OR "parent directory"',
    'site:example.com -site:www.example.com inurl:staging',
    'filetype:env "DB_PASSWORD" OR "API_KEY" -github'
  ];

  if (heroTyped && !reducedMotion) {
    let qIdx = 0;
    let charIdx = heroQueries[0].length;
    let deleting = false;

    function tickHeroTyping() {
      const current = heroQueries[qIdx];
      if (!deleting) {
        charIdx++;
        heroTyped.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          window.setTimeout(tickHeroTyping, 2200);
          return;
        }
        window.setTimeout(tickHeroTyping, 42);
      } else {
        charIdx--;
        heroTyped.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          qIdx = (qIdx + 1) % heroQueries.length;
          window.setTimeout(tickHeroTyping, 360);
          return;
        }
        window.setTimeout(tickHeroTyping, 22);
      }
    }
    window.setTimeout(() => {
      deleting = true;
      tickHeroTyping();
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     4. SECTION 4.1 OPERATORS TABLE FILTER
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const opRows = document.querySelectorAll('#operators-table tbody tr');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const selected = btn.dataset.filter;
      opRows.forEach((row) => {
        const match = selected === 'all' || row.dataset.cat === selected;
        row.style.display = match ? '' : 'none';
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. SECTION 4.3 INTERACTIVE PRACTICAL DEMO SIMULATOR
     ------------------------------------------------------------------------ */
  const demoCases = {
    case1: {
      query: 'site:*.vsb.cz -site:www.vsb.cz filetype:pdf',
      screenshot: 'assets/dork-01-vsb-subdomains-pdf.jpg',
      screenshotAlt: 'Real Google Search capture for site:*.vsb.cz -site:www.vsb.cz filetype:pdf',
      lines: [
        '[00:00.04] OPERATORS: site=*.vsb.cz | exclude=www.vsb.cz | filetype=pdf',
        '[00:00.18] MODE: Real passive Google Search query (0 packets to target)',
        '[00:00.39] OBSERVED SUBDOMAINS & PUBLIC PDFs:',
        '           -> books.fs.vsb.cz       [FaranaAcc97.pdf — 101 pages, R. Farana 1999]',
        '           -> preshranice22.vsb.cz  [5_kabely_vodice...pdf — 20 pages]',
        '           -> preshranice22.vsb.cz  [4_urovne_napeti...pdf — 30 pages]',
        '           -> preshranice22.vsb.cz  [3_bezpecnost_prace...pdf — 53 pages]',
        '           -> preshranice22.vsb.cz  [W6_Identyfikacja_zyl.pdf — 52 pages]',
        '[00:00.62] METADATA EXPOSED: author names, publication dates, page counts',
        '[00:00.78] STATUS: Live passive discovery verified (benign public scope).'
      ],
      title: 'Case 01: Passive Subdomain & PDF Discovery (VSB-TUO)',
      summary: 'Running site:*.vsb.cz -site:www.vsb.cz filetype:pdf directly on Google excludes the main portal and immediately surfaces secondary faculty and project subdomains (books.fs.vsb.cz, preshranice22.vsb.cz) along with indexed PDF metadata.',
      items: [
        { label: 'OBSERVED RESULT', text: 'Multiple non-www subdomains and full PDF documents indexed with page count, author, and creation year.' },
        { label: 'NOISE LEVEL', text: 'Very low — strict domain scoping returns only matching VSB assets.' },
        { label: 'DEFENSIVE ACTION', text: 'Scrub author/software metadata before publishing PDFs and set X-Robots-Tag: noindex on internal-only documents.' }
      ]
    },
    case2: {
      query: 'site:archive.apache.org intitle:"index of"',
      screenshot: 'assets/dork-02-apache-index-of.jpg',
      screenshotAlt: 'Real Google Search capture for site:archive.apache.org intitle:"index of"',
      lines: [
        '[00:00.05] OPERATORS: site=archive.apache.org | intitle="index of"',
        '[00:00.20] MODE: Real passive Google Search query (public Apache mirror)',
        '[00:00.41] INDEXED OPEN DIRECTORIES RETURNED:',
        '           -> /dist/beam/2.74.0',
        '           -> /dist/tomcat/tomcat-8/v8.5.11/bin/embed',
        '           -> /dist/tomcat/tomcat-4/archive/v4.0.4/src',
        '           -> /dist/wicket/8.9.0/binaries',
        '           -> /dist/groovy/3.0.0-beta-2/distribution',
        '           -> /dist/grails/core/7.1.2',
        '[00:00.69] NOTE: Intentional on public archives; critical if left on private apps.'
      ],
      title: 'Case 02: Indexed Open Directory Listings (Apache)',
      summary: 'This live query against the public Apache distribution archive illustrates how Google indexes servers with auto-indexing enabled. On an intentional download mirror this is harmless, but the exact same footprint on a corporate server exposes backups, uploads, and config files.',
      items: [
        { label: 'ROOT CAUSE ON PRIVATE SERVERS', text: 'Apache Options +Indexes or Nginx autoindex on left active on non-public directories.' },
        { label: 'RISK WHEN MISCONFIGURED', text: 'HIGH/CRITICAL — crawlers enumerate every unlinked file (.bak, .sql, .env) inside the folder.' },
        { label: 'REMEDIATION', text: 'Set Options -Indexes (Apache) or autoindex off; (Nginx) globally and move backups outside the webroot.' }
      ]
    },
    case3: {
      query: 'site:storage.googleapis.com "lab-demo-corp" ("traceback" OR "config" OR "invoice")',
      lines: [
        '[00:00.06] PARSING OPERATORS: cloud_host=storage.googleapis.com | keyword="lab-demo-corp"',
        '[00:00.29] SCANNING PUBLIC CLOUD OBJECT INDEXES (controlled mock dataset)...',
        '[00:00.51] MATCH #1: https://storage.googleapis.com/lab-demo-corp-exports/debug.log',
        '           Snippet: "Traceback (most recent call last): File /srv/app/auth.py..."',
        '[00:00.68] MATCH #2: https://storage.googleapis.com/lab-demo-corp-exports/q3_report.csv',
        '           Snippet: "Internal staging export — do not distribute externally"',
        '[00:00.89] [HIGH] Public bucket ACL (allUsers: objectViewer) enabled on non-public container.'
      ],
      title: 'Case 03: Misconfigured Cloud Bucket & Stack Trace Fingerprinting',
      summary: 'Modern Google Hacking extends beyond traditional web servers into public cloud object storage (AWS S3, GCS, Azure Blob). Any public bucket linked once on the web or exposing XML listings can be indexed and searched by keyword.',
      items: [
        { label: 'WHAT WAS LEARNED', text: 'Internal Python server paths (/srv/app/auth.py), framework versions, and internal CSV reports.' },
        { label: 'MODERN RELEVANCE', text: 'Cloud storage misconfigurations account for a large share of contemporary OSINT exposures.' },
        { label: 'REMEDIATION', text: 'Enforce Uniform Bucket-Level Access, enable Public Access Prevention, and disable verbose debug tracebacks in production.' }
      ]
    },
    case4: {
      query: 'site:example-corp.test -site:www.example-corp.test (inurl:dev OR inurl:staging OR inurl:admin) -filetype:html',
      lines: [
        '[00:00.05] PARSING CHAINED DORK: 4 operators + 2 negative exclusions',
        '[00:00.24] STEP 1: Raw site:example-corp.test            -> 18,400 results (high noise)',
        '[00:00.43] STEP 2: + -site:www.example-corp.test       ->  1,120 results (-93.9% noise)',
        '[00:00.61] STEP 3: + (inurl:dev OR inurl:staging...)   ->     47 results (-99.7% noise)',
        '[00:00.78] STEP 4: + -filetype:html                    ->      6 high-value non-HTML assets',
        '[00:00.92] ISOLATED TARGETS: swagger.json, staging-api.yaml, deploy-notes.pdf',
        '[00:01.04] STATUS: Signal-to-noise ratio increased by >3,000x through iterative pruning.'
      ],
      title: 'Case 04: Iterative Chaining & Noise Elimination',
      summary: 'Effective advanced Google Hacking is iterative. Instead of running one noisy GHDB one-liner, analysts progressively subtract known public hosts and benign file formats until only shadow infrastructure and API specifications remain.',
      items: [
        { label: 'KEY TECHNIQUE', text: 'Subtracting -site:www and -filetype:html collapses 18,400 pages down to 6 actionable non-production files.' },
        { label: 'ANALYST VALUE', text: 'Reveals forgotten Swagger/OpenAPI schemas and staging endpoints often lacking production WAF protections.' },
        { label: 'REMEDIATION', text: 'Isolate dev/staging subdomains behind corporate VPN / Zero-Trust access proxies so they are unreachable from the public internet.' }
      ]
    }
  };

  const demoTabs = document.querySelectorAll('.demo-tab');
  const demoQueryText = document.getElementById('demo-query-text');
  const demoTerminalLog = document.getElementById('demo-terminal-log');
  const demoAnalysis = document.getElementById('demo-analysis-content');
  const replayBtn = document.getElementById('replay-demo-btn');

  let activeDemoKey = 'case1';
  let demoInterval = null;

  function runDemo(key) {
    const data = demoCases[key];
    if (!data || !demoQueryText || !demoTerminalLog || !demoAnalysis) return;
    activeDemoKey = key;

    if (demoInterval) {
      window.clearInterval(demoInterval);
      demoInterval = null;
    }

    demoQueryText.textContent = data.query;
    demoTerminalLog.textContent = '';

    // Render analysis right panel (with real Google screenshot when available)
    const itemsHtml = data.items
      .map((item) => `<li><strong>${item.label}</strong>${item.text}</li>`)
      .join('');
    const screenshotHtml = data.screenshot
      ? `<figure class="demo-capture">
          <a href="${data.screenshot}" target="_blank" rel="noopener noreferrer" title="Open full-size capture">
            <img src="${data.screenshot}" alt="${data.screenshotAlt || data.title}" loading="lazy">
          </a>
          <figcaption>LIVE GOOGLE SEARCH CAPTURE &middot; CLICK IMAGE TO OPEN FULL SIZE</figcaption>
        </figure>`
      : '';
    demoAnalysis.innerHTML = `
      <h4>${data.title}</h4>
      ${screenshotHtml}
      <p>${data.summary}</p>
      <ul class="demo-meta-list">${itemsHtml}</ul>
    `;

    if (reducedMotion) {
      demoTerminalLog.textContent = data.lines.join('\n');
      return;
    }

    let lineIdx = 0;
    demoInterval = window.setInterval(() => {
      if (lineIdx >= data.lines.length) {
        window.clearInterval(demoInterval);
        demoInterval = null;
        return;
      }
      demoTerminalLog.textContent += (lineIdx === 0 ? '' : '\n') + data.lines[lineIdx];
      demoTerminalLog.scrollTop = demoTerminalLog.scrollHeight;
      lineIdx++;
    }, 115);
  }

  demoTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      demoTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      runDemo(tab.dataset.demo);
    });
  });

  if (replayBtn) {
    replayBtn.addEventListener('click', () => runDemo(activeDemoKey));
  }
  runDemo('case1');

  /* ------------------------------------------------------------------------
     6. SECTION 5.2A INTERACTIVE GOOGLE DORK BUILDER & RISK ANALYZER
     ------------------------------------------------------------------------ */
  const elSite = document.getElementById('dork-site');
  const elFiletype = document.getElementById('dork-filetype');
  const elInurl = document.getElementById('dork-inurl');
  const elIntitle = document.getElementById('dork-intitle');
  const elIntext = document.getElementById('dork-intext');
  const elExclude = document.getElementById('dork-exclude');
  const elOutput = document.getElementById('generated-dork');
  const elCopyBtn = document.getElementById('copy-dork-btn');
  const elOpenGoogle = document.getElementById('open-google-btn');
  const elResetBtn = document.getElementById('reset-dork-btn');
  const elRiskBadge = document.getElementById('risk-badge');
  const elRiskBar = document.getElementById('risk-bar');
  const elRiskExpl = document.getElementById('risk-explanation');
  const elRiskMit = document.getElementById('risk-mitigation');

  const dorkPresets = {
    docs: {
      site: 'example.edu',
      filetype: 'pdf',
      inurl: '',
      intitle: '',
      intext: '"internal use only"',
      exclude: 'www'
    },
    dir: {
      site: 'example.com',
      filetype: '',
      inurl: 'backup',
      intitle: '"index of"',
      intext: '"parent directory"',
      exclude: ''
    },
    config: {
      site: 'example.com',
      filetype: 'env',
      inurl: '',
      intitle: '',
      intext: '"DB_PASSWORD"',
      exclude: 'github'
    },
    admin: {
      site: 'example.com',
      filetype: '',
      inurl: 'admin',
      intitle: '"login"',
      intext: '',
      exclude: 'docs'
    },
    subdomains: {
      site: '*.example.com',
      filetype: '',
      inurl: 'staging',
      intitle: '',
      intext: '',
      exclude: 'www, blog'
    }
  };

  function formatToken(op, raw) {
    const val = raw.trim();
    if (!val) return '';
    if (val.includes(' ') && !val.startsWith('"')) {
      return `${op}"${val}"`;
    }
    return `${op}${val}`;
  }

  function updateDorkBuilder() {
    if (!elOutput) return;

    const siteVal = elSite.value.trim();
    const ftVal = elFiletype.value.trim();
    const inurlVal = elInurl.value.trim();
    const intitleVal = elIntitle.value.trim();
    const intextVal = elIntext.value.trim();
    const excludeVal = elExclude.value.trim();

    const parts = [];
    if (siteVal) parts.push(`site:${siteVal}`);
    if (ftVal) parts.push(`filetype:${ftVal}`);
    if (inurlVal) parts.push(formatToken('inurl:', inurlVal));
    if (intitleVal) parts.push(formatToken('intitle:', intitleVal));
    if (intextVal) parts.push(formatToken('intext:', intextVal));

    if (excludeVal) {
      excludeVal.split(',').map((s) => s.trim()).filter(Boolean).forEach((item) => {
        if (item.includes('.') || item === 'www' || item === 'blog') {
          if (siteVal && !item.includes('.')) {
            const cleanRoot = siteVal.replace(/^\*\./, '');
            parts.push(`-site:${item}.${cleanRoot}`);
          } else {
            parts.push(`-${item}`);
          }
        } else {
          parts.push(`-${item}`);
        }
      });
    }

    const finalQuery = parts.join(' ') || 'site:example.com';
    elOutput.textContent = finalQuery;

    if (elOpenGoogle) {
      elOpenGoogle.href = `https://www.google.com/search?q=${encodeURIComponent(finalQuery)}`;
    }

    // Dynamic Risk Assessment
    let score = 20;
    const reasons = [];
    const mitigations = [];

    if (['env', 'sql', 'bak'].includes(ftVal)) {
      score += 55;
      reasons.push(`Targets sensitive .${ftVal} files that often contain raw database dumps or plaintext secrets.`);
      mitigations.push(`Block HTTP access to .${ftVal} extensions at the web server level and move backups outside the public document root.`);
    } else if (['log', 'xml'].includes(ftVal)) {
      score += 35;
      reasons.push(`Targets .${ftVal} files which frequently leak internal paths, stack traces, or configuration schemas.`);
      mitigations.push('Store logs outside webroot and restrict XML configuration endpoints.');
    } else if (['pdf', 'xlsx'].includes(ftVal)) {
      score += 22;
      reasons.push(`Enumerates indexed .${ftVal} documents that may expose internal reports or author metadata.`);
      mitigations.push('Apply X-Robots-Tag: noindex on private documents and scrub file metadata prior to publication.');
    }

    const combinedText = `${inurlVal} ${intitleVal} ${intextVal}`.toLowerCase();
    if (/index of|parent directory/.test(combinedText)) {
      score += 38;
      reasons.push('Detects open directory listings allowing unauthenticated traversal of server files.');
      mitigations.push('Disable auto-indexing globally (Apache: Options -Indexes | Nginx: autoindex off;).');
    }
    if (/password|secret|api_key|token|db_/.test(combinedText)) {
      score += 40;
      reasons.push('Searches directly for credential-like keywords inside indexed responses.');
      mitigations.push('Rotate exposed secrets immediately and enforce secret scanning in CI/CD.');
    }
    if (/admin|login|phpmyadmin|staging|dev|backup/.test(combinedText)) {
      score += 25;
      reasons.push('Isolates administrative interfaces or non-production environments with weaker hardening.');
      mitigations.push('Restrict admin and staging routes behind VPN, IP allowlists, and mandatory MFA.');
    }
    if (siteVal.startsWith('*.')) {
      score += 12;
      reasons.push('Wildcard subdomain scope maps forgotten shadow IT hosts.');
    }

    score = Math.min(100, score);

    let level = 'LOW';
    let badgeClass = 'sev-badge sev-medium';
    let warnBar = false;

    if (score >= 80) {
      level = 'CRITICAL';
      badgeClass = 'sev-badge sev-critical';
      warnBar = true;
    } else if (score >= 55) {
      level = 'HIGH';
      badgeClass = 'sev-badge sev-high';
      warnBar = true;
    } else if (score >= 35) {
      level = 'MEDIUM';
      badgeClass = 'sev-badge sev-medium';
    }

    elRiskBadge.className = badgeClass;
    elRiskBadge.textContent = `${level} (${score}/100)`;
    elRiskBar.style.width = `${score}%`;
    elRiskBar.classList.toggle('bar-fill-warn', warnBar);

    elRiskExpl.innerHTML = `<strong>Analyst Insight:</strong> ${
      reasons.length
        ? reasons.join(' ')
        : 'Baseline passive footprinting query. Maps publicly indexed pages within the target domain.'
    }`;
    elRiskMit.innerHTML = `<strong>Recommended Defense:</strong> ${
      mitigations.length
        ? mitigations.join(' ')
        : 'Maintain an up-to-date asset inventory and audit indexed URLs regularly via Google Search Console.'
    }`;
  }

  [elSite, elFiletype, elInurl, elIntitle, elIntext, elExclude].forEach((el) => {
    if (!el) return;
    el.addEventListener('input', updateDorkBuilder);
    el.addEventListener('change', updateDorkBuilder);
  });

  document.querySelectorAll('.preset-btn[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = dorkPresets[btn.dataset.preset];
      if (!p) return;
      elSite.value = p.site;
      elFiletype.value = p.filetype;
      elInurl.value = p.inurl;
      elIntitle.value = p.intitle;
      elIntext.value = p.intext;
      elExclude.value = p.exclude;
      updateDorkBuilder();
    });
  });

  if (elResetBtn) {
    elResetBtn.addEventListener('click', () => {
      elSite.value = 'example.com';
      elFiletype.value = '';
      elInurl.value = '';
      elIntitle.value = '';
      elIntext.value = '';
      elExclude.value = 'www';
      updateDorkBuilder();
    });
  }

  if (elCopyBtn) {
    elCopyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(elOutput.textContent);
        const prev = elCopyBtn.textContent;
        elCopyBtn.textContent = 'COPIED';
        window.setTimeout(() => { elCopyBtn.textContent = prev; }, 1400);
      } catch {
        elCopyBtn.textContent = 'SELECT & COPY';
      }
    });
  }

  updateDorkBuilder();

  /* ------------------------------------------------------------------------
     7. SECTION 5.2B ROBOTS.TXT EXPOSURE & HARDENING AUDITOR
     ------------------------------------------------------------------------ */
  const robotsInput = document.getElementById('robots-input');
  const runAuditBtn = document.getElementById('run-robots-audit');
  const scoreValEl = document.getElementById('audit-score-val');
  const gradeEl = document.getElementById('audit-grade');
  const summaryEl = document.getElementById('audit-summary');
  const findingsEl = document.getElementById('audit-findings');
  const hardeningCodeEl = document.getElementById('hardening-code');

  const robotsSamples = {
    vulnerable: `User-agent: *
Disallow: /admin-panel/
Disallow: /db_backups/
Disallow: /config/.env
Disallow: /staging-api/
Disallow: /phpinfo.php
Disallow: /private/invoices/`,
    startup: `User-agent: *
Disallow: /internal-dashboard/
Disallow: /test-env/
Disallow: /logs/
Allow: /public/
Sitemap: https://example.com/sitemap.xml`,
    hardened: `User-agent: *
Disallow: /search
Disallow: /cart
Disallow: /checkout
Sitemap: https://example.com/sitemap.xml`
  };

  const sensitiveRules = [
    { regex: /admin|cpanel|wp-admin|dashboard|portal/i, label: 'Administrative interface path disclosed', penalty: 18 },
    { regex: /backup|dump|\.sql|\.bak|\.zip/i, label: 'Backup or database dump directory advertised', penalty: 25 },
    { regex: /\.env|\.git|config|secret|cred/i, label: 'Configuration or secrets path leaked in robots.txt', penalty: 28 },
    { regex: /staging|dev|test|debug|phpinfo/i, label: 'Non-production / debug endpoint revealed', penalty: 16 },
    { regex: /private|internal|invoice|confidential|logs?/i, label: 'Sensitive internal resource or log directory listed', penalty: 18 }
  ];

  function analyzeRobotsTxt() {
    if (!robotsInput || !findingsEl) return;
    const lines = robotsInput.value.split(/\r?\n/);
    let score = 100;
    const findings = [];
    let disallowCount = 0;

    lines.forEach((rawLine, idx) => {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) return;
      const match = line.match(/^disallow:\s*(.+)$/i);
      if (match) {
        disallowCount++;
        const path = match[1].trim();
        let flagged = false;
        sensitiveRules.forEach((rule) => {
          if (rule.regex.test(path)) {
            score -= rule.penalty;
            flagged = true;
            findings.push({
              warn: true,
              text: `[LINE ${idx + 1}] Disallow: ${path} -> ${rule.label} (-${rule.penalty} pts)`
            });
          }
        });
        if (!flagged && path === '/') {
          findings.push({
            warn: false,
            text: `[LINE ${idx + 1}] Full-site Disallow: / blocks compliant crawlers, but does NOT enforce authentication.`
          });
        }
      }
    });

    score = Math.max(5, Math.min(100, score));

    if (findings.length === 0) {
      findings.push({
        warn: false,
        text: `[OK] No high-risk administrative, backup, or secret paths disclosed across ${disallowCount} Disallow rule(s).`
      });
      findings.push({
        warn: false,
        text: '[BEST PRACTICE] Verify that private endpoints still enforce HTTP 401/403 and X-Robots-Tag: noindex.'
      });
    }

    scoreValEl.textContent = String(score);
    if (score >= 85) {
      gradeEl.textContent = 'HARDENED HYGIENE';
      gradeEl.style.color = '#39ff14';
      summaryEl.textContent = 'robots.txt only manages crawl budget without acting as a roadmap to sensitive internal paths.';
    } else if (score >= 55) {
      gradeEl.textContent = 'MODERATE RECON LEAK';
      gradeEl.style.color = '#facc15';
      summaryEl.textContent = 'Several internal routes are publicly advertised. Remove them from robots.txt and enforce server-side auth.';
    } else {
      gradeEl.textContent = 'HIGH RECONNAISSANCE EXPOSURE';
      gradeEl.style.color = '#ff3b30';
      summaryEl.textContent = 'Critical paths (backups, configs, or admin routes) are exposed in plain text to every attacker inspecting /robots.txt.';
    }

    findingsEl.innerHTML = findings
      .map((f) => `<li class="${f.warn ? 'finding-warn' : ''}">${f.text}</li>`)
      .join('');

    hardeningCodeEl.textContent = `# Nginx Hardening Example
autoindex off;

# Block sensitive extensions & dotfiles at server level
location ~* \\.(env|git|sql|bak|log|zip)$ {
    deny all;
    return 404;
}

# Prevent indexing of non-HTML internal files
location ~* \\.(pdf|xlsx|csv)$ {
    add_header X-Robots-Tag "noindex, nofollow" always;
}`;
  }

  document.querySelectorAll('.robots-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sample = robotsSamples[btn.dataset.robots];
      if (!sample || !robotsInput) return;
      robotsInput.value = sample;
      analyzeRobotsTxt();
    });
  });

  if (runAuditBtn) {
    runAuditBtn.addEventListener('click', analyzeRobotsTxt);
  }

  if (robotsInput) {
    robotsInput.value = robotsSamples.vulnerable;
    analyzeRobotsTxt();
  }
})();
