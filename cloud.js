// 구글 로그인 + Firestore 클라우드 저장 (saves/{uid})
import { firebaseConfig } from './firebase-config.js';
const V = '10.14.1', CDN = `https://www.gstatic.com/firebasejs/${V}/`;
const SITE = 'windisle-game.pages.dev';
// 게임덕처럼 다른 사이트 안(iframe)에서 열렸는지: 팝업이 막혀 있어 연결 코드로 구글 계정에 잇는다
const EMB = (() => { try { return window.self !== window.top || /[?&]gdembed=1/.test(location.search); } catch (e) { return true; } })();
const CODE_CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => { const a = new Uint32Array(8); crypto.getRandomValues(a); return Array.from(a, x => CODE_CH[x % CODE_CH.length]).join(''); };
const fmtCode = c => c.slice(0, 4) + '-' + c.slice(4);

export async function initCloud({ KEY, getG }) {
  if (!firebaseConfig) return;
  const [{ initializeApp }, A, F] = await Promise.all([
    import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')]);
  const app = initializeApp(firebaseConfig), auth = A.getAuth(app), db = F.getFirestore(app);
  let saveUid = null, linkUnsub = null, warnOff = false;
  const btns = ['loginBtn', 'loginBtn2'].map(id => document.getElementById(id)).filter(Boolean);
  let user = null, timer = null, lastPush = 0, pending = false;
  const LOGIN_T = EMB ? '구글 계정 연결' : 'Google 로그인';
  // 로그인/연결 전: 누르는 버튼. 연결 후: 누를 수 없는 상태 글자 + 작은 '연결 끊기/로그아웃' 글자
  let onName = null;
  const label = t => { const on = /^☁ .+ 계정에 저장 중$/.test(t); onName = on ? t : null;
    btns.forEach(b => { b.hidden = false; b.textContent = t; b.classList.toggle('cloudOn', on); b.disabled = on || /불러오는 중/.test(t);
      let x = b.nextElementSibling && b.nextElementSibling.classList.contains('cloudX') ? b.nextElementSibling : null;
      if (!x) { x = document.createElement('div'); x.className = 'cloudX'; b.after(x); }
      x.hidden = !on; x.innerHTML = on ? (EMB ? '<a href="#" data-unlink>연결 끊기</a>' : '<a href="#" data-code>게임덕 연결 코드 입력</a> · <a href="#" data-out>로그아웃</a>') : '';
      x.querySelectorAll('a').forEach(a => a.onclick = e => { e.preventDefault(); a.blur(); if (a.dataset.unlink !== undefined) unlink(); else if (a.dataset.code !== undefined) siteMenu(); else logout(); }); });
    warn(t === LOGIN_T); syncMsg(); };
  const syncMsg = () => { const m = document.getElementById('loadmsg'); if (!m) return;
    if (onName && /브라우저|자동 저장/.test(m.textContent) && !/구글 계정/.test(m.textContent)) m.textContent = 'PC 키보드·마우스 전용 · 진행 상황은 구글 계정에 자동 저장';
    else if (!onName && /구글 계정에 자동 저장/.test(m.textContent)) m.textContent = 'PC 키보드·마우스 전용 · 진행 상황은 이 브라우저에 자동 저장'; };
  setInterval(syncMsg, 1000);
  { const st = document.createElement('style'); st.textContent = '.cloudOn{background:transparent!important;border:0!important;box-shadow:none!important;color:#bfe8c0!important;cursor:default!important;font-weight:600;opacity:1!important}.cloudX{font:12px sans-serif;text-align:center;margin-top:3px;opacity:.75}.cloudX[hidden]{display:none}.cloudX a{color:#f2e8cf}#loginBtn+.cloudX{position:fixed;right:12px;top:160px;text-align:right;text-shadow:0 1px 2px #000}'; document.head.appendChild(st); }
  async function unlink() { if (!confirm('구글 계정 연결을 끊을까요? (기록은 구글 계정에 남아 있습니다)')) return; await push(true); try { await F.deleteDoc(F.doc(db, 'grants', user.uid)); } catch (e) { console.warn(e); } saveUid = null; label(LOGIN_T); }
  async function logout() { if (!confirm('로그아웃할까요? (진행 상황은 클라우드에 남아 있습니다)')) return; await push(true); await A.signOut(auth); }
  function warn(on) {
    let w = document.getElementById('saveWarn');
    if (!w) { w = document.createElement('div'); w.id = 'saveWarn';
      w.style.cssText = 'position:fixed;left:50%;top:136px;transform:translateX(-50%);z-index:6;max-width:min(560px,92vw);background:#3a1f10ee;color:#ffe9c8;border:2px solid #e8892c;border-radius:10px;padding:7px 34px 7px 12px;font:13px/1.45 sans-serif;box-shadow:0 2px 10px #0008';
      w.innerHTML = `⚠ 지금 기록은 이 브라우저에만 저장됩니다. 인터넷 사용 기록을 지우거나 PC를 바꾸면 사라질 수 있어요. <a href="#" style="color:#ffd08a;font-weight:bold">${EMB ? '구글 계정 연결' : '구글 로그인'}</a>하면 안전하게 보관됩니다.<span title="닫기" style="position:absolute;right:9px;top:5px;cursor:pointer;opacity:.7;font-size:15px">✕</span>`;
      w.querySelector('a').onclick = e => { e.preventDefault(); btns[0] && btns[0].click(); };
      w.querySelector('span').onclick = () => { warnOff = true; w.hidden = true; };
      document.body.appendChild(w);
      setInterval(() => { const go = document.getElementById('go'); w.style.display = (window.__TUT || (go && go.offsetParent)) ? 'none' : ''; }, 1000); }
    w.hidden = !on || warnOff;
  }
  const toast = t => { const el = document.createElement('div'); el.textContent = t;
    el.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#1d2b36ee;color:#fff;padding:8px 16px;border-radius:10px;z-index:9;font:14px sans-serif';
    document.body.appendChild(el); setTimeout(() => el.remove(), 2600); };
  const loginMsg = (t, ms = 6000) => { let m = document.getElementById('loginMsg'); if (!m) { m = document.createElement('div'); m.id = 'loginMsg'; m.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:100;max-width:min(560px,92vw);background:#13202aee;color:#ffe9c8;border:2px solid #c9a15a;border-radius:10px;padding:9px 14px;font:14px/1.45 sans-serif;text-align:center;box-shadow:0 2px 12px #000a'; document.body.appendChild(m); }
    m.textContent = t; m.hidden = false; clearTimeout(m._t); m._t = setTimeout(() => m.hidden = true, ms); };
  A.getRedirectResult(auth).catch(e => loginMsg('로그인 실패: ' + (e.code || e.message), 12000));
  label(LOGIN_T);
  btns.forEach(b => b.onclick = async () => {
    if (EMB) {
      if (saveUid) return;
      return pairStart();
    }
    if (user && !user.isAnonymous) { loginMsg('이미 로그인되어 있어요'); return; }
    const t0 = Date.now(); btns.forEach(x => x.textContent = '구글 로그인 창 여는 중…'); loginMsg('구글 로그인 창이 열립니다. 안 보이면 주소창 오른쪽의 팝업 차단 아이콘을 눌러 허용해 주세요', 9000);
    try { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); loginMsg('로그인 완료!', 2500); }
    catch (e) { const c = e.code || e.message || '';
      if (/popup-blocked|operation-not-supported|web-storage-unsupported/.test(c) || (/popup-closed-by-user|cancelled-popup/.test(c) && Date.now() - t0 < 1500)) { loginMsg('팝업이 막혀 구글 로그인 페이지로 이동합니다…', 4000); try { await A.signInWithRedirect(auth, new A.GoogleAuthProvider()); return; } catch (e2) { loginMsg('로그인 실패: ' + (e2.code || e2.message), 12000); } }
      else if (/popup-closed-by-user|cancelled-popup/.test(c)) loginMsg('로그인 창이 닫혀 로그인하지 않았어요', 5000);
      else if (/unauthorized-domain/.test(c)) loginMsg('로그인 실패: 이 주소가 Firebase에 등록되지 않았어요 (' + c + ')', 15000);
      else loginMsg('로그인 실패: ' + c, 12000); }
    finally { if (!user || user.isAnonymous) label(LOGIN_T); }
  });
  const modal = html => { const w = document.createElement('div');
    w.style.cssText = 'position:fixed;inset:0;background:#000b;z-index:99;display:flex;align-items:center;justify-content:center;font:14px sans-serif;color:#f2e8cf';
    w.innerHTML = `<div style="background:#13202a;border:3px solid #c9a15a;border-radius:14px;padding:20px 22px;max-width:460px;width:92%;text-align:center">${html}</div>`;
    document.body.appendChild(w); return w; };
  const btnCss = 'margin-top:12px;padding:9px 18px;font-size:15px;font-weight:bold;border:0;border-radius:8px;cursor:pointer;background:#e8692c;color:#1d1206';
  // 게임덕 쪽: 연결 코드를 만들어 보여 주고, 출시 사이트에서 입력되기를 기다린다
  async function pairStart() {
    const w = modal(`<div style="font-size:19px;font-weight:bold">☁ 구글 계정 연결</div><p style="opacity:.8;margin:8px 0">준비 중…</p><button data-x style="${btnCss};background:#ffffff22;color:#f2e8cf">닫기</button>`);
    let closed = false, tick = null; const close = () => { closed = true; clearInterval(tick); w.remove(); };
    w.querySelector('[data-x]').onclick = close;
    try {
      if (!user) user = (await A.signInAnonymously(auth)).user;
      const code = newCode(); await F.setDoc(F.doc(db, 'links', code), { a: user.uid, at: F.serverTimestamp() });
      if (closed) return; const end = Date.now() + 600000, url = `https://${SITE}/link#${code}`;
      let qr = ''; try { const Q = (await import('./qr.js')).default(0, 'M'); Q.addData(url); Q.make(); qr = Q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); } catch (e) { console.warn(e); }
      w.firstElementChild.style.maxWidth = '520px';
      w.firstElementChild.innerHTML = `<div style="font-size:19px;font-weight:bold">☁ 구글 계정 연결</div>
        <p style="opacity:.8;margin:6px 0 12px">구글로 로그인하면 기록이 계정에 저장되어, 다른 PC나 브라우저에서도 이어 할 수 있어요.</p>
        <div style="display:flex;gap:16px;align-items:center;justify-content:center;flex-wrap:wrap;text-align:left">
          ${qr ? `<div style="width:150px;height:150px;background:#fff;border-radius:10px;padding:4px;flex:none">${qr.replace('<svg ', '<svg style="width:100%;height:100%" ')}</div>` : ''}
          <div style="flex:1;min-width:220px;line-height:1.6">
            <div><b style="color:#ffd08a">📱 휴대폰</b> · QR을 찍고 구글로 로그인 → <b>연결하기</b></div>
            <div style="margin-top:8px"><b style="color:#ffd08a">💻 이 PC</b> · 주소를 복사해 새 탭에 붙여 넣기</div>
            <div style="display:flex;gap:6px;margin-top:6px"><input data-u readonly value="${url}" style="flex:1;min-width:0;padding:7px;border-radius:7px;border:1px solid #c9a15a;background:#0c151c;color:#f2e8cf;font-size:12px"><button data-cp style="${btnCss};margin:0;padding:7px 12px;font-size:13px">주소 복사</button></div>
            <div data-cm style="font-size:12px;min-height:16px;margin-top:3px;color:#9fe8a0"></div>
          </div></div>
        <div data-t style="opacity:.6;font-size:12px;margin-top:8px">10:00 안에 연결해 주세요 · 한 번만 쓸 수 있어요 · 연결되면 이 창은 저절로 닫혀요</div>
        <div style="opacity:.5;font-size:11px;margin-top:2px">직접 입력: ${SITE} 에서 로그인 후 코드 <b style="letter-spacing:1px">${fmtCode(code)}</b></div>
        <button data-x style="${btnCss};background:#ffffff22;color:#f2e8cf">닫기</button>`;
      w.querySelector('[data-x]').onclick = close;
      const inp = w.querySelector('[data-u]'), cm = w.querySelector('[data-cm]');
      inp.onclick = () => inp.select();
      w.querySelector('[data-cp]').onclick = async () => {
        let ok = false; try { await navigator.clipboard.writeText(url); ok = true; } catch (e) { }
        if (!ok) { try { inp.focus(); inp.select(); ok = document.execCommand('copy'); } catch (e) { } }
        inp.select(); cm.style.color = ok ? '#9fe8a0' : '#ffd08a';
        cm.textContent = ok ? '✔ 복사했어요. 새 탭을 열고 주소창에 붙여 넣으세요 (Ctrl+V)' : '주소가 선택됐어요. Ctrl+C로 복사한 뒤 새 탭에 붙여 넣으세요';
      };
      tick = setInterval(() => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)), el = w.querySelector('[data-t]');
        if (el) el.textContent = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} 안에 연결해 주세요 · 한 번만 쓸 수 있어요 · 연결되면 이 창은 저절로 닫혀요` : '주소가 만료됐어요. 닫고 다시 눌러 주세요'; }, 1000);
      watchGrant(() => { if (!closed) { close(); toast('구글 계정과 연결됐어요!'); } });
    } catch (e) { console.warn(e); if (!closed) w.querySelector('p').textContent = '연결 준비에 실패했어요: ' + (e.code || e.message); }
  }
  function watchGrant(done) {
    if (linkUnsub) linkUnsub();
    linkUnsub = F.onSnapshot(F.doc(db, 'grants', user.uid), s => { const g = s.exists() && s.data().g;
      if (g && g !== saveUid) { saveUid = g; done && done(); loadFor(user, g, s.data().name); } }, e => console.warn(e));
  }
  // 출시 사이트 쪽: 로그인한 구글 계정으로 게임덕 연결 코드를 승인한다
  function siteMenu() {
    const w = modal(`<div style="font-size:19px;font-weight:bold">☁ ${user.displayName || '구글 계정'}</div>
      <p style="opacity:.8;margin:8px 0 12px">게임덕에서 이어 하려면 게임덕 화면에 보이는 연결 코드를 넣으세요.</p>
      <input data-c maxlength="9" placeholder="ABCD-1234" style="font:bold 24px monospace;letter-spacing:3px;text-align:center;width:220px;padding:8px;border-radius:8px;border:2px solid #c9a15a;background:#0c151c;color:#f3c64b;text-transform:uppercase">
      <div><button data-ok style="${btnCss}">게임덕 연결</button></div><p data-m style="min-height:18px;margin:8px 0 0;font-size:13px"></p>
      <div style="display:flex;gap:8px;justify-content:center"><button data-out style="${btnCss};background:#ffffff22;color:#f2e8cf;font-size:13px">로그아웃</button><button data-x style="${btnCss};background:#ffffff22;color:#f2e8cf;font-size:13px">닫기</button></div>`);
    const m = t => w.querySelector('[data-m]').textContent = t;
    w.querySelector('[data-x]').onclick = () => w.remove();
    w.querySelector('[data-out]').onclick = async () => { w.remove(); if (confirm('로그아웃할까요? (진행 상황은 클라우드에 남아 있습니다)')) { await push(true); await A.signOut(auth); } };
    w.querySelector('[data-ok]').onclick = async () => {
      const code = w.querySelector('[data-c]').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length !== 8) return m('코드 8자리를 넣어 주세요');
      m('확인 중…');
      try {
        const ref = F.doc(db, 'links', code), s = await F.getDoc(ref);
        if (!s.exists()) return m('코드를 찾을 수 없거나 만료됐어요. 게임덕에서 새 코드를 받아 주세요');
        await push(true);
        const b = F.writeBatch(db); b.update(ref, { g: user.uid });
        b.set(F.doc(db, 'grants', s.data().a), { g: user.uid, code, name: user.displayName || '', at: F.serverTimestamp() }); await b.commit();
        m('✔ 연결됐어요! 게임덕 화면으로 돌아가세요'); setTimeout(() => w.remove(), 2500);
      } catch (e) { console.warn(e); m('연결하지 못했어요: 코드가 만료됐거나 이미 쓰인 코드예요'); }
    };
  }
  async function push(now) {
    if (!user || !saveUid || pending || window.__TUT) return;
    const run = async () => { timer = null; lastPush = Date.now();
      try { await F.setDoc(F.doc(db, 'saves', saveUid), { data: JSON.stringify(getG()), savedAt: getG().savedAt || Date.now(), updatedAt: F.serverTimestamp() }, { merge: true }); label(okLabel()); }
      catch (e) { console.warn(e); label('☁ 저장 실패'); } };
    if (now) return run();
    if (!timer) timer = setTimeout(run, Math.max(0, 15000 - (Date.now() - lastPush)));
  }
  window.__cloudPush = () => push(false);
  addEventListener('pagehide', () => push(true));
  let saveName = '';
  const okLabel = () => '☁ ' + ((user && user.displayName) || saveName || '구글') + ' 계정에 저장 중';
  A.onAuthStateChanged(auth, async u => {
    user = u; saveUid = null; if (linkUnsub) { linkUnsub(); linkUnsub = null; }
    while (window.__TUT) await new Promise(r => setTimeout(r, 1000));   // 체험 중에는 기록을 건드리지 않음
    if (!u) { label(LOGIN_T); return; }
    if (u.isAnonymous) { if (EMB) watchGrant(); else { await A.signOut(auth); } return; }  // 익명 계정은 연결된 구글 기록이 있을 때만 쓴다
    if (EMB) { label(LOGIN_T); return; }
    saveUid = u.uid; loadFor(u, u.uid, u.displayName);
  });
  async function loadFor(u, sid, nm) {
    saveName = nm || ''; label('☁ 불러오는 중…');
    try {
      pending = true;
      const snap = await F.getDoc(F.doc(db, 'saves', sid));
      const G = getG(), local = G.savedAt || 0, hasLocal = !!localStorage.getItem(KEY);
      let C = null; if (snap.exists()) { try { C = JSON.parse(snap.data().data); } catch (e) { C = null; } }
      const cAt = snap.exists() ? (snap.data().savedAt || 0) : 0;
      const pull = () => { localStorage.setItem(KEY, snap.data().data);
        if (!sessionStorage.getItem('windisle-pulled')) { sessionStorage.setItem('windisle-pulled', '1'); location.reload(); return true; } return false; };
      if (!C) { pending = false; await push(true); }                                   // 클라우드 기록 없음 → 업로드
      else {
      const strip = o => JSON.stringify([(o.lv && o.lv.l) || 1, (o.lv && o.lv.xp) || 0, Object.entries(o.res || {}).filter(e => e[1]).sort(), o.house || 0, o.stage || 0, !!o.launched, (o.arms && o.arms.inv || []).length, o.waveBest || 0, o.endBest || 0, o.krKills || 0, o.wrecks || 0]);
      const same = (C.gid && C.gid === G.gid) || cAt === local || (!C.gid && (window.__legacySave || G.gidLegacy || (Math.abs(cAt - local) < 1800000 && ((G.lv && G.lv.l) || 1) >= ((C.lv && C.lv.l) || 1) && (G.house || 0) >= (C.house || 0)))) || (hasLocal && strip(C) === strip(JSON.parse(localStorage.getItem(KEY))));
      if (!hasLocal || (same && cAt > local)) { if (pull()) return; pending = false; }   // 같은 기록이고 클라우드가 더 최신 → 받기
      else if (same) { pending = false;
        if (!(C.gid && C.gid === G.gid)) { try { await F.setDoc(F.doc(db, 'saves', sid), { prev: snap.data().data, prevAt: cAt }, { merge: true }); } catch (e) { console.warn(e); } }
        await push(true); }                            // 같은 기록이고 이 PC가 더 최신 → 올리기
      else {                                                                            // 서로 다른 기록 → 물어보기
        const pick = await askPick(G, C, local, cAt);
        if (pick === 'cloud') { localStorage.setItem('windisle-backup-local', JSON.stringify({ at: Date.now(), data: JSON.stringify(G) }));
          sessionStorage.removeItem('windisle-pulled'); if (pull()) return; }
        else { pending = false;
          try { await F.setDoc(F.doc(db, 'saves', sid), { prev: snap.data().data, prevAt: cAt }, { merge: true }); } catch (e) { console.warn(e); }
          localStorage.setItem('windisle-backup-cloud', JSON.stringify({ at: Date.now(), data: snap.data().data }));
          await push(true); }
      }
      }
      pending = false;
      sessionStorage.removeItem('windisle-pulled');
      label(okLabel()); toast('구글 계정에 저장이 켜졌습니다');
    } catch (e) { console.warn(e); pending = false; label('☁ 연결 실패'); }
  }
}

function summary(G, at) {
  const r = (G && G.res) || {}, lv = (G && G.lv && G.lv.l) || 1;
  const d = at ? new Date(at) : null, ts = d ? `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '알 수 없음';
  const rows = [['레벨', 'Lv.' + lv], ['금화', r.gold || 0], ['집', `${(G && G.house) || 0}/5단계`], ['배', G && G.launched ? '진수 완료' : `${(G && G.stage) || 0}/5단계`],
    ['무기', ((G && G.arms && G.arms.inv) || []).length + '개'], ['창고', G && G.stash ? Object.values(G.stash.res || {}).filter(v => v > 0).length + Object.values(G.stash.food || {}).filter(v => v > 0).length + (G.stash.arms || []).length + '칸' : '0칸'],
    ['생존전 최고', `${(G && G.waveBest) || 0}웨이브`], ['저장 시각', ts]];
  return rows.map(([k, v]) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:3px 0;border-bottom:1px solid #ffffff18"><span style="opacity:.7">${k}</span><b>${v}</b></div>`).join('');
}
function askPick(L, C, lAt, cAt) {
  return new Promise(res => {
    const w = document.createElement('div');
    w.style.cssText = 'position:fixed;inset:0;background:#000b;z-index:99;display:flex;align-items:center;justify-content:center;font:14px sans-serif;color:#f2e8cf';
    const card = (t, sub, G, at, k, rec) => `<div style="flex:1;min-width:220px;background:#1d2b36;border:2px solid ${rec ? '#f3c64b' : '#ffffff30'};border-radius:12px;padding:14px">
      <div style="font-size:17px;font-weight:bold;margin-bottom:2px">${t}</div><div style="opacity:.7;font-size:12px;margin-bottom:8px">${sub}</div>${summary(G, at)}
      <button data-k="${k}" style="margin-top:12px;width:100%;padding:9px;font-size:15px;font-weight:bold;border:0;border-radius:8px;cursor:pointer;background:${rec ? '#f3c64b' : '#e8692c'};color:#1d1206">이 기록으로 이어서 하기</button></div>`;
    const lv = g => (g && g.lv && g.lv.l) || 1, recC = lv(C) >= lv(L);
    w.innerHTML = `<div style="background:#13202a;border:3px solid #c9a15a;border-radius:14px;padding:20px;max-width:640px;width:92%">
      <div style="font-size:20px;font-weight:bold;text-align:center">☁ 어느 기록으로 이어서 할까요?</div>
      <p style="text-align:center;opacity:.8;margin:6px 0 14px">이 PC의 기록과 구글 계정에 저장된 기록이 서로 다릅니다.<br>고르지 않은 기록도 백업으로 남겨 둡니다.</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap">${card('💻 이 PC의 기록', '지금 이 컴퓨터에서 하던 게임', L, lAt, 'local', !recC)}${card('☁ 클라우드 기록', '구글 계정에 저장된 게임', C, cAt, 'cloud', recC)}</div></div>`;
    w.addEventListener('click', e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; w.remove(); res(k); });
    document.body.appendChild(w);
  });
}
