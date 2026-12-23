// 구글 로그인 + Firestore 클라우드 저장 (saves/{uid})
import { firebaseConfig } from './firebase-config.js';
const V = '10.14.1', CDN = `https://www.gstatic.com/firebasejs/${V}/`;

export async function initCloud({ KEY, getG }) {
  if (!firebaseConfig) return;
  const [{ initializeApp }, A, F] = await Promise.all([
    import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')]);
  const app = initializeApp(firebaseConfig), auth = A.getAuth(app), db = F.getFirestore(app);
  const btns = ['loginBtn', 'loginBtn2'].map(id => document.getElementById(id)).filter(Boolean);
  let user = null, timer = null, lastPush = 0, pending = false;
  const label = t => btns.forEach(b => { b.hidden = false; b.textContent = t; });
  const toast = t => { const el = document.createElement('div'); el.textContent = t;
    el.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#1d2b36ee;color:#fff;padding:8px 16px;border-radius:10px;z-index:9;font:14px sans-serif';
    document.body.appendChild(el); setTimeout(() => el.remove(), 2600); };
  label('Google 로그인');
  btns.forEach(b => b.onclick = async () => {
    if (user) { if (confirm('로그아웃할까요? (진행 상황은 클라우드에 남아 있습니다)')) { await push(true); await A.signOut(auth); } return; }
    try { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); } catch (e) { toast('로그인 실패: ' + (e.code || e.message)); }
  });
  async function push(now) {
    if (!user || pending || window.__TUT) return;
    const run = async () => { timer = null; lastPush = Date.now();
      try { await F.setDoc(F.doc(db, 'saves', user.uid), { data: JSON.stringify(getG()), savedAt: getG().savedAt || Date.now(), updatedAt: F.serverTimestamp() }, { merge: true }); label('☁ ' + (user.displayName || '저장됨')); }
      catch (e) { console.warn(e); label('☁ 저장 실패'); } };
    if (now) return run();
    if (!timer) timer = setTimeout(run, Math.max(0, 15000 - (Date.now() - lastPush)));
  }
  window.__cloudPush = () => push(false);
  addEventListener('pagehide', () => push(true));
  A.onAuthStateChanged(auth, async u => {
    user = u;
    while (window.__TUT) await new Promise(r => setTimeout(r, 1000));   // 체험 중에는 기록을 건드리지 않음
    if (!u) { label('Google 로그인'); return; }
    label('☁ 불러오는 중…');
    try {
      pending = true;
      const snap = await F.getDoc(F.doc(db, 'saves', u.uid));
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
        if (!(C.gid && C.gid === G.gid)) { try { await F.setDoc(F.doc(db, 'saves', u.uid), { prev: snap.data().data, prevAt: cAt }, { merge: true }); } catch (e) { console.warn(e); } }
        await push(true); }                            // 같은 기록이고 이 PC가 더 최신 → 올리기
      else {                                                                            // 서로 다른 기록 → 물어보기
        const pick = await askPick(G, C, local, cAt);
        if (pick === 'cloud') { localStorage.setItem('windisle-backup-local', JSON.stringify({ at: Date.now(), data: JSON.stringify(G) }));
          sessionStorage.removeItem('windisle-pulled'); if (pull()) return; }
        else { pending = false;
          try { await F.setDoc(F.doc(db, 'saves', u.uid), { prev: snap.data().data, prevAt: cAt }, { merge: true }); } catch (e) { console.warn(e); }
          localStorage.setItem('windisle-backup-cloud', JSON.stringify({ at: Date.now(), data: snap.data().data }));
          await push(true); }
      }
      }
      pending = false;
      sessionStorage.removeItem('windisle-pulled');
      label('☁ ' + (u.displayName || '로그인됨')); toast('클라우드 저장이 켜졌습니다');
    } catch (e) { console.warn(e); pending = false; label('☁ 연결 실패'); }
  });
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
