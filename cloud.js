// 구글 로그인 + Firestore 클라우드 저장 (saves/{uid})
import { firebaseConfig } from './firebase-config.js';
const V = '10.14.1', CDN = `https://www.gstatic.com/firebasejs/${V}/`;

export async function initCloud({ KEY, getG }) {
  if (!firebaseConfig) return;
  const [{ initializeApp }, A, F] = await Promise.all([
    import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')]);
  const app = initializeApp(firebaseConfig), auth = A.getAuth(app), db = F.getFirestore(app);
  const btns = ['loginBtn', 'loginBtn2'].map(id => document.getElementById(id)).filter(Boolean);
  let user = null, timer = null, lastPush = 0;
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
    if (!user) return;
    const run = async () => { timer = null; lastPush = Date.now();
      try { await F.setDoc(F.doc(db, 'saves', user.uid), { data: JSON.stringify(getG()), savedAt: getG().savedAt || Date.now(), updatedAt: F.serverTimestamp() }); label('☁ ' + (user.displayName || '저장됨')); }
      catch (e) { console.warn(e); label('☁ 저장 실패'); } };
    if (now) return run();
    if (!timer) timer = setTimeout(run, Math.max(0, 15000 - (Date.now() - lastPush)));
  }
  window.__cloudPush = () => push(false);
  addEventListener('pagehide', () => push(true));
  A.onAuthStateChanged(auth, async u => {
    user = u;
    if (!u) { label('Google 로그인'); return; }
    label('☁ 불러오는 중…');
    try {
      const snap = await F.getDoc(F.doc(db, 'saves', u.uid));
      const local = getG().savedAt || 0;
      if (snap.exists() && (snap.data().savedAt || 0) > local) {
        localStorage.setItem(KEY, snap.data().data);   // 클라우드가 더 최신 → 받아서 다시 시작
        if (!sessionStorage.getItem('windisle-pulled')) { sessionStorage.setItem('windisle-pulled', '1'); location.reload(); return; }
      } else await push(true);                        // 처음 로그인 또는 이 PC가 더 최신 → 업로드
      sessionStorage.removeItem('windisle-pulled');
      label('☁ ' + (u.displayName || '로그인됨')); toast('클라우드 저장이 켜졌습니다');
    } catch (e) { console.warn(e); label('☁ 연결 실패'); }
  });
}
