import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getIsoWeekId,
  refreshRatingsSnapshot,
  refreshRankingsSnapshot,
  refreshTop100Snapshot,
  resolveOuchBlocksRoute,
  transformOuchBlocksHtml,
  transformHostScript,
} from '../src/lib/ouchblocks.ts';

test('getIsoWeekId computes accurate UTC ISO week IDs', () => {
  assert.equal(getIsoWeekId(Date.UTC(2026, 11, 26)), '2026-W52');
  assert.equal(getIsoWeekId(Date.UTC(2026, 0, 1)), '2026-W01');
  assert.equal(getIsoWeekId(Date.UTC(2024, 11, 30)), '2025-W01');
});

test('refreshRatingsSnapshot preserves rating counts with live timestamp', () => {
  const now = 1_800_000_000_123;
  const result = refreshRatingsSnapshot({ v: 1, at: 1000, sum: 15688, count: 3312 }, now);
  assert.deepEqual(result, {
    v: 1,
    at: 1_800_000_000_123,
    sum: 15688,
    count: 3312,
  });
});

test('refreshRankingsSnapshot updates timestamp and matching ISO week ID', () => {
  const now = Date.UTC(2026, 11, 26, 12, 0, 0);
  const result = refreshRankingsSnapshot(
    { v: 2, at: 1000, week: '2020-W01', boards: { main: { '1': 2245 } } },
    now
  );
  assert.equal(result.v, 2);
  assert.equal(result.at, now);
  assert.equal(result.week, '2026-W52');
  assert.equal(result.boards.main['1'], 2245);
});

test('refreshTop100Snapshot updates timestamp and matching ISO week ID', () => {
  const now = Date.UTC(2026, 11, 26, 12, 0, 0);
  const result = refreshTop100Snapshot(
    { v: 1, at: 1000, week: '2020-W01', boards: { global: [{ rank: 1, name: 'A', score: 10 }] } },
    now
  );
  assert.equal(result.v, 1);
  assert.equal(result.at, now);
  assert.equal(result.week, '2026-W52');
  assert.equal(result.boards.global[0].score, 10);
});

test('resolveOuchBlocksRoute resolves nested walkthrough, bin, and blog routes safely', () => {
  assert.equal(resolveOuchBlocksRoute('/utopia'), 'utopia');
  assert.equal(resolveOuchBlocksRoute('/friendly/'), 'friendly');
  assert.equal(resolveOuchBlocksRoute('/block-puzzle-torture-cut'), 'block-puzzle-torture-cut');
  assert.equal(resolveOuchBlocksRoute('/block-puzzle-torture-walkthrough/level-1'), 'block-puzzle-torture-walkthrough/level-1');
  assert.equal(resolveOuchBlocksRoute('/block-puzzle-torture-walkthrough/level-30/'), 'block-puzzle-torture-walkthrough/level-30');
  assert.equal(resolveOuchBlocksRoute('/block-puzzle-torture-walkthrough/level-31'), null);
  assert.equal(resolveOuchBlocksRoute('/block-puzzle-torture-bin/level-1'), 'block-puzzle-torture-bin/level-1');
  assert.equal(resolveOuchBlocksRoute('/block-puzzle-torture-bin/level-10'), 'block-puzzle-torture-bin/level-10');
  assert.equal(resolveOuchBlocksRoute('/block-puzzle-torture-bin/level-11'), null);
  assert.equal(resolveOuchBlocksRoute('/blog/block-puzzle-friendly'), 'blog/block-puzzle-friendly');
  assert.equal(resolveOuchBlocksRoute('/blog/unknown-post'), null);
  assert.equal(resolveOuchBlocksRoute('/../etc/passwd'), null);
  assert.equal(resolveOuchBlocksRoute('/'), null);
  assert.equal(resolveOuchBlocksRoute('/unknown-page'), null);
});

test('transformOuchBlocksHtml strips trackers, localizes assets & top100, and wires autostart', () => {
  const sample = `<!doctype html><html><head>
<script>(function(w,d){tag.src='https://www.googletagmanager.com/gtm.js?id=GTM-X';})(window,document);</script>
<script>(function(){var w=window,d=document,i,v,t=function(x){return x};s.src="https://www.pvuv.ai/f.js";})();</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1"></script>
<link rel="icon" href="https://img.ouchblocks.com/s_1o645047463404/favicon.b9c8eedf1c.ico">
</head><body>
<a href="/utopia" target="_blank" rel="noopener">Utopia</a>
<section id="cover"><button id="play" type="button">Play</button></section>
<script>if(location.hostname==='ouchblocks.com'||location.hostname==='www.ouchblocks.com'){ fetch('https://stats.ouchblocks.com/top100.json');}</script>
<a href="https://gets.tools" target="_blank" rel="noopener noreferrer"><img src="https://gets.tools/badge/badge_light.svg"></a>
<img src="https://neeed.directory/badges/neeed-badge-light.svg">
<a href="/?__pvhp=1" aria-hidden="true"></a>
</body></html>`;

  const out = transformOuchBlocksHtml(sample);
  assert.ok(!out.includes('googletagmanager.com'));
  assert.ok(!out.includes('pvuv.ai/f.js'));
  assert.ok(!out.includes('adsbygoogle.js'));
  assert.ok(!out.includes('img.ouchblocks.com'));
  assert.ok(!out.includes('gets.tools'));
  assert.ok(!out.includes('__pvhp=1'));
  assert.ok(!out.includes('stats.ouchblocks.com/top100.json'));
  assert.ok(out.includes("if(true){fetch('/stats/top100.json'"));
  assert.ok(out.includes('href="/img/favicon.b9c8eedf1c.ico"'));
  assert.ok(out.includes('src="/img/neeed-badge-light.svg"'));
  assert.ok(out.includes('<button id="play" type="button" data-start="true">'));
  assert.ok(out.includes('id="__obAutostartInit"'));
  assert.ok(out.includes('<a href="/utopia">Utopia</a>'));
});

test('transformOuchBlocksHtml removes AdSense preload link and obSponsor template', () => {
  const sample = `<head><link data-nq-adfree-remove rel="preload" as="script" href="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1"><template id="obSponsor"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"></script></template></head>`;
  const out = transformOuchBlocksHtml(sample);
  assert.ok(!out.includes('pagead2.googlesyndication.com'));
  assert.ok(!out.includes('obSponsor'));
});

test('transformHostScript patches stats URLs, credentials, #reload blob bug, guide popup, and audio stability', () => {
  const src = `function receive(e){if(e.source!==frame.contentWindow)return;}mount().catch(()=>{});const doc=html.replace('__PIANO_URL__',()=>piano.href).replace('</body>',()=>'<script>'+controls+'<\\/script></body>');const h=(await new Response(stream.pipeThrough(new DecompressionStream('gzip'))).text());ctx = (window.origin!=='null'&&parent.obSkyAudio)||new AC({latencyHint:'balanced'});if(AC)ac=window.obSkyAudio=new AC({latencyHint:'balanced'});window.open(guideTarget,'_blank','noopener');if(publicRatingsEnabled&&!preview){fetch('https://stats.ouchblocks.com/rankings.json',{credentials:'omit',redirect:'error',cache:'force-cache'}); fetch('https://stats.ouchblocks.com/ratings.json');}`;
  const out = transformHostScript(src);
  assert.ok(out.includes("fetch('/stats/rankings.json',{credentials:'same-origin',redirect:'follow',cache:'no-cache'})"));
  assert.ok(out.includes("fetch('/stats/ratings.json')"));
  assert.ok(out.includes('if(publicRatingsEnabled){'));
  assert.ok(out.includes("console.error('[OuchBlocks boot]'"));
  assert.ok(out.includes('ouch:reload-game'));
  assert.ok(out.includes("if(e.data==='ouch:reload-game'){location.reload();return;}"));
  assert.ok(out.includes("parent.postMessage({kind:'ouch:guide-nav',url:guideTarget},'*');"));
  assert.ok(out.includes('__obUtopiaAudio'));
  assert.ok(out.includes('__obClassicAudio'));
  assert.ok(out.includes('/cef7/ouch-bin-voices.e39ea1583b.json'));
  assert.ok(out.includes("oversample = '2x'"));
  assert.ok(out.includes("latencyHint: 'playback'"));
  assert.ok(out.includes("mix.context !== ctx"));
  assert.ok(out.includes("touchend"));
  assert.ok(!out.includes("rankings.json',{credentials:'omit'"));
  // Verify idempotency: running transformHostScript twice produces identical output.
  assert.equal(transformHostScript(out), out);
});

test('transformOuchBlocksHtml upgrades prime() AudioContext to playback latencyHint', () => {
  const sample = `<script>function prime(key){if(!ac||ac.state==='closed')ac=window[key]=new AC();}</script>`;
  const out = transformOuchBlocksHtml(sample);
  assert.ok(out.includes("latencyHint:'playback'"));
  assert.ok(out.includes('catch(_){ac=window[key]=new AC();}'));
});

test('transformOuchBlocksHtml injects VI | EN switcher, obLoadingLanguage vi, and script upgrade idempotently', () => {
  const sample = `<!doctype html><html><head></head><body><header><nav aria-label="Game navigation"><a href="/utopia">Utopia</a></nav></header><button id="play" type="button"><span>Play</span></button><script>window.obLoadingLanguage=function(){const known=key=>['en','zh-Hans','zh-Hant','ja','ko','es'].includes(key);};function loadingText(retry=false){const labels=retry==='button'?{en:'Retry',es:'Reintentar'}:retry?{en:'Utopia couldn’t load. Tap to retry.',es:'No se pudo'}:{en:'Loading…',es:'Cargando…'};}</script><script defer src="/r6lf/9ac41bfdd66b.js"></script></body></html>`;
  const once = transformOuchBlocksHtml(sample);
  assert.ok(once.includes('id="obLangToggle"'));
  assert.ok(once.includes('data-ob-lang="vi"'));
  assert.ok(once.includes('data-ob-lang="en"'));
  assert.ok(once.includes('id="obLangToggleScript"'));
  assert.ok(once.includes("['en','vi','zh-Hans','zh-Hant','ja','ko','es'].includes(key)"));
  assert.ok(once.includes('/r6lf/3b5dbbea88a7.js'));
  assert.ok(!once.includes('/r6lf/9ac41bfdd66b.js'));
  assert.ok(once.includes("vi:'Thử lại'"));
  assert.ok(once.includes("vi:'Không thể tải Utopia. Chạm để thử lại.'"));
  assert.ok(once.includes("vi:'Đang tải…'"));
  const twice = transformOuchBlocksHtml(once);
  assert.equal((twice.match(/id="obLangToggle"/g) || []).length, 1);
  assert.equal((twice.match(/id="obLangToggleScript"/g) || []).length, 1);
  assert.equal(twice, once);
});

test('transformHostScript enables Daily Challenge and embeds Vietnamese dictionaries idempotently on 3b5dbbea88a7.js', async () => {
  const fs = await import('node:fs');
  const { OB_WORDS_VI } = await import('../src/lib/vi-i18n.ts');
  assert.equal(Object.keys(OB_WORDS_VI).length, 204);

  const raw = fs.readFileSync('public/r6lf/3b5dbbea88a7.js', 'utf8');
  const once = transformHostScript(raw);
  const twice = transformHostScript(once);
  assert.equal(twice, once);

  assert.ok(
    once.includes("window.obChallengeLive=!window._iutqnpz&&!location.pathname.startsWith('/_preview/');")
  );
  assert.ok(!once.includes("&&location.hostname==='ouchblocks.com';"));

  for (const needle of [
    'window.obWords={"vi":',
    "en:'en',vi:'vi',es:'es',ko:'ko',ja:'ja'",
    "vi:['Chế độ','Cổ điển','Cứu hộ thùng'",
    "vi:['Utopia','Đến Utopia'",
    "vi:'Mất âm thanh? Hãy tải lại trình duyệt",
    "vi:'Thoát toàn màn hình'",
    "vi:['Bảng xếp hạng','Hoàn tất chơi lại'",
    "vi:['Qua màn #!','Đến lượt bạn!','Chia sẻ thẻ'",
    "vi:['Hạng toàn cầu','Hạng cao nhất'",
    "vi:['Bảng xếp hạng','Đóng',['Toàn cầu','Tuần này','Cứu hộ']",
    "vi:['Đổi tên','Biệt danh'",
    "if(/^vi/i.test(lang))return (bin?'Thêm 1 lượt cứu hộ nữa'",
    "vi=/^vi/i.test(lang)",
    "const _vi=document.documentElement.lang==='vi';",
    "_vi?'Màn ':'Level '",
    "vi:['Đánh giá Block Puzzle'",
    "language()==='vi'",
    '"barGuest":"Chơi tiếp trên mọi thiết bị"',
    '"barSignIn":"Đăng nhập"',
  ]) {
    assert.ok(once.includes(needle), `Missing transformed needle: ${needle}`);
  }
});

test('DailyChallengeStore handles runs, streak flames, 3-stage completion, practice mode, quit, and UTC day rollover', async () => {
  const { DailyChallengeStore, getUtcDayId, mergeDailyBoard, rollWeekMask } = await import(
    '../src/lib/daily.ts'
  );
  const day1 = Date.UTC(2026, 11, 26, 10, 0, 0);
  const day2 = Date.UTC(2026, 11, 27, 10, 0, 0);
  assert.equal(getUtcDayId(day1), '2026-12-26');
  assert.equal(rollWeekMask(1, '2026-12-26', '2026-12-27'), 2);
  assert.equal(rollWeekMask(1, '2026-12-20', '2026-12-27'), 0);

  const seed = [
    { ref: 'r1', name: 'Fast', n: 3, ms: 40_000, streak: 3, helped: 0, assisted: 0, pal: null, rank: 1 },
    { ref: 'r2', name: 'Slow', n: 3, ms: 90_000, streak: 1, helped: 0, assisted: 0, pal: null, rank: 2 },
  ];

  const store = new DailyChallengeStore();
  const s0 = store.getStatus('u1', seed, day1);
  assert.equal(s0.ok, true);
  assert.equal(s0.day, '2026-12-26');
  assert.equal(s0.me, null);
  assert.equal(s0.streak, 0);
  assert.equal(s0.week, 0);

  // Start official run, make a move -> lights flame, quits -> allows official retry
  const run1 = store.startRun('u1', { day: '2026-12-26', run: 'run-a', name: 'Tester' }, day1);
  assert.equal(run1.official, true);
  const mv = store.recordEvent('u1', { run: 'run-a', op: 'move' }, seed, day1);
  assert.equal(mv.streak, 1);
  assert.equal(mv.week, 1);
  const q1 = store.recordEvent('u1', { run: 'run-a', op: 'quit' }, seed, day1);
  assert.equal(q1.me?.status, 'quit');

  // Second attempt completes all 3 stages in 55.4s -> ranked #2 between Fast (40s) and Slow (90s)
  const run2 = store.startRun('u1', { day: '2026-12-26', run: 'run-b', name: 'Tester' }, day1);
  assert.equal(run2.official, true);
  const win = store.recordEvent('u1', { run: 'run-b', op: 'win', stage: 3, elapsed: 55_400 }, seed, day1);
  assert.equal(win.saved, true);
  if (!win.me || win.me.status !== 'done') {
    assert.fail('Expected completed DailyMe entry');
  }
  assert.equal(win.me.n, 3);
  assert.equal(win.me.ms, 55_000);
  assert.equal(win.me.rank, 2);

  // Third run on same day is practice (official=false), and invite lookup returns player details
  const run3 = store.startRun('u1', { day: '2026-12-26', run: 'run-c' }, day1);
  assert.equal(run3.official, false);
  const inv = store.getInvite('u1', run2.invite, seed, day1);
  if (!inv.ok) assert.fail('Expected valid invite');
  assert.equal(inv.invite.mine, true);
  assert.equal(inv.invite.kind, 'race');

  // Board merges me cleanly
  const merged = mergeDailyBoard(seed, win.me);
  assert.equal(merged.rows[1].name, 'Tester');
  assert.equal(merged.rows.length, 3);

  // Next UTC day keeps streak=1 and rolls weekMask bit 0 -> bit 1 (2) while clearing settled state
  const sNext = store.getStatus('u1', seed, day2);
  assert.equal(sNext.day, '2026-12-27');
  assert.equal(sNext.me, null);
  assert.equal(sNext.streak, 1);
  assert.equal(sNext.week, 2);
});

test('DailyChallengeStore supports Help-a-Friend rescue, multi-helper, idempotency, alreadyFull, practice timeout upgrade, expired invites, and friends list', async () => {
  const { DailyChallengeStore } = await import('../src/lib/daily.ts');
  const day1 = Date.UTC(2026, 11, 26, 10, 0, 0);
  const store = new DailyChallengeStore();

  // Expired/invalid invites fail cleanly
  assert.deepEqual(store.getInvite('u-a', 'not-a-hex-code', [], day1), { ok: false, error: 'expired' });
  assert.deepEqual(store.getInvite('u-a', '0123456789abcdef01', [], day1), { ok: false, error: 'expired' });

  // Alice starts, beats stage 1, times out at 1 star (180s)
  const aStart = store.startRun('u-a', { run: 'a-1', name: 'Alice' }, day1);
  store.recordEvent('u-a', { run: 'a-1', op: 'move' }, [], day1);
  store.recordEvent('u-a', { run: 'a-1', op: 'win', stage: 1, elapsed: 40_000 }, [], day1);
  const aOut = store.recordEvent('u-a', { run: 'a-1', op: 'timeout' }, [], day1);
  assert.equal(aOut.saved, true);
  if (!aOut.me || aOut.me.status !== 'done') assert.fail('Expected Alice settled');
  assert.equal(aOut.me.n, 1);
  assert.equal(aOut.me.ms, 180_000);

  // Practice timeout reaching stage 2 upgrades Alice's stars 1 -> 2 while locking ms at 180s
  store.startRun('u-a', { run: 'a-2', name: 'Alice' }, day1);
  store.recordEvent('u-a', { run: 'a-2', op: 'win', stage: 2, elapsed: 120_000 }, [], day1);
  const aOut2 = store.recordEvent('u-a', { run: 'a-2', op: 'timeout' }, [], day1);
  assert.equal(aOut2.saved, true);
  if (!aOut2.me || aOut2.me.status !== 'done') assert.fail('Expected Alice updated');
  assert.equal(aOut2.me.n, 2);
  assert.equal(aOut2.me.ms, 180_000);

  // Self-help does NOT credit assisted or helped
  store.startRun('u-a', { run: 'a-self', name: 'Alice', code: aStart.invite }, day1);
  const aSelfWin = store.recordEvent('u-a', { run: 'a-self', op: 'win', stage: 3, elapsed: 70_000 }, [], day1);
  if (!aSelfWin.me || aSelfWin.me.status !== 'done') assert.fail('Expected Alice done');
  assert.equal(aSelfWin.me.assisted, 0);
  assert.equal(aSelfWin.me.helped, 0);

  // Reset Alice in a fresh store with 1 star for clean help flow
  const s = new DailyChallengeStore();
  const aliceStart = s.startRun('alice', { run: 'al-1', name: 'Alice' }, day1);
  s.recordEvent('alice', { run: 'al-1', op: 'win', stage: 1, elapsed: 30_000 }, [], day1);
  const aliceSettled = s.recordEvent('alice', { run: 'al-1', op: 'timeout' }, [], day1);
  if (!aliceSettled.me || aliceSettled.me.status !== 'done') assert.fail('Expected Alice settled');
  const aliceRef = aliceSettled.me.ref;

  // Bob opens Alice's invite link -> sees real friend info (kind='help', n=1)
  const bobInv = s.getInvite('bob', aliceStart.invite, [], day1);
  if (!bobInv.ok) assert.fail('Expected valid help invite');
  assert.equal(bobInv.invite.kind, 'help');
  assert.equal(bobInv.invite.mine, false);
  assert.equal(bobInv.invite.who, 'Alice');
  assert.equal(bobInv.invite.n, 1);

  // Bob (unsettled) helps Alice and finishes stage 3 in 85.4s
  s.startRun('bob', { run: 'bob-1', name: 'Bob', code: aliceStart.invite }, day1);
  assert.equal(s.recordEvent('bob', { run: 'bob-1', op: 'pause' }, [], day1).saved, false);
  const bobWin = s.recordEvent('bob', { run: 'bob-1', op: 'win', stage: 3, elapsed: 85_400 }, [], day1);
  assert.equal(bobWin.saved, true);
  if (!bobWin.me || bobWin.me.status !== 'done') assert.fail('Expected Bob settled');
  assert.equal(bobWin.me.n, 3);
  assert.equal(bobWin.me.ms, 85_000);
  assert.equal(bobWin.me.helped, 1);
  const bobRef = bobWin.me.ref;

  // Alice is now 3 stars (with locked 180s time), assisted=1, pal='Bob'
  const aliceAfter = s.getStatus('alice', [], day1);
  assert.ok(aliceAfter.me);
  assert.equal(aliceAfter.me.n, 3);
  assert.equal(aliceAfter.me.ms, 180_000);
  assert.equal(aliceAfter.me.assisted, 1);
  assert.equal(aliceAfter.me.pal, 'Bob');

  // Idempotent retry of Bob's win keeps saved=true and does NOT double-count
  const bobRetry = s.recordEvent('bob', { run: 'bob-1', op: 'win', stage: 3, elapsed: 85_400 }, [], day1);
  assert.equal(bobRetry.saved, true);
  assert.equal(s.getStatus('alice', [], day1).me?.assisted, 1);
  assert.equal(s.getStatus('bob', [], day1).me?.helped, 1);

  // Carol (already settled at 3 stars in 60s) also finishes Alice's help link in 72s
  s.startRun('carol', { run: 'carol-solo', name: 'Carol' }, day1);
  s.recordEvent('carol', { run: 'carol-solo', op: 'win', stage: 3, elapsed: 60_000 }, [], day1);
  s.startRun('carol', { run: 'carol-help', name: 'Carol', code: aliceStart.invite }, day1);
  const carolHelp = s.recordEvent('carol', { run: 'carol-help', op: 'win', stage: 3, elapsed: 72_000 }, [], day1);
  assert.equal(carolHelp.saved, true);
  if (!carolHelp.me || carolHelp.me.status !== 'done') assert.fail('Expected Carol done');
  assert.equal(carolHelp.me.ms, 60_000); // own leaderboard time stays locked
  assert.equal(carolHelp.me.helped, 1);
  assert.equal(s.getStatus('alice', [], day1).me?.assisted, 2);
  assert.equal(s.getStatus('alice', [], day1).me?.pal, 'Bob'); // keeps first rescuer

  // Friends drawer lists both directions with accurate rescue times
  const received = s.getFriends('alice', 'received', aliceRef, '', day1);
  assert.deepEqual(received.items, [
    { name: 'Carol', ms: 72_000 },
    { name: 'Bob', ms: 85_000 },
  ]);
  const given = s.getFriends('bob', 'given', bobRef, '', day1);
  assert.deepEqual(given.items, [{ name: 'Alice', ms: 85_000 }]);

  // If Dave tries to help Carol (who earned 3 stars BY HERSELF), saved=false (alreadyFull) while Dave settles
  const carolInv = s.getStatus('carol', [], day1).me?.invite || '';
  s.startRun('dave', { run: 'dave-1', name: 'Dave', code: carolInv }, day1);
  const daveRes = s.recordEvent('dave', { run: 'dave-1', op: 'win', stage: 3, elapsed: 95_000 }, [], day1);
  assert.equal(daveRes.saved, false);
  if (!daveRes.me || daveRes.me.status !== 'done') assert.fail('Expected Dave settled normally');
  assert.equal(daveRes.me.n, 3);
  assert.equal(daveRes.me.ms, 95_000);
  assert.equal(daveRes.me.helped, 0);
  assert.equal(s.getStatus('carol', [], day1).me?.assisted, 0);
});

test('LocalOuchApiStore merges guest scores, saves, nicknames, and ratings into Firebase account without duplicate leaderboard rows', async () => {
  const { LocalOuchApiStore } = await import('../src/lib/ouch-api.ts');
  const store = new LocalOuchApiStore();
  const guestId = 'guest_cookie_1';
  const fbId = 'fb_hash_abc';

  store.markFirebaseId(fbId);
  assert.equal(store.isFirebaseId(fbId), true);
  assert.equal(store.isFirebaseId(guestId), false);

  // Guest plays Classic, Weekly, Bin, sets nickname, votes rating, and stores a save
  store.setName(guestId, 'GuestHero');
  store.submitScore(guestId, 'ouchmain', 'all', 28);
  store.submitScore(guestId, 'ouchmain', '2026-W52', 12);
  store.submitScore(guestId, 'ouchbin', 'rescue', 7);
  store.setSave(guestId, 'ouchmain', { v: 1, classic: { frontier: 29, clock: 28 }, customField: true });
  store.pickTally(guestId, 'ouchmain', 'global', 'rating', '5');

  // Firebase account already has a lower Classic score (15), a higher Weekly score (19), and a name
  store.setName(fbId, 'AccountPro');
  store.submitScore(fbId, 'ouchmain', 'all', 15);
  store.submitScore(fbId, 'ouchmain', '2026-W52', 19);
  store.setSave(fbId, 'ouchmain', { v: 1, classic: { frontier: 16, clock: 15 }, utopia: { frontier: 4 } });

  // Merge mode keeps highest score per board, canonical account name, and removes guest rows completely
  const mergedName = store.mergeGuestPlayer(guestId, fbId, 'merge', 'Fallback');
  assert.equal(mergedName, 'AccountPro');
  assert.equal(store.hasSubstantiveData(guestId), false);

  const mainBoard = store.getBoardRows('ouchmain', 'all');
  assert.equal(mainBoard.length, 1);
  assert.deepEqual(
    { playerId: mainBoard[0].playerId, name: mainBoard[0].name, score: mainBoard[0].score },
    { playerId: fbId, name: 'AccountPro', score: 28 }
  );

  const weekBoard = store.getBoardRows('ouchmain', '2026-W52');
  assert.equal(weekBoard.length, 1);
  assert.equal(weekBoard[0].score, 19);

  const binBoard = store.getBoardRows('ouchbin', 'rescue');
  assert.equal(binBoard.length, 1);
  assert.equal(binBoard[0].playerId, fbId);
  assert.equal(binBoard[0].score, 7);

  // Tally moved from guest -> account without double counting
  const tally = store.getTally(fbId, 'ouchmain', 'global', 'rating');
  assert.equal(tally.mine, '5');
  assert.equal(tally.total, 1);

  // Snapshot reflects merged scores and save
  const snap = store.buildSaveSnapshot(fbId, 'ouchmain');
  assert.equal((snap.classic as { frontier: number }).frontier, 29);
  assert.equal((snap.utopia as { frontier: number }).frontier, 4);

  // Device overwrite mode replaces account score with guest score and removes guest row
  const guest2 = 'guest_cookie_2';
  store.setName(guest2, 'NewDevice');
  store.submitScore(guest2, 'ouchmain', 'all', 5);
  const devName = store.mergeGuestPlayer(guest2, fbId, 'device');
  assert.equal(devName, 'NewDevice');
  const afterDev = store.getBoardRows('ouchmain', 'all');
  assert.equal(afterDev.length, 1);
  assert.equal(afterDev[0].score, 5);
  assert.equal(afterDev[0].name, 'NewDevice');

  store.deletePlayer(fbId);
  assert.equal(store.getBoardRows('ouchmain', 'all').length, 0);
  assert.equal(store.hasSubstantiveData(fbId), false);
});

test('DailyChallengeStore merges guest run, invite link, streak, and friend helps into Firebase account', async () => {
  const { DailyChallengeStore } = await import('../src/lib/daily.ts');
  const day1 = Date.UTC(2026, 11, 26, 10, 0, 0);
  const store = new DailyChallengeStore();

  // Guest gets 1 star on day 1 and receives an invite link, then Helper rescues Guest
  const guestRun = store.startRun('guest-daily', { run: 'g-1', name: 'GuestPlayer' }, day1);
  store.recordEvent('guest-daily', { run: 'g-1', op: 'move' }, [], day1);
  store.recordEvent('guest-daily', { run: 'g-1', op: 'win', stage: 1, elapsed: 40_000 }, [], day1);
  store.recordEvent('guest-daily', { run: 'g-1', op: 'timeout' }, [], day1);

  store.startRun('helper-uid', { run: 'h-1', name: 'Helper', code: guestRun.invite }, day1);
  store.recordEvent('helper-uid', { run: 'h-1', op: 'win', stage: 3, elapsed: 65_000 }, [], day1);

  // Guest signs in with Firebase UID -> Daily data migrates preserving today's invite and rescue record
  const migrated = store.mergeGuestPlayer('guest-daily', 'fb-daily', 'GoogleUser', day1);
  assert.equal(migrated, true);
  assert.equal(store.getMergeSummary('guest-daily', day1), null);

  const accStatus = store.getStatus('fb-daily', [], day1);
  assert.ok(accStatus.me);
  assert.equal(accStatus.me.name, 'GoogleUser');
  assert.equal(accStatus.me.n, 3);
  assert.equal(accStatus.me.assisted, 1);
  assert.equal(accStatus.me.invite, guestRun.invite);

  // Leaderboard has only ONE row (for fb-daily, never duplicate guest-daily)
  const board = store.getBoard('fb-daily', [], day1);
  const guestRows = board.rows.filter((r) => r.name === 'GuestPlayer');
  assert.equal(guestRows.length, 0);
  assert.equal(board.rows.length, 2); // fb-daily + helper-uid

  // Friends drawer reflects updated owner ref
  const friends = store.getFriends('fb-daily', 'received', accStatus.me.ref, '', day1);
  assert.deepEqual(friends.items, [{ name: 'Helper', ms: 65_000 }]);

  // Nickname sync updates Daily player + help records, and delete removes all traces
  assert.equal(store.syncPlayerName('fb-daily', 'RenamedPro', day1), true);
  assert.equal(store.getStatus('fb-daily', [], day1).me?.name, 'RenamedPro');

  store.deletePlayer('fb-daily');
  assert.equal(store.getBoard('helper-uid', [], day1).rows.length, 1);
});

test('DailyChallengeStore recounts distinct assisted/helped instead of double-counting duplicate friend rescues on merge', async () => {
  const { DailyChallengeStore } = await import('../src/lib/daily.ts');
  const day1 = Date.UTC(2026, 11, 26, 10, 0, 0);
  const store = new DailyChallengeStore();

  // Both guest and account get 1 star and receive help from the SAME Helper
  const gStart = store.startRun('guest-d', { run: 'g-1', name: 'Guest' }, day1);
  store.recordEvent('guest-d', { run: 'g-1', op: 'win', stage: 1, elapsed: 40_000 }, [], day1);
  store.recordEvent('guest-d', { run: 'g-1', op: 'timeout' }, [], day1);

  const aStart = store.startRun('acc-d', { run: 'a-1', name: 'Account' }, day1);
  store.recordEvent('acc-d', { run: 'a-1', op: 'win', stage: 1, elapsed: 50_000 }, [], day1);
  store.recordEvent('acc-d', { run: 'a-1', op: 'timeout' }, [], day1);

  store.startRun('helper-1', { run: 'h-g', name: 'SameHelper', code: gStart.invite }, day1);
  store.recordEvent('helper-1', { run: 'h-g', op: 'win', stage: 3, elapsed: 60_000 }, [], day1);
  store.startRun('helper-1', { run: 'h-a', name: 'SameHelper', code: aStart.invite }, day1);
  store.recordEvent('helper-1', { run: 'h-a', op: 'win', stage: 3, elapsed: 62_000 }, [], day1);

  store.mergeGuestPlayer('guest-d', 'acc-d', 'Account', day1);
  const accStatus = store.getStatus('acc-d', [], day1);
  assert.equal(accStatus.me?.assisted, 1);
  const friends = store.getFriends('acc-d', 'received', accStatus.me?.ref || '', '', day1);
  assert.equal(friends.items.length, 1);
});

test('LocalOuchApiStore deep-merges classic, utopia, bin, and rank max progress during merge', async () => {
  const { LocalOuchApiStore } = await import('../src/lib/ouch-api.ts');
  const store = new LocalOuchApiStore();
  store.setSave('g1', 'ouchmain', {
    v: 1,
    classic: { frontier: 35, clock: 34 },
    utopia: { frontier: 2, scrap: 50 },
    bin: { cleared: 9 },
    rank: { main: 34, bin: 9, week: 12 },
  });
  store.setSave('a1', 'ouchmain', {
    v: 1,
    classic: { frontier: 10, clock: 9 },
    utopia: { frontier: 8, scrap: 15 },
    bin: { cleared: 4 },
    rank: { main: 9, bin: 4, week: 20 },
  });
  store.mergeGuestPlayer('g1', 'a1', 'merge');
  const merged = store.getSave('a1', 'ouchmain') as {
    classic: { frontier: number; clock: number };
    utopia: { frontier: number; scrap: number };
    bin: { cleared: number };
    rank: { main: number; bin: number; week: number };
  };
  assert.deepEqual(
    { f: merged.classic.frontier, c: merged.classic.clock },
    { f: 35, c: 34 }
  );
  assert.deepEqual(
    { f: merged.utopia.frontier, s: merged.utopia.scrap },
    { f: 8, s: 50 }
  );
  assert.equal(merged.bin.cleared, 9);
  assert.deepEqual(merged.rank, { main: 34, bin: 9, week: 20 });
});

test('encodeSaveJson and decodeSaveJson conditionally gzip-compress large saves and preserve legacy JSON', async () => {
  const modPath = '../cloudflare/src/security.ts';
  const { encodeSaveJson, decodeSaveJson, SAVE_GZIP_PREFIX } = (await import(modPath)) as {
    encodeSaveJson: (s: string) => Promise<string>;
    decodeSaveJson: (s: string | null | undefined) => Promise<string | null>;
    SAVE_GZIP_PREFIX: string;
  };
  const small = JSON.stringify({ v: 1, classic: { frontier: 3 } });
  const encodedSmall = await encodeSaveJson(small);
  assert.equal(encodedSmall, small);
  assert.equal(await decodeSaveJson(small), small);

  const largeObj = {
    v: 1,
    classic: { frontier: 42, history: Array.from({ length: 120 }, (_, i) => ({ lv: i + 1, moves: 12, ok: true })) },
  };
  const large = JSON.stringify(largeObj);
  const encodedLarge = await encodeSaveJson(large);
  assert.ok(encodedLarge.startsWith(SAVE_GZIP_PREFIX));
  assert.ok(encodedLarge.length < large.length, `Expected compressed (${encodedLarge.length}) < raw (${large.length})`);
  assert.equal(await decodeSaveJson(encodedLarge), large);
});

test('LocalOuchApiStore handles 2-way ticket lifecycle, unread/seen, ownership isolation, and honeypot', async () => {
  const { LocalOuchApiStore } = await import('../src/lib/ouch-api.ts');
  const store = new LocalOuchApiStore();
  // Honeypot blocked
  const spam = store.sendTicket('p1', { subject: 'S', text: 'spam msg', website: 'http://bad.test' }, '1.1.1.1');
  assert.equal(spam.status, 400);

  // Create ticket
  const created = store.sendTicket('p1', { subject: 'Thùng rác · Màn 5', text: 'Bị giật âm thanh' }, '1.1.1.1');
  assert.equal(created.status, 200);
  const ticketId = (created.data.ticket as { id: string }).id;
  assert.ok(ticketId);

  // Ownership isolation: p2 cannot list or reply to p1's ticket
  assert.equal(store.listTickets('p2').tickets.length, 0);
  const hijack = store.sendTicket('p2', { text: 'hijack attempt', thread: ticketId }, '2.2.2.2');
  assert.equal(hijack.status, 404);

  // Admin replies from Discord
  const replied = store.addSiteTicketReply(ticketId, 'Mình đã sửa xong lỗi âm thanh rồi nha!');
  assert.equal(replied?.status, 'answered');
  assert.equal(replied?.unread, true);
  assert.equal(replied?.messages.length, 2);

  // Player sees unread count, then marks seen
  const beforeSeen = store.listTickets('p1', false);
  assert.equal(beforeSeen.unread, 1);
  assert.equal(beforeSeen.tickets[0].unread, true);

  const afterSeen = store.listTickets('p1', true);
  assert.equal(afterSeen.unread, 0);
  assert.equal(afterSeen.tickets[0].unread, false);

  // Follow-up reply reopens ticket to open
  const followUp = store.sendTicket('p1', { text: 'Cảm ơn nhiều ạ!', thread: ticketId }, '1.1.1.1');
  assert.equal(followUp.status, 200);
  const updated = followUp.data.ticket as { status: string; messages: Array<{ from: string; text: string }> };
  assert.equal(updated.status, 'open');
  assert.equal(updated.messages.length, 3);
  assert.equal(updated.messages[1].from, 'site');
});

test('Discord Ed25519 signature verification accepts valid signatures and rejects tampered requests', async () => {
  const keyPair = (await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify'])) as CryptoKeyPair;
  const rawPub = new Uint8Array(await crypto.subtle.exportKey('raw', keyPair.publicKey));
  const pubHex = Array.from(rawPub).map((b) => b.toString(16).padStart(2, '0')).join('');
  const timestamp = '1735260000';
  const body = JSON.stringify({ type: 1 });
  const msgBytes = new TextEncoder().encode(timestamp + body);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'Ed25519' }, keyPair.privateKey, msgBytes));
  const sigHex = Array.from(sig).map((b) => b.toString(16).padStart(2, '0')).join('');

  // Verify using the same Web Crypto Ed25519 algorithm as cloudflare/src/tickets.ts
  const verify = async (pkHex: string, sHex: string, ts: string, raw: string) => {
    const kBytes = Buffer.from(pkHex, 'hex');
    const sBytes = Buffer.from(sHex, 'hex');
    if (kBytes.length !== 32 || sBytes.length !== 64) return false;
    const ck = await crypto.subtle.importKey('raw', kBytes, { name: 'Ed25519' }, false, ['verify']);
    return crypto.subtle.verify({ name: 'Ed25519' }, ck, sBytes, new TextEncoder().encode(ts + raw));
  };

  assert.equal(await verify(pubHex, sigHex, timestamp, body), true);
  assert.equal(await verify(pubHex, sigHex, timestamp, JSON.stringify({ type: 2 })), false);
  assert.equal(await verify(pubHex, sigHex, '1735260001', body), false);
});

test('Utopia loader matches original streaming retry, progress heartbeat, view/pile optimizations, and preserves prior customizations', async () => {
  const fs = await import('node:fs');
  const host = fs.readFileSync('public/r6lf/3b5dbbea88a7.js', 'utf8');
  const headers = fs.readFileSync('public/_headers', 'utf8');

  // Verify Utopia streaming retry + progress heartbeat + same-origin credentials (Cloud Run preview safe)
  assert.ok(host.includes('let obSkyWaiter=null;'));
  assert.ok(host.includes('function obSkyPulse(){'));
  assert.ok(host.includes('async function obSkyRead(){'));
  assert.ok(host.includes("credentials:'same-origin',cache:attempt?'reload':'force-cache'"));
  assert.ok(host.includes("kind:'ob-sky-progress'"));
  assert.ok(host.includes('window.ouchSkyProgressAt=now'));
  assert.ok(host.includes("['http','format','integrity','timeout'].includes(err.message)"));
  assert.ok(host.includes("if(msg.op==='cancel'||msg.op==='error')obSkyWaiter=null;"));
  assert.ok(host.includes("m.kind==='ob-sky-progress'||m.kind==='ob-sky-payload'"));
  assert.ok(host.includes('function obApplyView('));
  assert.ok(host.includes('function restoreUtopiaPile('));
  assert.ok(host.includes('obApplyView(wireFirstSound(restoreUtopiaPile(html),true),true)'));
  assert.ok(host.includes('obApplyView(wireFirstSound(skyAdapt(sourceHtml),false),false)'));

  // Verify prior customizations were NOT overwritten
  assert.ok(host.includes('__obUtopiaAudio'));
  assert.ok(host.includes('__obViUtopia'));
  assert.ok(host.includes('function _pickSkyLang()'));
  assert.ok(host.includes("latencyHint:'playback'"));
  assert.ok(host.includes('parent.ouchSkyAudio'));

  // Verify transformHostScript() leaves cache:attempt?'reload':'force-cache' intact
  const transformed = transformHostScript(host);
  assert.ok(transformed.includes("cache:attempt?'reload':'force-cache'"));

  // Verify outer cover checkLaunch extends timeout while Utopia streams
  for (const htmlPath of ['index.html', 'public/utopia/index.html', 'public/friendly/index.html']) {
    const html = fs.readFileSync(htmlPath, 'utf8');
    assert.ok(html.includes('function checkLaunch()'), `Missing checkLaunch in ${htmlPath}`);
    assert.ok(html.includes('window.ouchSkyProgressAt'), `Missing ouchSkyProgressAt in ${htmlPath}`);
  }

  // Verify /cef7/* is cached as immutable in public/_headers
  assert.ok(headers.includes('/cef7/*\n  Cache-Control: public, max-age=31536000, immutable'));
});

test('Audio leak fixes, Bin sound mix rebalance, loadOuchVoices retry, and adaptive Bin rendering are wired cleanly', async () => {
  const fs = await import('node:fs');
  const host = fs.readFileSync('public/r6lf/3b5dbbea88a7.js', 'utf8');

  // No device-name sniffing; strictly adaptive
  assert.ok(!/\b(redmi|helio|mali|adreno|snapdragon)\b/i.test(host));

  // Audio node leak disconnect bags across tone, cry, vox, shriek, stretchCreak, rustyCreak
  for (const needle of [
    'const _tvb = [];',
    'const _tb = [osc, g, ..._tvb];',
    'const _cb = [src];',
    'const _vb = [src, sub];',
    '_vb.push(vib, vib2, vg, vg2, jit, jl, jg, subG, rs, rl, rg);',
    'const _sb = [...oscs];',
    '_sb.push(fj, fjl, fjg, subG, sn, snl, sng);',
    'const _stb = [o, bp, am, amg, g2, g];',
    'const _rcb = [o, bp, am, amg, g2, g];',
  ]) {
    assert.ok(host.includes(needle), `Missing leak-fix needle: ${needle}`);
  }

  // Relaxed double-compression & IR cap & adaptive warmBinSounds
  assert.ok(host.includes('_lim.threshold.value = -1.5; _lim.knee.value = 4; _lim.ratio.value = 8;'));
  assert.ok(host.includes('comp.threshold.value = -12; comp.knee.value = 18; comp.ratio.value = 1.8;'));
  assert.ok(host.includes('Math.min(sec, 0.95)'));
  assert.ok(host.includes("(window.__obLowPerf && G.rescue.phase !== 'play')"));

  // Bin voices retry + same-origin + cache strategy
  assert.ok(host.includes('for(let _a=0;_a<3&&!stage.calls;_a++)'));
  assert.ok(host.includes('/cef7/ouch-bin-voices.e39ea1583b.json'));

  // Balanced Bin cutting/creak/wail/groan/moan mix (no muted cues)
  assert.ok(host.includes('tteudeukWet:0.78, dullBite:0.78, wetSquelch:0.76, grind:0.78, slipSqueak:0.76, rustyCreak:0.42'));
  assert.ok(host.includes('sobWail:0.38, binCreak:0.35'));
  assert.ok(host.includes('f0: G.rescue ? 215 : 300'));
  assert.ok(host.includes('f0: (G.rescue ? 225 : 330)'));

  // Adaptive Bin/Classic rendering optimizations
  assert.ok(host.includes("const GZ = { SEG: (typeof matchMedia==='function' && matchMedia('(pointer:coarse)').matches) ? 24 : 48"));
  assert.ok(host.includes('new THREE.MeshStandardMaterial({ map: T.tex, bumpMap: T.bump, bumpScale: 0.022'));
  assert.ok(host.includes('slowFrames>=16'));
  assert.ok(host.includes('window.__obLowPerf = pixelCap <= 1.25;'));
  assert.ok(host.includes('paintPickup(_m,1,!!G.rescue)'));
  assert.ok(host.includes("if (G.cut?.mode === 'anim' || G.rescue?.phase === 'pour') return;"));

  // Preserves transformHostScript idempotency
  assert.equal(transformHostScript(host), host);
});

test('LocalOuchApiStore device mode fully deletes old Google saves, scores, and tallies before replacing', async () => {
  const { LocalOuchApiStore } = await import('../src/lib/ouch-api.ts');
  const store = new LocalOuchApiStore();
  const acc = 'fb-acc-1111111111111111';
  const guest = 'guest-2222222222222222';

  store.markFirebaseId(acc);
  store.setName(acc, 'OldGoogle');
  store.setSave(acc, 'ouchmain', { classic: { frontier: 99 } });
  store.setSave(acc, 'ouchworld', { heap: { count: 40 } });
  store.submitScore(acc, 'ouchmain', 'main', 98);
  store.submitScore(acc, 'ouchmain', 'bin', 44);
  store.pickTally(acc, 'ouchmain', 'all', 'rating', '5');

  store.setName(guest, 'NewGuest');
  store.setSave(guest, 'ouchmain', { classic: { frontier: 7 } });
  store.submitScore(guest, 'ouchmain', 'main', 6);
  store.pickTally(guest, 'ouchmain', 'all', 'rating', '4');

  const keptName = store.mergeGuestPlayer(guest, acc, 'device', 'FallbackGoogle');
  assert.equal(keptName, 'NewGuest');
  assert.equal(store.getName(acc), 'NewGuest');
  assert.equal(store.getName(guest), '');
  assert.deepEqual(store.getSave(acc, 'ouchmain'), { classic: { frontier: 7 } });
  assert.equal(store.getSave(acc, 'ouchworld'), null, 'account-only ouchworld save must be deleted');
  assert.equal(store.getSave(guest, 'ouchmain'), null, 'guest save must be deleted');
  assert.equal(store.getPlayerScore(acc, 'ouchmain', 'main')?.score, 6);
  assert.equal(store.getPlayerScore(acc, 'ouchmain', 'bin'), null, 'account-only bin score must be deleted');
  assert.equal(store.getPlayerScore(guest, 'ouchmain', 'main'), null, 'guest score must be deleted');
  assert.equal(store.getTally(acc, 'ouchmain', 'all', 'rating').mine, '4');
  assert.equal(store.getTally(guest, 'ouchmain', 'all', 'rating').mine, null);

  // Also test force-replace with empty guestPlayerId wipes old account cleanly
  store.setSave(acc, 'ouchmain', { classic: { frontier: 55 } });
  store.submitScore(acc, 'ouchmain', 'main', 54);
  store.pickTally(acc, 'ouchmain', 'all', 'rating', '5');
  store.mergeGuestPlayer('', acc, 'device', 'FreshGoogle');
  assert.equal(store.getSave(acc, 'ouchmain'), null);
  assert.equal(store.getPlayerScore(acc, 'ouchmain', 'main'), null);
  assert.equal(store.getTally(acc, 'ouchmain', 'all', 'rating').mine, null);
  assert.equal(store.getName(acc), 'FreshGoogle');
});

test('DailyChallengeStore device mode replaces old Google daily row and wipes when guestUid is empty', async () => {
  const { DailyChallengeStore } = await import('../src/lib/daily.ts');
  const now = Date.UTC(2026, 11, 27, 10, 0, 0);
  const daily = new DailyChallengeStore();
  const acc = 'fb-acc-daily-11111111';
  const guest = 'guest-daily-22222222';

  const accPlayer = daily.getOrCreatePlayer(acc, now);
  accPlayer.name = 'OldDaily';
  accPlayer.stars = 3;
  accPlayer.streak = 9;

  const guestPlayer = daily.getOrCreatePlayer(guest, now);
  guestPlayer.name = 'GuestDaily';
  guestPlayer.stars = 1;
  guestPlayer.streak = 2;

  assert.equal(daily.mergeGuestPlayer(guest, acc, 'Fallback', now, 'device'), true);
  assert.equal(daily.getMergeSummary(guest, now), null, 'guest daily player must be deleted');
  const replaced = daily.getMergeSummary(acc, now);
  assert.ok(replaced);
  assert.equal(replaced.stars, 1);
  assert.equal(replaced.streak, 2);

  // Empty guestUid still wipes old account daily data
  assert.equal(daily.mergeGuestPlayer('', acc, 'Fallback', now, 'device'), true);
  assert.equal(daily.getMergeSummary(acc, now), null);
});

test('Host client implements 3-way conflict choice dialog with confirm guards and replace:true', async () => {
  const fs = await import('node:fs');
  const host = fs.readFileSync('public/r6lf/3b5dbbea88a7.js', 'utf8');
  for (const needle of [
    'ob-conflict-style',
    'oa-cmp',
    'oa-merge-account',
    'oa-merge-device',
    'oa-merge-yes',
    'oa-merge-no',
    "replace:true",
    "chosenMode==='account'",
    "chosenMode==='device'",
    'clearOwnerStash(snapSession.memberId);',
    'keepAccountConfirm',
    'keepDeviceConfirm',
    'Chỉ giữ tài khoản Google',
    'Chỉ giữ dữ liệu trình duyệt',
    'Gộp tiến trình',
  ]) {
    assert.ok(host.includes(needle), `Missing 3-way conflict needle: ${needle}`);
  }
  assert.equal(transformHostScript(host), host);
});


