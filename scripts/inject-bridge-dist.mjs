import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const buildId = Date.now().toString(36);
const versionMetaTag = `<meta name="ob-version" content="${buildId}">`;
const bridgeTag = `<script type="module" src="/r6lf/firebase-ouch-bridge.js?v=${buildId}"></script>`;
const viPagesTag = `<script defer src="/r6lf/ob-vi-pages.js?v=${buildId}"></script>`;
const manifestLinkTag = '<link rel="manifest" href="/manifest.webmanifest">';
const registerSwTag = `<script id="vite-plugin-pwa:register-sw" src="/registerSW.js?v=${buildId}"></script>`;
const appleTouchTag = '<link rel="apple-touch-icon" href="/apple-touch-icon.png">';
const appleMetaTags =
  '<meta name="mobile-web-app-capable" content="yes">' +
  '<meta name="apple-mobile-web-app-capable" content="yes">' +
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">' +
  '<meta name="apple-mobile-web-app-title" content="Block Puzzle">';
const themeColorTag = '<meta name="theme-color" content="#a3ede0">';

const VERSIONED_SCRIPT_RE =
  /(["'])(\/(?:r6lf\/(?:05a0b3d147c9|3b5dbbea88a7|ob-vi-pages|firebase-ouch-bridge)\.js|registerSW\.js))(?:\?[^"'#]*)?\1/g;

const bootLangHtml =
  '<style id="obLangBootStyle">html.ob-i18n-pending body{opacity:0!important}</style>' +
  '<script id="obLangBoot">(function(){try{' +
  'var l=localStorage.getItem("ob.ui.lang");' +
  'if(l!=="vi"&&l!=="en"){' +
  'var g=localStorage.getItem("bp.language");' +
  'l=g==="vi"?"vi":(g==="en"?"en":(/^vi\\b/i.test(navigator.language||"")?"vi":"en"));' +
  '}' +
  'document.documentElement.lang=l;' +
  'if(l==="vi"){' +
  'document.documentElement.classList.add("ob-i18n-pending");' +
  'try{if(!localStorage.getItem("bp.language")||localStorage.getItem("bp.language")==="en")localStorage.setItem("bp.language","vi");}catch(_){}' +
  'try{if(!localStorage.getItem("bp.utopia.language")||localStorage.getItem("bp.utopia.language")==="en")localStorage.setItem("bp.utopia.language","vi");}catch(_){}' +
  'setTimeout(function(){document.documentElement.classList.remove("ob-i18n-pending");},220);' +
  '}' +
  '}catch(_){document.documentElement.classList.remove("ob-i18n-pending");}})();</script>';

function buildRegisterSwScript(version) {
  return `(function(){
  'use strict';
  var LOCAL_VER = ${JSON.stringify(version)};
  var metaEl = document.querySelector('meta[name="ob-version"]');
  if (metaEl && metaEl.content) LOCAL_VER = metaEl.content;
  var RELOAD_KEY = 'ob.cache.reloaded';
  var CHECK_INTERVAL_MS = 5 * 60 * 1000;
  var lastCheck = 0;

  function canReloadFor(ver) {
    try {
      if (sessionStorage.getItem(RELOAD_KEY) === ver) return false;
      sessionStorage.setItem(RELOAD_KEY, ver);
      return true;
    } catch (_) {
      return false;
    }
  }

  function clearAllCaches() {
    if (!('caches' in window)) return Promise.resolve();
    return caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return caches.delete(k); }));
    }).catch(function(){});
  }

  function checkVersion(force) {
    var now = Date.now();
    if (!force && now - lastCheck < 30000) return;
    lastCheck = now;
    fetch('/version.json?t=' + now, { cache: 'no-store', credentials: 'same-origin' })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(data){
        var latest = data && typeof data.version === 'string' ? data.version : '';
        if (!latest || latest === LOCAL_VER) return;
        if (!canReloadFor(latest)) return;
        clearAllCaches().then(function(){
          if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
            navigator.serviceWorker.getRegistrations().then(function(regs){
              return Promise.all(regs.map(function(reg){ return reg.update().catch(function(){}); }));
            }).finally(function(){ location.reload(); });
          } else {
            location.reload();
          }
        });
      })
      .catch(function(){});
  }

  if ('serviceWorker' in navigator) {
    var hadController = !!navigator.serviceWorker.controller;
    var refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', function(){
      if (!hadController || refreshing) return;
      try {
        if (sessionStorage.getItem(RELOAD_KEY) === LOCAL_VER) return;
      } catch (_) {}
      refreshing = true;
      if (canReloadFor('sw:' + LOCAL_VER)) {
        location.reload();
      }
    });

    window.addEventListener('load', function(){
      navigator.serviceWorker.register('/sw.js?v=' + encodeURIComponent(LOCAL_VER), {
        scope: '/',
        updateViaCache: 'none'
      }).then(function(reg){
        if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        reg.addEventListener('updatefound', function(){
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function(){
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              nw.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });
        setInterval(function(){
          if (document.visibilityState === 'visible') {
            reg.update().catch(function(){});
            checkVersion(false);
          }
        }, CHECK_INTERVAL_MS);
      }).catch(function(){});
      checkVersion(true);
    });
  } else {
    window.addEventListener('load', function(){ checkVersion(true); });
  }

  document.addEventListener('visibilitychange', function(){
    if (document.visibilityState === 'visible') {
      checkVersion(false);
      if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistration) {
        navigator.serviceWorker.getRegistration('/').then(function(reg){
          if (reg) reg.update().catch(function(){});
        }).catch(function(){});
      }
    }
  });
  window.addEventListener('pageshow', function(e){
    if (e && e.persisted) checkVersion(true);
  });
})();
`;
}

function walkHtmlFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

fs.writeFileSync(
  path.join(distDir, 'version.json'),
  JSON.stringify({ version: buildId, builtAt: new Date().toISOString() }),
  'utf8'
);
fs.writeFileSync(path.join(distDir, 'registerSW.js'), buildRegisterSwScript(buildId), 'utf8');

let bridgeCount = 0;
let viCount = 0;
let pwaCount = 0;
let versionedCount = 0;
for (const file of walkHtmlFiles(distDir)) {
  let html = fs.readFileSync(file, 'utf8');
  if (!html.includes('</head>') || !html.includes('</body>')) continue;
  let changed = false;

  // 1. Pre-paint synchronous language boot to prevent English/Korean flash
  if (!html.includes('id="obLangBoot"')) {
    if (/<meta\s+charset=["']utf-8["']\s*>/i.test(html)) {
      html = html.replace(/<meta\s+charset=["']utf-8["']\s*>/i, (m) => m + bootLangHtml);
    } else {
      html = html.replace('<head>', '<head>' + bootLangHtml);
    }
    changed = true;
  }

  // 2. Build version meta tag for automatic cache invalidation
  if (/<meta\s+name=["']ob-version["'][^>]*>/i.test(html)) {
    const next = html.replace(/<meta\s+name=["']ob-version["'][^>]*>/i, versionMetaTag);
    if (next !== html) {
      html = next;
      changed = true;
    }
  } else {
    html = html.replace('</head>', `${versionMetaTag}</head>`);
    changed = true;
  }

  // 3. PWA & mobile standalone/fullscreen metadata + manifest + SW registration
  if (/<link\s+rel=["']apple-touch-icon["'][^>]*>/i.test(html)) {
    const next = html.replace(/<link\s+rel=["']apple-touch-icon["'][^>]*>/gi, appleTouchTag);
    if (next !== html) {
      html = next;
      changed = true;
    }
  } else {
    html = html.replace('</head>', `${appleTouchTag}</head>`);
    changed = true;
  }

  if (!html.includes('name="apple-mobile-web-app-capable"')) {
    html = html.replace('</head>', `${appleMetaTags}</head>`);
    changed = true;
    pwaCount += 1;
  }
  if (!html.includes('name="theme-color"')) {
    html = html.replace('</head>', `${themeColorTag}</head>`);
    changed = true;
  }
  if (!html.includes('/manifest.webmanifest')) {
    html = html.replace('</head>', `${manifestLinkTag}</head>`);
    changed = true;
  }
  if (!html.includes('/registerSW.js')) {
    html = html.replace('</head>', `${registerSwTag}</head>`);
    changed = true;
  }

  // 4. Bridge & inner-page Vietnamese translator
  if (!html.includes('/r6lf/firebase-ouch-bridge.js')) {
    html = html.replace('</body>', `${bridgeTag}</body>`);
    bridgeCount += 1;
    changed = true;
  }
  if (!html.includes('id="obLangToggle"') && !html.includes('id="obLangToggleScript"') && !html.includes('/r6lf/ob-vi-pages.js')) {
    html = html.replace('</body>', `${viPagesTag}</body>`);
    viCount += 1;
    changed = true;
  }

  // 5. Stamp cache-busting ?v=<buildId> onto unhashed scripts
  const stamped = html.replace(VERSIONED_SCRIPT_RE, `$1$2?v=${buildId}$1`);
  if (stamped !== html) {
    html = stamped;
    versionedCount += 1;
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(file, html, 'utf8');
  }
}

console.log(
  `Build v=${buildId}: wrote version.json & auto-update registerSW.js, injected PWA tags into ${pwaCount}, firebase-ouch-bridge.js into ${bridgeCount}, ob-vi-pages.js into ${viCount}, and stamped ?v=${buildId} in ${versionedCount} HTML files in dist/`
);
