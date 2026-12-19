window.EMBED_OK=true;window.RULES_PDF='rules.pdf';
let authUser=null,fbAuth=null;
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-5);
const LK='boxing-mgr-v2';
const W=250,G=50,H=108,U=128,TOP=34;
const HOW=[['','วิธีชนะ (ไม่ระบุ)'],['WP','ชนะคะแนน (WP)'],['RSC','กรรมการยุติการชก (RSC)'],['KO','น็อกเอาต์ (KO)'],['ABD','อีกฝ่ายยอมแพ้ (ABD)'],['DSQ','อีกฝ่ายถูกปรับแพ้ (DSQ)'],['WO','ชนะผ่าน (WO)']];
let S={meta:{title:''},schools:{},classes:{},videos:{}};
const prevRev={};let RV=null,AR=null,smSort='medal',smAll=false,smSchool=null;
let db=null,mode='loading',canWrite=true,cur=null,onlyOpen=false,lastCls=null,toastT;
try{cur=localStorage.getItem(LK+'-cur')}catch(e){}

const toast=t=>{const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2600)};
const saveLocal=()=>{try{localStorage.setItem(LK,JSON.stringify(S))}catch(e){toast('เบราว์เซอร์นี้เก็บข้อมูลไม่ได้')}};
const chains={};
function put(path,obj){
  if(/^(classes|schools|videos|schedule)\//.test(path))obj.upd=Date.now();
  if(!db){saveLocal();return}
  chains[path]=(chains[path]||Promise.resolve()).then(()=>db.doc(path).set(obj)).catch(e=>{
    if(e&&(e.code==='permission-denied'||e.code==='invalid_argument')){toast('ไม่มีสิทธิ์บันทึก กรุณาเข้าสู่ระบบด้วยบัญชีผู้ดูแล')}
    else toast(e&&e.code==='quota_exceeded'?'พื้นที่เก็บข้อมูลเต็ม ลองลบตราที่ไม่ใช้':'บันทึกไม่สำเร็จ ลองอีกครั้ง')});
}
function drop(path){
  if(!db){saveLocal();return}
  chains[path]=(chains[path]||Promise.resolve()).then(()=>db.doc(path).delete()).catch(()=>toast('ลบไม่สำเร็จ'));
}
const saveClass=id=>{put('classes/'+id,S.classes[id]);render()};
const saveSchool=id=>{put('schools/'+id,S.schools[id]);render()};

function arm(btn,fn,lab){
  if(btn.dataset.armed){delete btn.dataset.armed;btn.textContent=btn.dataset.lab;fn();return}
  btn.dataset.lab=btn.textContent;btn.dataset.armed='1';btn.textContent=lab||'กดอีกครั้งเพื่อยืนยัน';
  setTimeout(()=>{if(btn.dataset.armed){delete btn.dataset.armed;btn.textContent=btn.dataset.lab}},3500);
}

const seg=x=>window.Intl&&Intl.Segmenter?[...new Intl.Segmenter('th',{granularity:'grapheme'}).segment(x)].map(g=>g.segment):Array.from(x);
function logo(sid,sz){
  const s=S.schools[sid];
  if(s&&typeof s.logo==='string'&&/^data:image\/(png|webp|jpeg|gif);base64,[A-Za-z0-9+/=]+$/.test(s.logo))
    return `<img class="lg" src="${s.logo}" alt="" style="width:${sz}px;height:${sz}px">`;
  const nm=s?String(s.name).replace(/^(โรงเรียน|รร\.?)\s*/,''):'';
  let h=0;for(const ch of nm)h=(h*31+ch.charCodeAt(0))%360;
  const ini=nm?esc(seg(nm.replace(/^[เแโใไ]/,''))[0]||nm[0]):'–';
  return `<span class="lg ini" aria-hidden="true" style="width:${sz}px;height:${sz}px;font-size:${Math.max(12,Math.round(sz*.44))}px;--h:${s?h:220}">${ini}</span>`;
}
const fmt=t=>t?new Date(t).toLocaleString('th-TH',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})+' น.':'';
const lastUpd=()=>Math.max(0,...Object.values(S.classes).map(c=>c.upd||0),...Object.values(S.schools).map(x=>x.upd||0));
const sname=sid=>S.schools[sid]?S.schools[sid].name:'';
const sortedClasses=()=>Object.entries(S.classes).sort((a,b)=>(a[1].order||0)-(b[1].order||0)||String(a[1].name).localeCompare(b[1].name,'th'));
function roundName(cnt){return cnt===1?'ชิงชนะเลิศ':cnt===2?'รองชนะเลิศ':cnt===4?'รอบ 8 คน':'รอบ '+cnt*2+' คน'}

function derive(c){
  const sl=c.slots||[],size=sl.length;
  if(size<2||(size&(size-1)))return[];
  const R=Math.log2(size),Wn=c.win||{},Hw=c.how||{},rounds=[];let prev=null;
  for(let r=0;r<R;r++){
    const arr=[];
    for(let i=0;i<size>>(r+1);i++){
      const a=r?prev[2*i].w:sl[2*i],b=r?prev[2*i+1].w:sl[2*i+1],k=r+'-'+i;
      const bye=r===0&&(a===null||b===null);let w,ws=null,none=false,auto=false;const na=r?prev[2*i].none:false,nb=r?prev[2*i+1].none:false;
      const ha=r?prev[2*i].hid:(c.revealed!=null&&i>=c.revealed),hb=r?prev[2*i+1].hid:ha;
      if(bye){ws=a===null?1:0;w=ws?b:a}
      else if(na&&nb){ws=2;w=null;none=true}
      else if(na&&b){ws=1;w=b;auto=true}else if(nb&&a){ws=0;w=a;auto=true}
      else if(a&&b&&Wn[k]===2){ws=2;w=null;none=true}
      else if(a&&b&&(Wn[k]===0||Wn[k]===1)){ws=Wn[k];w=ws?b:a}
      arr.push({a,b,w,ws,bye,none,auto,k,r,i,ha,hb,hid:ha||hb,how:auto?'WO':ws!==null&&!bye&&!none?(Hw[k]||''):''});
    }
    rounds.push(arr);prev=arr;
  }
  const CD=c.code||{};let no=0;rounds.forEach(rd=>rd.forEach(M=>{if(!M.bye){++no;M.no=CD[M.k]||no}}));
  return rounds;
}
const loserOf=M=>M&&!M.bye&&!M.none&&!M.auto&&M.ws!==null?(M.ws?M.a:M.b):null;

function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function makeSlots(ents,sep){
  const n=ents.length;let size=2;while(size<n)size*=2;
  const m=size/2,b=size-n,bye=new Set();for(let k=0;k<b;k++)bye.add(Math.floor(k*m/b));
  let best=null,bs=1e9;
  for(let t=0;t<(sep?800:1);t++){
    const pool=shuffle(ents.map(e=>({n:e.n,s:e.s||''}))),sl=[];
    for(let i=0;i<m;i++){
      if(bye.has(i)){const p=pool.pop();Math.random()<.5?sl.push(p,null):sl.push(null,p)}
      else sl.push(pool.pop(),pool.pop());
    }
    let sc=0;for(let i=0;i<m;i++){const x=sl[2*i],y=sl[2*i+1];if(x&&y&&x.s&&x.s===y.s)sc++}
    if(sc<bs){bs=sc;best=sl;if(!sc)break}
  }
  return{slots:best,clash:bs};
}

function ensureCur(){const L=sortedClasses();if(!S.classes[cur])cur=L.length?L[0][0]:null}
function chips(el){
  const L=sortedClasses();
  $(el).innerHTML=L.map(([id,c])=>`<button class="chip ${id===cur?'on':''}" data-c="${esc(id)}">${esc(c.name)}<small>${(c.entries||[]).length} รร.</small></button>`).join('');
}
const isView=()=>!!window.VIEWER_ONLY||/^#view-/.test(location.hash);
const staff=()=>canWrite&&!isView();
function page(){const p=(location.hash||'#summary').slice(1).replace(/^view-/,'');return['bracket','summary','schedule','entries','live','draw','order','results','data'].includes(p)?p:'summary'}

function render(){
  ensureCur();
  let p=page();
  if(!staff()&&!['bracket','summary','schedule','entries','live'].includes(p))p='summary';
  const v=isView();
  document.querySelectorAll('nav a[data-p]').forEach(a=>{a.classList.toggle('on',a.dataset.p===p);a.hidden=a.classList.contains('edit')&&!staff();a.setAttribute('href',(v?'#view-':'#')+a.dataset.p)});
  const vb=$('#vm-btn');vb.hidden=!canWrite||v;$('#vm-copy').hidden=!canWrite||v;vb.textContent='เปิดหน้าผู้ชม';vb.setAttribute('href','viewer.html');vb.setAttribute('target','_blank');const ab=$('#auth-btn');if(ab){ab.hidden=!!window.VIEWER_ONLY||mode==='local'||mode==='loading';ab.textContent=authUser?'ออกจากระบบ':'เข้าสู่ระบบผู้ดูแล'}
  document.querySelectorAll('.pg').forEach(s=>s.classList.toggle('on',s.id==='pg-'+p));
  $('#st').textContent=mode==='loading'?'กำลังโหลดข้อมูล…':mode==='slow'?'ยังเชื่อมต่อข้อมูลไม่ได้ ข้อมูลที่เห็นอาจไม่เป็นปัจจุบัน':mode==='live'?(v?'อัปเดตสด':canWrite?'ผู้ดูแล '+(authUser&&authUser.email||'')+' · อัปเดตสด':'ดูอย่างเดียว · อัปเดตสด'):'ข้อมูลเก็บในเบราว์เซอร์นี้เท่านั้น (ยังไม่ได้ตั้งค่า Firebase)';
  if(mode!=='loading'&&lastUpd())$('#st').textContent+=' · อัปเดตข้อมูลล่าสุด '+fmt(lastUpd());
  try{localStorage.setItem(LK+'-cur',cur||'')}catch(e){}
  if(mode==='loading')return;
  if(p==='bracket')renderBracket();else if(p==='summary')renderSummary();else if(p==='draw')renderDraw();else if(p==='data'){renderData();renderVidAdmin();renderSchedAdmin()}else if(p==='live')renderLive();else if(p==='entries')renderEntries();else if(p==='schedule')renderSchedule();else if(p==='order')renderOrder();else renderResults();
  arBar();renderStats();
}

function emptyClasses(el){
  $(el).innerHTML=`<div class="card empty">ยังไม่มีรุ่นการแข่งขัน${staff()?'<br><br><a class="btn pri" href="#data">ไปหน้าแก้ไขข้อมูลเพื่อเพิ่มรุ่น</a>':''}</div>`;
}

function slotRow(v,side,M){
  let cls='p c'+side,nm,sc='',lg='',tag='';
  const hid=side?M.hb:M.ha;
  if(hid&&M.r===0)return `<div class="p hid c${side}"><i></i><span class="q" style="width:26px;height:32px">?</span><div class="nm"><b>รอเปิดสาย</b></div></div>`;
  if(hid){v=undefined;M={...M,ws:null}}
  if(v===null){cls+=' bye';nm='บาย'}
  else if(!v){cls+=' tbd';nm='รอผลคู่ก่อน'}
  else{nm=esc(main(v));sc=esc(sub(v));lg=logo(v.s,30);
    if(M.ws===side){cls+=' win';tag=M.bye?'ผ่าน':(M.how||'ชนะ')}else if(M.ws!==null)cls+=' lose'}
  return `<div class="${cls}"><i></i>${lg}<div class="nm"><b>${nm}</b>${sc?`<small>${sc}</small>`:''}</div><em>${esc(tag)}</em></div>`;
}

function renderBracket(){
  {const L=sortedClasses(),sel=$('#bk-sel');sel.innerHTML=L.length?L.map(([id,c])=>`<option value="${esc(id)}" ${id===cur?'selected':''}>${esc(c.name)} · ${statusOf(c)[0]}</option>`).join(''):'<option>ยังไม่มีรุ่น</option>';sel.disabled=!L.length}
  const c=S.classes[cur];
  if(!c){$('#bk-meta').textContent='';emptyClasses('#bk-body');return}
  const rounds=derive(c),n=(c.slots||[]).filter(Boolean).length;
  if(!rounds.length){$('#bk-meta').textContent='';$('#bk-body').innerHTML=`<div class="card empty">รุ่นนี้ยังไม่ได้จับสาย${staff()?'<br><br><a class="btn pri" href="#draw">ไปหน้าสุ่มจับคู่</a>':''}</div>`;return}
  const size=c.slots.length,R=rounds.length,byes=size-n;
  const done=rounds.reduce((t,rd)=>t+rd.filter(m=>!m.bye&&m.ws!==null).length,0);
  $('#bk-meta').innerHTML=`<b>${esc(c.name)}</b> · ผู้เข้าแข่ง <b>${n}</b> โรงเรียน · ชก <b>${n-1}</b> คู่${byes?` · บาย <b>${byes}</b>`:''} · ตัดสินแล้ว <b>${done}/${n-1}</b>${c.upd?` · อัปเดตล่าสุด <b>${fmt(c.upd)}</b>`:''}`;
  const cx=r=>r*(W+G),cy=(r,i)=>TOP+U*2**r*(i+.5),width=cx(R)+W,height=TOP+U*size/2;
  const rev=c.revealed==null?size/2:c.revealed,pr=prevRev[cur+'|'+c.drawnAt];prevRev[cur+'|'+c.drawnAt]=rev;
  if(rev<size/2)$('#bk-meta').innerHTML+=` · <b style="color:var(--gold)">กำลังเปิดสาย ${rev}/${size/2} คู่</b>`;
  let html='',paths='';
  rounds.forEach((rd,r)=>{
    html+=`<div class="rl" style="left:${cx(r)}px">${roundName(rd.length)}</div>`;
    rd.forEach((M,i)=>{
      html+=`<div class="m${r===0&&pr!=null&&i>=pr&&i<rev?' pop':''}${r===0&&AR&&AR.cracking===cur+'|'+i?' crack':''}" ${r===0?`data-i="${i}"`:''} style="left:${cx(r)}px;top:${cy(r,i)-H/2}px">${slotRow(M.a,0,M)}${slotRow(M.b,1,M)}</div>`;
      const x1=cx(r)+W,y1=cy(r,i),xm=x1+G/2,x2=cx(r+1),y2=r<R-1?cy(r+1,i>>1):y1;
      const col=M.ws===null||M.hid||M.none?'var(--line)':M.ws?'var(--blue)':'var(--red)';
      paths+=`<path d="M${x1} ${y1}H${xm}V${y2}H${x2}" fill="none" stroke="${col}" stroke-width="${M.ws===null||M.hid?1.5:2.5}"/>`;
      if(M.no)html+=`<div class="rl" style="left:${cx(r)+W-60}px;top:${cy(r,i)-H/2-20}px;width:60px;text-align:right;font:400 12px 'IBM Plex Sans Thai',sans-serif">คู่ที่ ${M.no}</div>`;
    });
  });
  const F=rounds[R-1][0];
  html+=`<div class="rl" style="left:${cx(R)}px">แชมป์</div><div class="champ" style="left:${cx(R)}px;top:${cy(R-1,0)-H/2}px">${F.w?logo(F.w.s,56):''}<div><small>เหรียญทอง</small><b>${F.w?esc(main(F.w)):'รอผลชิงชนะเลิศ'}</b>${F.w&&sub(F.w)?`<span class="s">${esc(sub(F.w))}</span>`:''}</div></div>`;
  const md=[['เหรียญทอง','var(--gold)',F.w||null],['เหรียญเงิน','#9aa3ad',loserOf(F)]];
  if(R>=2)rounds[R-2].forEach(M=>md.push(['เหรียญทองแดง','#b06a3b',M.bye?'none':loserOf(M)]));(c.extraB||[]).forEach(v=>md.push(['เหรียญทองแดง (ไม่มาแข่ง)','#b06a3b',v]));
  $('#bk-body').innerHTML=`<div class="bwrap"><div class="scroll"><div class="br" style="width:${width}px;height:${height}px"><svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true">${paths}</svg>${html}</div></div>
    <div class="legend"><span><i style="background:var(--red)"></i>มุมแดง</span><span><i style="background:var(--blue)"></i>มุมน้ำเงิน</span><span>เลื่อนซ้าย-ขวาเพื่อดูทั้งสาย</span>${R>=2?'<span>ไม่มีการชิงที่ 3 ผู้แพ้รอบรองฯ ได้เหรียญทองแดงทั้งคู่</span>':''}</div></div>
    <div class="pod">${md.map(([t,col,v])=>`<div class="medal" style="--c:${col}">${v&&v!=='none'?logo(v.s,40):''}<div><small>${t}</small>${v&&v!=='none'?`<b>${esc(main(v))}</b><span>${esc(sub(v))}</span>`:`<b class="no">${v==='none'?'ไม่มี (คู่บาย)':'รอผล'}</b>`}</div></div>`).join('')}</div>`;
}

function findSchool(name){const k=name.replace(/\s+/g,' ').trim().toLowerCase();return Object.keys(S.schools).find(id=>String(S.schools[id].name).replace(/\s+/g,' ').trim().toLowerCase()===k)}
const sortedSchools=()=>Object.entries(S.schools).sort((a,b)=>String(a[1].name).localeCompare(b[1].name,'th'));
function main(v){return sname(v.s)||v.n||''}
function sub(v){return sname(v.s)?(v.n||''):''}
const entKey=c=>JSON.stringify((c.entries||[]).map(e=>[e.s,e.n||'']));
function drawClass(id){
  const c=S.classes[id];const ents=(c.entries||[]).filter(e=>S.schools[e.s]);
  if(ents.length<2||ents.length>64)return false;
  c.entries=ents;
  const{slots,clash}=makeSlots(ents,true);
  Object.assign(c,{slots,clash,win:{},how:{},code:{},drawnFrom:entKey(c),revealed:0,drawnAt:Date.now()});
  put('classes/'+id,c);return true;
}

function renderData(){
  {const L=sortedClasses(),sel=$('#dr-sel');sel.innerHTML=L.length?L.map(([id,c])=>`<option value="${esc(id)}" ${id===cur?'selected':''}>${esc(c.name)} (${(c.entries||[]).length} รร.)${c.slots&&c.slots.length?' · จับสายแล้ว':''}</option>`).join(''):'<option>ยังไม่มีรุ่น</option>';sel.disabled=!L.length}
  const c=S.classes[cur],box=$('#dr-class');
  const act=document.activeElement;
  if(!c){box.innerHTML='<div class="empty">เพิ่มรุ่นการแข่งขันก่อน แล้วเลือกโรงเรียนที่ลงแข่งในรุ่นนั้น</div>';lastCls=null}
  else if(!(lastCls===cur&&box.contains(act)&&act.type==='text')){
    const on={};(c.entries||[]).forEach(e=>on[e.s]=e);
    const SL=sortedSchools(),k=SL.filter(([id])=>on[id]).length;
    box.innerHTML=`<label class="f" for="dr-cname">ชื่อรุ่น</label>
      <div class="row" style="margin-bottom:14px"><input type="text" id="dr-cname" value="${esc(c.name)}"><button class="btn sm warn" id="dr-delc">ลบรุ่นนี้</button></div>
      <div class="row" style="justify-content:space-between"><b class="kan">โรงเรียนที่ลงรุ่นนี้ ${k}/${SL.length}</b><span class="row"><button class="btn sm" id="dr-pall">เลือกทั้งหมด</button><button class="btn sm" id="dr-pnone">ไม่เลือกเลย</button></span></div>
      ${SL.length?`<ul class="pick">${SL.map(([id,s])=>`<li class="${on[id]?'':'off'}"><label><input type="checkbox" data-pick="${esc(id)}" ${on[id]?'checked':''}>${logo(id,32)}<span>${esc(s.name)}</span></label><input type="text" data-bn="${esc(id)}" value="${esc(on[id]?on[id].n||'':'')}" placeholder="ชื่อนักมวย (ไม่ใส่ก็ได้)" aria-label="ชื่อนักมวยของ ${esc(s.name)}" ${on[id]?'':'disabled'}></li>`).join('')}</ul>`:'<p class="hint">ยังไม่มีโรงเรียน เพิ่มในช่องด้านซ้ายก่อน</p>'}
      ${c.slots&&c.slots.length?`<p class="hint">รุ่นนี้จับสายแล้ว ถ้าเปลี่ยนโรงเรียนต้องไปสุ่มใหม่ที่หน้าสุ่มจับคู่</p>`:''}`;
    lastCls=cur;
  }
  const used={};Object.values(S.classes).forEach(c=>(c.entries||[]).forEach(e=>{if(e.s)used[e.s]=(used[e.s]||0)+1}));
  const SL=sortedSchools();
  const fe=act&&act.dataset&&act.dataset.sn;
  if(!fe)$('#dr-schools').innerHTML=SL.length?SL.map(([id,s])=>`<li>${logo(id,44)}<input type="text" value="${esc(s.name)}" data-sn="${esc(id)}" aria-label="ชื่อโรงเรียน"><span class="use">${used[id]||0} รุ่น</span>
      <label class="btn sm">${s.logo?'เปลี่ยนตรา':'อัปโหลดตรา'}<input type="file" accept="image/*" data-logo="${esc(id)}" hidden></label>
      ${s.logo?`<button class="btn sm" data-unlogo="${esc(id)}">เอาตราออก</button>`:''}
      <button class="btn sm warn" data-dels="${esc(id)}">ลบ</button></li>`).join(''):'<li class="hint" style="border:0">ยังไม่มีโรงเรียน</li>';
}
function nextToDraw(){const r=sortedClasses().find(([,c])=>!(c.slots||[]).length&&(c.entries||[]).filter(e=>S.schools[e.s]).length>=2);return r?r[0]:null}
function renderDraw(){
  const L=sortedClasses(),ready=L.filter(([,c])=>(c.entries||[]).filter(e=>S.schools[e.s]).length>=2);
  const drawn=L.filter(([,c])=>(c.slots||[]).length).length,nx=nextToDraw();
  $('#dr-sum').textContent=L.length?`สุ่มแล้ว ${drawn}/${L.length} รุ่น`+(nx?` · ถัดไป: ${S.classes[nx].name}`:''):'ยังไม่มีรุ่นการแข่งขัน';
  const ab=$('#dr-all');ab.disabled=!nx||!!AR;ab.textContent=nx?'สุ่มรุ่นถัดไป: '+S.classes[nx].name:(L.length&&drawn?'สุ่มครบทุกรุ่นแล้ว':'สุ่มรุ่นถัดไป');
  $('#dr-list').innerHTML=L.length?L.map(([id,c])=>{
    const n=(c.entries||[]).filter(e=>S.schools[e.s]).length,drawn=c.slots&&c.slots.length,m=drawn?c.slots.length/2:0;
    const part=drawn&&c.revealed!=null&&c.revealed<m,stale=drawn&&c.drawnFrom!==entKey(c),res=Object.keys(c.win||{}).length;
    return `<li class="${id===cur?'on':''}"><div class="nm"><b>${esc(c.name)}</b><span>${n} โรงเรียน · ${statusOf(c)[0]}</span>${stale?'<span class="w">โรงเรียนเปลี่ยนหลังจับสาย ควรสุ่มใหม่</span>':''}${res?'<span>มีผลการชกแล้ว ถ้าสุ่มใหม่ผลเดิมจะถูกล้าง</span>':''}<div class="schips">${(c.entries||[]).filter(e=>S.schools[e.s]).map(e=>`<span>${logo(e.s,22)}${esc(sname(e.s))}${e.n?` <small>${esc(e.n)}</small>`:''}</span>`).join('')||'<span>ยังไม่ได้เลือกโรงเรียน</span>'}</div></div>
      <div class="row"><a class="btn sm" href="#data" data-c="${esc(id)}">แก้ไขรายชื่อ</a>${part?`<button class="btn sm pri" data-resume="${esc(id)}">เปิดสายต่อ (${c.revealed}/${m})</button>`:''}${drawn?`<a class="btn sm" href="#bracket" data-c="${esc(id)}">ดูผัง</a>`:''}<button class="btn sm" data-drawc="${esc(id)}" ${n<2?'disabled title="ต้องมีอย่างน้อย 2 โรงเรียน"':''}>${drawn?'สุ่มใหม่รุ่นนี้':'สุ่มรุ่นนี้'}</button>${drawn?`<button class="btn sm" data-xcls="${esc(id)}">⬇ Excel</button><button class="btn sm warn" data-undraw="${esc(id)}">ยกเลิกผลสุ่ม</button>`:''}</div></li>`}).join(''):'<li class="empty" style="display:block">ยังไม่มีรุ่น <a class="btn sm pri" href="#data">ไปเพิ่มที่หน้าแก้ไขข้อมูล</a></li>';
}
function pp(v,cl){if(v===null)return`<span class="pp ${cl}"><span style="color:var(--mute)">บาย</span></span>`;return`<span class="pp ${cl}">${logo(v.s,26)}<span>${esc(main(v))}${sub(v)?` <small style="color:var(--mute)">(${esc(sub(v))})</small>`:''}</span></span>`}

function renderResults(){
  const OSQ=(S.order&&S.order.pub)?ordLayout(S.order.pub).seq:{};
  {const L=sortedClasses(),sel=$('#rs-sel');sel.innerHTML=L.length?L.map(([id,c])=>`<option value="${esc(id)}" ${id===cur?'selected':''}>${esc(c.name)} · ${statusOf(c)[0]}</option>`).join(''):'<option>ยังไม่มีรุ่น</option>';sel.disabled=!L.length}
  const c=S.classes[cur];
  if(!c){emptyClasses('#rs-body');return}
  const rounds=derive(c);
  if(!rounds.length){$('#rs-body').innerHTML='<div class="card empty">รุ่นนี้ยังไม่ได้จับสาย<br><br><a class="btn pri" href="#draw">ไปหน้าสุ่มจับคู่</a></div>';return}
  if(rounds[0].some(M=>M.hid)){$('#rs-body').innerHTML=`<div class="card empty">รุ่นนี้ยังเปิดสายไม่ครบ (${c.revealed}/${rounds[0].length} คู่)<br><br><button class="btn pri" id="dr-resume">เปิดสายต่อ</button></div>`;return}
  const all=rounds.flat().filter(M=>!M.bye),done=all.filter(M=>M.ws!==null).length;
  let h=`<div class="rbar"><div class="row" style="flex:1 1 300px"><b class="kan">${esc(c.name)}</b><span class="hint" style="margin:0">ตัดสินแล้ว ${done}/${all.length} คู่${c.upd?` · อัปเดต ${fmt(c.upd)}`:''}</span><div class="prog" aria-hidden="true"><i style="width:${all.length?done/all.length*100:0}%"></i></div></div>
    <div class="row"><label class="ck"><input type="checkbox" id="rs-open" ${onlyOpen?'checked':''}> เฉพาะคู่ที่ยังไม่ตัดสิน</label><button class="btn sm" data-xcls="${esc(cur)}">⬇ Excel รุ่นนี้</button><button class="btn sm" data-xall="1">⬇ Excel ทุกรุ่น</button><button class="btn sm warn" id="rs-clear" ${done?'':'disabled'}>ล้างผลทั้งรุ่น</button></div></div>`;
  {const sl=c.slots||[];
    if(c.wdFrom){const x=(c.extraB||[])[0];h+=`<div class="warnbox">${x?esc(sname(x.s))+' '+esc(x.n||''):''} ไม่มาแข่ง · ได้เหรียญทองแดง และอีกคู่ขึ้นชิงชนะเลิศแทน <button class="btn sm" id="rs-unwd">ยกเลิก (กลับเป็นสายเดิม)</button></div>`}
    else if(sl.length===4&&rounds[1][0].ws===null){[0,1].forEach(p=>{const a=sl[2*p],b=sl[2*p+1],x=a&&!b?a:(!a&&b?b:null),o=rounds[0][1-p];if(!x||o.bye)return;
      h+=`<div class="warnbox">ถ้า <b>${esc(sname(x.s))}</b> ${esc(x.n||'')} (ได้บายเข้าชิง) ไม่มาแข่ง <button class="btn sm warn" data-wd="${p}">ไม่มาแข่ง · ให้ทองแดง แล้วให้คู่ที่ ${o.no} เป็นคู่ชิง</button></div>`})}}
  rounds.forEach(rd=>{
    const list=rd.filter(M=>!M.bye&&(!onlyOpen||M.ws===null));
    if(!list.length)return;
    h+=`<h3 class="rh">${roundName(rd.length)}</h3><div class="bouts">${list.map(M=>{
      const ready=M.a&&M.b;
      const side=(v,s)=>v?`<button class="side c${s} ${M.ws===s?'win':M.ws!==null?'lose':''}" data-k="${M.k}" data-s="${s}" aria-pressed="${M.ws===s}" ${M.auto||M.none?'disabled':''}>${logo(v.s,40)}<span class="nm"><b>${esc(main(v))}</b>${sub(v)?`<small>${esc(sub(v))}</small>`:''}</span><em>${M.ws===s?'ชนะ':''}</em></button>`:`<div class="wait">${s?'มุมน้ำเงิน':'มุมแดง'}: ${M.auto?'ไม่มีคู่ชก (คู่ก่อนหน้าไม่มาทั้งคู่)':'รอผลคู่ก่อนหน้า'}</div>`;
      return `<div class="bout ${M.ws!==null?'done':''}"><div class="hd"><span>คู่ที่ ${M.no}${(()=>{const it=OSQ[cur+'|'+M.k];return it?` · ลำดับ ${it.n} · วันที่ ${it.di+1} ${it.time}`:''})()}</span><span>${M.none?'ไม่มาทั้งคู่':M.auto?'ผ่านอัตโนมัติ':M.ws!==null?'ตัดสินแล้ว':ready?'แตะชื่อผู้ชนะ':'รอคู่ชก'}</span></div>${side(M.a,0)}${side(M.b,1)}
        ${M.auto?`<div class="hint" style="margin:6px 0 0">คู่ชกฝั่งตรงข้ามไม่มีผู้ชนะ (ไม่มาทั้งคู่) จึงผ่านเข้ารอบโดยไม่ต้องชก</div>`:M.none?`<div class="absrow"><span class="hint" style="margin:0">ไม่มาทั้งสองฝ่าย · ไม่มีผู้ชนะ</span><button class="btn sm" data-abs="${M.k}|x">ยกเลิก</button></div>`:ready&&M.ws===null?`<div class="absrow"><span class="hint" style="margin:0">ไม่มาแข่ง:</span><button class="btn sm" data-abs="${M.k}|0">แดงไม่มา</button><button class="btn sm" data-abs="${M.k}|1">น้ำเงินไม่มา</button><button class="btn sm" data-abs="${M.k}|2">ไม่มาทั้งคู่</button></div>`:''}
        ${M.ws!==null&&!M.none&&!M.auto?`<select data-how="${M.k}" aria-label="วิธีชนะ คู่ที่ ${M.no}">${HOW.map(([v,l])=>`<option value="${v}" ${M.how===v?'selected':''}>${l}</option>`).join('')}</select>`:''}</div>`}).join('')}</div>`;
  });
  if(onlyOpen&&done===all.length)h+='<div class="card empty">ตัดสินครบทุกคู่แล้ว</div>';
  $('#rs-body').innerHTML=h;
}

function setWin(k,s){
  const c=S.classes[cur];c.win=c.win||{};c.how=c.how||{};
  let[r,i]=k.split('-').map(Number);
  if(c.win[k]===s){delete c.win[k];delete c.how[k]}else{c.win[k]=s;delete c.how[k]}
  for(r++,i>>=1;r<20;r++,i>>=1){delete c.win[r+'-'+i];delete c.how[r+'-'+i]}
  saveClass(cur);
}

function readLogo(file){return new Promise((res,rej)=>{
  if(!file||!/^image\//.test(file.type))return rej();
  const url=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const M=160,w=im.naturalWidth||M,h=im.naturalHeight||M,k=Math.min(1,M/Math.max(w,h)),cv=document.createElement('canvas');
    cv.width=Math.max(1,Math.round(w*k));cv.height=Math.max(1,Math.round(h*k));cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(url);
    let d=cv.toDataURL('image/webp',.86);if(!d.startsWith('data:image/webp'))d=cv.toDataURL('image/png');res(d)};
  im.onerror=()=>{URL.revokeObjectURL(url);rej()};im.src=url;
})}

const RM=matchMedia('(prefers-reduced-motion: reduce)');
const wait=ms=>new Promise(r=>setTimeout(r,RM.matches?Math.min(ms,60):ms));
const CRACK='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,52 12,44 24,55 37,43 50,56 63,42 76,55 88,43 100,50" fill="none" stroke="#fff" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg>';
function rvSlot(v,side){
  const card=v?`${logo(v.s,72)}<b>${esc(main(v))}</b>${sub(v)?`<span>${esc(sub(v))}</span>`:''}`:'<b>บาย</b><span>ผ่านรอบแรกโดยไม่ต้องชก</span>';
  return `<div class="slot c${side}"><span class="lab">${side?'มุมน้ำเงิน':'มุมแดง'}</span><div class="egg"><div class="burst"></div><div class="h b"></div><div class="h t"></div>${CRACK}</div><div class="pcard${v?'':' bye'}">${card}</div></div>`;
}
function rvList(c,newIdx){
  const r0=derive(c)[0].filter(M=>!M.hid).reverse();
  return r0.length?`<p class="rv-h">เปิดแล้ว</p><ul class="rv-list">${r0.map(M=>`<li class="${M.i===newIdx?'new':''}"><span class="k">${M.bye?'บาย':'คู่ '+M.no}</span>${rvpp(M.a,'r')}<span class="vs2">พบ</span>${rvpp(M.b,'b')}</li>`).join('')}</ul>`:'';
}
function rvpp(v,cl){return v?`<span class="pp ${cl}">${logo(v.s,24)}<span>${esc(main(v))}</span></span>`:`<span class="pp ${cl}"><span style="color:#9aa0ab">บาย</span></span>`}
function acts(){
  const c=S.classes[RV.cid],m=c.slots.length/2,k=c.revealed==null?m:c.revealed;
  if(k>=m&&!RV.queue.length)return '<button class="btn pri big" id="rv-view">ดูผังการแข่งขัน</button>';
  if(RV.auto)return '<button class="btn big" id="rv-pause">หยุดชั่วคราว</button><button class="btn" id="rv-skip">ข้ามไปดูผลทั้งหมด</button>';
  return `<button class="btn pri big" id="rv-play">เปิดต่ออัตโนมัติ</button>${k<m?'<button class="btn" id="rv-next">เปิดทีละคู่</button>':'<button class="btn" id="rv-nextc">รุ่นถัดไป</button>'}<button class="btn" id="rv-skip">ข้ามไปดูผลทั้งหมด</button>`;
}
const setActs=()=>{const el=$('#rv .rv-acts');if(el&&RV)el.innerHTML=acts()};
function nextClass(){if(!RV||!RV.queue.length)return;RV.cid=RV.queue.shift();RV.shown=null;cur=RV.cid;render();rvFrame()}
async function autoRun(){
  if(!RV)return;const tok=RV.tok=Math.random();
  await wait(1400);
  while(RV&&RV.tok===tok&&RV.auto){
    if(RV.busy){await wait(200);continue}
    const c=S.classes[RV.cid];if(!c)break;
    const m=c.slots.length/2,k=c.revealed==null?m:c.revealed;
    if(k<m){await revealNext();if(!RV||RV.tok!==tok||!RV.auto)break;await wait(1500)}
    else if(RV.queue.length){$('#rv-cnt').textContent='ครบรุ่นนี้แล้ว · ต่อไป '+(S.classes[RV.queue[0]]||{}).name;await wait(2200);if(!RV||RV.tok!==tok||!RV.auto)break;nextClass();await wait(1400)}
    else break;
  }
  if(RV&&RV.tok===tok){RV.auto=false;setActs()}
}
function skipAll(){if(!RV||RV.busy)return;RV.auto=false;RV.tok=0;[RV.cid,...RV.queue].forEach(id=>{const c=S.classes[id];if(c&&c.slots&&c.slots.length&&c.revealed!=null&&c.revealed<c.slots.length/2){c.revealed=c.slots.length/2;put('classes/'+id,c)}});RV.queue=[];RV.shown=null;render();rvFrame()}
function rvFrame(){
  const c=S.classes[RV.cid];if(!c){closeReveal();return}
  const m=c.slots.length/2,k=c.revealed==null?m:c.revealed,doneAll=k>=m;
  const show=RV.shown!=null?RV.shown:(doneAll?null:k);
  const r0=derive(c)[0];
  let stage;
  if(show==null)stage=`<div class="stage" style="cursor:default"><div class="no">จับสายครบ ${m} คู่แล้ว</div><div class="pair" style="min-height:120px"><div></div><div class="vs">พร้อมชก</div><div></div></div></div>`;
  else{const M=r0[show];stage=`<div class="stage" id="stage" aria-live="polite"><div class="no">${M.bye?'สายบาย':'คู่ที่ '+M.no} · ${show+1}/${m}</div><div class="pair">${rvSlot(M.a,0)}<div class="vs">VS</div>${rvSlot(M.b,1)}</div></div>`}
  $('#rv').innerHTML=`<div class="rv-in"><div class="rv-top"><h2>${esc(c.name)}${RV.queue.length?` <small style="font-size:14px;color:#9aa0ab">อีก ${RV.queue.length} รุ่น</small>`:''}</h2><span class="cnt" id="rv-cnt">เปิดแล้ว ${k}/${m} คู่</span><button class="btn sm" id="rv-close">ปิด</button></div>
    ${stage}
    <div class="rv-acts">${acts()}</div>
    <div id="rv-listw">${rvList(c)}</div></div>`;
  if(show!=null&&show<k)document.querySelectorAll('#stage .slot').forEach(x=>x.classList.add('done'));
}
function openReveal(ids){RV={cid:ids[0],queue:ids.slice(1),busy:false,shown:null,auto:true};cur=ids[0];$('#rv').hidden=false;document.body.style.overflow='hidden';rvFrame();const b=$('#rv-pause')||$('#rv-view');if(b)b.focus();autoRun()}
function closeReveal(){RV=null;$('#rv').hidden=true;$('#rv').innerHTML='';document.body.style.overflow='';render()}
async function revealNext(){
  if(!RV||RV.busy)return;const c=S.classes[RV.cid];if(!c)return;
  const m=c.slots.length/2,k=c.revealed==null?m:c.revealed;if(k>=m)return;
  RV.busy=true;
  if(RV.shown!==k){RV.shown=k;rvFrame();await wait(250)}
  const nb=$('#rv-next');if(nb)nb.disabled=true;
  const sl=document.querySelectorAll('#stage .slot');
  sl.forEach(x=>x.classList.add('wob'));await wait(1150);
  for(const x of sl){x.classList.remove('wob');x.classList.add('crk');await wait(380);x.classList.remove('crk');x.classList.add('open');await wait(750)}
  if(!RV){return}
  const cc=S.classes[RV.cid];if(!cc){closeReveal();return}
  cc.revealed=k+1;saveClass(RV.cid);
  sl.forEach(x=>{x.classList.remove('open');x.classList.add('done')});
  const done=cc.revealed>=m;
  $('#rv-cnt').textContent=`เปิดแล้ว ${cc.revealed}/${m} คู่`;
  $('#rv-listw').innerHTML=rvList(cc,k);
  setActs();
  const st=$('#stage');if(st&&done){st.removeAttribute('id');st.style.cursor='default'}
  const fb=$('#rv-view');if(fb)fb.focus();
  RV.busy=false;
}



function medalsOf(c){
  const rounds=derive(c);if(!rounds.length||rounds[0].some(M=>M.hid))return null;
  const R=rounds.length,F=rounds[R-1][0];
  return{gold:F.ws!==null?F.w:null,silver:loserOf(F),bronze:(R>=2?rounds[R-2].map(M=>M.bye?null:loserOf(M)):[]).concat(c.extraB||[]),R,rounds};
}
function statusOf(c){
  const rounds=derive(c);if(!rounds.length)return['ยังไม่จับสาย',''];
  if(rounds[0].some(M=>M.hid))return['กำลังเปิดสาย',''];
  const all=rounds.flat().filter(M=>!M.bye),d=all.filter(M=>M.ws!==null).length;
  return d===all.length?['จบการแข่งขัน','fin']:[`แข่งแล้ว ${d}/${all.length} คู่`,''];
}
const MC={g:['#f6c93a','#b8860b','เหรียญทอง'],s:['#e6ebf2','#8a96a8','เหรียญเงิน'],b:['#eaa066','#9c5a26','เหรียญทองแดง']};
function medalIco(k,sz){sz=sz||22;const C=MC[k];return `<svg class="mic" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 1h4.2l2.2 7.5H8.7z" fill="#2f6fe0"/><path d="M13.3 1h4.2l-2.4 7.5h-4.2z" fill="#e23a45"/><circle cx="12" cy="15.5" r="7.3" fill="${C[0]}" stroke="${C[1]}" stroke-width="1.4"/><circle cx="12" cy="15.5" r="4.3" fill="none" stroke="${C[1]}" stroke-width="1"/></svg>`}
function gloveIco(sz){sz=sz||20;return `<svg class="mic" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10.5A6.5 6.5 0 0 1 11.5 4h2.5a5.5 5.5 0 0 1 5.5 5.5V13a4 4 0 0 1-4 4H8.5A3.5 3.5 0 0 1 5 13.5z" fill="#e23a45"/><path d="M5.2 11.5a3.2 3.2 0 0 1 3.3-3" stroke="#a61c26" stroke-width="1.4" fill="none" stroke-linecap="round"/><rect x="7.5" y="17" width="10" height="4.5" rx="1.2" fill="#fff" stroke="#e23a45" stroke-width="1.2"/></svg>`}
function noIco(k,sz){sz=sz||22;return k==='live'?`<svg class="mic" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="var(--org)" stroke-width="2"/><circle cx="12" cy="12" r="3.5" fill="var(--org)"/></svg>`:`<svg class="mic" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="var(--mute)" stroke-width="2"/><path d="M8 12h8" stroke="var(--mute)" stroke-width="2" stroke-linecap="round"/></svg>`}
function pw(v,mini){return v?`<div class="pw">${logo(v.s,mini?56:92)}<b>${esc(main(v))}</b>${sub(v)?`<span>${esc(sub(v))}</span>`:''}</div>`:'<div class="pw no">รอผล</div>'}
function podiumHtml(c,mini){
  const md=medalsOf(c);if(!md)return `<div class="empty">${esc(c.name)}: ${statusOf(c)[0]}</div>`;
  const brN=md.R>=2?md.bronze.length:0;
  return `<div class="podium${mini?' mini':''}">
    <div class="pcol p2"><div class="who">${pw(md.silver,mini)}</div><div class="step"><b>2</b><span>เหรียญเงิน</span></div></div>
    <div class="pcol p1"><div class="who">${pw(md.gold,mini)}</div><div class="step"><b>1</b><span>เหรียญทอง</span></div></div>
    <div class="pcol p3"><div class="who">${brN?md.bronze.map(v=>pw(v,mini)).join(''):'<div class="pw no">ไม่มี</div>'}</div><div class="step"><b>3</b><span>เหรียญทองแดง</span></div></div>
  </div>`;
}
function renderSummary(){
  const L=sortedClasses(),sel=$('#sm-sel');
  sel.innerHTML=L.length?`<option value="__all" ${smAll?'selected':''}>ทุกรุ่น (แสดงทั้งหมด)</option>`+L.map(([id,c])=>`<option value="${esc(id)}" ${!smAll&&id===cur?'selected':''}>${esc(c.name)}</option>`).join(''):'<option>ยังไม่มีรุ่น</option>';sel.disabled=!L.length;
  const c=S.classes[cur];
  if(!c)$('#sm-pod').innerHTML='<div class="empty">ยังไม่มีรุ่นการแข่งขัน</div>';
  else if(smAll)$('#sm-pod').innerHTML=`<div class="pgrid">${L.map(([id,c])=>`<div class="pbox"><b class="kan">${esc(c.name)}</b>${podiumHtml(c,true)}<p class="hint" style="text-align:center;margin:4px 0 0">${statusOf(c)[0]}</p></div>`).join('')}</div>`;
  else $('#sm-pod').innerHTML=podiumHtml(c)+`<p class="hint" style="text-align:center">${esc(c.name)} · ${statusOf(c)[0]}${c.upd?' · อัปเดต '+fmt(c.upd):''}</p>`;
  const row=(k,v)=>`<div class="mr">${medalIco(k,20)}${v?logo(v.s,24)+`<span>${esc(main(v))}${sub(v)?` <small>${esc(sub(v))}</small>`:''}</span>`:'<span class="no">รอผล</span>'}</div>`;
  $('#sm-list').innerHTML=L.length?L.map(([id,c])=>{const m=medalsOf(c),[st,cl]=statusOf(c);
    return `<button class="ccard ${id===cur&&!smAll?'on':''}" data-c="${esc(id)}"><div class="hd"><b>${esc(c.name)}</b><span class="stt ${cl}">${st}</span></div>${m?row('g',m.gold)+row('s',m.silver)+m.bronze.map(v=>row('b',v)).join(''):''}</button>`}).join(''):'<div class="empty">ยังไม่มีรุ่น</div>';
  const T={},ent=new Set();
  L.forEach(([,c])=>(c.entries||[]).forEach(e=>{if(S.schools[e.s])ent.add(e.s)}));
  (ent.size?[...ent]:Object.keys(S.schools)).forEach(sid=>T[sid]={g:0,s:0,b:0,w:0,n:0});
  L.forEach(([,c])=>{(c.entries||[]).forEach(e=>{if(T[e.s])T[e.s].n++});
    const m=medalsOf(c);if(!m)return;
    const add=(v,k)=>{if(v&&T[v.s])T[v.s][k]++};add(m.gold,'g');add(m.silver,'s');m.bronze.forEach(v=>add(v,'b'));
    m.rounds.flat().forEach(M=>{if(!M.bye&&!M.auto&&M.ws!==null&&M.w&&T[M.w.s])T[M.w.s].w++})});
  const pt=t=>t.g*3+t.s*2+t.b;
  const key=t=>smSort==='point'?[pt(t),t.g,t.s,t.b,t.w]:[t.g,t.s,t.b,pt(t),t.w];
  const cmp=(x,y)=>{const a=key(x),b=key(y);for(let i=0;i<a.length;i++)if(a[i]!==b[i])return b[i]-a[i];return 0};
  const rows=Object.entries(T).sort((a,b)=>cmp(a[1],b[1])||sname(a[0]).localeCompare(sname(b[0]),'th'));
  let rk=0;rows.forEach(([,t],i)=>{t.rk=i&&!cmp(t,rows[i-1][1])?rows[i-1][1].rk:i+1});
  document.querySelectorAll('[data-sort]').forEach(b=>{b.classList.toggle('on',b.dataset.sort===smSort);b.setAttribute('aria-pressed',b.dataset.sort===smSort)});
  const nz=n=>n?`<span class="cnt">${n}</span>`:'<span class="z">0</span>';
  $('#sm-tally').innerHTML=rows.length?`<table class="tally tdesk"><thead><tr><th>อันดับ</th><th class="sc">โรงเรียน (แตะเพื่อดูผลรายรุ่น)</th><th>ลงแข่ง</th><th>${gloveIco(18)} ชนะ</th><th>${medalIco('g',18)} ทอง</th><th>${medalIco('s',18)} เงิน</th><th>${medalIco('b',18)} ทองแดง</th><th>คะแนน</th></tr></thead><tbody>${rows.map(([sid,t])=>`<tr class="${t.rk===1&&(t.g+t.s+t.b)?'top1':''}"><td class="rk">${t.rk}</td><td class="sc"><button class="slink" data-school="${esc(sid)}">${logo(sid,30)}<span>${esc(sname(sid))}</span></button></td><td>${t.n} รุ่น</td><td>${nz(t.w)}</td><td>${nz(t.g)}</td><td>${nz(t.s)}</td><td>${nz(t.b)}</td><td class="t">${pt(t)}</td></tr>`).join('')}</tbody></table><div class="tmob">${rows.map(([sid,t])=>`<button class="mrow ${t.rk===1&&(t.g+t.s+t.b)?'top1':''}" data-school="${esc(sid)}"><span class="mrk">${t.rk}</span>${logo(sid,40)}<span class="mnm"><b>${esc(sname(sid))}</b><small>ลงแข่ง ${t.n} รุ่น · ชนะ ${t.w} ไฟต์</small><span class="mmd"><i class="g">ทอง ${t.g}</i><i class="s">เงิน ${t.s}</i><i class="b">ทองแดง ${t.b}</i></span></span><span class="mpt"><b>${pt(t)}</b><small>คะแนน</small></span></button>`).join('')}</div>`:'<div class="empty">ยังไม่มีโรงเรียน</div>';
  renderSchool();
}


function schoolResults(sid){
  const out=[];
  sortedClasses().forEach(([cid,c])=>{
    const e=(c.entries||[]).find(x=>x.s===sid);
    const inSlots=(c.slots||[]).some(v=>v&&v.s===sid);
    if(!e&&!inSlots)return;
    const n=e?e.n:((c.slots||[]).find(v=>v&&v.s===sid)||{}).n||'';
    let k='nd',label='ยังไม่จับสาย',ord=6;
    const rounds=derive(c);
    if(rounds.length&&!inSlots){k='nd';label='ยังไม่ได้อยู่ในสาย';ord=6}
    else if(rounds.length&&rounds[0].some(M=>M.hid)){k='nd';label='กำลังเปิดสาย';ord=5}
    else if(rounds.length){
      const md=medalsOf(c);
      if(md.gold&&md.gold.s===sid){k='g';ord=0}
      else if(md.silver&&md.silver.s===sid){k='s';ord=1}
      else if(md.bronze.some(v=>v&&v.s===sid)){k='b';ord=2}
      else{
        let last=null;rounds.forEach(rd=>rd.forEach(M=>{if((M.a&&M.a.s===sid)||(M.b&&M.b.s===sid))last=M}));
        if(last&&last.ws===null){k='live';label='ยังแข่งอยู่ · '+roundName(rounds[last.r].length);ord=3}
        else if(last){k='out';label='ไม่ได้เหรียญ · ตกรอบ'+roundName(rounds[last.r].length).replace(/^รอบ/,'');ord=4}
      }
      if(MC[k])label=MC[k][2];
    }
    out.push({cid,c,n,k,label,ord});
  });
  return out.sort((a,b)=>a.ord-b.ord||(a.c.order||0)-(b.c.order||0));
}
function renderSchool(){
  const el=$('#sd');if(!smSchool||!S.schools[smSchool]){el.hidden=true;el.innerHTML='';document.body.style.overflow='';return}
  const sid=smSchool,R=schoolResults(sid),cnt=k=>R.filter(r=>r.k===k).length;
  el.hidden=false;document.body.style.overflow='hidden';
  el.innerHTML=`<div class="sd-in" role="dialog" aria-modal="true" aria-label="ผลของ ${esc(sname(sid))}">
    <div class="sd-top">${logo(sid,72)}<div class="sd-h"><h2>${esc(sname(sid))}</h2><div class="sd-m"><span>${medalIco('g',22)}${cnt('g')}</span><span>${medalIco('s',22)}${cnt('s')}</span><span>${medalIco('b',22)}${cnt('b')}</span><span class="hint" style="margin:0">ลงแข่ง ${R.length} รุ่น</span></div></div><button class="sd-x" id="sd-close" aria-label="ปิด">✕</button></div>
    ${R.length?`<div class="sd-grid">${R.map(r=>`<div class="rbox k-${r.k}"><div class="rb-c">${esc(r.c.name)}</div><div class="rb-a">${MC[r.k]?medalIco(r.k,44):noIco(r.k==='live'?'live':'no',36)}<b>${esc(r.label)}</b></div><div class="rb-p">${logo(sid,28)}<div><b>${esc(r.n||'ไม่ระบุชื่อนักกีฬา')}</b><span>${esc(sname(sid))}</span></div></div></div>`).join('')}</div>`:'<div class="empty">โรงเรียนนี้ยังไม่ได้ลงแข่งรุ่นใด</div>'}
    <div class="sd-foot"><button class="btn big" id="sd-close2">ปิด</button></div>
  </div>`;
}

function backupJSON(){return JSON.stringify({app:'korat-boxing',version:1,at:Date.now(),schools:S.schools,classes:S.classes,videos:S.videos||{},schedule:S.sched||null,order:S.order||null})}
const REALCODES={"เยาวชนชาย รุ่น 45 กก. (เกิด พ.ศ. 2551–2555)":{"sl":["เด็กชายพงษ์ณพัสร์ พรมโชติ","นายคัมภีร์ พูนดี"],"code":{"0-0":"237"}},"เยาวชนชาย รุ่น 48 กก. (เกิด พ.ศ. 2551–2555)":{"sl":["นายปริเยศ เสือใหญ่","นายธนภัทร บุญยัง"],"code":{"0-0":"238"}},"เยาวชนชาย รุ่น 51 กก. (เกิด พ.ศ. 2551–2555)":{"sl":["นายภูผา แต้มพิมาย",null,null,"นายศุภกิตติ์ เกตุใหม่",null,"นายเจษฎา ชาญสูงเนิน","นายเทพทัต เที่ยงธรรม","นายกิตติทัต แฟนพิมาย","ญาณวุฒิ น้ำค้าง",null,"นายณภัทร เรืองโชติ",null,"นายภูวิศศรณ์ วรัตน์ธนชัย",null,"นายโภควินทร์ แก้วขาว","นายธนวัฒน์ ดีกระโทก"],"code":{"0-3":"201","0-7":"202","1-0":"221","1-1":"222","1-2":"223","1-3":"224","2-0":"225","2-1":"226","3-0":"239"}},"เยาวชนชาย รุ่น 54 กก. (เกิด พ.ศ. 2551–2555)":{"sl":["นายตรีภพ กรรณหมื่นไวย์","นายพัชรพล ชูชี","นายเมธา ปิ่นใจ","นายปิยะพงษ์ รักจันดา","นายธนากร โหรัมย์","นายณัฐชนน มุมทอง","นายธวัชชัย เนินกลาง","นายนราวิชญ์ พิวขุนทด"],"code":{"0-0":"203","0-1":"204","0-2":"205","0-3":"206","1-0":"227","1-1":"228","2-0":"240"}},"เยาวชนชาย รุ่น 57 กก. (เกิด พ.ศ. 2551–2555)":{"sl":[null,"นายนราวิชญ์ สินใหม่","นายปฏิภาณ ปรีเปรม","นายธนชิต เที่ยงกระโทก",null,"นายพิทวัส ราชวงษ์","นายรุ่งเรือง คำดี","นายอภิโชค หาญชาติ"],"code":{"0-1":"207","0-3":"208","1-0":"229","1-1":"230","2-0":"241"}},"เยาวชนชาย รุ่น 60 กก. (เกิด พ.ศ. 2551–2555)":{"sl":["นายทักดนัย ทมกระโทก","นายรัชชานนท์ เรียมทา","นายกันตพงศ์ บุตรวงษ์","นายอภิวัฒน์ น้ำห้วย","นายรัฐธรรมนูญ นรินทร์นอก","นายนาธาร กิ่งพะเนาว์","นายศุภกร คำสงค์","นายชินพงศ์ สู่กระโทก"],"code":{"0-0":"209","0-1":"210","0-2":"211","0-3":"212","1-0":"231","1-1":"232","2-0":"242"}},"เยาวชนชาย รุ่น 63 กก. (เกิด พ.ศ. 2551–2555)":{"sl":["นายกิตติภัทร์ พิมโสภา",null,"นายอัครวินท์ ปินะโต","นายเจษฎา ทองขลิบ","นายชินดนัย คุณเวียง","นายอิทธิกร ธงสันเทียะ","นายวีรชน จำนงนอก","นายศิวกร พิมพ์เงิน"],"code":{"0-1":"213","0-2":"214","0-3":"215","1-0":"233","1-1":"234","2-0":"243"}},"เยาวชนชาย รุ่น 67 กก. (เกิด พ.ศ. 2551–2555)":{"sl":["นายรุงโรจน์ คำดี","นายบุญพิทักษ์ ปานแสง","เด็กชายชนินทร เฮมกลาง","นายธิติกร แสงศรี"],"code":{"0-0":"216","0-1":"217","1-0":"244"}},"เยาวชนชาย รุ่น 70 กก. (เกิด พ.ศ. 2551–2555)":{"sl":["เด็กชายณัฐธนากร ผ่อนกลาง",null,"วุฒิภัทร คนชาญ","นายภูจดิษฐ์ นานอก","นายจิรพงศ์ บำรุงกลาง","นายเจมส์ โกมุท คลิฟฟอร์ด","นายจิราธิวัฒน์ ตะเคียนเกลี้ยง","นายอนันดา กิ่งพะเนาว์"],"code":{"0-1":"218","0-2":"219","0-3":"220","1-0":"235","1-1":"236","2-0":"245"}},"เยาวชนหญิง รุ่น 50 กก. (เกิด พ.ศ. 2551–2555)":{"sl":["นางสาวณัฐณิชา กุดาสี","นางสาวกฤติยาภรณ์ มูลกระโทก"],"code":{"0-0":"304"}},"เยาวชนหญิง รุ่น 52 กก. (เกิด พ.ศ. 2551–2555)":{"sl":[null,"นางสาวสุภัสชา เดชอุดม","นางสาวกัญญาณัฐ วิไธสง","นางสาวยุภาพร ลุนไธสง"],"code":{"0-1":"301","1-0":"305"}},"เยาวชนหญิง รุ่น 54 กก. (เกิด พ.ศ. 2551–2555)":{"sl":["นางสาวแก้มสุพารัด","นางสาวกนกวรรณ กกกระโทก","นางสาวทิพย์ญดา พึ่งสมศักดิ์","นางสาวฉัตรปวีณ์ ธีระนุพงษ์"],"code":{"0-0":"302","0-1":"303","1-0":"306"}},"ยุวชนชาย รุ่น 40 กก. (เกิด พ.ศ. 2554–2557)":{"sl":["เด็กชายธนกฤต มีศรี",null,"เด็กชายวชิราวุธ สำลีพันธ์","เด็กชายณัฐวัตร แนมขุนทด"],"code":{"0-1":"13","1-0":"30"}},"ยุวชนชาย รุ่น 42 กก. (เกิด พ.ศ. 2554–2557)":{"sl":["เด็กชายณัฐวุฒิ ปักกาโร","เด็กชายธนกฤต มัฆวิน","เด็กชายธนโชติ กำลังสัน","เด็กชายจตุพร ปกาสปสุต"],"code":{"0-0":"14","0-1":"15","1-0":"31"}},"ยุวชนชาย รุ่น 46 กก. (เกิด พ.ศ. 2554–2557)":{"sl":["เด็กชายรัฐธรรมนูญ ค้าขาย","นายอนุชา ไพเราะ","เด็กชายภานุภัทร จันจุลา","เด็กชายกฤษณะ วรกุล"],"code":{"0-0":"16","0-1":"17","1-0":"32"}},"ยุวชนชาย รุ่น 48 กก. (เกิด พ.ศ. 2554–2557)":{"sl":["เด็กชายณัฐวุฒิ เอียดใหญ่","อินทัช วงษ์ประยูร","เด็กชายดลภัทร แก่นตา","เด็กชายณฬาธิพัทธ์ วศินพาณิชย์"],"code":{"0-0":"18","0-1":"19","1-0":"33"}},"ยุวชนชาย รุ่น 51 กก. (เกิด พ.ศ. 2554–2557)":{"sl":[null,"เด็กชายชิณเทพ แก้วเจ็ก",null,"เด็กชายณัฐพงษ์ สีกา",null,"นายธนพล สุขจันทึก","เด็กชายพิชญุตม์ วังสินธุ์","เด็กชายภูริภัสร์ วิชาชาติ"],"code":{"0-3":"2","1-0":"20","1-1":"21","2-0":"34"}},"ยุวชนชาย รุ่น 54 กก. (เกิด พ.ศ. 2554–2557)":{"sl":["นายณัฐพล บรรเทาทุกข์",null,"เด็กชายฉัตรบดินธร์ สุดขำ","เด็กชายกมลชาติ ทับทิมกลาง","นายนารเมธ วิเศษฤทธิ์",null,"นายณัฐวุฒิ เหลาดี","เด็กชายณัฐวุฒิ บุญสินธฺิ์"],"code":{"0-1":"3","0-3":"4","1-0":"22","1-1":"23","2-0":"35"}},"ยุวชนชาย รุ่น 57 กก. (เกิด พ.ศ. 2554–2557)":{"sl":[null,"เกิดมงคล มาสีดา","เด็กชายรัชชานนท์ กิ่งพุดซา","เด็กชายกิตติคุณ ขลุ่ยกระโทก","นายศุวิจักขณ์ ศรีนะลา","นายธนากร ขอบใจกลาง","นายอัญญาภูมิ พิมพ์แพง","นายแสน นิ่มนวล"],"code":{"0-1":"5","0-2":"6","0-3":"7","1-0":"24","1-1":"25","2-0":"36"}},"ยุวชนชาย รุ่น 60 กก. (เกิด พ.ศ. 2554–2557)":{"sl":["ภาณุวิชญ์ กล้าหาญ",null,null,"นายธนาภัทร อุตสาหสุข","เด็กชายธีรภัทร หลำจันทึก",null,null,"เด็กชายพัชระพล ดาวเรือง",null,"เด็กชายชยางกูร ประเสริฐถาวร","นายเเสน นิ่มนวล",null,null,"นายมังกร สุระสังข์","เด็กชายไกรกิตติ ทองศรีมะดัน","เด็กชายปฏิพล โหมดแจ่ม"],"code":{"0-7":"1","1-0":"8","1-1":"9","1-2":"10","1-3":"11","2-0":"26","2-1":"27","3-0":"37"}},"ยุวชนชาย รุ่น 64 กก. (เกิด พ.ศ. 2554–2557)":{"sl":[null,"นายภานุชา คำทองพะเนา",null,"วัฒชพล กันทาสี","เด็กชายธนากร ลุนทะวงศ์",null,"เด็กชายทินณพัฒน์ เรืองกระโทก","นายนราวิชญ์ ชาญนอก"],"code":{"0-3":"12","1-0":"28","1-1":"29","2-0":"38"}},"ยุวชนหญิง รุ่น 40 กก. (เกิด พ.ศ. 2554–2557)":{"sl":[null,"เด็กหญิงศิรินชญา วศินพาณิชย์","เด็กหญิงอรอุมา แบงกระโทก","เด็กหญิงนันท์ณภัทร เผ็ดกระโทก"],"code":{"0-1":"101","1-0":"105"}},"ยุวชนหญิง รุ่น 42 กก. (เกิด พ.ศ. 2554–2557)":{"sl":["เด็กหญิงชาริณี ไกยพันธุ์","ด.ญ.นัทนภัส ถ่ายสูงเนิน"],"code":{"0-0":"106"}},"ยุวชนหญิง รุ่น 44 กก. (เกิด พ.ศ. 2554–2557)":{"sl":["เด็กหญิงอภิสรา ถินกระโทก","เด็กหญิงศรัณรัตน์ อุตสังข์"],"code":{"0-0":"107"}},"ยุวชนหญิง รุ่น 46 กก. (เกิด พ.ศ. 2554–2557)":{"sl":["เด็กหญิงธีวรา ทองปรุง","เด็กหญิงศศิวิมล ด่านกระโทก"],"code":{"0-0":"108"}},"ยุวชนหญิง รุ่น 48 กก. (เกิด พ.ศ. 2554–2557)":{"sl":[null,"นางสาวธัชกร หนูกระโทก","เด็กหญิงรัตนประภา ราชวงศ์รัมย์","เด็กชายพรชนก ตระกูลศรี"],"code":{"0-1":"102","1-0":"109"}},"ยุวชนหญิง รุ่น 51 กก. (เกิด พ.ศ. 2554–2557)":{"sl":["เด็กหญิงชญานิศ ดงกระโทก",null,"นางสาวสุทัตตา ชัยปัญญา","เด็กหญิงศิรินภา ศรีนาม"],"code":{"0-1":"103","1-0":"110"}},"ยุวชนหญิง รุ่น 54 กก. (เกิด พ.ศ. 2554–2557)":{"sl":["เด็กหญิงศิรินภา แสงเหล็ก",null,"เด็กหญิงพรนภัส เกยโนนสูง","เด็กหญิงธัญญลักณ์ พร้าวไธสง"],"code":{"0-1":"104","1-0":"111"}},"ยุวชนหญิง รุ่น 57 กก. (เกิด พ.ศ. 2554–2557)":{"sl":["พัชรินทร์ ปราบพาล","เด็กหญิงกัญญาพัชร สุมะหิงพันธ์"],"code":{"0-0":"112"}}};
function applyCodes(){let ok=0,bad=[];const by={};const fx=x=>nrm(x).replace('เยวชน','เยาวชน');Object.entries(REALCODES).forEach(([k,v])=>by[fx(k)]=v);
  Object.entries(S.classes).forEach(([id,c])=>{const v=by[fx(c.name)];if(!v)return;
    const sl=(c.slots||[]).map(x=>x?nrm(x.n):null),ex=v.sl.map(x=>x?nrm(x):null);
    if(sl.length!==ex.length||sl.some((x,i)=>x!==ex[i])){bad.push(c.name);return}
    c.code=v.code;put('classes/'+id,c);ok++});
  render();toast(`ใส่เลขคู่แล้ว ${ok} รุ่น`+(bad.length?` · ข้าม ${bad.length} รุ่น (สายไม่ตรงไฟล์): ${bad.join(', ')}`:''))}
const REALDRAW="{\"app\":\"korat-boxing\",\"version\":1,\"at\":0,\"schools\":{\"s01\":{\"name\":\"ชุมพวงศึกษา\",\"logo\":\"\"},\"s02\":{\"name\":\"พิมายดำรงวิทยาคม\",\"logo\":\"\"},\"s03\":{\"name\":\"หนองบุญมากประสงค์วิทยา\",\"logo\":\"\"},\"s04\":{\"name\":\"ปากช่อง\",\"logo\":\"\"},\"s05\":{\"name\":\"บุญวัฒนา 2\",\"logo\":\"\"},\"s06\":{\"name\":\"ขามทะเลสอวิทยา\",\"logo\":\"\"},\"s07\":{\"name\":\"โนนสูงศรีธานี\",\"logo\":\"\"},\"s08\":{\"name\":\"นิคมพิมายศึกษา\",\"logo\":\"\"},\"s09\":{\"name\":\"เมืองคง\",\"logo\":\"\"},\"s10\":{\"name\":\"ท่าช้างราษฏร์บำรุง\",\"logo\":\"\"},\"s11\":{\"name\":\"โชคชัยสามัคคี\",\"logo\":\"\"},\"s12\":{\"name\":\"สีดาวิทยา\",\"logo\":\"\"},\"s13\":{\"name\":\"มัธยมด่านขุนทด\",\"logo\":\"\"},\"s14\":{\"name\":\"หนองบุญมากพิทยาคม\",\"logo\":\"\"},\"s15\":{\"name\":\"ธารปราสาทเพชรวิทยา\",\"logo\":\"\"},\"s16\":{\"name\":\"ปักธงชัยประชานิรมิต\",\"logo\":\"\"},\"s17\":{\"name\":\"ภู่วิทยา\",\"logo\":\"\"},\"s18\":{\"name\":\"ศรีสุขวิทยา\",\"logo\":\"\"},\"s19\":{\"name\":\"ห้วยแถลงพิทยาคม\",\"logo\":\"\"},\"s20\":{\"name\":\"เสิงสาง\",\"logo\":\"\"},\"s21\":{\"name\":\"ลำทะเมนไชยพิทยาคม\",\"logo\":\"\"},\"s22\":{\"name\":\"มัธยมวชิราลงกรณวราราม\",\"logo\":\"\"},\"s23\":{\"name\":\"พิมายวิทยา\",\"logo\":\"\"},\"s24\":{\"name\":\"จักราชวิทยา\",\"logo\":\"\"},\"s25\":{\"name\":\"เกล็ดลิ้นวิทยา\",\"logo\":\"\"},\"s26\":{\"name\":\"โนนสมบูรณ์วิทยา\",\"logo\":\"\"}},\"classes\":{\"c01\":{\"name\":\"เยาวชนชาย รุ่น 45 กก. (เกิด พ.ศ. 2551–2555)\",\"order\":1,\"entries\":[{\"s\":\"s01\",\"n\":\"เด็กชายพงษ์ณพัสร์ พรมโชติ\"},{\"s\":\"s02\",\"n\":\"นายคัมภีร์ พูนดี\"}],\"slots\":[{\"s\":\"s01\",\"n\":\"เด็กชายพงษ์ณพัสร์ พรมโชติ\"},{\"s\":\"s02\",\"n\":\"นายคัมภีร์ พูนดี\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"237\"}},\"c02\":{\"name\":\"เยาวชนชาย รุ่น 48 กก. (เกิด พ.ศ. 2551–2555)\",\"order\":2,\"entries\":[{\"s\":\"s03\",\"n\":\"นายปริเยศ เสือใหญ่\"},{\"s\":\"s04\",\"n\":\"นายธนภัทร บุญยัง\"}],\"slots\":[{\"s\":\"s03\",\"n\":\"นายปริเยศ เสือใหญ่\"},{\"s\":\"s04\",\"n\":\"นายธนภัทร บุญยัง\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"238\"}},\"c03\":{\"name\":\"เยาวชนชาย รุ่น 51 กก. (เกิด พ.ศ. 2551–2555)\",\"order\":3,\"entries\":[{\"s\":\"s02\",\"n\":\"นายภูผา แต้มพิมาย\"},{\"s\":\"s05\",\"n\":\"นายศุภกิตติ์ เกตุใหม่\"},{\"s\":\"s06\",\"n\":\"นายเจษฎา ชาญสูงเนิน\"},{\"s\":\"s07\",\"n\":\"นายเทพทัต เที่ยงธรรม\"},{\"s\":\"s08\",\"n\":\"นายกิตติทัต แฟนพิมาย\"},{\"s\":\"s04\",\"n\":\"ญาณวุฒิ น้ำค้าง\"},{\"s\":\"s09\",\"n\":\"นายณภัทร เรืองโชติ\"},{\"s\":\"s10\",\"n\":\"นายภูวิศศรณ์ วรัตน์ธนชัย\"},{\"s\":\"s01\",\"n\":\"นายโภควินทร์ แก้วขาว\"},{\"s\":\"s03\",\"n\":\"นายธนวัฒน์ ดีกระโทก\"}],\"slots\":[{\"s\":\"s02\",\"n\":\"นายภูผา แต้มพิมาย\"},null,null,{\"s\":\"s05\",\"n\":\"นายศุภกิตติ์ เกตุใหม่\"},null,{\"s\":\"s06\",\"n\":\"นายเจษฎา ชาญสูงเนิน\"},{\"s\":\"s07\",\"n\":\"นายเทพทัต เที่ยงธรรม\"},{\"s\":\"s08\",\"n\":\"นายกิตติทัต แฟนพิมาย\"},{\"s\":\"s04\",\"n\":\"ญาณวุฒิ น้ำค้าง\"},null,{\"s\":\"s09\",\"n\":\"นายณภัทร เรืองโชติ\"},null,{\"s\":\"s10\",\"n\":\"นายภูวิศศรณ์ วรัตน์ธนชัย\"},null,{\"s\":\"s01\",\"n\":\"นายโภควินทร์ แก้วขาว\"},{\"s\":\"s03\",\"n\":\"นายธนวัฒน์ ดีกระโทก\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-3\":\"201\",\"0-7\":\"202\",\"1-0\":\"221\",\"1-1\":\"222\",\"1-2\":\"223\",\"1-3\":\"224\",\"2-0\":\"225\",\"2-1\":\"226\",\"3-0\":\"239\"}},\"c04\":{\"name\":\"เยาวชนชาย รุ่น 54 กก. (เกิด พ.ศ. 2551–2555)\",\"order\":4,\"entries\":[{\"s\":\"s11\",\"n\":\"นายตรีภพ กรรณหมื่นไวย์\"},{\"s\":\"s03\",\"n\":\"นายพัชรพล ชูชี\"},{\"s\":\"s02\",\"n\":\"นายเมธา ปิ่นใจ\"},{\"s\":\"s12\",\"n\":\"นายปิยะพงษ์ รักจันดา\"},{\"s\":\"s04\",\"n\":\"นายธนากร โหรัมย์\"},{\"s\":\"s06\",\"n\":\"นายณัฐชนน มุมทอง\"},{\"s\":\"s05\",\"n\":\"นายธวัชชัย เนินกลาง\"},{\"s\":\"s13\",\"n\":\"นายนราวิชญ์ พิวขุนทด\"}],\"slots\":[{\"s\":\"s11\",\"n\":\"นายตรีภพ กรรณหมื่นไวย์\"},{\"s\":\"s03\",\"n\":\"นายพัชรพล ชูชี\"},{\"s\":\"s02\",\"n\":\"นายเมธา ปิ่นใจ\"},{\"s\":\"s12\",\"n\":\"นายปิยะพงษ์ รักจันดา\"},{\"s\":\"s04\",\"n\":\"นายธนากร โหรัมย์\"},{\"s\":\"s06\",\"n\":\"นายณัฐชนน มุมทอง\"},{\"s\":\"s05\",\"n\":\"นายธวัชชัย เนินกลาง\"},{\"s\":\"s13\",\"n\":\"นายนราวิชญ์ พิวขุนทด\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"203\",\"0-1\":\"204\",\"0-2\":\"205\",\"0-3\":\"206\",\"1-0\":\"227\",\"1-1\":\"228\",\"2-0\":\"240\"}},\"c05\":{\"name\":\"เยาวชนชาย รุ่น 57 กก. (เกิด พ.ศ. 2551–2555)\",\"order\":5,\"entries\":[{\"s\":\"s03\",\"n\":\"นายนราวิชญ์ สินใหม่\"},{\"s\":\"s04\",\"n\":\"นายปฏิภาณ ปรีเปรม\"},{\"s\":\"s11\",\"n\":\"นายธนชิต เที่ยงกระโทก\"},{\"s\":\"s13\",\"n\":\"นายพิทวัส ราชวงษ์\"},{\"s\":\"s10\",\"n\":\"นายรุ่งเรือง คำดี\"},{\"s\":\"s01\",\"n\":\"นายอภิโชค หาญชาติ\"}],\"slots\":[null,{\"s\":\"s03\",\"n\":\"นายนราวิชญ์ สินใหม่\"},{\"s\":\"s04\",\"n\":\"นายปฏิภาณ ปรีเปรม\"},{\"s\":\"s11\",\"n\":\"นายธนชิต เที่ยงกระโทก\"},null,{\"s\":\"s13\",\"n\":\"นายพิทวัส ราชวงษ์\"},{\"s\":\"s10\",\"n\":\"นายรุ่งเรือง คำดี\"},{\"s\":\"s01\",\"n\":\"นายอภิโชค หาญชาติ\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-1\":\"207\",\"0-3\":\"208\",\"1-0\":\"229\",\"1-1\":\"230\",\"2-0\":\"241\"}},\"c06\":{\"name\":\"เยาวชนชาย รุ่น 60 กก. (เกิด พ.ศ. 2551–2555)\",\"order\":6,\"entries\":[{\"s\":\"s03\",\"n\":\"นายทักดนัย ทมกระโทก\"},{\"s\":\"s08\",\"n\":\"นายรัชชานนท์ เรียมทา\"},{\"s\":\"s04\",\"n\":\"นายกันตพงศ์ บุตรวงษ์\"},{\"s\":\"s02\",\"n\":\"นายอภิวัฒน์ น้ำห้วย\"},{\"s\":\"s09\",\"n\":\"นายรัฐธรรมนูญ นรินทร์นอก\"},{\"s\":\"s14\",\"n\":\"นายนาธาร กิ่งพะเนาว์\"},{\"s\":\"s10\",\"n\":\"นายศุภกร คำสงค์\"},{\"s\":\"s07\",\"n\":\"นายชินพงศ์ สู่กระโทก\"}],\"slots\":[{\"s\":\"s03\",\"n\":\"นายทักดนัย ทมกระโทก\"},{\"s\":\"s08\",\"n\":\"นายรัชชานนท์ เรียมทา\"},{\"s\":\"s04\",\"n\":\"นายกันตพงศ์ บุตรวงษ์\"},{\"s\":\"s02\",\"n\":\"นายอภิวัฒน์ น้ำห้วย\"},{\"s\":\"s09\",\"n\":\"นายรัฐธรรมนูญ นรินทร์นอก\"},{\"s\":\"s14\",\"n\":\"นายนาธาร กิ่งพะเนาว์\"},{\"s\":\"s10\",\"n\":\"นายศุภกร คำสงค์\"},{\"s\":\"s07\",\"n\":\"นายชินพงศ์ สู่กระโทก\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"209\",\"0-1\":\"210\",\"0-2\":\"211\",\"0-3\":\"212\",\"1-0\":\"231\",\"1-1\":\"232\",\"2-0\":\"242\"}},\"c07\":{\"name\":\"เยาวชนชาย รุ่น 63 กก. (เกิด พ.ศ. 2551–2555)\",\"order\":7,\"entries\":[{\"s\":\"s03\",\"n\":\"นายกิตติภัทร์ พิมโสภา\"},{\"s\":\"s15\",\"n\":\"นายอัครวินท์ ปินะโต\"},{\"s\":\"s16\",\"n\":\"นายเจษฎา ทองขลิบ\"},{\"s\":\"s04\",\"n\":\"นายชินดนัย คุณเวียง\"},{\"s\":\"s13\",\"n\":\"นายอิทธิกร ธงสันเทียะ\"},{\"s\":\"s17\",\"n\":\"นายวีรชน จำนงนอก\"},{\"s\":\"s01\",\"n\":\"นายศิวกร พิมพ์เงิน\"}],\"slots\":[{\"s\":\"s03\",\"n\":\"นายกิตติภัทร์ พิมโสภา\"},null,{\"s\":\"s15\",\"n\":\"นายอัครวินท์ ปินะโต\"},{\"s\":\"s16\",\"n\":\"นายเจษฎา ทองขลิบ\"},{\"s\":\"s04\",\"n\":\"นายชินดนัย คุณเวียง\"},{\"s\":\"s13\",\"n\":\"นายอิทธิกร ธงสันเทียะ\"},{\"s\":\"s17\",\"n\":\"นายวีรชน จำนงนอก\"},{\"s\":\"s01\",\"n\":\"นายศิวกร พิมพ์เงิน\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-1\":\"213\",\"0-2\":\"214\",\"0-3\":\"215\",\"1-0\":\"233\",\"1-1\":\"234\",\"2-0\":\"243\"}},\"c08\":{\"name\":\"เยาวชนชาย รุ่น 67 กก. (เกิด พ.ศ. 2551–2555)\",\"order\":8,\"entries\":[{\"s\":\"s10\",\"n\":\"นายรุงโรจน์ คำดี\"},{\"s\":\"s04\",\"n\":\"นายบุญพิทักษ์ ปานแสง\"},{\"s\":\"s18\",\"n\":\"เด็กชายชนินทร เฮมกลาง\"},{\"s\":\"s15\",\"n\":\"นายธิติกร แสงศรี\"}],\"slots\":[{\"s\":\"s10\",\"n\":\"นายรุงโรจน์ คำดี\"},{\"s\":\"s04\",\"n\":\"นายบุญพิทักษ์ ปานแสง\"},{\"s\":\"s18\",\"n\":\"เด็กชายชนินทร เฮมกลาง\"},{\"s\":\"s15\",\"n\":\"นายธิติกร แสงศรี\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"216\",\"0-1\":\"217\",\"1-0\":\"244\"}},\"c09\":{\"name\":\"เยาวชนชาย รุ่น 70 กก. (เกิด พ.ศ. 2551–2555)\",\"order\":9,\"entries\":[{\"s\":\"s18\",\"n\":\"เด็กชายณัฐธนากร ผ่อนกลาง\"},{\"s\":\"s12\",\"n\":\"วุฒิภัทร คนชาญ\"},{\"s\":\"s04\",\"n\":\"นายภูจดิษฐ์ นานอก\"},{\"s\":\"s09\",\"n\":\"นายจิรพงศ์ บำรุงกลาง\"},{\"s\":\"s15\",\"n\":\"นายเจมส์ โกมุท คลิฟฟอร์ด\"},{\"s\":\"s01\",\"n\":\"นายจิราธิวัฒน์ ตะเคียนเกลี้ยง\"},{\"s\":\"s03\",\"n\":\"นายอนันดา กิ่งพะเนาว์\"}],\"slots\":[{\"s\":\"s18\",\"n\":\"เด็กชายณัฐธนากร ผ่อนกลาง\"},null,{\"s\":\"s12\",\"n\":\"วุฒิภัทร คนชาญ\"},{\"s\":\"s04\",\"n\":\"นายภูจดิษฐ์ นานอก\"},{\"s\":\"s09\",\"n\":\"นายจิรพงศ์ บำรุงกลาง\"},{\"s\":\"s15\",\"n\":\"นายเจมส์ โกมุท คลิฟฟอร์ด\"},{\"s\":\"s01\",\"n\":\"นายจิราธิวัฒน์ ตะเคียนเกลี้ยง\"},{\"s\":\"s03\",\"n\":\"นายอนันดา กิ่งพะเนาว์\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-1\":\"218\",\"0-2\":\"219\",\"0-3\":\"220\",\"1-0\":\"235\",\"1-1\":\"236\",\"2-0\":\"245\"}},\"c10\":{\"name\":\"เยาวชนหญิง รุ่น 50 กก. (เกิด พ.ศ. 2551–2555)\",\"order\":10,\"entries\":[{\"s\":\"s19\",\"n\":\"นางสาวณัฐณิชา กุดาสี\"},{\"s\":\"s03\",\"n\":\"นางสาวกฤติยาภรณ์ มูลกระโทก\"}],\"slots\":[{\"s\":\"s19\",\"n\":\"นางสาวณัฐณิชา กุดาสี\"},{\"s\":\"s03\",\"n\":\"นางสาวกฤติยาภรณ์ มูลกระโทก\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"304\"}},\"c11\":{\"name\":\"เยาวชนหญิง รุ่น 52 กก. (เกิด พ.ศ. 2551–2555)\",\"order\":11,\"entries\":[{\"s\":\"s03\",\"n\":\"นางสาวสุภัสชา เดชอุดม\"},{\"s\":\"s08\",\"n\":\"นางสาวกัญญาณัฐ วิไธสง\"},{\"s\":\"s01\",\"n\":\"นางสาวยุภาพร ลุนไธสง\"}],\"slots\":[null,{\"s\":\"s03\",\"n\":\"นางสาวสุภัสชา เดชอุดม\"},{\"s\":\"s08\",\"n\":\"นางสาวกัญญาณัฐ วิไธสง\"},{\"s\":\"s01\",\"n\":\"นางสาวยุภาพร ลุนไธสง\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-1\":\"301\",\"1-0\":\"305\"}},\"c12\":{\"name\":\"เยาวชนหญิง รุ่น 54 กก. (เกิด พ.ศ. 2551–2555)\",\"order\":12,\"entries\":[{\"s\":\"s20\",\"n\":\"นางสาวแก้มสุพารัด\"},{\"s\":\"s03\",\"n\":\"นางสาวกนกวรรณ กกกระโทก\"},{\"s\":\"s01\",\"n\":\"นางสาวทิพย์ญดา พึ่งสมศักดิ์\"},{\"s\":\"s08\",\"n\":\"นางสาวฉัตรปวีณ์ ธีระนุพงษ์\"}],\"slots\":[{\"s\":\"s20\",\"n\":\"นางสาวแก้มสุพารัด\"},{\"s\":\"s03\",\"n\":\"นางสาวกนกวรรณ กกกระโทก\"},{\"s\":\"s01\",\"n\":\"นางสาวทิพย์ญดา พึ่งสมศักดิ์\"},{\"s\":\"s08\",\"n\":\"นางสาวฉัตรปวีณ์ ธีระนุพงษ์\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"302\",\"0-1\":\"303\",\"1-0\":\"306\"}},\"c13\":{\"name\":\"ยุวชนชาย รุ่น 40 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":13,\"entries\":[{\"s\":\"s04\",\"n\":\"เด็กชายธนกฤต มีศรี\"},{\"s\":\"s01\",\"n\":\"เด็กชายวชิราวุธ สำลีพันธ์\"},{\"s\":\"s11\",\"n\":\"เด็กชายณัฐวัตร แนมขุนทด\"}],\"slots\":[{\"s\":\"s04\",\"n\":\"เด็กชายธนกฤต มีศรี\"},null,{\"s\":\"s01\",\"n\":\"เด็กชายวชิราวุธ สำลีพันธ์\"},{\"s\":\"s11\",\"n\":\"เด็กชายณัฐวัตร แนมขุนทด\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-1\":\"13\",\"1-0\":\"30\"}},\"c14\":{\"name\":\"ยุวชนชาย รุ่น 42 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":14,\"entries\":[{\"s\":\"s01\",\"n\":\"เด็กชายณัฐวุฒิ ปักกาโร\"},{\"s\":\"s21\",\"n\":\"เด็กชายธนกฤต มัฆวิน\"},{\"s\":\"s22\",\"n\":\"เด็กชายธนโชติ กำลังสัน\"},{\"s\":\"s11\",\"n\":\"เด็กชายจตุพร ปกาสปสุต\"}],\"slots\":[{\"s\":\"s01\",\"n\":\"เด็กชายณัฐวุฒิ ปักกาโร\"},{\"s\":\"s21\",\"n\":\"เด็กชายธนกฤต มัฆวิน\"},{\"s\":\"s22\",\"n\":\"เด็กชายธนโชติ กำลังสัน\"},{\"s\":\"s11\",\"n\":\"เด็กชายจตุพร ปกาสปสุต\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"14\",\"0-1\":\"15\",\"1-0\":\"31\"}},\"c15\":{\"name\":\"ยุวชนชาย รุ่น 46 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":15,\"entries\":[{\"s\":\"s23\",\"n\":\"เด็กชายรัฐธรรมนูญ ค้าขาย\"},{\"s\":\"s04\",\"n\":\"นายอนุชา ไพเราะ\"},{\"s\":\"s01\",\"n\":\"เด็กชายภานุภัทร จันจุลา\"},{\"s\":\"s03\",\"n\":\"เด็กชายกฤษณะ วรกุล\"}],\"slots\":[{\"s\":\"s23\",\"n\":\"เด็กชายรัฐธรรมนูญ ค้าขาย\"},{\"s\":\"s04\",\"n\":\"นายอนุชา ไพเราะ\"},{\"s\":\"s01\",\"n\":\"เด็กชายภานุภัทร จันจุลา\"},{\"s\":\"s03\",\"n\":\"เด็กชายกฤษณะ วรกุล\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"16\",\"0-1\":\"17\",\"1-0\":\"32\"}},\"c16\":{\"name\":\"ยุวชนชาย รุ่น 48 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":16,\"entries\":[{\"s\":\"s03\",\"n\":\"เด็กชายณัฐวุฒิ เอียดใหญ่\"},{\"s\":\"s04\",\"n\":\"อินทัช วงษ์ประยูร\"},{\"s\":\"s19\",\"n\":\"เด็กชายดลภัทร แก่นตา\"},{\"s\":\"s01\",\"n\":\"เด็กชายณฬาธิพัทธ์ วศินพาณิชย์\"}],\"slots\":[{\"s\":\"s03\",\"n\":\"เด็กชายณัฐวุฒิ เอียดใหญ่\"},{\"s\":\"s04\",\"n\":\"อินทัช วงษ์ประยูร\"},{\"s\":\"s19\",\"n\":\"เด็กชายดลภัทร แก่นตา\"},{\"s\":\"s01\",\"n\":\"เด็กชายณฬาธิพัทธ์ วศินพาณิชย์\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"18\",\"0-1\":\"19\",\"1-0\":\"33\"}},\"c17\":{\"name\":\"ยุวชนชาย รุ่น 51 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":17,\"entries\":[{\"s\":\"s01\",\"n\":\"เด็กชายชิณเทพ แก้วเจ็ก\"},{\"s\":\"s23\",\"n\":\"เด็กชายณัฐพงษ์ สีกา\"},{\"s\":\"s10\",\"n\":\"นายธนพล สุขจันทึก\"},{\"s\":\"s04\",\"n\":\"เด็กชายพิชญุตม์ วังสินธุ์\"},{\"s\":\"s03\",\"n\":\"เด็กชายภูริภัสร์ วิชาชาติ\"}],\"slots\":[null,{\"s\":\"s01\",\"n\":\"เด็กชายชิณเทพ แก้วเจ็ก\"},null,{\"s\":\"s23\",\"n\":\"เด็กชายณัฐพงษ์ สีกา\"},null,{\"s\":\"s10\",\"n\":\"นายธนพล สุขจันทึก\"},{\"s\":\"s04\",\"n\":\"เด็กชายพิชญุตม์ วังสินธุ์\"},{\"s\":\"s03\",\"n\":\"เด็กชายภูริภัสร์ วิชาชาติ\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-3\":\"2\",\"1-0\":\"20\",\"1-1\":\"21\",\"2-0\":\"34\"}},\"c18\":{\"name\":\"ยุวชนชาย รุ่น 54 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":18,\"entries\":[{\"s\":\"s03\",\"n\":\"นายณัฐพล บรรเทาทุกข์\"},{\"s\":\"s01\",\"n\":\"เด็กชายฉัตรบดินธร์ สุดขำ\"},{\"s\":\"s24\",\"n\":\"เด็กชายกมลชาติ ทับทิมกลาง\"},{\"s\":\"s04\",\"n\":\"นายนารเมธ วิเศษฤทธิ์\"},{\"s\":\"s10\",\"n\":\"นายณัฐวุฒิ เหลาดี\"},{\"s\":\"s25\",\"n\":\"เด็กชายณัฐวุฒิ บุญสินธฺิ์\"}],\"slots\":[{\"s\":\"s03\",\"n\":\"นายณัฐพล บรรเทาทุกข์\"},null,{\"s\":\"s01\",\"n\":\"เด็กชายฉัตรบดินธร์ สุดขำ\"},{\"s\":\"s24\",\"n\":\"เด็กชายกมลชาติ ทับทิมกลาง\"},{\"s\":\"s04\",\"n\":\"นายนารเมธ วิเศษฤทธิ์\"},null,{\"s\":\"s10\",\"n\":\"นายณัฐวุฒิ เหลาดี\"},{\"s\":\"s25\",\"n\":\"เด็กชายณัฐวุฒิ บุญสินธฺิ์\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-1\":\"3\",\"0-3\":\"4\",\"1-0\":\"22\",\"1-1\":\"23\",\"2-0\":\"35\"}},\"c19\":{\"name\":\"ยุวชนชาย รุ่น 57 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":19,\"entries\":[{\"s\":\"s12\",\"n\":\"เกิดมงคล มาสีดา\"},{\"s\":\"s03\",\"n\":\"เด็กชายรัชชานนท์ กิ่งพุดซา\"},{\"s\":\"s11\",\"n\":\"เด็กชายกิตติคุณ ขลุ่ยกระโทก\"},{\"s\":\"s04\",\"n\":\"นายศุวิจักขณ์ ศรีนะลา\"},{\"s\":\"s09\",\"n\":\"นายธนากร ขอบใจกลาง\"},{\"s\":\"s10\",\"n\":\"นายอัญญาภูมิ พิมพ์แพง\"},{\"s\":\"s26\",\"n\":\"นายแสน นิ่มนวล\"}],\"slots\":[null,{\"s\":\"s12\",\"n\":\"เกิดมงคล มาสีดา\"},{\"s\":\"s03\",\"n\":\"เด็กชายรัชชานนท์ กิ่งพุดซา\"},{\"s\":\"s11\",\"n\":\"เด็กชายกิตติคุณ ขลุ่ยกระโทก\"},{\"s\":\"s04\",\"n\":\"นายศุวิจักขณ์ ศรีนะลา\"},{\"s\":\"s09\",\"n\":\"นายธนากร ขอบใจกลาง\"},{\"s\":\"s10\",\"n\":\"นายอัญญาภูมิ พิมพ์แพง\"},{\"s\":\"s26\",\"n\":\"นายแสน นิ่มนวล\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-1\":\"5\",\"0-2\":\"6\",\"0-3\":\"7\",\"1-0\":\"24\",\"1-1\":\"25\",\"2-0\":\"36\"}},\"c20\":{\"name\":\"ยุวชนชาย รุ่น 60 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":20,\"entries\":[{\"s\":\"s12\",\"n\":\"ภาณุวิชญ์ กล้าหาญ\"},{\"s\":\"s04\",\"n\":\"นายธนาภัทร อุตสาหสุข\"},{\"s\":\"s25\",\"n\":\"เด็กชายธีรภัทร หลำจันทึก\"},{\"s\":\"s01\",\"n\":\"เด็กชายพัชระพล ดาวเรือง\"},{\"s\":\"s09\",\"n\":\"เด็กชายชยางกูร ประเสริฐถาวร\"},{\"s\":\"s26\",\"n\":\"นายเเสน นิ่มนวล\"},{\"s\":\"s10\",\"n\":\"นายมังกร สุระสังข์\"},{\"s\":\"s15\",\"n\":\"เด็กชายไกรกิตติ ทองศรีมะดัน\"},{\"s\":\"s03\",\"n\":\"เด็กชายปฏิพล โหมดแจ่ม\"}],\"slots\":[{\"s\":\"s12\",\"n\":\"ภาณุวิชญ์ กล้าหาญ\"},null,null,{\"s\":\"s04\",\"n\":\"นายธนาภัทร อุตสาหสุข\"},{\"s\":\"s25\",\"n\":\"เด็กชายธีรภัทร หลำจันทึก\"},null,null,{\"s\":\"s01\",\"n\":\"เด็กชายพัชระพล ดาวเรือง\"},null,{\"s\":\"s09\",\"n\":\"เด็กชายชยางกูร ประเสริฐถาวร\"},{\"s\":\"s26\",\"n\":\"นายเเสน นิ่มนวล\"},null,null,{\"s\":\"s10\",\"n\":\"นายมังกร สุระสังข์\"},{\"s\":\"s15\",\"n\":\"เด็กชายไกรกิตติ ทองศรีมะดัน\"},{\"s\":\"s03\",\"n\":\"เด็กชายปฏิพล โหมดแจ่ม\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-7\":\"1\",\"1-0\":\"8\",\"1-1\":\"9\",\"1-2\":\"10\",\"1-3\":\"11\",\"2-0\":\"26\",\"2-1\":\"27\",\"3-0\":\"37\"}},\"c21\":{\"name\":\"ยุวชนชาย รุ่น 64 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":21,\"entries\":[{\"s\":\"s10\",\"n\":\"นายภานุชา คำทองพะเนา\"},{\"s\":\"s12\",\"n\":\"วัฒชพล กันทาสี\"},{\"s\":\"s01\",\"n\":\"เด็กชายธนากร ลุนทะวงศ์\"},{\"s\":\"s03\",\"n\":\"เด็กชายทินณพัฒน์ เรืองกระโทก\"},{\"s\":\"s04\",\"n\":\"นายนราวิชญ์ ชาญนอก\"}],\"slots\":[null,{\"s\":\"s10\",\"n\":\"นายภานุชา คำทองพะเนา\"},null,{\"s\":\"s12\",\"n\":\"วัฒชพล กันทาสี\"},{\"s\":\"s01\",\"n\":\"เด็กชายธนากร ลุนทะวงศ์\"},null,{\"s\":\"s03\",\"n\":\"เด็กชายทินณพัฒน์ เรืองกระโทก\"},{\"s\":\"s04\",\"n\":\"นายนราวิชญ์ ชาญนอก\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-3\":\"12\",\"1-0\":\"28\",\"1-1\":\"29\",\"2-0\":\"38\"}},\"c22\":{\"name\":\"ยุวชนหญิง รุ่น 40 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":22,\"entries\":[{\"s\":\"s01\",\"n\":\"เด็กหญิงศิรินชญา วศินพาณิชย์\"},{\"s\":\"s03\",\"n\":\"เด็กหญิงอรอุมา แบงกระโทก\"},{\"s\":\"s11\",\"n\":\"เด็กหญิงนันท์ณภัทร เผ็ดกระโทก\"}],\"slots\":[null,{\"s\":\"s01\",\"n\":\"เด็กหญิงศิรินชญา วศินพาณิชย์\"},{\"s\":\"s03\",\"n\":\"เด็กหญิงอรอุมา แบงกระโทก\"},{\"s\":\"s11\",\"n\":\"เด็กหญิงนันท์ณภัทร เผ็ดกระโทก\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-1\":\"101\",\"1-0\":\"105\"}},\"c23\":{\"name\":\"ยุวชนหญิง รุ่น 42 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":23,\"entries\":[{\"s\":\"s10\",\"n\":\"เด็กหญิงชาริณี ไกยพันธุ์\"},{\"s\":\"s23\",\"n\":\"ด.ญ.นัทนภัส ถ่ายสูงเนิน\"}],\"slots\":[{\"s\":\"s10\",\"n\":\"เด็กหญิงชาริณี ไกยพันธุ์\"},{\"s\":\"s23\",\"n\":\"ด.ญ.นัทนภัส ถ่ายสูงเนิน\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"106\"}},\"c24\":{\"name\":\"ยุวชนหญิง รุ่น 44 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":24,\"entries\":[{\"s\":\"s03\",\"n\":\"เด็กหญิงอภิสรา ถินกระโทก\"},{\"s\":\"s19\",\"n\":\"เด็กหญิงศรัณรัตน์ อุตสังข์\"}],\"slots\":[{\"s\":\"s03\",\"n\":\"เด็กหญิงอภิสรา ถินกระโทก\"},{\"s\":\"s19\",\"n\":\"เด็กหญิงศรัณรัตน์ อุตสังข์\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"107\"}},\"c25\":{\"name\":\"ยุวชนหญิง รุ่น 46 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":25,\"entries\":[{\"s\":\"s07\",\"n\":\"เด็กหญิงธีวรา ทองปรุง\"},{\"s\":\"s24\",\"n\":\"เด็กหญิงศศิวิมล ด่านกระโทก\"}],\"slots\":[{\"s\":\"s07\",\"n\":\"เด็กหญิงธีวรา ทองปรุง\"},{\"s\":\"s24\",\"n\":\"เด็กหญิงศศิวิมล ด่านกระโทก\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"108\"}},\"c26\":{\"name\":\"ยุวชนหญิง รุ่น 48 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":26,\"entries\":[{\"s\":\"s03\",\"n\":\"นางสาวธัชกร หนูกระโทก\"},{\"s\":\"s24\",\"n\":\"เด็กหญิงรัตนประภา ราชวงศ์รัมย์\"},{\"s\":\"s01\",\"n\":\"เด็กชายพรชนก ตระกูลศรี\"}],\"slots\":[null,{\"s\":\"s03\",\"n\":\"นางสาวธัชกร หนูกระโทก\"},{\"s\":\"s24\",\"n\":\"เด็กหญิงรัตนประภา ราชวงศ์รัมย์\"},{\"s\":\"s01\",\"n\":\"เด็กชายพรชนก ตระกูลศรี\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-1\":\"102\",\"1-0\":\"109\"}},\"c27\":{\"name\":\"ยุวชนหญิง รุ่น 51 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":27,\"entries\":[{\"s\":\"s03\",\"n\":\"เด็กหญิงชญานิศ ดงกระโทก\"},{\"s\":\"s13\",\"n\":\"นางสาวสุทัตตา ชัยปัญญา\"},{\"s\":\"s05\",\"n\":\"เด็กหญิงศิรินภา ศรีนาม\"}],\"slots\":[{\"s\":\"s03\",\"n\":\"เด็กหญิงชญานิศ ดงกระโทก\"},null,{\"s\":\"s13\",\"n\":\"นางสาวสุทัตตา ชัยปัญญา\"},{\"s\":\"s05\",\"n\":\"เด็กหญิงศิรินภา ศรีนาม\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-1\":\"103\",\"1-0\":\"110\"}},\"c28\":{\"name\":\"ยุวชนหญิง รุ่น 54 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":28,\"entries\":[{\"s\":\"s23\",\"n\":\"เด็กหญิงศิรินภา แสงเหล็ก\"},{\"s\":\"s03\",\"n\":\"เด็กหญิงพรนภัส เกยโนนสูง\"},{\"s\":\"s01\",\"n\":\"เด็กหญิงธัญญลักณ์ พร้าวไธสง\"}],\"slots\":[{\"s\":\"s23\",\"n\":\"เด็กหญิงศิรินภา แสงเหล็ก\"},null,{\"s\":\"s03\",\"n\":\"เด็กหญิงพรนภัส เกยโนนสูง\"},{\"s\":\"s01\",\"n\":\"เด็กหญิงธัญญลักณ์ พร้าวไธสง\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-1\":\"104\",\"1-0\":\"111\"}},\"c29\":{\"name\":\"ยุวชนหญิง รุ่น 57 กก. (เกิด พ.ศ. 2554–2557)\",\"order\":29,\"entries\":[{\"s\":\"s25\",\"n\":\"พัชรินทร์ ปราบพาล\"},{\"s\":\"s03\",\"n\":\"เด็กหญิงกัญญาพัชร สุมะหิงพันธ์\"}],\"slots\":[{\"s\":\"s25\",\"n\":\"พัชรินทร์ ปราบพาล\"},{\"s\":\"s03\",\"n\":\"เด็กหญิงกัญญาพัชร สุมะหิงพันธ์\"}],\"win\":{},\"how\":{},\"sep\":true,\"code\":{\"0-0\":\"112\"}}},\"videos\":{}}";
function importBackup(txt){
  let d;try{d=JSON.parse(txt)}catch(e){toast('ข้อมูลไม่ใช่ JSON ที่ถูกต้อง');return}
  if(!d||typeof d!=='object'||typeof d.schools!=='object'||typeof d.classes!=='object'){toast('ไม่พบข้อมูลโรงเรียนหรือรุ่นในข้อมูลสำรอง');return}
  const ok=k=>/^[A-Za-z0-9_.~:@+-]{1,100}$/.test(k);let ns=0,nc=0,nsNew=0,ncNew=0;const map={};
  Object.entries(d.schools).forEach(([id,v])=>{if(!ok(id)||!v||typeof v.name!=='string')return;
    const ex=findSchool(v.name),logoIn=typeof v.logo==='string'?v.logo:'';
    if(ex){map[id]=ex;if(logoIn&&logoIn!==S.schools[ex].logo){S.schools[ex].logo=logoIn;put('schools/'+ex,S.schools[ex])}}
    else{const nid=S.schools[id]?'s'+uid():id;map[id]=nid;S.schools[nid]={name:v.name,logo:logoIn};put('schools/'+nid,S.schools[nid]);nsNew++}ns++});
  const rm=x=>x&&typeof x==='object'?{...x,s:map[x.s]||x.s}:x;
  Object.entries(d.classes).forEach(([id,v])=>{if(!ok(id)||!v||typeof v.name!=='string')return;
    const c=JSON.parse(JSON.stringify(v));c.entries=(c.entries||[]).map(rm);c.slots=(c.slots||[]).map(rm);
    if(c.slots.length&&!c.drawnFrom)c.drawnFrom=entKey(c);
    const ex=Object.keys(S.classes).find(k=>nrm(S.classes[k].name)===nrm(c.name)),cid=ex||(S.classes[id]?'c'+uid():id);if(!ex)ncNew++;
    S.classes[cid]=c;put('classes/'+cid,c);nc++});
  if(d.videos&&typeof d.videos==='object')Object.entries(d.videos).forEach(([id,v])=>{if(ok(id)&&v&&fbOk(v.url)){S.videos[id]={date:String(v.date||''),title:String(v.title||''),url:v.url,live:!!v.live,order:+v.order||0};put('videos/'+id,S.videos[id])}});
  if(d.schedule&&Array.isArray(d.schedule.days)&&Array.isArray(d.schedule.cats)){S.sched=JSON.parse(JSON.stringify(d.schedule));put('schedule/main',S.sched)}
  if(d.order&&typeof d.order==='object'){S.order=JSON.parse(JSON.stringify(d.order));put('schedule/order',S.order)}
  lastCls=null;render();toast(`นำเข้าแล้ว: โรงเรียน ${ns} แห่ง (ใหม่ ${nsNew}) · ${nc} รุ่น (ใหม่ ${ncNew} · แทนที่ ${nc-ncNew})`);
}

const fbOk=u=>/^https:\/\/(www\.|web\.|m\.)?(facebook\.com|fb\.watch)\//i.test(u||'');
const thDate=d=>{try{return new Date(d+'T00:00:00').toLocaleDateString('th-TH',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}catch(e){return d}};
const sortedVids=()=>Object.entries(S.videos||{}).sort((a,b)=>String(b[1].date).localeCompare(String(a[1].date))||(b[1].order||0)-(a[1].order||0));
let lvSel=null;
function renderLive(){
  const L=sortedVids();
  if(!L.length){$('#lv-player').innerHTML='<div class="player"><div class="ph">ยังไม่มีการถ่ายทอดสด</div></div>';$('#lv-list').innerHTML='<div class="empty">ยังไม่มีคลิป</div>';return}
  if(!lvSel||!S.videos[lvSel]){const lv=L.find(([,v])=>v.live);lvSel=(lv||L[0])[0]}
  const v=S.videos[lvSel],ok=fbOk(v.url);
  const embed=window.EMBED_OK&&ok;
  const cur=$('#lv-player').dataset.v;
  if(cur!==lvSel+'|'+v.url+'|'+(embed?1:0)){
    $('#lv-player').dataset.v=lvSel+'|'+v.url+'|'+(embed?1:0);
    $('#lv-player').innerHTML=`<div class="player">${embed?`<iframe src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(v.url)}&show_text=false" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen title="${esc(v.title||'วิดีโอ')}"></iframe>`:`<div class="ph"><span>ดูวิดีโอบน Facebook</span>${ok?`<a class="btn pri big" href="${esc(v.url)}" target="_blank" rel="noopener">เปิดวิดีโอใน Facebook</a>`:''}</div>`}</div><div class="lvhead" id="lv-head"></div>`;
  }
  $('#lv-head').innerHTML=`${v.live?'<span class="livebadge">LIVE</span>':'<span class="rebadge">ย้อนหลัง</span>'}<h2>${esc(v.title||'ถ่ายทอดสด')}</h2><span class="hint" style="margin:0;width:100%">${esc(thDate(v.date))}${ok?` · <a href="${esc(v.url)}" target="_blank" rel="noopener" style="color:var(--org)">เปิดใน Facebook</a>`:''}</span>`;
  let h='',last='';
  L.forEach(([id,x])=>{if(x.date!==last){if(last)h+='</div>';h+=`<p class="vday">${esc(thDate(x.date))}</p><div class="vlist">`;last=x.date}
    h+=`<button class="vitem ${id===lvSel?'on':''}" data-vid="${esc(id)}"><b>${esc(x.title||'ไม่มีชื่อ')}</b>${x.live?'<span class="livebadge">LIVE</span>':'<span class="rebadge">ย้อนหลัง</span>'}</button>`});
  $('#lv-list').innerHTML=h+'</div>';
}
function renderVidAdmin(){
  const el=$('#vd-list');if(!el)return;const d=$('#vd-date');if(!d.value){const t=new Date();d.value=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}
  const L=sortedVids();
  el.innerHTML=L.length?L.map(([id,v])=>`<li><div class="t"><b>${v.live?'<span class="livebadge">LIVE</span> ':''}${esc(v.title||'ไม่มีชื่อ')}</b><span>${esc(thDate(v.date))} · ${esc(v.url)}</span></div><div class="row"><button class="btn sm" data-vlive="${esc(id)}">${v.live?'จบ Live (เป็นคลิปย้อนหลัง)':'ตั้งเป็นกำลัง Live'}</button><button class="btn sm warn" data-vdel="${esc(id)}">ลบ</button></div></li>`).join(''):'<li class="hint" style="border:0">ยังไม่มีลิงก์</li>';
}

let enCls='__all',enQ='';
function entryStatus(c,sid){
  const rounds=derive(c);
  if(!rounds.length)return{k:'nd',t:'ยังไม่จับสาย'};
  if(rounds[0].some(M=>M.hid))return{k:'nd',t:'รอเปิดสาย'};
  const md=medalsOf(c);
  if(md.gold&&md.gold.s===sid)return{k:'g',t:'เหรียญทอง'};
  if(md.silver&&md.silver.s===sid)return{k:'s',t:'เหรียญเงิน'};
  if(md.bronze.some(v=>v&&v.s===sid))return{k:'b',t:'เหรียญทองแดง'};
  let last=null;rounds.forEach(rd=>rd.forEach(M=>{if((M.a&&M.a.s===sid)||(M.b&&M.b.s===sid))last=M}));
  if(!last)return{k:'nd',t:'-'};
  if(last.ws===null)return{k:'live',t:'แข่งอยู่ · '+roundName(rounds[last.r].length)};
  return{k:'out',t:'ตกรอบ'+roundName(rounds[last.r].length).replace(/^รอบ/,'')};
}
function hl(txt){const e=esc(txt);if(!enQ.trim())return e;const q=esc(enQ.trim()).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return e.replace(new RegExp(q,'gi'),m=>'<mark>'+m+'</mark>')}
function renderEntries(){
  const L=sortedClasses(),sel=$('#en-sel');
  if(enCls!=='__all'&&!S.classes[enCls])enCls='__all';
  sel.innerHTML=`<option value="__all">ทุกรุ่น</option>`+L.map(([id,c])=>`<option value="${esc(id)}" ${id===enCls?'selected':''}>${esc(c.name)}</option>`).join('');
  const qi=$('#en-q');if(document.activeElement!==qi)qi.value=enQ;
  const q=enQ.trim().toLowerCase();let total=0,shown=0;
  const cards=(enCls==='__all'?L:L.filter(([id])=>id===enCls)).map(([id,c])=>{
    const ents=(c.entries||[]).filter(e=>S.schools[e.s]);total+=ents.length;
    const list=ents.filter(e=>!q||sname(e.s).toLowerCase().includes(q)||String(e.n||'').toLowerCase().includes(q));
    if(q&&!list.length)return'';shown+=list.length;
    return `<div class="card encard"><h3>${esc(c.name)}</h3><p class="sub">${ents.length} โรงเรียน · ${statusOf(c)[0]}</p><ul class="enlist">${list.map((e,i)=>{const st=entryStatus(c,e.s);return `<li><span class="n">${i+1}</span>${logo(e.s,34)}<span class="ewho"><b>${hl(e.n||'ไม่ระบุชื่อนักกีฬา')}</b><span>${hl(sname(e.s))}</span></span><span class="est ${st.k}">${esc(st.t)}</span></li>`}).join('')}</ul></div>`}).join('');
  $('#en-body').innerHTML=cards||`<div class="card empty">${L.length?'ไม่พบชื่อที่ค้นหา':'ยังไม่มีรุ่นการแข่งขัน'}</div>`;
  $('#en-sum').textContent=L.length?(q?`พบ ${shown} รายชื่อ`:`ทั้งหมด ${L.length} รุ่น · ${total} รายชื่อ`):'';
}

const DEF_SCHED={period:'ระหว่างวันที่ 17–19 ธันวาคม 2569',venue:'โรงยิมมวยสากล (NPW Gym) โรงเรียนหนองบุญมากประสงค์วิทยา',days:[{date:'2026-12-17',note:''},{date:'2026-12-18',note:'ชิงชนะเลิศ รุ่นยุวชนหญิง และรุ่นเยาวชนหญิง'},{date:'2026-12-19',note:'ชิงชนะเลิศ รุ่นยุวชนชาย และรุ่นเยาวชนชาย'}],
  cats:[{name:'ยุวชนชาย',counts:[24,14,9]},{name:'ยุวชนหญิง',counts:[4,8,0]},{name:'เยาวชนชาย',counts:[20,6,9]},{name:'เยาวชนหญิง',counts:[3,3,0]}],
  notes:['รุ่นยุวชนหญิง และรุ่นเยาวชนหญิง ชิงชนะเลิศในวันที่ 18 ธันวาคม 2569','รุ่นยุวชนชาย และรุ่นเยาวชนชาย ชิงชนะเลิศในวันที่ 19 ธันวาคม 2569']};
let SD=null,SDdirty=false;
const schedData=()=>(S.sched&&Array.isArray(S.sched.days)&&S.sched.days.length)?S.sched:DEF_SCHED;
const ymdToday=()=>{const t=new Date();return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
const shortDate=d=>{try{return new Date(d+'T00:00:00').toLocaleDateString('th-TH',{day:'numeric',month:'short'})}catch(e){return d}};
const num=v=>Math.max(0,parseInt(v,10)||0);
function renderSchedule(){
  const d=schedData(),td=ymdToday(),nd=d.days.length;
  const per=d.period!==undefined?d.period:DEF_SCHED.period,ven=d.venue!==undefined?d.venue:DEF_SCHED.venue;
  $('#sc-venue').hidden=false;
  $('#sc-venue').innerHTML=(per?`<div><small>วันแข่งขัน</small><b>${esc(per)}</b></div>`:'')+(ven?`<div><small>สถานที่</small><b>${esc(ven)}</b></div>`:'')+(window.RULES_PDF?`<a class="btn rbtn" href="${esc(window.RULES_PDF)}" target="_blank" rel="noopener">📄 ระเบียบการแข่งขัน</a>`:`<button class="btn rbtn" id="sc-rules">📄 ระเบียบการแข่งขัน</button>`);
  const dayTot=d.days.map((_,i)=>d.cats.reduce((a,c)=>a+num((c.counts||[])[i]),0)),grand=dayTot.reduce((a,b)=>a+b,0);
  $('#sc-days').innerHTML=d.days.map((x,i)=>{const st=x.date===td?'today':x.date<td?'past':'';
    return `<div class="dcard ${st}">${st==='today'?'<span class="tag">วันนี้</span>':st==='past'?'<span class="tag">ผ่านไปแล้ว</span>':''}<span class="dn">วันที่ ${i+1} ของการแข่งขัน</span><span class="dd">${esc(thDate(x.date))}</span><span class="dt">${dayTot[i]}<small>คู่</small></span>${x.note?`<span class="dnote">${esc(x.note)}</span>`:''}</div>`}).join('');
  const cell=n=>n?n:'<span class="z">-</span>';
  $('#sc-table').innerHTML=`<table class="sch"><thead><tr><th>รุ่น</th>${d.days.map(x=>`<th class="${x.date===td?'today':''}">${esc(shortDate(x.date))}</th>`).join('')}<th>รวมคู่</th></tr></thead><tbody>${d.cats.map(c=>{const t=d.days.reduce((a,_,i)=>a+num((c.counts||[])[i]),0);return `<tr><td>${esc(c.name)}</td>${d.days.map((_,i)=>`<td>${cell(num((c.counts||[])[i]))}</td>`).join('')}<td class="tot">${t}</td></tr>`}).join('')}</tbody><tfoot><tr><td>รวมคู่</td>${dayTot.map(n=>`<td>${n}</td>`).join('')}<td class="tot">${grand}</td></tr></tfoot></table>`;
  $('#sc-notes').innerHTML=(d.notes||[]).filter(Boolean).map(n=>`<li>${esc(n)}</li>`).join('');
  renderScheduleOrder();
}
function renderSchedAdmin(){
  const box=$('#sc-ed');if(!box)return;
  if(box.contains(document.activeElement)||['sc-notes-in','sc-per','sc-ven'].includes(document.activeElement&&document.activeElement.id))return;
  if(!SD)SD=JSON.parse(JSON.stringify(schedData()));
  box.innerHTML=`<table class="sed"><thead><tr><th>รุ่น</th>${SD.days.map((x,i)=>`<th>วันที่ ${i+1}<input type="date" data-sdd="${i}" value="${esc(x.date)}" aria-label="วันที่ ${i+1}"><input type="text" data-sdn="${i}" value="${esc(x.note||'')}" placeholder="หมายเหตุ เช่น ชิงชนะเลิศ" aria-label="หมายเหตุวันที่ ${i+1}" style="margin-top:4px"></th>`).join('')}<th></th></tr></thead><tbody>${SD.cats.map((c,ci)=>`<tr><td><input type="text" data-scn="${ci}" value="${esc(c.name)}" aria-label="ชื่อรุ่น"></td>${SD.days.map((_,i)=>`<td><input type="number" min="0" inputmode="numeric" data-scc="${ci}-${i}" value="${num((c.counts||[])[i])||''}" aria-label="${esc(c.name)} วันที่ ${i+1}"></td>`).join('')}<td><button class="btn sm warn" data-scdel="${ci}" aria-label="ลบรุ่น ${esc(c.name)}">ลบ</button></td></tr>`).join('')}</tbody></table>`;
  $('#sc-notes-in').value=(SD.notes||[]).join('\n');
  if(SD.period===undefined)SD.period=DEF_SCHED.period;if(SD.venue===undefined)SD.venue=DEF_SCHED.venue;
  if(document.activeElement!==$('#sc-per'))$('#sc-per').value=SD.period;if(document.activeElement!==$('#sc-ven'))$('#sc-ven').value=SD.venue;
  $('#sc-st').textContent=SDdirty?'มีการแก้ไขที่ยังไม่บันทึก':(S.sched&&S.sched.upd?'บันทึกล่าสุด '+fmt(S.sched.upd):'ยังใช้ข้อมูลตามเอกสารกำหนดการ (ยังไม่เคยบันทึก)');
}
function sdTouch(){SDdirty=true;const st=$('#sc-st');if(st)st.textContent='มีการแก้ไขที่ยังไม่บันทึก'}

const ORD_CFG={start:'09:00',min:10,lf:'12:00',lt:'13:00'};
const ordCfg=()=>Object.assign({},ORD_CFG,(S.order&&S.order.cfg)||{});
const t2m=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
const m2t=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function catOf(name){const d=schedData(),n=nrm(name).replace(/^รุ่น\s*/,'');let best=-1,len=0;d.cats.forEach((c,i)=>{const cn=nrm(c.name).replace(/^รุ่น\s*/,'');if(cn&&n.includes(cn)&&cn.length>len){best=i;len=cn.length}});return best}
function boutAt(cid,k){const c=S.classes[cid];if(!c)return null;const rounds=derive(c);const[r,i]=k.split('-').map(Number);const M=rounds[r]&&rounds[r][i];return M&&!M.bye?{c,cid,M,rounds}:null}
function allBouts(){const out=[];sortedClasses().forEach(([cid,c])=>{const rounds=derive(c);if(!rounds.length||rounds[0].some(M=>M.hid))return;rounds.forEach(rd=>rd.forEach(M=>{if(!M.bye)out.push({c:cid,k:M.k})}))});return out}
const ORD_GROUPS=['ยุวชนหญิง','เยาวชนหญิง','ยุวชนชาย','ยุวชน (คู่ที่ต้องแข่งเกิน 3 รอบ)','เยาวชนชาย','เยาวชน (คู่ที่ต้องแข่งเกิน 3 รอบ)','รุ่นอื่นๆ'];
function blockOf(name,extra){const n=String(name).replace(/\s+/g,'');const age=n.includes('เยาวชน')?'J':n.includes('ยุวชน')?'Y':'';const sex=n.includes('หญิง')?'F':n.includes('ชาย')?'M':'';
  if(!age)return 6;if(extra)return age==='Y'?3:5;if(age==='Y')return sex==='F'?0:sex==='M'?2:3;return sex==='F'?1:sex==='M'?4:5}
function genOrder(){
  const d=schedData(),nd=d.days.length,days=d.days.map(x=>({date:x.date,items:[]}));
  sortedClasses().forEach(([cid,c])=>{
    const rounds=derive(c);if(!rounds.length||rounds[0].some(M=>M.hid))return;
    const ci=catOf(c.name);let fd=nd-1;
    if(ci>=0){const cnt=d.cats[ci].counts||[];for(let i=nd-1;i>=0;i--){if(num(cnt[i])>0){fd=i;break}}}
    const R=rounds.length,dayOf=r=>Math.max(0,fd-(R-1-r));
    const perDay={};rounds.forEach((rd,r)=>{perDay[dayOf(r)]=(perDay[dayOf(r)]||0)+1});
    rounds.forEach((rd,r)=>{const day=dayOf(r),extra=R>3&&perDay[day]>1;rd.forEach(M=>{if(!M.bye)days[day].items.push({c:cid,k:M.k,st:R-1-r,bl:blockOf(c.name,extra)})})});
  });
  const ord=Object.fromEntries(sortedClasses().map(([id],i)=>[id,i]));
  days.forEach(D=>{
    const out=[];
    [...new Set(D.items.map(x=>x.bl))].sort((a,b)=>a-b).forEach(bl=>{
      const items=D.items.filter(x=>x.bl===bl),byStage={};items.forEach(x=>{(byStage[x.st]=byStage[x.st]||[]).push(x)});
      Object.keys(byStage).map(Number).sort((a,b)=>b-a).forEach(st=>{
        const q={};byStage[st].forEach(x=>{(q[x.c]=q[x.c]||[]).push(x)});
        const cls=Object.keys(q).sort((a,b)=>ord[a]-ord[b]);let left=true;
        while(left){left=false;cls.forEach(cid=>{if(q[cid].length){out.push({c:cid,k:q[cid].shift().k,bl});left=true}})}
      });
    });
    D.items=out;
  });
  return{days};
}
function ordLayout(o){
  const cfg=ordCfg(),seq={};let n=0;
  const days=(o&&o.days||[]).map((D,di)=>{let t=t2m(cfg.start)||540;const lf=t2m(cfg.lf),lt=t2m(cfg.lt),mn=Math.max(1,num(cfg.min)||10);
    const items=(D.items||[]).map((x,ix)=>{if(lf!=null&&lt!=null&&t>=lf&&t<lt)t=lt;const it={...x,di,ix,time:m2t(t),n:++n,b:boutAt(x.c,x.k)};t+=mn;seq[x.c+'|'+x.k]=it;return it});
    return{date:D.date,items}});
  return{days,seq};
}
function srcInfo(L,it,side){if(!it.b)return null;const{M,rounds,cid}=it.b;if(M.r===0)return null;const src=rounds[M.r-1][2*M.i+side];if(!src||src.bye)return null;return L.seq[cid+'|'+src.k]||{missing:true}}
function sideHtml(L,it,side){const v=side?it.b.M.b:it.b.M.a;const M=it.b.M;
  if(v)return `<div class="oside c${side} ${M.ws===side?'win':''}">${logo(v.s,30)}<span><b>${esc(main(v))}${M.ws===side?' ✓':''}</b>${sub(v)?`<small>${esc(sub(v))}</small>`:''}</span></div>`;
  const s=srcInfo(L,it,side);return `<div class="oside c${side} tbd"><span><b>${s&&s.n?'ผู้ชนะคู่ลำดับ '+s.n:'รอผลคู่ก่อนหน้า'}</b></span></div>`}
function itemWarn(L,it){if(!it.b)return{lv:'err',t:'คู่นี้ไม่มีแล้ว (รุ่นถูกสุ่มใหม่หรือยกเลิก) กดจัดใหม่'};let w=null;
  [0,1].forEach(side=>{const s=srcInfo(L,it,side);if(!s)return;if(s.missing){w={lv:'err',t:'คู่ก่อนหน้ายังไม่อยู่ในลำดับ'};return}
    if(s.di>it.di||(s.di===it.di&&s.ix>it.ix)){w={lv:'err',t:'ต้องแข่งหลังคู่ลำดับ '+s.n};return}
    if(s.di===it.di&&it.ix-s.ix<4&&(!w||w.lv!=='err'))w={lv:'warn',t:'พักน้อย ห่างจากคู่ลำดับ '+s.n+' แค่ '+(it.ix-s.ix)+' คู่'}});return w}
function roundLabel(b){return b?roundName(b.rounds[b.M.r].length):''}
function renderOrder(){
  const cfg=ordCfg(),o=S.order||{},dr=o.draft,pub=o.pub;
  [['or-start','start'],['or-min','min'],['or-lf','lf'],['or-lt','lt']].forEach(([id,k])=>{const el=$('#'+id);if(document.activeElement!==el)el.value=cfg[k]});
  const same=dr&&pub&&JSON.stringify(dr.days)===JSON.stringify(pub.days);
  $('#or-stat').innerHTML=pub?(same?'<span class="ostat ok">อนุมัติและเผยแพร่แล้ว</span>':'<span class="ostat dr">มีร่างที่แก้หลังเผยแพร่ ยังไม่อนุมัติ</span>'):(dr?'<span class="ostat dr">ร่าง ยังไม่เผยแพร่</span>':'<span class="ostat">ยังไม่ได้จัดลำดับ</span>');
  $('#or-ok').disabled=!dr||same;$('#or-unpub').disabled=!pub;$('#or-clear').disabled=!dr;
  if(!dr){$('#or-body').innerHTML='<div class="card empty">กด "จัดลำดับอัตโนมัติ" เพื่อสร้างร่างลำดับการแข่งจากกำหนดการและสายที่จับแล้ว</div>';$('#or-msg').innerHTML='';return}
  const L=ordLayout(dr),inOrder=new Set(Object.keys(L.seq)),missing=allBouts().filter(x=>!inOrder.has(x.c+'|'+x.k)).length;
  const sd=schedData();
  $('#or-msg').innerHTML=missing?`<div class="warnbox">มีคู่ที่ยังไม่อยู่ในลำดับ ${missing} คู่ (เช่น รุ่นที่เพิ่งสุ่ม) กด "จัดลำดับอัตโนมัติ" เพื่อจัดใหม่</div>`:'';
  $('#or-body').innerHTML=L.days.map((D,di)=>{
    const cnt={};D.items.forEach(it=>{if(it.b){const ci=catOf(it.b.c.name);cnt[ci]=(cnt[ci]||0)+1}});
    const quota=sd.cats.map((c,ci)=>{const want=num((c.counts||[])[di]),got=cnt[ci]||0;return want||got?`<span class="${want!==got?'bad':''}">${esc(c.name)} ${got}/${want}</span>`:''}).join('')+(cnt[-1]?`<span>อื่นๆ ${cnt[-1]}</span>`:'');
    return `<div class="card oday"><h3>วันที่ ${di+1} · ${esc(thDate(D.date))} · ${D.items.length} คู่</h3><div class="oquota" title="จัดได้/ตามกำหนดการ">${quota}</div><div class="olist">${D.items.map((it,ii)=>{const w=itemWarn(L,it);const gh=it.bl!=null&&(ii===0||D.items[ii-1].bl!==it.bl)?`<div class="ogrp">${esc(ORD_GROUPS[it.bl]||'')}</div>`:'';
      return gh+`<div class="arow ${w?w.lv:''}"><div class="tm"><b>${it.time}</b><br><small class="hint">ลำดับ ${it.n}</small></div><div class="bd"><span class="cl">${it.b?esc(it.b.c.name)+' · '+roundLabel(it.b)+' · คู่ที่ '+it.b.M.no:'—'}</span>${it.b?`<span>${sideTxt(L,it,0)} <span class="vsx">พบ</span> ${sideTxt(L,it,1)}</span>`:''}${w?`<span class="w">⚠ ${esc(w.t)}</span>`:''}</div><div class="ctl"><button class="btn sm" data-omv="${di}-${it.ix}-up" aria-label="เลื่อนขึ้น" ${it.ix?'':'disabled'}>▲</button><button class="btn sm" data-omv="${di}-${it.ix}-dn" aria-label="เลื่อนลง" ${it.ix<D.items.length-1?'':'disabled'}>▼</button><select data-oday="${di}-${it.ix}" aria-label="ย้ายไปวัน">${L.days.map((x,j)=>`<option value="${j}" ${j===di?'selected':''}>วันที่ ${j+1}</option>`).join('')}</select></div></div>`}).join('')||'<p class="hint">ไม่มีคู่ในวันนี้</p>'}</div></div>`}).join('');
}
function sideTxt(L,it,side){const v=side?it.b.M.b:it.b.M.a;if(v)return esc(main(v))+(sub(v)?' ('+esc(sub(v))+')':'');const s=srcInfo(L,it,side);return '<span class="hint" style="margin:0">'+(s&&s.n?'ผู้ชนะลำดับ '+s.n:'รอผล')+'</span>'}
function saveOrder(){S.order=S.order||{};put('schedule/order',S.order);render()}
let scDay=null;
function renderScheduleOrder(){
  const wrap=$('#sc-ordwrap'),pub=S.order&&S.order.pub;wrap.hidden=!pub;if(!pub)return;
  const L=ordLayout(pub),td=ymdToday();
  if(scDay==null||!L.days[scDay]){const i=L.days.findIndex(D=>D.date===td);scDay=i>=0?i:0}
  $('#sc-day').innerHTML=L.days.map((D,i)=>`<option value="${i}" ${i===scDay?'selected':''}>วันที่ ${i+1} · ${esc(shortDate(D.date))} (${D.items.length} คู่)</option>`).join('');
  const D=L.days[scDay];
  $('#sc-ord').innerHTML=D&&D.items.length?`<div class="olist">${D.items.filter(it=>it.b).map((it,ii,arr)=>(it.bl!=null&&(ii===0||arr[ii-1].bl!==it.bl)?`<div class="ogrp">${esc(ORD_GROUPS[it.bl]||'')}</div>`:'')+`<div class="orow ${it.b.M.ws!==null?'done':''}"><div class="tm"><b>${it.time}</b><small>ลำดับ ${it.n}</small></div><div class="bd"><span class="cl">${esc(it.b.c.name)} <span>· ${roundLabel(it.b)} · คู่ที่ ${it.b.M.no}${it.b.M.ws!==null?' · จบแล้ว':''}</span></span><div class="vs3">${sideHtml(L,it,0)}<span class="vsx">พบ</span>${sideHtml(L,it,1)}</div></div></div>`).join('')}</div>`:'<div class="empty">ไม่มีคู่แข่งในวันนี้</div>';
}

let rulesOpen=false;
function showRules(){rulesOpen=true;const el=$('#sd');el.hidden=false;document.body.style.overflow='hidden';
  el.innerHTML=`<div class="sd-in" role="dialog" aria-modal="true" aria-label="ระเบียบการแข่งขัน"><div class="sd-top"><div class="sd-h"><h2>ระเบียบการแข่งขันกีฬามวยสากลสมัครเล่น</h2><span class="hint" style="margin:0">6 หน้า · เลื่อนลงเพื่ออ่าน</span></div><button class="sd-x" id="sd-close" aria-label="ปิด">✕</button></div><div class="rpages">${[1,2,3,4,5,6].map(i=>`<img src="rules/p${i}.webp" alt="ระเบียบการแข่งขัน หน้า ${i}" loading="lazy" width="1190" height="1540">`).join('')}</div><div class="sd-foot"><button class="btn big" id="sd-close2">ปิด</button></div></div>`;
  const b=$('#sd-close');if(b)b.focus()}
function closeRules(){rulesOpen=false;const el=$('#sd');el.hidden=true;el.innerHTML='';document.body.style.overflow=''}

const xName=v=>v===null?'บาย':v?sname(v.s)||v.n||'':'';
const xAth=v=>v&&sname(v.s)?(v.n||''):'';
const HOWL=Object.fromEntries(HOW.map(([k,l])=>[k,l]));
function classRows(cid,c,OSQ){
  const rounds=derive(c),rows=[];if(!rounds.length)return rows;
  rounds.forEach((rd,r)=>rd.forEach((M,i)=>{
    const src=side=>r?rounds[r-1][2*i+side]:null;
    const sideV=(v,side)=>{if(v!==undefined)return[xName(v),xAth(v)];const sm=src(side);return['ผู้ชนะคู่ที่ '+(sm&&sm.no||'?'),'']};
    if(M.hid){rows.push([c.name,M.bye?'บาย':M.no,roundName(rd.length),'รอเปิดสาย','','','','','','','','','']);return}
    const a=sideV(M.a,0),b=sideV(M.b,1),it=OSQ[cid+'|'+M.k];
    const w=M.ws!==null&&M.w?[xName(M.w),xAth(M.w)]:['',''];
    rows.push([c.name,M.bye?'บาย':M.no,roundName(rd.length),a[0],a[1],b[0],b[1],w[0],w[1],M.bye?'ผ่านบาย':(M.how?HOWL[M.how]||M.how:(M.ws!==null?'ชนะ':'')),it?it.n:'',it?thDate(it.date||''):'',it?it.time:'']);
  }));
  return rows;
}
const XH=['รุ่น','คู่ที่','รอบ','มุมแดง: โรงเรียน','มุมแดง: นักกีฬา','มุมน้ำเงิน: โรงเรียน','มุมน้ำเงิน: นักกีฬา','ผู้ชนะ: โรงเรียน','ผู้ชนะ: นักกีฬา','วิธีชนะ','ลำดับแข่ง','วันแข่ง','เวลา'];
const XW=[24,7,14,26,24,26,24,26,24,22,9,28,8];
function sheetOf(aoa,widths){const ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=widths.map(w=>({wch:w}));return ws}
function sheetName(n,used){let b=String(n).replace(/[\[\]:*?\/\\]/g,' ').trim().slice(0,31)||'Sheet';let x=b,k=2;while(used.has(x)){x=b.slice(0,28)+' '+k++}used.add(x);return x}
function orderSeq(){const p=S.order&&S.order.pub;if(!p)return{};const L=ordLayout(p),o={};L.days.forEach(D=>D.items.forEach(it=>{o[it.c+'|'+it.k]={...it,date:D.date}}));return o}
function medalSheet(L){const aoa=[['สรุปผลเหรียญรางวัลรายรุ่น'],[],['รุ่น','สถานะ','ทอง: โรงเรียน','ทอง: นักกีฬา','เงิน: โรงเรียน','เงิน: นักกีฬา','ทองแดง 1: โรงเรียน','ทองแดง 1: นักกีฬา','ทองแดง 2: โรงเรียน','ทองแดง 2: นักกีฬา']];
  L.forEach(([,c])=>{const m=medalsOf(c),b=m?m.bronze:[];aoa.push([c.name,statusOf(c)[0],m?xName(m.gold||undefined):'',m?xAth(m.gold):'',m?xName(m.silver||undefined):'',m?xAth(m.silver):'',xName(b[0]||undefined),xAth(b[0]),xName(b[1]||undefined),xAth(b[1])])});
  return sheetOf(aoa,[26,18,26,24,26,24,26,24,26,24])}
function rankSheet(L){const T={},ent=new Set();L.forEach(([,c])=>(c.entries||[]).forEach(e=>{if(S.schools[e.s])ent.add(e.s)}));
  (ent.size?[...ent]:Object.keys(S.schools)).forEach(sid=>T[sid]={g:0,s:0,b:0,w:0,n:0});
  L.forEach(([,c])=>{(c.entries||[]).forEach(e=>{if(T[e.s])T[e.s].n++});const m=medalsOf(c);if(!m)return;const add=(v,k)=>{if(v&&T[v.s])T[v.s][k]++};add(m.gold,'g');add(m.silver,'s');m.bronze.forEach(v=>add(v,'b'));m.rounds.flat().forEach(M=>{if(!M.bye&&!M.auto&&M.ws!==null&&M.w&&T[M.w.s])T[M.w.s].w++})});
  const rows=Object.entries(T).sort((a,b)=>b[1].g-a[1].g||b[1].s-a[1].s||b[1].b-a[1].b||sname(a[0]).localeCompare(sname(b[0]),'th'));
  const aoa=[['อันดับโรงเรียน (เรียงตามเหรียญ) · คะแนน ทอง 3 เงิน 2 ทองแดง 1'],[],['อันดับ','โรงเรียน','ลงแข่ง (รุ่น)','ชนะ (ไฟต์)','ทอง','เงิน','ทองแดง','รวมเหรียญ','คะแนน']];
  rows.forEach(([sid,t],i)=>aoa.push([i+1,sname(sid),t.n,t.w,t.g,t.s,t.b,t.g+t.s+t.b,t.g*3+t.s*2+t.b]));return sheetOf(aoa,[8,32,12,11,7,7,9,11,9])}
function stamp(){const t=new Date();return t.getFullYear()+543+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}
const safeFile=n=>String(n).replace(/[^\p{L}\p{N}\p{M} ._-]+/gu,' ').replace(/\s+/g,' ').trim();
async function saveXlsx(wb,fname){
  const buf=XLSX.write(wb,{bookType:'xlsx',type:'array'});
  let dl=null;try{if(window.claude&&claude.use)dl=await claude.use('downloads')}catch(e){}
  if(dl){try{await dl.save({filename:fname,data:new Uint8Array(buf)});toast('บันทึกไฟล์แล้ว')}catch(e){toast(e&&e.code==='declined'?'ยกเลิกการบันทึก':'บันทึกไฟล์ไม่ได้ในหน้านี้ ลองเปิดบนคอมพิวเตอร์')}return}
  if(window.claude&&claude.use&&!window.EMBED_OK){toast('หน้านี้ยังบันทึกไฟล์ไม่ได้');return}
  const url=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));const a=document.createElement('a');a.href=url;a.download=fname;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('กำลังดาวน์โหลดไฟล์')}
async function exportClass(cid){
  const c=S.classes[cid];if(!c)return;try{await loadXLSX()}catch(e){toast('โหลดตัวสร้าง Excel ไม่ได้');return}
  const OSQ=orderSeq(),wb=XLSX.utils.book_new(),used=new Set();
  const rows=classRows(cid,c,OSQ);
  XLSX.utils.book_append_sheet(wb,sheetOf([[c.name+' · สายการแข่งขันและผล'],['สถานะ: '+statusOf(c)[0]+(c.upd?' · อัปเดต '+fmt(c.upd):'')],[],XH,...rows],XW),sheetName('สายการแข่งขัน',used));
  const ents=(c.entries||[]).filter(e=>S.schools[e.s]);
  XLSX.utils.book_append_sheet(wb,sheetOf([['รายชื่อผู้เข้าแข่งขัน · '+c.name],[],['ลำดับ','โรงเรียน','นักกีฬา','ผลงาน'],...ents.map((e,i)=>[i+1,sname(e.s),e.n||'',entryStatus(c,e.s).t])],[8,32,28,22]),sheetName('รายชื่อ',used));
  await saveXlsx(wb,safeFile('มวยสากล '+c.name+' '+stamp())+'.xlsx');
}
async function exportAll(){
  try{await loadXLSX()}catch(e){toast('โหลดตัวสร้าง Excel ไม่ได้');return}
  const L=sortedClasses();if(!L.length){toast('ยังไม่มีรุ่น');return}
  const OSQ=orderSeq(),wb=XLSX.utils.book_new(),used=new Set();
  XLSX.utils.book_append_sheet(wb,medalSheet(L),sheetName('สรุปเหรียญ',used));
  XLSX.utils.book_append_sheet(wb,rankSheet(L),sheetName('อันดับโรงเรียน',used));
  const all=[];L.forEach(([cid,c])=>all.push(...classRows(cid,c,OSQ)));
  if(Object.keys(OSQ).length)all.sort((a,b)=>(a[10]||1e9)-(b[10]||1e9));
  XLSX.utils.book_append_sheet(wb,sheetOf([['คู่การแข่งขันทั้งหมด'],[],XH,...all],XW),sheetName('คู่ทั้งหมด',used));
  L.forEach(([cid,c])=>{const rows=classRows(cid,c,OSQ);XLSX.utils.book_append_sheet(wb,sheetOf([[c.name],['สถานะ: '+statusOf(c)[0]],[],XH,...rows],XW),sheetName(c.name,used))});
  await saveXlsx(wb,safeFile('ผลการแข่งขันมวยสากล ทุกรุ่น '+stamp())+'.xlsx');
}

function renderStats(){const el=$('#visits');if(!el)return;const st=S.stats;if(!st||!st.total){el.hidden=true;return}
  const td=(st.days||{})[ymdToday()]||0,f=n=>Number(n||0).toLocaleString('th-TH');
  el.hidden=false;el.innerHTML=`<span>👁 ผู้เข้าชมวันนี้ <b>${f(td)}</b></span><span>ทั้งหมด <b>${f(st.total)}</b> ครั้ง</span>`;el.title='นับ 1 ครั้งต่อเครื่องต่อวัน'}
function startReveal(ids){AR={queue:ids.slice(),tok:0,paused:false,cracking:null};cur=ids[0];lastCls=null;if(location.hash!=='#bracket')location.hash='#bracket';render();arLoop(AR.tok=Math.random())}
async function arLoop(tok){
  const alive=()=>AR&&AR.tok===tok&&!AR.paused;
  await wait(1200);
  while(alive()){
    const id=AR.queue[0],c=S.classes[id];
    if(!c||!(c.slots||[]).length){AR.queue.shift();if(!AR.queue.length)break;continue}
    const m=c.slots.length/2,k=c.revealed==null?m:c.revealed;
    if(k>=m){AR.queue.shift();AR.lastName=c.name;if(!AR.queue.length)break;const nx=S.classes[AR.queue[0]];toast('ครบรุ่น '+c.name+(nx?' · ต่อไป '+nx.name:''));await wait(2200);if(!alive())break;cur=AR.queue[0];render();window.scrollTo({top:0,behavior:RM.matches?'auto':'smooth'});await wait(1200);continue}
    if(cur!==id){cur=id;render()}
    if(page()!=='bracket'){location.hash='#bracket';await wait(300)}
    AR.cracking=id+'|'+k;render();
    const el=document.querySelector(`#bk-body .m[data-i="${k}"]`);if(el)el.scrollIntoView({block:'center',inline:'center',behavior:RM.matches?'auto':'smooth'});
    await wait(1700);
    if(!AR)break;
    if(AR.tok!==tok){AR.cracking=null;render();break}
    AR.cracking=null;const cc=S.classes[id];if(!cc)continue;cc.revealed=k+1;saveClass(id);
    await wait(1500);
  }
  if(AR&&AR.tok===tok&&!AR.paused&&!AR.queue.length){const nm=AR.lastName;AR=null;render();toast(nm?'เปิดสายรุ่น '+nm+' ครบแล้ว':'เปิดสายครบแล้ว')}
}
function arBar(){
  const el=$('#arbar');const c=AR&&S.classes[AR.queue[0]];
  if(isView()||!c||!(c.slots||[]).length){el.hidden=true;return}
  const m=c.slots.length/2,k=c.revealed==null?m:c.revealed;el.hidden=false;
  el.innerHTML=`<span><b class="kan">กำลังเปิดสาย</b> ${esc(c.name)} · ${Math.min(k,m)}/${m} คู่${AR.queue.length>1?` · เหลืออีก ${AR.queue.length-1} รุ่น`:''}</span><span class="row">${AR.paused?'<button class="btn sm pri" id="ar-play">เปิดต่อ</button>':'<button class="btn sm" id="ar-pause">หยุดชั่วคราว</button>'}<button class="btn sm" id="ar-skip">ข้ามไปเปิดทั้งหมด</button></span>`;
}

let IMP=null;const VIEW_URL=new URL('viewer.html',location.href).href;
function loadXLSX(){if(window.XLSX)return Promise.resolve();return new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='lib/xlsx.full.min.js';sc.onload=res;sc.onerror=()=>{const s2=document.createElement('script');s2.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s2.onload=res;s2.onerror=rej;document.head.appendChild(s2)};document.head.appendChild(sc)})}
const nrm=x=>String(x||'').replace(/\s+/g,' ').trim().toLowerCase();
function buildImport(rows){
  rows=rows.map(r=>(r||[]).map(x=>String(x??'').replace(/\s+/g,' ').trim())).filter(r=>r.some(Boolean));
  let si=0,ni=1,ci=2,start=0;const h=rows[0]||[];
  if(h.some(x=>/^(ชื่อ\s*)?(รุ่น|รุ่นการแข่งขัน|รุ่นน้ำหนัก|โรงเรียน|สังกัด|นักกีฬา|นักมวย)$|^ชื่อ\s*-?\s*(นาม)?สกุล$|^(class|school|name|weight)$/i.test(x))){
    start=1;const f=re=>h.findIndex(x=>re.test(x));
    const a=f(/รุ่น|class|weight/i),b=f(/โรงเรียน|สังกัด|school/i),c=f(/นักกีฬา|นักมวย|athlete|boxer|ชื่อ-?สกุล|ชื่อ\s*-\s*นามสกุล/i);
    if(a>=0)ci=a;if(b>=0)si=b;if(c>=0&&c!==a&&c!==b)ni=c;
  }
  const G=new Map(),warn=[];
  rows.slice(start).forEach((r,i)=>{
    const cn=r[ci]||'',sn=r[si]||'',n=r[ni]||'',ln=i+start+1;
    if(!cn||!sn){warn.push(`แถว ${ln}: ไม่มีชื่อรุ่นหรือชื่อโรงเรียน จึงข้ามไป`);return}
    const k=nrm(cn);if(!G.has(k))G.set(k,{name:cn,list:[],seen:new Set()});
    const g=G.get(k);
    if(g.seen.has(nrm(sn))){warn.push(`แถว ${ln}: ${sn} ซ้ำในรุ่น ${cn} (1 โรงเรียนลงได้ 1 คนต่อรุ่น) ใช้รายชื่อแรก`);return}
    g.seen.add(nrm(sn));g.list.push({sn,n});
  });
  const groups=[...G.values()];
  if(groups.some(g=>g.list.length>64))warn.push('มีรุ่นที่เกิน 64 โรงเรียน จะสุ่มรุ่นนั้นไม่ได้');
  return{groups,warn};
}
function showImport(res){
  IMP=res;const box=$('#im-prev');
  if(!res.groups.length){box.innerHTML=`<div class="imbox"><b>ไม่พบข้อมูลที่ใช้ได้</b><ul class="imwarn">${res.warn.map(w=>`<li>${esc(w)}</li>`).join('')}</ul><p class="hint" style="margin:0">ตรวจว่ามี 3 คอลัมน์เรียงเป็น: โรงเรียน, ชื่อ-สกุล, รุ่น</p></div>`;return}
  const newS=new Set();let rowsN=0;
  res.groups.forEach(g=>g.list.forEach(x=>{rowsN++;if(!findSchool(x.sn))newS.add(nrm(x.sn))}));
  const exC=g=>Object.values(S.classes).find(c=>nrm(c.name)===nrm(g.name));
  box.innerHTML=`<div class="imbox"><b class="kan" style="font-size:17px">ตรวจสอบก่อนนำเข้า: ${res.groups.length} รุ่น · ${rowsN} รายชื่อ · โรงเรียนใหม่ ${newS.size} แห่ง</b>
    ${res.warn.length?`<ul class="imwarn">${res.warn.slice(0,12).map(w=>`<li>${esc(w)}</li>`).join('')}${res.warn.length>12?`<li>และอีก ${res.warn.length-12} รายการ</li>`:''}</ul>`:''}
    ${res.groups.map(g=>{const ex=exC(g);return `<div class="cls"><b>${esc(g.name)}<span class="tag ${ex?'':'new'}">${ex?'แทนที่รายชื่อเดิม'+((ex.slots||[]).length?' (จับสายแล้ว ต้องสุ่มใหม่)':''):'รุ่นใหม่'}</span></b><span>${g.list.map(x=>esc(x.sn)+(x.n?' ('+esc(x.n)+')':'')).join(' · ')}</span></div>`}).join('')}
    <p class="hint" style="margin:0">รุ่นที่มีอยู่แล้วจะถูกแทนที่ด้วยรายชื่อจากไฟล์ รุ่นที่ไม่อยู่ในไฟล์จะไม่ถูกแตะ</p>
    <div class="row"><button class="btn pri" id="im-go">นำเข้าข้อมูล</button><button class="btn" id="im-cancel">ยกเลิก</button></div></div>`;
}
function applyImport(){
  if(!IMP)return;let k=0,ns=0,nc=0;
  IMP.groups.forEach(g=>{
    const ents=g.list.map(x=>{let sid=findSchool(x.sn);if(!sid){sid='s'+uid()+(k++);S.schools[sid]={name:x.sn,logo:''};put('schools/'+sid,S.schools[sid]);ns++}return{s:sid,n:x.n}});
    let cid=Object.keys(S.classes).find(id=>nrm(S.classes[id].name)===nrm(g.name));
    if(!cid){cid='c'+uid()+(k++);S.classes[cid]={name:g.name,order:Date.now()+k,entries:[],slots:[],win:{},how:{}};nc++}
    S.classes[cid].entries=ents;put('classes/'+cid,S.classes[cid]);
  });
  toast(`นำเข้าแล้ว ${IMP.groups.length} รุ่น (รุ่นใหม่ ${nc}) · โรงเรียนใหม่ ${ns} แห่ง`);
  IMP=null;$('#im-prev').innerHTML='';$('#im-paste').value='';lastCls=null;render();
}
document.addEventListener('click',e=>{if(e.target.id==='sd'&&rulesOpen){closeRules();return}if(e.target.id==='sd'&&smSchool){smSchool=null;renderSchool()}});
document.addEventListener('click',e=>{
  if(e.target.closest('#stage')){if(RV&&!RV.auto)revealNext();return}
  const t=e.target.closest('button,a');if(!t)return;
  if(t.dataset.c){cur=t.dataset.c;smAll=false;lastCls=null;render();return}
  if(t.id==='dr-addc'){const n=$('#dr-newc').value.trim();if(!n){toast('พิมพ์ชื่อรุ่นก่อน');$('#dr-newc').focus();return}
    const id='c'+uid();S.classes[id]={name:n,order:Date.now(),entries:sortedSchools().map(([sid])=>({s:sid,n:''})),slots:[],win:{},how:{}};$('#dr-newc').value='';cur=id;saveClass(id);return}
  if(t.id==='dr-delc'){arm(t,()=>{delete S.classes[cur];drop('classes/'+cur);cur=null;render()});return}
  if(t.id==='dr-pall'||t.id==='dr-pnone'){const c=S.classes[cur],old={};(c.entries||[]).forEach(e=>old[e.s]=e);c.entries=t.id==='dr-pall'?sortedSchools().map(([sid])=>old[sid]||{s:sid,n:''}):[];lastCls=null;saveClass(cur);return}
  if(t.id==='vm-copy'){(async()=>{try{await navigator.clipboard.writeText(VIEW_URL);toast('คัดลอกลิงก์ผู้ชมแล้ว ส่งให้ผู้ชมได้เลย')}catch(e){toast('คัดลอกไม่ได้ ลิงก์คือ '+VIEW_URL)}})();return}
  if(t.id==='bk-export'){const j=backupJSON();(async()=>{try{await navigator.clipboard.writeText(j);toast('คัดลอกข้อมูลสำรองแล้ว ('+Math.round(j.length/1024)+' KB)')}catch(e){$('#bk-text').value=j;toast('คัดลอกอัตโนมัติไม่ได้ ข้อมูลอยู่ในช่องด้านล่าง ให้คัดลอกเอง')}})();return}
  if(t.dataset&&t.dataset.abs){const[k,s]=t.dataset.abs.split('|'),c=S.classes[cur],M=derive(c).flat().find(x=>x.k===k);
    const nm=v=>v?sname(v.s):'',msg=s==='x'?'ยกเลิก "ไม่มาทั้งคู่"':s==='2'?'ยืนยัน: ไม่มาทั้งคู่':'ยืนยัน: '+nm(s==='0'?M.a:M.b)+' ไม่มา → '+nm(s==='0'?M.b:M.a)+' ชนะ WO';
    arm(t,()=>{c.win=c.win||{};c.how=c.how||{};let[r,i]=k.split('-').map(Number);
      if(s==='x'){delete c.win[k];delete c.how[k]}else if(s==='2'){c.win[k]=2;delete c.how[k]}else{c.win[k]=1-(+s);c.how[k]='WO'}
      for(r++,i>>=1;r<20;r++,i>>=1){delete c.win[r+'-'+i];delete c.how[r+'-'+i]}
      saveClass(cur);toast(s==='x'?'ยกเลิกแล้ว':s==='2'?'บันทึก: ไม่มาทั้งคู่':'บันทึก: ชนะผ่าน (WO)')},msg);return}
  if(t.dataset&&t.dataset.wd!=null){const c=S.classes[cur],p=+t.dataset.wd,q=1-p,sl=c.slots,x=sl[2*p]||sl[2*p+1];arm(t,()=>{
    c.wdFrom={slots:sl,code:c.code||{},win:c.win||{},how:c.how||{},revealed:c.revealed};
    const k0='0-'+q,nc={};if((c.code||{})[k0])nc['0-0']=c.code[k0];
    c.slots=[sl[2*q],sl[2*q+1]];c.code=nc;c.win=(c.win||{})[k0]!=null?{'0-0':c.win[k0]}:{};c.how=(c.how||{})[k0]?{'0-0':c.how[k0]}:{};c.revealed=1;c.extraB=[x];c.upd=Date.now();
    if(S.order){let ch=0;['draft','pub'].forEach(w=>{const P=S.order[w];if(!P||!P.days)return;P.days.forEach(D=>{const keep=D.items.some(it=>it.c===cur&&it.k==='1-0');D.items=D.items.filter(it=>{if(it.c!==cur)return true;if(it.k==='1-0'){it.k='0-0';ch=1;return true}if(it.k==='0-'+q&&!keep&&!P.days.some(E=>E.items.some(j=>j.c===cur&&j.k==='1-0'))){it.k='0-0';ch=1;return true}ch=1;return false})})});if(ch)saveOrder()}
    saveClass(cur);toast('ปรับสายแล้ว: '+sname(x.s)+' ได้เหรียญทองแดง')});return}
  if(t.id==='rs-unwd'){const c=S.classes[cur];arm(t,()=>{Object.assign(c,c.wdFrom);delete c.wdFrom;delete c.extraB;if(S.order){['draft','pub'].forEach(w=>{const P=S.order[w];if(P&&P.days)P.days.forEach(D=>D.items.forEach(it=>{if(it.c===cur&&it.k==='0-0')it.k='1-0'}))});saveOrder()}c.upd=Date.now();saveClass(cur);toast('กลับเป็นสายเดิมแล้ว')});return}
  if(t.id==='bk-codes'){arm(t,applyCodes);return}
  if(t.id==='bk-real'){arm(t,()=>importBackup(REALDRAW));return}
  if(t.id==='bk-import'){const v=$('#bk-text').value.trim();if(!v){toast('วางข้อมูลสำรองก่อน');return}arm(t,()=>{importBackup(v);$('#bk-text').value=''});return}
  if(t.id==='im-check'){const v=$('#im-paste').value;if(!v.trim()){toast('วางข้อมูลจาก Excel ก่อน');return}showImport(buildImport(v.split(/\r?\n/).map(l=>l.split('\t').length>1?l.split('\t'):l.split(','))));return}
  if(t.id==='im-go'){applyImport();return}
  if(t.id==='im-cancel'){IMP=null;$('#im-prev').innerHTML='';return}
  if(t.id==='im-copy'){(async()=>{try{await navigator.clipboard.writeText('โรงเรียน\tชื่อ-สกุล\tรุ่น\nโรงเรียนบ้านหนองบัว\tด.ช.สมชาย ใจดี\tชาย 48 กก.');toast('คัดลอกแล้ว วางในช่อง A1 ของ Excel ได้เลย')}catch(e){toast('คัดลอกไม่ได้ในเบราว์เซอร์นี้')}})();return}
  if(t.dataset.school){smSchool=t.dataset.school;renderSchool();const b=$('#sd-close');if(b)b.focus();return}
  if(rulesOpen&&(t.id==='sd-close2'||t.id==='sd-close')){closeRules();return}
  if(t.id==='sc-rules'){showRules();return}
  if(t.id==='sd-close2'||(e.target.id==='sd')){smSchool=null;renderSchool();return}
  if(t.id==='sd-close'){smSchool=null;renderSchool();return}
  if(t.dataset.vid){lvSel=t.dataset.vid;renderLive();if(innerWidth<900)window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.id==='vd-add'){const date=$('#vd-date').value,title=$('#vd-title').value.trim(),url=$('#vd-url').value.trim();
    if(!date){toast('เลือกวันแข่งก่อน');return}if(!fbOk(url)){toast('ลิงก์ต้องเป็นลิงก์ Facebook ที่ขึ้นต้นด้วย https://');return}
    const id='v'+uid();S.videos[id]={date,title:title||'ถ่ายทอดสด',url,live:$('#vd-live').checked,order:Date.now()};put('videos/'+id,S.videos[id]);$('#vd-title').value='';$('#vd-url').value='';render();toast('เพิ่มลิงก์แล้ว');return}
  if(t.dataset.vlive){const v=S.videos[t.dataset.vlive];if(v){v.live=!v.live;put('videos/'+t.dataset.vlive,v);render()}return}
  if(t.dataset.vdel){const id=t.dataset.vdel;arm(t,()=>{delete S.videos[id];drop('videos/'+id);render()});return}
  if(t.id==='sc-addday'){SD.days.push({date:'',note:''});SD.cats.forEach(c=>{c.counts=c.counts||[];c.counts.push(0)});sdTouch();renderSchedAdmin();return}
  if(t.id==='sc-delday'){if(SD.days.length<=1)return;SD.days.pop();SD.cats.forEach(c=>{(c.counts||[]).length=SD.days.length});sdTouch();renderSchedAdmin();return}
  if(t.id==='sc-addcat'){SD.cats.push({name:'รุ่นใหม่',counts:SD.days.map(()=>0)});sdTouch();renderSchedAdmin();return}
  if(t.dataset.scdel){SD.cats.splice(+t.dataset.scdel,1);sdTouch();renderSchedAdmin();return}
  if(t.id==='sc-save'){SD.notes=$('#sc-notes-in').value.split('\n').map(x=>x.trim()).filter(Boolean);SD.cats.forEach(c=>{c.counts=SD.days.map((_,i)=>num((c.counts||[])[i]))});S.sched=JSON.parse(JSON.stringify(SD));put('schedule/main',S.sched);SDdirty=false;SD=null;render();toast('บันทึกกำหนดการแล้ว');return}
  if(t.id==='or-gen'){const go=()=>{S.order=S.order||{};S.order.draft=genOrder();saveOrder();toast('จัดลำดับแล้ว ตรวจสอบก่อนอนุมัติ')};if(S.order&&S.order.draft)arm(t,go);else go();return}
  if(t.id==='or-ok'){const o=S.order;if(!o||!o.draft)return;const L=ordLayout(o.draft);const errs=[].concat(...L.days.map(D=>D.items.map(it=>itemWarn(L,it)).filter(w=>w&&w.lv==='err')));const go=()=>{o.pub=JSON.parse(JSON.stringify(o.draft));o.pubAt=Date.now();saveOrder();toast('อนุมัติและเผยแพร่ลำดับการแข่งแล้ว')};if(errs.length){toast('มีลำดับที่ผิด '+errs.length+' คู่ กดอีกครั้งเพื่ออนุมัติทั้งที่ผิด');arm(t,go)}else go();return}
  if(t.id==='or-unpub'){arm(t,()=>{if(S.order){delete S.order.pub;delete S.order.pubAt;saveOrder();toast('ยกเลิกการเผยแพร่แล้ว')}});return}
  if(t.id==='or-clear'){arm(t,()=>{if(S.order){delete S.order.draft;saveOrder()}});return}
  if(t.dataset.omv){const[di,ix,dir]=t.dataset.omv.split('-');const it=S.order.draft.days[+di].items,i=+ix,j=dir==='up'?i-1:i+1;if(j<0||j>=it.length)return;[it[i],it[j]]=[it[j],it[i]];saveOrder();return}
  if(t.dataset.xcls){exportClass(t.dataset.xcls);return}
  if(t.dataset.xall){exportAll();return}
  if(t.dataset.sort){smSort=t.dataset.sort;render();return}
  if(t.dataset.undraw){const id=t.dataset.undraw;arm(t,()=>{const c=S.classes[id];if(!c)return;if(AR&&AR.queue.includes(id)){AR=null}
    ['slots','win','how','revealed','drawnFrom','drawnAt','clash','code'].forEach(k=>delete c[k]);c.slots=[];c.win={};c.how={};saveClass(id);toast('ยกเลิกผลสุ่มรุ่น '+c.name+' แล้ว')});return}
  if(t.dataset.resume){startReveal([t.dataset.resume]);return}
  if(t.dataset.drawc){
    const id=t.dataset.drawc,c=S.classes[id],go=()=>{if(drawClass(id)){startReveal([id])}else toast('ต้องมีอย่างน้อย 2 และไม่เกิน 64 โรงเรียน')};
    if(Object.keys(c.win||{}).length||(c.slots||[]).length)arm(t,go);else go();return}
  if(t.id==='dr-all'){
    if(AR){toast('รอให้เปิดสายรุ่นปัจจุบันจบก่อน');return}
    const id=nextToDraw();if(!id){toast('ไม่มีรุ่นที่รอสุ่มแล้ว');return}
    if(drawClass(id)){render();startReveal([id])}else toast('รุ่นนี้ต้องมี 2–64 โรงเรียน');return}
  if(t.id==='dr-adds'){
    const names=$('#dr-news').value.split('\n').map(x=>x.trim()).filter(Boolean);if(!names.length){toast('พิมพ์ชื่อโรงเรียนก่อน');return}
    let add=0;const ids=[];
    for(const n of names){if(findSchool(n))continue;const id='s'+uid()+add;S.schools[id]={name:n,logo:''};ids.push(id);add++;put('schools/'+id,S.schools[id])}
    if(add)Object.entries(S.classes).forEach(([cid,c])=>{if(!(c.slots||[]).length){c.entries=(c.entries||[]).concat(ids.map(sid=>({s:sid,n:''})));put('classes/'+cid,c)}});
    $('#dr-news').value='';lastCls=null;render();toast(add?`เพิ่ม ${add} โรงเรียน`+(names.length>add?` (ข้ามชื่อซ้ำ ${names.length-add})`:''):'มีโรงเรียนเหล่านี้อยู่แล้ว');return}
  if(t.dataset.unlogo){const s=S.schools[t.dataset.unlogo];s.logo='';saveSchool(t.dataset.unlogo);return}
  if(t.dataset.dels){const id=t.dataset.dels;arm(t,()=>{delete S.schools[id];drop('schools/'+id);Object.entries(S.classes).forEach(([cid,c])=>{if((c.entries||[]).some(e=>e.s===id)){c.entries=c.entries.filter(e=>e.s!==id);put('classes/'+cid,c)}});lastCls=null;render()});return}
  if(t.id==='dr-resume'){startReveal([cur]);return}
  if(t.id==='ar-pause'){AR.paused=true;AR.tok=0;arBar();return}
  if(t.id==='ar-play'){AR.paused=false;arLoop(AR.tok=Math.random());arBar();return}
  if(t.id==='ar-skip'){const q=AR.queue;AR=null;q.forEach(id=>{const c=S.classes[id];if(c&&c.slots&&c.slots.length&&c.revealed!=null&&c.revealed<c.slots.length/2){c.revealed=c.slots.length/2;put('classes/'+id,c)}});render();return}
  if(t.id==='rv-next'){revealNext();return}
  if(t.id==='rv-skip'){skipAll();return}
  if(t.id==='rv-pause'){RV.auto=false;RV.tok=0;setActs();toast('หยุดหลังคู่นี้');return}
  if(t.id==='rv-play'){RV.auto=true;setActs();autoRun();return}
  if(t.id==='rv-nextc'){nextClass();return}
  if(t.id==='rv-close'){closeReveal();return}
  if(t.id==='rv-view'){const id=RV&&RV.cid;closeReveal();if(id)cur=id;location.hash='#bracket';render();return}
  if(t.dataset.k){setWin(t.dataset.k,+t.dataset.s);return}
  if(t.id==='rs-clear'){arm(t,()=>{const c=S.classes[cur];c.win={};c.how={};saveClass(cur)});return}
});
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.id==='dr-cname'){const v=t.value.trim();if(v){S.classes[cur].name=v;t.blur();saveClass(cur)}}
  else if(t.dataset.pick){const c=S.classes[cur],id=t.dataset.pick;c.entries=(c.entries||[]).filter(e=>e.s!==id);if(t.checked)c.entries.push({s:id,n:''});const ord=Object.fromEntries(sortedSchools().map(([sid],i)=>[sid,i]));c.entries.sort((x,y)=>(ord[x.s]??1e9)-(ord[y.s]??1e9));lastCls=null;saveClass(cur)}
  else if(t.dataset.bn){const c=S.classes[cur],en=(c.entries||[]).find(x=>x.s===t.dataset.bn);if(en){en.n=t.value.trim();t.blur();saveClass(cur)}}
  else if(t.dataset.sn){const v=t.value.trim(),id=t.dataset.sn;if(v&&S.schools[id]){S.schools[id].name=v;t.blur();lastCls=null;saveSchool(id)}}
  else if(t.dataset.logo){const id=t.dataset.logo;try{const d=await readLogo(t.files[0]);if(d.length>200000){toast('ภาพใหญ่เกินไป');return}S.schools[id].logo=d;lastCls=null;saveSchool(id);toast('อัปโหลดตราแล้ว')}catch(err){toast('อ่านไฟล์ภาพไม่ได้ ลองไฟล์ PNG หรือ JPG')}}
  else if(t.id==='bk-file'){const f=t.files[0];t.value='';if(f)$('#bk-text').value=await f.text()}
  else if(t.id==='im-file'){const f=t.files[0];t.value='';if(!f)return;
    try{let rows;
      if(/\.csv$/i.test(f.name)){const txt=await f.text();rows=txt.split(/\r?\n/).map(l=>l.split(l.includes('\t')?'\t':','))}
      else{toast('กำลังอ่านไฟล์…');await loadXLSX();const wb=XLSX.read(await f.arrayBuffer(),{type:'array'});const ws=wb.Sheets[wb.SheetNames[0]];rows=XLSX.utils.sheet_to_json(ws,{header:1,raw:false,defval:''})}
      showImport(buildImport(rows));
    }catch(err){toast('อ่านไฟล์ไม่ได้ ลองบันทึกเป็น .xlsx หรือ .csv แล้วเลือกใหม่')}}
  else if(t.dataset.how){const c=S.classes[cur];c.how=c.how||{};if(t.value)c.how[t.dataset.how]=t.value;else delete c.how[t.dataset.how];saveClass(cur)}
  else if(t.id==='en-sel'){enCls=t.value;renderEntries()}
  else if(t.id==='sc-day'){scDay=+t.value;renderScheduleOrder()}
  else if(t.dataset.oday){const[di,ix]=t.dataset.oday.split('-').map(Number),to=+t.value;if(to!==di){const x=S.order.draft.days[di].items.splice(ix,1)[0];S.order.draft.days[to].items.push(x);saveOrder();toast('ย้ายไปท้ายวันที่ '+(to+1))}}
  else if(['or-start','or-min','or-lf','or-lt'].includes(t.id)){S.order=S.order||{};S.order.cfg=Object.assign(ordCfg(),{[{'or-start':'start','or-min':'min','or-lf':'lf','or-lt':'lt'}[t.id]]:t.id==='or-min'?num(t.value)||10:t.value});saveOrder()}
  else if(t.id==='sm-sel'){if(t.value==='__all')smAll=true;else{smAll=false;cur=t.value}render()}
  else if(t.id==='dr-sel'||t.id==='rs-sel'||t.id==='bk-sel'){cur=t.value;lastCls=null;render()}
  else if(t.id==='rs-open'){onlyOpen=t.checked;render()}
});
document.addEventListener('keydown',e=>{if(rulesOpen&&e.key==='Escape'){closeRules();return}if(smSchool&&e.key==='Escape'){smSchool=null;renderSchool();return}if(RV){if(e.key==='Escape')closeReveal();else if(e.key===' '&&e.target.tagName!=='BUTTON'&&!RV.auto){e.preventDefault();revealNext()}return}if(e.key==='Enter'&&e.target.id==='dr-newc')$('#dr-addc').click();if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.bn)e.target.blur()});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='en-q'){enQ=t.value;renderEntries();return}
  if(!SD)return;
  if(t.dataset.sdd!==undefined){SD.days[+t.dataset.sdd].date=t.value;sdTouch()}
  else if(t.dataset.sdn!==undefined){SD.days[+t.dataset.sdn].note=t.value;sdTouch()}
  else if(t.dataset.scn!==undefined){SD.cats[+t.dataset.scn].name=t.value;sdTouch()}
  else if(t.dataset.scc!==undefined){const[ci,di]=t.dataset.scc.split('-').map(Number);SD.cats[ci].counts=SD.cats[ci].counts||[];SD.cats[ci].counts[di]=num(t.value);sdTouch()}
  else if(t.id==='sc-per'){SD.period=t.value.trim();sdTouch()}
  else if(t.id==='sc-ven'){SD.venue=t.value.trim();sdTouch()}
  else if(t.id==='sc-notes-in')sdTouch();});
window.addEventListener('hashchange',render);

function local(){mode='local';try{const d=JSON.parse(localStorage.getItem(LK));if(d&&d.classes)S=d}catch(e){}S.videos=S.videos||{};S.sched=S.sched||null;S.order=S.order||null;render()}
render();
(function(){
  const cfg=window.FIREBASE_CONFIG;
  if(!cfg||!cfg.projectId||!window.firebase){local();if(window.VIEWER_ONLY)canWrite=false;render();return}
  try{firebase.initializeApp(cfg);db=firebase.firestore();try{db.settings({ignoreUndefinedProperties:true})}catch(e){}fbAuth=firebase.auth()}catch(e){console.error(e);local();return}
  canWrite=false;
  fbAuth.onAuthStateChanged(u=>{authUser=u;canWrite=!!u&&!window.VIEWER_ONLY;lastCls=null;render()});
  const got={s:0,c:0},tm=setTimeout(()=>{if(mode==='loading'){mode='slow';render()}},10000);
  const ready=k=>{got[k]=1;if(got.s&&got.c){clearTimeout(tm);mode='live'}render()};
  const fail=e=>{console.error(e);clearTimeout(tm);mode='slow';render()};
  const cl=x=>JSON.parse(JSON.stringify(x));
  db.collection('schools').onSnapshot(sn=>{const o={};sn.docs.forEach(d=>o[d.id]=cl(d.data()));S.schools=o;ready('s')},fail);
  db.collection('classes').onSnapshot(sn=>{const o={};sn.docs.forEach(d=>o[d.id]=cl(d.data()));S.classes=o;ready('c')},fail);
  db.collection('videos').onSnapshot(sn=>{const o={};sn.docs.forEach(d=>o[d.id]=cl(d.data()));S.videos=o;render()},e=>console.error(e));
  try{const sref=db.doc('stats/visits'),dk=ymdToday(),lk='kbx-visit-'+dk;
    if(!localStorage.getItem(lk)){const inc=firebase.firestore.FieldValue.increment(1);sref.set({total:inc,days:{[dk]:inc}},{merge:true}).then(()=>{try{localStorage.setItem(lk,'1')}catch(e){}}).catch(e=>console.warn('visit count',e))}
    sref.onSnapshot(d=>{S.stats=d.exists?cl(d.data()):null;renderStats()},()=>{});}catch(e){}
  db.collection('schedule').onSnapshot(sn=>{const d=sn.docs.find(x=>x.id==='main');S.sched=d?cl(d.data()):null;const od=sn.docs.find(x=>x.id==='order');S.order=od?cl(od.data()):null;if(!SDdirty)SD=null;render()},e=>console.error(e));
})();
function showLogin(){
  const el=$('#sd');el.hidden=false;document.body.style.overflow='hidden';
  el.innerHTML=`<form class="sd-in" id="lg-form" style="max-width:420px;display:grid;gap:12px"><h2 style="margin:0">เข้าสู่ระบบผู้ดูแล</h2>
    <div><label class="f" for="lg-email">อีเมล</label><input type="text" id="lg-email" autocomplete="username" inputmode="email"></div>
    <div><label class="f" for="lg-pass">รหัสผ่าน</label><input type="password" id="lg-pass" autocomplete="current-password" style="width:100%;font-size:16px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);min-height:44px"></div>
    <p class="err" id="lg-err" style="color:var(--red);font-size:14px;margin:0;min-height:1em"></p>
    <div class="row"><button class="btn pri" type="submit">เข้าสู่ระบบ</button><button class="btn" type="button" id="lg-cancel">ยกเลิก</button></div></form>`;
  $('#lg-email').focus();
  $('#lg-form').addEventListener('submit',async ev=>{ev.preventDefault();const em=$('#lg-email').value.trim(),pw=$('#lg-pass').value;
    if(!em||!pw){$('#lg-err').textContent='กรอกอีเมลและรหัสผ่าน';return}
    try{await fbAuth.signInWithEmailAndPassword(em,pw);closeLogin();toast('เข้าสู่ระบบแล้ว')}catch(err){$('#lg-err').textContent='เข้าสู่ระบบไม่สำเร็จ ตรวจอีเมลและรหัสผ่าน'}});
}
function closeLogin(){const el=$('#sd');el.hidden=true;el.innerHTML='';document.body.style.overflow=''}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.id==='auth-btn'){if(!fbAuth)return;if(authUser){fbAuth.signOut();toast('ออกจากระบบแล้ว')}else showLogin()}
  if(t.id==='lg-cancel')closeLogin();});

}
