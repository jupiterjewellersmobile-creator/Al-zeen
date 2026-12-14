const {useState:S,useEffect:F,useRef:R}=React, h=htm.bind(React.createElement);
const sb=CONFIG.url&&window.supabase?supabase.createClient(CONFIG.url,CONFIG.anonKey):null;
const K=[24,22,21,18];
const DEF={name:'AL ZEEN Gold & Diamond Jewellery',tag:'Shine Brighter… With Al Zeen.',phone:'',address:'',insta:'',fx:3.6725,adj:{24:0,22:0,21:0,18:0},logo:''};
const calc=(usd,fx,adj)=>Object.fromEntries(K.map(k=>[k,Math.round((usd*fx/31.1034768*k/24+(+adj[k]||0))*100)/100]));
const day=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Dubai'});
/* local database (works offline) */
const idb=new Promise((ok,no)=>{const r=indexedDB.open('alzeen',1);r.onupgradeneeded=()=>r.result.createObjectStore('r',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(mode,f)=>{const d=await idb;return new Promise((ok,no)=>{const t=d.transaction('r',mode),q=f(t.objectStore('r'));t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error)})};
const all=()=>tx('readonly',s=>s.getAll()), put=x=>tx('readwrite',s=>s.put(x));
const toBlob=u=>fetch(u).then(r=>r.blob());
const toURL=b=>new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)});
/* cloud sync: newest change wins */
async function sync(){
 if(!sb||!navigator.onLine)return;
 const {data:{session}}=await sb.auth.getSession();if(!session)return;
 const uid=session.user.id, mine=Object.fromEntries((await all()).map(x=>[x.id,x]));
 const bucket=sb.storage.from('media'), check=r=>{if(r.error)throw r.error;return r.data};
 for(let from=0;;from+=1000){
  const rows=check(await sb.from('records').select('*').order('id').range(from,from+999));
  for(const r of rows){const l=mine[r.id];if(l&&l.updated>=r.updated)continue;
   const x={id:r.id,kind:r.kind,data:r.data,updated:r.updated,deleted:r.deleted};
   if(r.data.path&&!r.deleted)x.img=await toURL(check(await bucket.download(r.data.path)));
   await put(x);mine[x.id]=x}
  if(rows.length<1000)break}
 for(const x of Object.values(mine).filter(x=>x.dirty)){
  if(x.img){x.data.path=uid+'/'+x.id+'.'+(x.kind==='poster'?'png':'jpg');const b=await toBlob(x.img);check(await bucket.upload(x.data.path,b,{upsert:true,contentType:b.type}))}
  if(x.deleted&&x.data.path)check(await bucket.remove([x.data.path]));
  check(await sb.from('records').upsert({owner:uid,id:x.id,kind:x.kind,data:x.data,updated:x.updated,deleted:!!x.deleted}));
  const now=await tx('readonly',s=>s.get(x.id));if(now.updated===x.updated)await put({...x,dirty:false})}
}
const fileImg=(f,max=1600)=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const s=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL(f.type==='image/png'?'image/png':'image/jpeg',.9))};i.onerror=()=>no(Error('This image cannot be opened'));i.src=u});
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
async function save(url,name){
 const b=await toBlob(url),f=new File([b],name,{type:b.type});
 if(/iPhone|iPad|Android/i.test(navigator.userAgent)&&navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();
}
const SIZES={'WhatsApp Status':[1080,1920],'Instagram Story':[1080,1920],Portrait:[1080,1350],Square:[1080,1080]};
async function draw(c,size,s,rate,photo,title){
 const [W,H]=SIZES[size];c.width=W;c.height=H;const x=c.getContext('2d');await document.fonts.ready;
 const g=x.createLinearGradient(0,0,W,H);['#1c0836','#4b1d82','#220a42','#3d1670','#150528'].forEach((v,i)=>g.addColorStop(i/4,v));x.fillStyle=g;x.fillRect(0,0,W,H);
 x.strokeStyle='#e8c16a';x.lineWidth=6;x.strokeRect(28,28,W-56,H-56);x.lineWidth=2;x.strokeRect(44,44,W-88,H-88);
 const pad=H>1800?150:60, sq=H<1200;
 const fit=(img,bx,by,bw,bh)=>{const k=Math.min(bw/img.width,bh/img.height);x.drawImage(img,bx+(bw-img.width*k)/2,by+(bh-img.height*k)/2,img.width*k,img.height*k)};
 const text=(t,y,px,col='#fbe7ad',cx=W/2,max=W-130)=>{x.fillStyle=col;x.textAlign='center';x.font=`700 ${px}px 'Cormorant Garamond',serif`;x.fillText(t,cx,y,max)};
 const lh=sq?220:300;fit(await load(s.logo||'logo.png'),0,pad,W,lh);
 let y=pad+lh+60;text(title,y,sq?46:60);
 const bottom=H-pad, ry=bottom-(sq?330:400);
 if(photo)fit(await load(photo),90,y+25,W-180,ry-y-50);else text(s.tag,(y+ry)/2,54,'#e8c16a');
 K.forEach((k,i)=>{const bx=70+i*238;x.strokeStyle='#e8c16a';x.strokeRect(bx,ry,226,140);text(k+'K',ry+48,40,'#e8c16a',bx+113);text(rate.p[k].toFixed(2),ry+110,50,'#fff',bx+113,210)});
 text('AED per gram, rate of '+rate.date,ry+185,30,'#d9c4f5');
 text(s.tag,ry+240,sq?36:44);text(s.name,ry+290,30,'#fff');
 text([s.phone,s.insta].filter(Boolean).join('   '),ry+330,30,'#e8c16a');text(s.address,ry+368,26,'#d9c4f5');
}
function App(){
 const [rows,setRows]=S([]),[tab,setTab]=S('Home'),[msg,setMsg]=S(''),[user,setUser]=S(!sb),[live,setLive]=S(false);
 const reload=async()=>setRows(await all());
 const run=async()=>{try{await sync()}catch(e){setMsg('Sync failed: '+e.message)}reload()};
 const write=async(id,kind,data,extra={})=>{await put({id,kind,data,updated:Date.now(),dirty:true,...extra});await reload();run()};
 const live_=rows.filter(r=>!r.deleted), by=k=>live_.filter(r=>r.kind===k).sort((a,b)=>b.updated-a.updated);
 const s={...DEF,...by('settings')[0]?.data};
 const hist=by('rate').sort((a,b)=>b.data.date.localeCompare(a.data.date)), cur=hist[0]?.data;
 const rate=cur&&{...cur,p:calc(cur.usd,s.fx,s.adj)};
 const record=async(usd,source)=>{const d=day();await write('rate-'+d,'rate',{date:d,at:new Date().toISOString(),usd,source,p:calc(usd,s.fx,s.adj)})};
 const fetchLive=async()=>{try{const r=await fetch('https://api.gold-api.com/price/XAU',{cache:'no-store'});const j=await r.json();if(!r.ok||!(j.price>0))throw 0;
   const fresh=(await all()).find(x=>x.kind==='settings')?.data;Object.assign(s,fresh);await record(j.price,'live');setLive(true);setMsg('')}
  catch{setLive(false);setMsg('Live price unavailable. Showing your last saved rate, or enter one manually.')}};
 F(()=>{if(sb){sb.auth.getSession().then(r=>setUser(!!r.data.session||(!navigator.onLine&&!!localStorage.owner)));sb.auth.onAuthStateChange((e,se)=>{if(se){localStorage.owner=1;setUser(true)}if(e==='SIGNED_OUT'){delete localStorage.owner;setUser(false)}})}addEventListener('online',run)},[]);
 F(()=>{if(user)(async()=>{await run();await fetchLive()})()},[user]);
 if(!user)return h`<main><header><img src="logo.png"/></header><form class="box" onSubmit=${async e=>{e.preventDefault();const f=e.target;const {error}=await sb.auth.signInWithPassword({email:f.email.value,password:f.pw.value});setMsg(error?error.message:'')}}><h2>Owner sign in</h2><label>Email<input name="email" type="email" required/></label><label>Password<input name="pw" type="password" required/></label><button>Sign in</button><p class="note">${msg}</p></form></main>`;
 const P={s,rate,by,write,setMsg,hist};
 const stale=rate&&(rate.date!==day()||(rate.source==='live'&&!live));
 return h`<main><header><img src=${s.logo||'logo.png'} alt="AL ZEEN"/><p>${s.tag}</p></header><p class="note">${msg}</p>
 ${tab==='Home'&&h`<div>${rate?h`<div class="rates">${K.map(k=>h`<div class="box" key=${k}>${k}K gold<b>${rate.p[k].toFixed(2)}</b>AED / gram</div>`)}</div><p>International spot: USD ${rate.usd.toFixed(2)} per ounce (${rate.source}), ${new Date(rate.at).toLocaleString()}</p>${stale&&h`<p class="note">This is a saved rate, not a current live price.</p>`}`:h`<div class="box">No rate yet. Refresh the live price or enter one below.</div>`}
  <button onClick=${fetchLive}>Refresh live price</button><button class="alt" onClick=${()=>setTab('Poster')}>Make today’s poster</button>
  <form class="box" onSubmit=${e=>{e.preventDefault();const v=+e.target.v.value,u=e.target.u.value;if(!(v>0))return;setLive(false);record(u==='oz'?v:v/s.fx*31.1034768,'manual');setMsg('Manual rate saved')}}><h2>Manual price</h2><label>Price<input name="v" type="number" step="any" min="0" required/></label><label>Unit<select name="u"><option value="oz">USD per ounce</option><option value="g">AED per gram, 24K (before adjustment)</option></select></label><button>Save rate</button></form>
  ${by('photo')[0]&&h`<div class="grid"><img src=${by('photo')[0].img}/></div>`}</div>`}
 ${tab==='Poster'&&h`<${Poster} ...${P}/>`}
 ${tab==='Gallery'&&h`<${Gallery} ...${P}/>`}
 ${tab==='History'&&h`<${History} ...${P}/>`}
 ${tab==='Settings'&&h`<${Settings} key=${by('settings')[0]?.updated||0} ...${P}/>`}
 <nav>${['Home','Poster','Gallery','History','Settings'].map(t=>h`<button key=${t} class=${tab===t?'on':''} onClick=${()=>{setTab(t);setMsg('')}}>${t}</button>`)}</nav></main>`;
}
function Poster({s,rate,by,write,setMsg}){
 const [size,setSize]=S('WhatsApp Status'),[pid,setPid]=S(''),[title,setTitle]=S('Today’s Gold Rate'),ref=R(),seq=R(Promise.resolve());
 const photo=by('photo').find(p=>p.id===pid)?.img;
 F(()=>{if(rate)seq.current=seq.current.then(()=>draw(ref.current,size,s,rate,photo,title)).catch(()=>setMsg('Poster could not be drawn'))},[size,pid,title,JSON.stringify(rate),JSON.stringify(s)]);
 if(!rate)return h`<div class="box">Add a gold rate on Home first.</div>`;
 const make=async()=>{await seq.current;const url=ref.current.toDataURL('image/png');await save(url,'alzeen-'+rate.date+'.png');await write('poster-'+Date.now(),'poster',{size,date:rate.date},{img:url});setMsg('Poster saved')};
 return h`<div>${rate.date!==day()&&h`<p class="note">This poster uses the rate of ${rate.date}. Refresh on Home for today.</p>`}
  <label>Format<select value=${size} onChange=${e=>setSize(e.target.value)}>${Object.keys(SIZES).map(k=>h`<option key=${k}>${k}</option>`)}</select></label>
  <label>Heading<input value=${title} onInput=${e=>setTitle(e.target.value)}/></label>
  <label>Jewellery photo<select value=${pid} onChange=${e=>setPid(e.target.value)}><option value="">No photo</option>${by('photo').map(p=>h`<option key=${p.id} value=${p.id}>${p.data.name}</option>`)}</select></label>
  <button onClick=${make}>Download PNG</button><canvas ref=${ref}></canvas>
  <h2>Previous posters</h2><${Grid} items=${by('poster')} write=${write}/></div>`;
}
function Grid({items,write}){
 const [ask,setAsk]=S('');
 return h`<div class="grid">${items.length?items.map(p=>h`<div key=${p.id}><img src=${p.img}/><small>${p.data.name||p.data.date+' '+p.data.size}</small><br/><button class="alt" onClick=${()=>save(p.img,p.id+(p.kind==='poster'?'.png':'.jpg'))}>Save</button><button class="alt" onClick=${()=>ask===p.id?write(p.id,p.kind,p.data,{deleted:true}):setAsk(p.id)}>${ask===p.id?'Confirm delete':'Delete'}</button></div>`):'Nothing here yet.'}</div>`;
}
function Gallery({by,write,setMsg}){
 const add=async e=>{for(const f of [...e.target.files]){try{await write('photo-'+Date.now()+Math.random().toString(36).slice(2,6),'photo',{name:f.name},{img:await fileImg(f)})}catch(x){setMsg(x.message)}}e.target.value=''};
 return h`<div><label>Upload jewellery photos<input type="file" accept="image/*" multiple onChange=${add}/></label><${Grid} items=${by('photo')} write=${write}/></div>`;
}
function History({hist,setMsg}){
 const csv=()=>{const t=[['Date','USD per oz','Source',...K.map(k=>k+'K AED/g')],...hist.map(({data:d})=>[d.date,d.usd,d.source,...K.map(k=>d.p[k].toFixed(2))])].map(r=>r.join(',')).join('\r\n');save('data:text/csv;charset=utf-8,'+encodeURIComponent(t),'alzeen-gold-rates.csv')};
 return h`<div class="box"><h2>Daily rate history</h2><button onClick=${csv} disabled=${!hist.length}>Export CSV</button><table><tbody><tr><th>Date</th>${K.map(k=>h`<th key=${k}>${k}K</th>`)}</tr>${hist.map(({id,data:d})=>h`<tr key=${id}><td>${d.date}</td>${K.map(k=>h`<td key=${k}>${d.p[k].toFixed(2)}</td>`)}</tr>`)}</tbody></table></div>`;
}
function Settings({s,write,setMsg}){
 const [f,setF]=S(s),set=(k,v)=>setF(o=>({...o,[k]:v}));
 const inp=(k,l,t='text')=>h`<label>${l}<input type=${t} step="any" value=${f[k]} onInput=${e=>set(k,e.target.value)}/></label>`;
 return h`<div class="box"><h2>Shop settings</h2>${inp('name','Shop name')}${inp('tag','Tagline')}${inp('phone','Phone')}${inp('address','Address')}${inp('insta','Instagram')}${inp('fx','AED for 1 USD','number')}
  <h2>Add AED per gram</h2>${K.map(k=>h`<label key=${k}>${k}K adjustment<input type="number" step="any" value=${f.adj[k]} onInput=${e=>set('adj',{...f.adj,[k]:e.target.value})}/></label>`)}
  <label>Replace logo<input type="file" accept="image/*" onChange=${async e=>e.target.files[0]&&set('logo',await fileImg(e.target.files[0],700))}/></label>
  <button onClick=${async()=>{if(!(+f.fx>0))return setMsg('Enter a valid USD to AED rate');await write('settings','settings',{...f,fx:+f.fx});setMsg('Settings saved')}}>Save settings</button>
  ${sb?h`<button class="alt" onClick=${()=>sb.auth.signOut()}>Sign out</button>`:h`<p class="note">Cloud is not set up: data stays on this device only, with no sign in.</p>`}</div>`;
}
ReactDOM.createRoot(document.getElementById('root')).render(h`<${App}/>`);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
