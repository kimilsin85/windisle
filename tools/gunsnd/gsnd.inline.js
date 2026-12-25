/* ================= 총소리 (gsnd.js = 공개 녹음 CC0 편집본, tools/gunsnd) ================= */
// 파일이 없거나 풀지 못하면 GSN.on=false → 기존 합성음이 그대로 나온다. ?nosnd 로 기존 소리 강제
const GSN={on:false,rec:{},rl:[],
 // 다른 곳에서 부르는 이름을 녹음으로 바꾸고 크기를 맞춘다
 al:{explosion:['g-boom',.5],'explosion-big':['g-boombig',.6]},
 fire:{pistol:.85,dual:.75,mg:.62,shotgun:.8,rocket:.55,furnace:.6,spear:.75},
 load(){if(GSN.ld||!AC||/[?&]nosnd/.test(location.search))return;GSN.ld=1;const s=document.createElement('script');s.src='./gsnd.js';s.onerror=()=>console.warn('gsnd off');s.onload=async()=>{try{const D=window.GSND,R={};
   for(const n in D){R[n]=[];for(const b of D[n]){const t=atob(b),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);R[n].push(GSN.trim(await AC.decodeAudioData(u.buffer)))}}
   GSN.rec=R;GSN.on=true;delete window.GSND}catch(e){console.warn('gsnd off',e)}};document.head.appendChild(s)},
 // mp3 앞의 빈 구간을 잘라 방아쇠와 소리가 어긋나지 않게 한다
 trim(b){const d=b.getChannelData(0);let k=0;while(k<d.length&&Math.abs(d[k])<.02)k++;k=Math.max(0,k-32);const o=AC.createBuffer(1,d.length-k,b.sampleRate);o.getChannelData(0).set(d.subarray(k));return o},
 gun(t){const v=GSN.fire[t]||.8;sfx('g-'+(GSN.fire[t]?t:'pistol'),null,{v,jit:.035,vo:t==='mg'||t==='dual'?6:4,cd:.02});
  if((t==='pistol'||t==='dual'||t==='mg')&&Math.random()<(t==='pistol'?1:.3))sfx('shell-casing',null,{v:.24,dl:.24,vo:3})},
 // 장전: 총마다 다른 소리, 끝 도막은 장전이 끝나는 때에 맞춘다
 stop(){for(const s of GSN.rl)try{s&&s.stop()}catch(e){}GSN.rl=[]},
 reload(t,d){GSN.stop();const q=(n,v,dl)=>GSN.rl.push(sfx(n,null,{v,dl,vo:9,cd:.02,jit:.03}));
  if(t==='shotgun'){const n=Math.max(1,Math.min(5,Math.floor((d-.45)/.3)));for(let i=0;i<n;i++)q('r-shell',.4,i*(d-.45)/n);q('r-pump',.38,Math.max(0,d-.4));return}
  const k=t==='pistol'||t==='dual'?'r-pistol':t==='mg'?'r-mg':'r-tube';q(k+'-a',.6,0);q(k+'-b',.42,Math.max(.3,d-.4))},
 quick(t){GSN.stop();sfx(t==='shotgun'?'r-pump':t==='pistol'||t==='dual'?'r-pistol-b':t==='mg'?'r-mg-b':'r-tube-b',null,{v:.5,rate:1.1})}};
