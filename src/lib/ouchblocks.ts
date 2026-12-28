import { CLASSIC_VI_MESSAGES, OB_WORDS_VI, SYNC_BAR_VI_COPY, UTOPIA_VI_MESSAGES, injectViEnSwitcher } from './vi-i18n.ts';

export interface RatingsSnapshot {
  v: number;
  at: number;
  sum: number;
  count: number;
}

export interface RankingsSnapshot {
  v: number;
  at: number;
  week: string;
  boards: Record<string, Record<string, number>>;
}

export interface Top100Snapshot {
  v: number;
  at: number;
  week: string;
  boards: Record<string, Array<{ rank: number; name: string; score: number }>>;
}

export const OUCHBLOCKS_ROUTES = [
  'utopia',
  'friendly',
  'block-puzzle-torture-walkthrough',
  'block-puzzle-torture-cut',
  'block-puzzle-torture-bin',
  'block-puzzle-torture-leaderboard',
  'about',
  'contact',
  'privacy-policy',
  'terms-of-service',
] as const;

export const OUCHBLOCKS_BLOG_SLUGS = [
  'block-puzzle-friendly',
  'block-puzzle-torture-strategy',
  'top-block-puzzle-torture-solutions-2026',
] as const;

export type OuchBlocksRoute = string;

const WALKTHROUGH_LEVEL_RE = /^block-puzzle-torture-walkthrough\/level-(?:[1-9]|[12][0-9]|30)$/;
const BIN_LEVEL_RE = /^block-puzzle-torture-bin\/level-(?:[1-9]|10)$/;

export const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Compute Vietnam-time (UTC+7) ISO week ID in `YYYY-Www` format (resets Monday 00:00 GMT+7). */
export function getIsoWeekId(timestampMs: number): string {
  const vnDate = new Date(timestampMs + VN_OFFSET_MS);
  const utc = new Date(Date.UTC(vnDate.getUTCFullYear(), vnDate.getUTCMonth(), vnDate.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNum).padStart(2, '0')}`;
}

/** Refresh a ratings snapshot timestamp so client-side freshness checks accept it. */
export function refreshRatingsSnapshot(snapshot: RatingsSnapshot, nowMs = Date.now()): RatingsSnapshot {
  return {
    v: snapshot.v === 1 ? snapshot.v : 1,
    at: Math.trunc(nowMs),
    sum: Number(snapshot.sum) || 0,
    count: Number(snapshot.count) || 0,
  };
}

/** Refresh a rankings snapshot timestamp and week ID so client-side freshness checks accept it. */
export function refreshRankingsSnapshot(snapshot: RankingsSnapshot, nowMs = Date.now()): RankingsSnapshot {
  const ts = Math.trunc(nowMs);
  return {
    v: snapshot.v === 2 ? snapshot.v : 2,
    at: ts,
    week: getIsoWeekId(ts),
    boards: snapshot.boards ?? {},
  };
}

/** Refresh a Top 100 leaderboard snapshot timestamp and week ID. */
export function refreshTop100Snapshot(snapshot: Top100Snapshot, nowMs = Date.now()): Top100Snapshot {
  const ts = Math.trunc(nowMs);
  return {
    v: snapshot.v === 1 ? snapshot.v : 1,
    at: ts,
    week: getIsoWeekId(ts),
    boards: snapshot.boards ?? {},
  };
}

/** Map a clean route path (e.g. `/utopia/`, `/block-puzzle-torture-walkthrough/level-1`) to a safe relative slug. */
export function resolveOuchBlocksRoute(pathname: string): OuchBlocksRoute | null {
  const clean = pathname.replace(/^\/+|\/+$/g, '');
  if (!clean || clean.includes('..') || clean.includes('\\')) return null;
  if ((OUCHBLOCKS_ROUTES as readonly string[]).includes(clean)) return clean;
  if (WALKTHROUGH_LEVEL_RE.test(clean) || BIN_LEVEL_RE.test(clean)) return clean;
  if (clean.startsWith('blog/')) {
    const slug = clean.slice('blog/'.length);
    if ((OUCHBLOCKS_BLOG_SLUGS as readonly string[]).includes(slug)) return clean;
  }
  return null;
}

/**
 * Rewrite an OuchBlocks HTML document so it runs cleanly with local assets,
 * no third-party trackers/ads, accessible play trigger hooks, and `?autostart=1` support.
 */
export function transformOuchBlocksHtml(html: string): string {
  let out = html;

  // 1. Remove Google Tag Manager inline bootstrap script.
  out = out.replace(
    /<script>\s*\(function\(w,d\)\{[\s\S]*?googletagmanager\.com\/gtm\.js[\s\S]*?\}\)\(window,document\);\s*<\/script>/gi,
    ''
  );

  // 2. Replace pvuv analytics loader script with a harmless local no-op stub so callers don't throw.
  out = out.replace(
    /<script>\s*\(function\(\)\{var w=window,d=document,i,v,t=function\(x\)\{[\s\S]*?pvuv\.ai\/f\.js[\s\S]*?<\/script>/gi,
    '<script>window.pvuv=window.pvuv||function(){};</script>'
  );

  // 3. Remove Google AdSense loader scripts, preload links, and ad template placeholders.
  out = out.replace(
    /<script[^>]*pagead2\.googlesyndication\.com[^>]*><\/script>/gi,
    ''
  );
  out = out.replace(
    /<link[^>]*pagead2\.googlesyndication\.com[^>]*>/gi,
    ''
  );
  out = out.replace(
    /<template id="obSponsor"[^>]*>[\s\S]*?<\/template>/gi,
    ''
  );
  out = out.replace(
    /<template id="obSponsorScript">[\s\S]*?<\/template>/gi,
    ''
  );

  // 4. Remove Cloudflare beacon script if present.
  out = out.replace(
    /<script[^>]*static\.cloudflareinsights\.com[^>]*><\/script>/gi,
    ''
  );

  // 5. Rewrite img.ouchblocks.com URLs to local /img/ assets.
  out = out.replace(
    /https:\/\/img\.ouchblocks\.com\/s_1o645047463404\//g,
    '/img/'
  );

  // 6. Rewrite neeed.directory badge SVG to local copy and remove broken external directory badges.
  out = out.replace(
    /https:\/\/neeed\.directory\/badges\/neeed-badge-light\.svg/g,
    '/img/neeed-badge-light.svg'
  );
  out = out.replace(
    /<a href="https:\/\/gets\.tools"[^>]*><img[^>]*><\/a>/gi,
    ''
  );
  out = out.replace(
    /<a href="https:\/\/launchator\.com"[^>]*><img[^>]*><\/a>/gi,
    ''
  );

  // 7. Ensure the primary Play button carries data-start="true" when present.
  out = out.replace(
    /<button([^>]*\bid="play"[^>]*)>/i,
    (match, attrs: string) =>
      attrs.includes('data-start=') ? match : `<button${attrs} data-start="true">`
  );

  // 8. Inject lightweight ?autostart=1 support and state attribute mirror on game pages.
  if (out.includes('id="play"') && out.includes('id="cover"') && !out.includes('__obAutostartInit')) {
    const autostartScript = `<script id="__obAutostartInit">(function(){
  var body=document.body;
  if(!body)return;
  var cover=document.getElementById('cover');
  var play=document.getElementById('play');
  if(!cover||!play)return;
  function syncState(){
    var playing=cover.hidden||body.classList.contains('playing')||document.documentElement.classList.contains('ob-playing');
    body.dataset.state=playing?'playing':'title';
  }
  syncState();
  var mo=new MutationObserver(syncState);
  mo.observe(cover,{attributes:true,attributeFilter:['hidden','style','class']});
  mo.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  mo.observe(body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('keydown',function(e){
    if(body.dataset.state!=='title')return;
    var tag=(e.target&&e.target.tagName)||'';
    if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||tag==='A'||tag==='BUTTON')return;
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      play.click();
    }
  });
  try{
    var params=new URLSearchParams(location.search);
    if(params.get('autostart')==='1'){
      var tries=0;
      var tick=setInterval(function(){
        tries++;
        if(body.dataset.state==='playing'||tries>40){clearInterval(tick);return;}
        if(!play.disabled){play.click();}
      },150);
    }
  }catch(e){}
})();</script>`;
    out = out.replace('</body>', `${autostartScript}</body>`);
  }

  // 9. Prevent target="_blank" on internal same-site nav/guide links so users stay inside the app.
  out = out.replace(
    /(<a\b[^>]*\bhref="\/[^"]*"[^>]*?)\s+target="_blank"(?:\s+rel="noopener(?:\s+noreferrer)?")?/gi,
    '$1'
  );

  // 10. Remove Cloudflare hidden honeypot link if present.
  out = out.replace(
    /<a href="\/\?__pvhp=1"[^>]*><\/a>/gi,
    ''
  );

  // 11. Localize Leaderboard top100.json snapshot and allow it on localhost/preview hosts with same-origin cookies.
  out = out.replace(
    /https:\/\/stats\.ouchblocks\.com\/top100\.json/g,
    '/stats/top100.json'
  );
  out = out.replace(
    /if\(location\.hostname==='ouchblocks\.com'\|\|location\.hostname==='www\.ouchblocks\.com'\)\{\s*fetch\('\/stats\/top100\.json'/g,
    "if(true){fetch('/stats/top100.json'"
  );
  out = out.replace(
    /fetch\('\/stats\/top100\.json',\{credentials:'omit'\}\)/g,
    "fetch('/stats/top100.json',{credentials:'same-origin'})"
  );

  // 12. Use a playback-sized AudioContext buffer and playback audioSession in prime() to avoid buffer-underrun crackling and silent-switch muting on mobile/Bluetooth devices.
  out = out.replace(
    "if(!ac||ac.state==='closed')ac=window[key]=new AC();",
    "try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';}catch(_){}if(!ac||ac.state==='closed'){try{ac=window[key]=new AC({latencyHint:'playback'});}catch(_){ac=window[key]=new AC();}}"
  );

  // 13. Upgrade legacy host script reference & add Vietnamese support to obLoadingLanguage + Utopia loadingText.
  out = out.replace(/\/r6lf\/9ac41bfdd66b\.js/g, '/r6lf/3b5dbbea88a7.js');
  out = out.replace(
    "['en','zh-Hans','zh-Hant','ja','ko','es'].includes(key)",
    "['en','vi','zh-Hans','zh-Hant','ja','ko','es'].includes(key)"
  );
  out = out.replace(
    "const saved=localStorage.getItem('bp.language');\n      if(known(saved))return saved;",
    "const uiSaved=localStorage.getItem('ob.ui.lang');\n      if(known(uiSaved))return uiSaved;\n      const saved=localStorage.getItem('bp.language');\n      if(known(saved))return saved;"
  );
  if (out.includes("function loadingText(retry=false)") && !out.includes("vi:'Thử lại'")) {
    out = out
      .replace("{en:'Retry',es:'Reintentar'", "{en:'Retry',vi:'Thử lại',es:'Reintentar'")
      .replace(
        "{en:'Utopia couldn’t load. Tap to retry.',es:'No se pudo",
        "{en:'Utopia couldn’t load. Tap to retry.',vi:'Không thể tải Utopia. Chạm để thử lại.',es:'No se pudo"
      )
      .replace("{en:'Loading…',es:'Cargando…'", "{en:'Loading…',vi:'Đang tải…',es:'Cargando…'");
  }

  // 14. Inject Firebase Google Sign-In & Firestore bridge on game pages.
  if (!out.includes('/r6lf/firebase-ouch-bridge.js') && out.includes('</body>')) {
    out = out.replace(
      '</body>',
      '<script type="module" src="/r6lf/firebase-ouch-bridge.js"></script></body>'
    );
  }

  // 15. Add native VI | EN language toggle on main game pages.
  if (out.includes('id="play"') && out.includes('aria-label="Game navigation"')) {
    out = injectViEnSwitcher(out);
  }

  return out;
}

/** Rewrite external stats URLs, preserve same-origin cookies for Cloud Run previews, and fix srcdoc iframe reload, guide navigation, and Web Audio stability/crackling inside the host script. */
export function transformHostScript(js: string): string {
  let out = js
    .replace(/https:\/\/stats\.ouchblocks\.com\/rankings\.json/g, '/stats/rankings.json')
    .replace(/https:\/\/stats\.ouchblocks\.com\/ratings\.json/g, '/stats/ratings.json')
    .replace(/if\(publicRatingsEnabled&&!preview\)/g, 'if(publicRatingsEnabled)')
    // Enable Daily Challenge mode (#insideDaily, #orDay, #dShell) on localhost & Cloud Run hosts instead of only ouchblocks.com.
    .replace(
      "window.obChallengeLive=!window._iutqnpz&&!location.pathname.startsWith('/_preview/')&&location.hostname==='ouchblocks.com';",
      "window.obChallengeLive=!window._iutqnpz&&!location.pathname.startsWith('/_preview/');"
    )
    // Keep session cookies on same-origin /cef7/* and /stats/* fetches so auth-proxied preview hosts (e.g. Cloud Run) don't 302 to HTML.
    .replace(/credentials:'omit'/g, "credentials:'same-origin'")
    .replace(/redirect:'error'/g, "redirect:'follow'")
    .replace(/cache:'force-cache'/g, "cache:'no-cache'");

  // Ensure Utopia's unpacked runtime also sends same-origin cookies when fetching its audio track.
  const utopiaTrackNeedle = "new Response(stream.pipeThrough(new DecompressionStream('gzip'))).text())";
  const utopiaTrackPatch =
    "new Response(stream.pipeThrough(new DecompressionStream('gzip'))).text()).replace(/credentials:\\x27omit\\x27,cache:\\x27force-cache\\x27/g,\"credentials:'same-origin',cache:'no-cache'\")";
  if (out.includes("replace(\"credentials:'same-origin',cache:'no-cache'\",\"credentials:'same-origin',cache:'no-cache'\")")) {
    out = out.replace(
      "replace(\"credentials:'same-origin',cache:'no-cache'\",\"credentials:'same-origin',cache:'no-cache'\")",
      "replace(/credentials:\\x27omit\\x27,cache:\\x27force-cache\\x27/g,\"credentials:'same-origin',cache:'no-cache'\")"
    );
  }
  if (out.includes(utopiaTrackNeedle) && !out.includes('credentials:\\x27omit\\x27')) {
    out = out.replace(utopiaTrackNeedle, utopiaTrackPatch);
  }

  // Fix Utopia audio quality & reliability: decode 44.1kHz MP3 at native rate (no 32kHz downsampling fuzz),
  // replace harsh WaveShaper limiter with clean DynamicsCompressorNode, soften harsh comb/shelf/drive,
  // set iOS audioSession='playback', rebuild closed AudioContext safely (incl. MUSIC mix node).
  if (out.includes(utopiaTrackPatch) && !out.includes('__obUtopiaAudio')) {
    const utopiaAudioChain =
      utopiaTrackPatch +
      ".replace(\"if(ctx.sampleRate>32000 && window.OfflineAudioContext)\\n          decoder=new OfflineAudioContext(2,1,32000);\",\"/*__obUtopiaAudio*/\")" +
      ".replace(\"const half = ctx.createGain(), roof = ctx.createWaveShaper(), shape = new Float32Array(4097);\\n    half.gain.value = 0.5;\\n    for (let i = 0; i < 4097; i++) {\\n      const x = (i / 2048 - 1) * 2, a = Math.abs(x);\\n      shape[i] = Math.sign(x) * (a < 0.8 ? a : 0.8 + 0.18 * Math.tanh((a - 0.8) / 0.18));\\n    }\\n    roof.curve = shape;\\n    master.connect(half); half.connect(roof); roof.connect(ctx.destination);\",\"const _lim = ctx.createDynamicsCompressor(); _lim.threshold.value = -4; _lim.knee.value = 6; _lim.ratio.value = 16; _lim.attack.value = 0.003; _lim.release.value = 0.14; master.connect(_lim); _lim.connect(ctx.destination);\")" +
      ".replace(\"function makeIR(sec, decay) {\\n    const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);\\n    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }\\n    return b;\\n  }\",\"function makeIR(sec, decay) { const _cap = (typeof matchMedia==='function' && matchMedia('(pointer:coarse)').matches) ? Math.min(sec, 1.1) : sec;\\n    const len = Math.floor(ctx.sampleRate * _cap), b = ctx.createBuffer(2, len, ctx.sampleRate);\\n    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let _lp = 0; for (let i = 0; i < len; i++) { const _raw = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); _lp += (_raw - _lp) * 0.35; d[i] = _lp; } }\\n    return b;\\n  }\")" +
      ".replace(\"for (const [dl, fb] of [[0.0137, 0.62], [0.0213, 0.55]])\",\"for (const [dl, fb] of [[0.0137, 0.48], [0.0213, 0.42]])\")" +
      ".replace(\"shelf.gain.value = 7;\",\"shelf.gain.value = 3;\")" +
      ".replace(\"pre.gain.value = o.drive || 1.6; const sh = ctx.createWaveShaper(); sh.curve = gritCurve(); sh.oversample = '2x';\",\"pre.gain.value = o.drive || 1.5; const sh = ctx.createWaveShaper(); sh.curve = gritCurve(); sh.oversample = (typeof matchMedia==='function' && matchMedia('(pointer:coarse)').matches) ? 'none' : '2x';\")" +
      ".replace(\"pre.gain.value = o.drive ?? 4.2; const sh = ctx.createWaveShaper(); sh.curve = gritCurve(); sh.oversample = '4x';\",\"pre.gain.value = Math.min(2.4, o.drive ?? 2.4); const sh = ctx.createWaveShaper(); sh.curve = gritCurve(); sh.oversample = (typeof matchMedia==='function' && matchMedia('(pointer:coarse)').matches) ? 'none' : '2x';\")" +
      ".replace(\"if (ctx) return true;\\n    const AC = window.AudioContext || window.webkitAudioContext;\",\"try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (_) {}\\n    if (ctx && ctx.state !== 'closed') return true;\\n    ctx = null;\\n    const AC = window.AudioContext || window.webkitAudioContext;\")" +
      ".replace(\"if (!mix) {\\n        mix = ctx.createGain();\",\"if (!mix || mix.context !== ctx) {\\n        mix = ctx.createGain();\")";
    out = out.replace(utopiaTrackPatch, () => utopiaAudioChain);
  }

  // Upgrade Utopia host AudioContext reuse to skip closed contexts, prefer playback buffer sizing, and keep parent reference in sync.
  out = out.replace(
    "ctx = (window.origin!=='null'&&parent.obSkyAudio)||new AC({latencyHint:'balanced'});",
    "ctx = (window.origin!=='null'&&parent.obSkyAudio&&parent.obSkyAudio.state!=='closed')?parent.obSkyAudio:(()=>{try{return new AC({latencyHint:'playback'})}catch(_){return new AC()}})();try{if(window.origin!=='null'&&parent.obSkyAudio!==ctx)parent.obSkyAudio=ctx}catch(_){}"
  );
  out = out.replace(
    'if(AC)ac=window.obSkyAudio=new AC({latencyHint:\'balanced\'});',
    "if(AC){try{ac=window.obSkyAudio=new AC({latencyHint:'playback'})}catch(_){ac=window.obSkyAudio=new AC()}}"
  );

  // Fix #reload inside srcdoc iframe: calling location.reload() re-requests revoked blob: scripts (ERR_FILE_NOT_FOUND).
  const reloadNeedle = "const doc=html.replace('__PIANO_URL__',()=>piano.href)";
  const reloadPatch =
    "const doc=html.replace('__PIANO_URL__',()=>piano.href).replace(\"$('#reload').addEventListener('click', () => location.reload());\",()=>\"$('#reload').addEventListener('click', () => parent.postMessage('ouch:reload-game', '*'));\")";
  if (out.includes(reloadNeedle) && !out.includes('ouch:reload-game')) {
    out = out.replace(reloadNeedle, reloadPatch);
  }

  // Fix Classic audio dropouts & hard-clipping crackling inside mount():
  // 1) Rewrite missing /_a/ouch-bin-voices URL to local /cef7/ path.
  // 2) Add a clean DynamicsCompressorNode limiter on master output (headroom 0.8) to stop clipping without harmonic distortion.
  // 3) Soften harsh comb/shelf/drive & cap mobile IR reverb length.
  // 4) Guard closed AudioContext reuse + cross-origin parent access + prefer playback buffer size + sync parent.ouchAudio + iOS audioSession='playback'.
  // 5) Add touchend/pointerdown/click unlock listeners for iOS Safari & Android WebViews.
  if (out.includes(reloadNeedle) && !out.includes('__obClassicAudio')) {
    const classicAudioChain =
      "/*__obClassicAudio*/" +
      ".replace(\"/_a/ouch-bin-voices.e39ea1583b.json\",()=>new URL('/cef7/ouch-bin-voices.e39ea1583b.json',location.href).href)" +
      ".replace(\"master = ctx.createGain(); master.gain.value = on ? 0.95 : 0; master.connect(ctx.destination);\",\"master = ctx.createGain(); master.gain.value = on ? 0.8 : 0; { const _lim = ctx.createDynamicsCompressor(); _lim.threshold.value = -4; _lim.knee.value = 6; _lim.ratio.value = 16; _lim.attack.value = 0.003; _lim.release.value = 0.14; master.connect(_lim); _lim.connect(ctx.destination); }\")" +
      ".replace(\"if (ctx) master.gain.setTargetAtTime(on ? 0.95 : 0, now(), 0.02);\",\"if (ctx) master.gain.setTargetAtTime(on ? 0.8 : 0, now(), 0.02);\")" +
      ".replace(\"function makeIR(sec, decay) { const fadeSamples = ctx.sampleRate * 0.012;\\n    const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);\\n    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * (i < fadeSamples ? i / fadeSamples : 1); }\\n    return b;\\n  }\",\"function makeIR(sec, decay) { const _cap = (typeof matchMedia==='function' && matchMedia('(pointer:coarse)').matches) ? Math.min(sec, 1.1) : sec; const fadeSamples = ctx.sampleRate * 0.012;\\n    const len = Math.floor(ctx.sampleRate * _cap), b = ctx.createBuffer(2, len, ctx.sampleRate);\\n    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let _lp = 0; for (let i = 0; i < len; i++) { const _raw = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * (i < fadeSamples ? i / fadeSamples : 1); _lp += (_raw - _lp) * 0.35; d[i] = _lp; } }\\n    return b;\\n  }\")" +
      ".replace(\"for (const [dl, fb] of [[0.0137, 0.62], [0.0213, 0.55]])\",\"for (const [dl, fb] of [[0.0137, 0.48], [0.0213, 0.42]])\")" +
      ".replace(\"shelf.gain.value = 7;\",\"shelf.gain.value = 3;\")" +
      ".replace(\"pre.gain.value = o.drive || 1.6; const sh = ctx.createWaveShaper(); sh.curve = gritCurve(); sh.oversample = '2x';\",\"pre.gain.value = o.drive || 1.5; const sh = ctx.createWaveShaper(); sh.curve = gritCurve(); sh.oversample = (typeof matchMedia==='function' && matchMedia('(pointer:coarse)').matches) ? 'none' : '2x';\")" +
      ".replace(\"pre.gain.value = o.drive ?? 4.2; const sh = ctx.createWaveShaper(); sh.curve = gritCurve(); sh.oversample = '4x';\",\"pre.gain.value = Math.min(2.4, o.drive ?? 2.4); const sh = ctx.createWaveShaper(); sh.curve = gritCurve(); sh.oversample = (typeof matchMedia==='function' && matchMedia('(pointer:coarse)').matches) ? 'none' : '2x';\")" +
      ".replace('if (ctx) return true;\\n    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;\\n    try { ctx = window.origin === \"null\" ? new AC() : (window.parent.ouchAudio || new AC()); } catch (e) { return false; }',\"try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (_) {}\\n    if (ctx && ctx.state !== 'closed') return true;\\n    ctx = null;\\n    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;\\n    const _mkAC = () => { try { return new AC({ latencyHint: 'playback' }); } catch (_) { return new AC(); } };\\n    try { let _pAc = null; try { if (window.origin !== 'null') _pAc = window.parent.ouchAudio; } catch (_) {} ctx = (_pAc && _pAc.state !== 'closed') ? _pAc : _mkAC(); try { if (window.origin !== 'null') window.parent.ouchAudio = ctx; } catch (_) {} } catch (e) { return false; }\")" +
      ".replace(\"document.addEventListener('pointerup', resumeAudio, true);\\n  document.addEventListener('keydown', resumeAudio, true);\",\"document.addEventListener('pointerup', resumeAudio, true);\\n  document.addEventListener('pointerdown', resumeAudio, true);\\n  document.addEventListener('touchend', resumeAudio, true);\\n  document.addEventListener('click', resumeAudio, true);\\n  document.addEventListener('keydown', resumeAudio, true);\")";
    const docAnchor = ".replace('</body>',()=>'<script>'+controls+'<\\/script></body>');";
    if (out.includes(docAnchor)) {
      out = out.replace(docAnchor, () => classicAudioChain + docAnchor);
    }
  }

  // Log boot errors instead of silently swallowing them when mount/decompress fails.
  const mountCatchNeedle = 'mount().catch(()=>{';
  const mountCatchPatch = "mount().catch(err=>{try{console.error('[OuchBlocks boot]',window.ouchBootStep,err)}catch(_){}";
  if (out.includes(mountCatchNeedle)) {
    out = out.replace(mountCatchNeedle, mountCatchPatch);
  }

  // Handle reload and safe same-frame guide navigation messages in the parent window.
  const receiveNeedle = 'if(e.source!==frame.contentWindow)return;';
  const receivePatch =
    "if(e.source!==frame.contentWindow)return;if(e.data==='ouch:reload-game'){location.reload();return;}if(e.data&&e.data.kind==='ouch:guide-nav'&&typeof e.data.url==='string'){try{var gu=new URL(e.data.url,location.href);if(gu.origin===location.origin){location.assign(gu.pathname+gu.search+gu.hash);}}catch(_){}return;}";
  if (out.includes(receiveNeedle) && !out.includes("if(e.data==='ouch:reload-game')")) {
    out = out.replace(receiveNeedle, receivePatch);
  }

  // Avoid blocked window.open popups from pause menu Guide button inside sandboxed preview iframes.
  out = out.replace(
    "window.open(guideTarget,'_blank','noopener');",
    "parent.postMessage({kind:'ouch:guide-nav',url:guideTarget},'*');"
  );

  // Add Vietnamese (vi) language support to host allowlist, Classic, and Utopia while keeping all other languages intact.
  out = out.replace(
    "['en','es','zh-Hans','zh-Hant','ko','ja']",
    "['en','vi','es','zh-Hans','zh-Hant','ko','ja']"
  );
  if (!out.includes('__obViClassic')) {
    const classicViEntry = JSON.stringify('const blockPuzzleMessages = {"vi":' + JSON.stringify(CLASSIC_VI_MESSAGES) + ',');
    const classicDailyTarget = JSON.stringify('"en":{"每日挑战":"Daily challenge"');
    const classicDailyEntry = JSON.stringify('"vi":' + JSON.stringify(OB_WORDS_VI) + ',"en":{"每日挑战":"Daily challenge"');
    const docAnchor = ".replace('</body>',()=>'<script>'+controls+'<\\/script></body>');";
    if (out.includes(docAnchor)) {
      const classicViChain =
        '/*__obViClassic*/' +
        '.replace(\'<option value="en" lang="en">English</option>\',\'<option value="en" lang="en">English</option><option value="vi" lang="vi">Tiếng Việt</option>\')' +
        `.replace("const blockPuzzleMessages = {",${classicViEntry})` +
        `.replace(${classicDailyTarget},${classicDailyEntry})`;
      out = out.replace(docAnchor, () => classicViChain + docAnchor);
    }
  }
  if (!out.includes('__obViUtopia')) {
    const utopiaViEntry = JSON.stringify('const blockPuzzleMessages = {"vi":' + JSON.stringify(UTOPIA_VI_MESSAGES) + ',');
    const utopiaAnchor = '/*__obUtopiaAudio*/")';
    if (out.includes(utopiaAnchor)) {
      const utopiaViChain =
        utopiaAnchor +
        '/*__obViUtopia*/' +
        '.replace(\'<option value="en" lang="en">English</option>\',\'<option value="en" lang="en">English</option><option value="vi" lang="vi">Tiếng Việt</option>\')' +
        `.replace("const blockPuzzleMessages = {",${utopiaViEntry})`;
      out = out.replace(utopiaAnchor, () => utopiaViChain);
    }
  }
  // Add Vietnamese entries to host-injected style, bin help, and pause menu Back/Guide/Start now overlays.
  if (!out.includes("vi:['Hiệu ứng hình ảnh'")) {
    out = out.replace(
      "const styles={\n    es:",
      "const styles={\n    vi:['Hiệu ứng hình ảnh','Hiệu ứng cổ điển','Hiệu ứng mới','Nước ép rơi thành giọt tròn trên bàn cờ.','Nước ép bắn và nhỏ giọt dọc đường cắt.'],\n    es:"
    );
  }
  if (!out.includes("vi:['Cả hai kiểu đều cho phép")) {
    out = out.replace(
      "const binHelp={\n    es:",
      "const binHelp={\n    vi:['Cả hai kiểu đều cho phép bỏ khối thừa. Từ màn 20, tạm dừng để đổi chế độ:','↓ Cứu hộ trong thùng','↑ Về bàn cờ chính'],\n    es:"
    );
  }
  if (!out.includes("vi:['Quay lại','Xem hướng dẫn']")) {
    out = out.replace(
      "const labels={\n es:['Volver','Ver guía'],",
      "const labels={\n vi:['Quay lại','Xem hướng dẫn'],\n es:['Volver','Ver guía'],"
    );
  }
  out = out.replace(
    "{en:'Start now',es:'Empezar',ja:'今すぐ開始',ko:'바로 시작','zh-Hans':'直接开玩','zh-Hant':'立即開始'}",
    "{en:'Start now',vi:'Bắt đầu ngay',es:'Empezar',ja:'今すぐ開始',ko:'바로 시작','zh-Hans':'直接开玩','zh-Hant':'立即開始'}"
  );
  if (!out.includes("vi:['Cài đặt & khác'")) {
    out = out.replace(
      "    en:['Settings & more','Back','Sound','Level # cleared!','Share result','Hide sharing options','Guide'],",
      "    vi:['Cài đặt & khác','Quay lại','Âm thanh','Qua màn #!','Chia sẻ kết quả','Ẩn chia sẻ','Hướng dẫn'],\n    en:['Settings & more','Back','Sound','Level # cleared!','Share result','Hide sharing options','Guide'],"
    );
  }
  // Translate Pause Feedback button label cleanly when game language is vi.
  out = out.replace(
    "const feedbackLabel=()=>{feedbackButton.lastElementChild.textContent=window.obT('问题反馈')};",
    "const feedbackLabel=()=>{feedbackButton.lastElementChild.textContent=document.documentElement.lang==='vi'?'Phản hồi':window.obT('问题反馈')};"
  );

  // Add complete Vietnamese (vi) translations to window.obWords, window.obLanguage, and all remaining host UI widgets/modals.
  if (!out.includes('window.obWords={"vi":')) {
    out = out.replace('window.obWords={', () => `window.obWords={"vi":${JSON.stringify(OB_WORDS_VI)},`);
  }
  out = out.replace(
    "en:'en',es:'es',ko:'ko',ja:'ja'};",
    "en:'en',vi:'vi',es:'es',ko:'ko',ja:'ja'};"
  );
  if (!out.includes("vi:['Chế độ','Cổ điển'")) {
    out = out.replace(
      "const bar=document.querySelector('header');\n if(!bar||document.getElementById('obMode'))return;\n const strings={\n en:['Modes'",
      "const bar=document.querySelector('header');\n if(!bar||document.getElementById('obMode'))return;\n const strings={\n vi:['Chế độ','Cổ điển','Cứu hộ thùng','Utopia','Kéo hoặc đũa phép','Dùng nhiều khối hơn','Đổi hình khay','Thùng rác','Màn 20','Chỉ đũa phép','Màn 3'],\n en:['Modes'"
    );
  }
  if (!out.includes("vi:['Utopia','Đến Utopia'")) {
    out = out.replace(
      "const words={\\n  en:['Utopia','Go to Utopia'",
      "const words={\\n  vi:['Utopia','Đến Utopia','Đang mở Utopia…','Không thể mở Utopia. Hãy thử lại.','Đóng','Utopia mở khóa ở Màn 3. Hãy chơi Cổ điển trước.','Chế độ Thân thiện bắt đầu từ Màn 2. Hãy qua Màn 1 trước.'],\\n  en:['Utopia','Go to Utopia'"
    );
  }
  if (!out.includes("vi:'Mất âm thanh? Hãy tải lại trình duyệt")) {
    out = out.replace(
      "const msg={en:'No sound? Refresh the browser to restore it, or send feedback.',",
      "const msg={vi:'Mất âm thanh? Hãy tải lại trình duyệt để khôi phục hoặc gửi phản hồi.',en:'No sound? Refresh the browser to restore it, or send feedback.',"
    );
  }
  out = out.replace(
    "({es:'Salir de pantalla completa','zh-Hans':'退出全屏'",
    "({vi:'Thoát toàn màn hình',es:'Salir de pantalla completa','zh-Hans':'退出全屏'"
  );
  if (!out.includes("vi:['Bảng xếp hạng','Hoàn tất chơi lại'")) {
    out = out.replace(
      "  const strings={\n    en:['Rankings','Finish restart','Wait for the animation'],",
      "  const strings={\n    vi:['Bảng xếp hạng','Hoàn tất chơi lại','Chờ hiệu ứng kết thúc'],\n    en:['Rankings','Finish restart','Wait for the animation'],"
    );
  }
  if (!out.includes("vi:['Qua màn #!','Đến lượt bạn!','Chia sẻ thẻ'")) {
    out = out.replace(
      "   en:['Level # cleared!','Your turn!','Share card',",
      "   vi:['Qua màn #!','Đến lượt bạn!','Chia sẻ thẻ','Lưu ảnh','Sao chép liên kết','Đã sao chép liên kết','Sao chép ảnh','Đã sao chép ảnh','Chơi Block Puzzle Torture'],\n   en:['Level # cleared!','Your turn!','Share card',"
    );
  }
  if (!out.includes("vi:['Hạng toàn cầu','Hạng cao nhất'")) {
    out = out.replace(
      "const cardWords={\n   en:['Global rank','Best rank',",
      "const cardWords={\n   vi:['Hạng toàn cầu','Hạng cao nhất','Màn đã qua · ','Mẫu','Người chơi'],\n   en:['Global rank','Best rank',"
    );
  }
  if (!out.includes("vi:['Bảng xếp hạng','Đóng',['Toàn cầu','Tuần này','Cứu hộ']")) {
    out = out.replace(
      "function rankCopy(language){\n  const words={\n    es:",
      "function rankCopy(language){\n  const words={\n    vi:['Bảng xếp hạng','Đóng',['Toàn cầu','Tuần này','Cứu hộ'],['Tổng số màn chính đã qua, gồm cả bản lưu cũ','Màn chính mới qua · Đặt lại Thứ Hai 00:00 giờ VN','Số màn đã giải trong thùng rác, gồm các lần trước'],['Đã qua','Tuần này','Cứu hộ'],'Hạng của tôi','Hạng cao nhất','Người chơi','Bạn','Vượt qua một màn để tham gia.','Vượt qua một màn chính mới trong tuần này để tham gia.','Vào thùng rác từ Màn 20 và hoàn thành một lượt cứu hộ để tham gia.','Đang tải bảng xếp hạng…','Chưa có điểm nào.','Đã lưu trên thiết bị này. Tự đồng bộ khi có mạng.','Bảng xếp hạng đang ngoại tuyến. Bạn vẫn chơi tiếp được.','Hãy cho phép cookie và tải lại trang để tham gia.','Đang cập nhật thứ hạng…','Thử lại','Bảng xếp hạng mẫu','Dùng tiến trình của tôi','Xem trước · Đối thủ mẫu','Xem mẫu','Hạng cao nhất qua mọi tuần','Xem thêm'],\n    es:"
    );
  }
  if (!out.includes("vi:['Đổi tên','Biệt danh'")) {
    out = out.replace(
      "cache();\n  const text={\n    es:",
      "cache();\n  const text={\n    vi:['Đổi tên','Biệt danh','Lưu','Hủy','Dùng 1–20 chữ cái, số hoặc emoji.','Tên này bị từ chối. Hãy thử tên khác.','Đã lưu cục bộ. Đang chờ đồng bộ.','Không thể lưu lúc này. Hãy thử lại.','Tối đa 20 ký tự, gồm cả emoji. Hiển thị công khai trên các bảng.','Đã lưu'],\n    es:"
    );
  }
  if (!out.includes("if(/^vi/i.test(lang))return (bin?'Thêm 1 lượt cứu hộ nữa'")) {
    out = out.replace(
      "  return (bin?'One more rescue':week?'One new level this week':'One more level')+' could put you ahead of '+n+(count===1?' player!':' players!');",
      "  if(/^vi/i.test(lang))return (bin?'Thêm 1 lượt cứu hộ nữa':week?'Thêm 1 màn mới tuần này':'Thêm 1 màn nữa')+' có thể giúp bạn vượt qua '+n+' người chơi!';\n  return (bin?'One more rescue':week?'One new level this week':'One more level')+' could put you ahead of '+n+(count===1?' player!':' players!');"
    );
  }
  if (!out.includes("vi=/^vi/i.test(lang)")) {
    out = out
      .replace(
        "const zh=/^zh/i.test(lang),trad=/Hant|TW|HK/i.test(lang),es=/^es/i.test(lang),ja=/^ja/i.test(lang),ko=/^ko/i.test(lang);",
        "const zh=/^zh/i.test(lang),trad=/Hant|TW|HK/i.test(lang),es=/^es/i.test(lang),ja=/^ja/i.test(lang),ko=/^ko/i.test(lang),vi=/^vi/i.test(lang);"
      )
      .replace(
        ":ko?'현재 1위예요! 계속 힘내세요!':'You’re in first place! Keep it up!';",
        ":ko?'현재 1위예요! 계속 힘내세요!':vi?'Bạn đang đứng đầu! Giữ vững phong độ nhé!':'You’re in first place! Keep it up!';"
      )
      .replace(
        "  return (bin?'Complete ':'Clear ')+n+' more '+(bin?'rescue':week?'new level':'level')+(n===1?'':'s')+(week?' this week':'')+' to '+(outside?'reach the top '+maximum:'pass #'+row.rank)+'!';",
        "  if(vi)return (bin?'Hoàn thành thêm '+n+' lượt cứu hộ':(week?'Vượt thêm '+n+' màn mới tuần này':'Vượt thêm '+n+' màn'))+' để '+(outside?'vào top '+maximum:'vượt qua hạng #'+row.rank)+'!';\n  return (bin?'Complete ':'Clear ')+n+' more '+(bin?'rescue':week?'new level':'level')+(n===1?'':'s')+(week?' this week':'')+' to '+(outside?'reach the top '+maximum:'pass #'+row.rank)+'!';"
      );
  }
  if (!out.includes("document.documentElement.lang==='vi'?'Màn ':'Level '")) {
    out = out.replace(
      "  if(cleared&&!play.dataset.retry){\n    play.dataset.level='Level '+(cleared+1);\n    play.setAttribute('aria-label','Play level '+(cleared+1));",
      "  if(cleared&&!play.dataset.retry){\n    const _vi=document.documentElement.lang==='vi';\n    play.dataset.level=(_vi?'Màn ':'Level ')+(cleared+1);\n    play.setAttribute('aria-label',(_vi?'Chơi màn ':'Play level ')+(cleared+1));"
    );
  }
  if (!out.includes("vi:['Đánh giá Block Puzzle'")) {
    out = out.replace(
      "const copy={\n   en:['Rate OuchBlocks'",
      "const copy={\n   vi:['Đánh giá Block Puzzle','Cảm ơn bạn đã đánh giá!','Chạm vào sao để chọn đánh giá của bạn','Gửi đánh giá','Bỏ qua','Xong','Đang lưu…','Đang chờ đồng bộ…','Mỗi người chỉ đánh giá một lần','Trung bình','lượt đánh giá','Đóng','Vui lòng thử lại.'],\n   en:['Rate Block Puzzle'"
    );
  }
  if (!out.includes("language()==='vi'")) {
    out = out
      .replace(
        "openRating.textContent=vote?'Your rating: '+vote+'/5':pending?'Syncing…':'Rate this game';",
        "const _rVi=language()==='vi';openRating.textContent=vote?(_rVi?'Đánh giá của bạn: ':'Your rating: ')+vote+'/5':pending?(_rVi?'Đang đồng bộ…':'Syncing…'):(_rVi?'Đánh giá trò chơi này':'Rate this game');"
      )
      .replace(
        "(count===1?' rating':' ratings')+(preview?' (preview)':'');",
        "(language()==='vi'?' lượt đánh giá':count===1?' rating':' ratings')+(preview?(language()==='vi'?' (xem trước)':' (preview)'):'');"
      );
  }

  if (!out.includes('"barGuest":"Chơi tiếp trên mọi thiết bị"') && out.includes('const COPY={')) {
    out = out.replace(
      'const COPY={',
      () => `const COPY={vi:${JSON.stringify(SYNC_BAR_VI_COPY)},`
    );
  }

  // Keep #obRanks title, 4 tabs (incl. #orDay Daily tab), and open panel synced when VI | EN toggles.
  const ranksTranslateNeedle =
    'tabs.forEach((b,i)=>b.lastElementChild.textContent=t[2][i]);\n}\ntranslate(lang);';
  if (out.includes(ranksTranslateNeedle) && !out.includes('__obRanksLangSync')) {
    out = out.replace(
      ranksTranslateNeedle,
      'tabs.forEach((b,i)=>b.lastElementChild.textContent=t[2][i]);const _db=document.getElementById(\'orDay\');if(_db)_db.textContent=window.obT("每日");\n}\ntranslate(lang);\nwindow.addEventListener(\'languagechange\',()=>{/*__obRanksLangSync*/const _l=window.obLanguage?window.obLanguage():lang;translate(_l);if(typeof dailyOn!==\'undefined\'&&dailyOn&&typeof dayDraw===\'function\')dayDraw();else if(box.open&&typeof draw===\'function\')draw();});'
    );
  }

  return out;
}
