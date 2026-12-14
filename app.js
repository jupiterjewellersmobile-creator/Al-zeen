const {useState:S,useEffect:F,useRef:R}=React, h=htm.bind(React.createElement);
const sb=CONFIG.url&&window.supabase?supabase.createClient(CONFIG.url,CONFIG.anonKey):null;
const K=[24,22,21,18];
const DEF={name:'AL ZEEN Gold & Diamond Jewellery',tag:'Shine Brighter… With Al Zeen.',phone:'',address:'',insta:'',hours:'',fx:3.6725,adj:{24:0,22:0,21:0,18:0},logo:''};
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
const SIZES={'WhatsApp / Story / TikTok / Snapchat':[1080,1920],'Instagram / Facebook post':[1080,1350],Square:[1080,1080]};
const STYLES=['Silk','Layers','Fold','Podium','Arch','Sun light','Bokeh','Curtain','Sparkle','Rings'];
/* name, centre, edge, font colour */
const COLORS=`Royal purple,5b2591,1c0836,fbe7ad;Plum,6e1f5c,260a20,ffd9a0;Navy,14386b,040b1d,f6dc9a;Midnight blue,233a5e,0b1424,ffffff;Emerald,11605a,02211f,f7e3a6;Olive,65743f,1d2410,fff3cf;Forest,2f6b3c,0a2110,f4e7b0;Teal,16808a,05282d,ffffff;Wine,7d1831,24050e,ffdf9e;Ruby,a3162f,3a0610,fff0c2;Maroon,6b2320,1f0807,f3d18b;Coffee,7a4330,26120b,ffe6bd;Terracotta,b0613f,3d1b10,fff4e0;Bronze,8a6a2c,2a1d07,fff6d5;Black gold,3a3226,080706,e8c16a;Charcoal,4a4a52,111114,ffffff;Slate,4d6075,151d27,f4f7ff;Indigo,39348c,0f0d30,ffe39b;Violet,7b3fb5,2a0d47,ffffff;Magenta,a8246f,35061f,ffe8f1;Peacock,0d5f86,031c2b,ffe9a8;Blush pink,f8c9cd,e79aa3,5a1030;Rose,f3d3c8,cf9c8c,4a1c14;Ivory,fffaf0,e6d5b3,5a3a0a;Champagne,f7e7c4,cfae72,3b2606;Pearl,f7f7fa,c9ccd8,1d2346;Sky,d9efff,8fbfe6,0c2e57;Mint,dcf5e8,93cdb2,0d3d2b;Lavender,eadcff,b49ae0,2f1158;Peach,ffe0c2,f2a877,4d1f05`.split(';').map(c=>{const [n,a,b,t]=c.split(',');return{n,a:'#'+a,b:'#'+b,t:'#'+t,light:parseInt(a.slice(0,2),16)>200}});
const DAYS={'Today’s gold rate':'','Eid Al Fitr':'Eid Mubarak','Eid Al Adha':'Eid Al Adha Mubarak','Ramadan':'Ramadan Kareem','UAE National Day':'Happy UAE National Day','New Year':'Happy New Year','Christmas':'Merry Christmas','Onam':'Happy Onam','Vishu':'Happy Vishu','Diwali':'Happy Diwali','Akshaya Tritiya':'Happy Akshaya Tritiya','Valentine’s Day':'Happy Valentine’s Day','Mother’s Day':'Happy Mother’s Day','Wedding season':'Wedding Collection','New arrivals':'New Arrivals','Special offer':'Special Offer'};
function scene(x,W,H,st,c,floor){
 const g=x.createRadialGradient(W/2,H*.38,50,W/2,H*.45,H*.75);g.addColorStop(0,c.a);g.addColorStop(1,c.b);x.fillStyle=g;x.fillRect(0,0,W,H);
 const hi='rgba(255,255,255,.09)',lo='rgba(0,0,0,.2)',n=i=>(Math.sin(i*91.7+st)*43758.5)%1;
 const poly=(p,f)=>{x.fillStyle=f;x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.fill()};
 const dot=(a,b,r,f)=>{x.fillStyle=f;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
 if(st===0)for(let i=0;i<6;i++){const y=i*H/5;x.fillStyle=i%2?hi:lo;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(W*.3,y+330,W*.7,y-200,W,y+90);x.lineTo(W,y+230);x.bezierCurveTo(W*.7,y,W*.3,y+470,0,y+150);x.fill()}
 if(st===1){x.shadowColor='#0009';x.shadowBlur=50;x.shadowOffsetY=20;[.72,.5,.28].forEach((k,i)=>poly([[0,0],[W,0],[W,H*k],[W*.8,H*(k+.06)],[0,H*(k-.04)]],i%2?c.b+'aa':c.a+'aa'));x.shadowColor='transparent'}
 if(st===2){x.shadowColor='#000c';x.shadowBlur=60;x.shadowOffsetY=30;poly([[0,0],[W,0],[W,H*.1],[0,H*.27]],c.a);x.shadowColor='transparent'}
 if(st===3)[[430,0],[300,-55]].forEach(([r,dy])=>{const y=floor+dy;x.fillStyle=c.b;x.beginPath();x.ellipse(W/2,y+55,r,55,0,0,7);x.fill();x.fillRect(W/2-r,y,r*2,55);x.fillStyle=c.a;x.beginPath();x.ellipse(W/2,y,r,55,0,0,7);x.fill();x.strokeStyle=c.t+'66';x.lineWidth=3;x.stroke()});
 if(st===4){[[400,lo],[350,hi]].forEach(([r,f])=>{x.fillStyle=f;x.beginPath();x.arc(W/2,H*.2+r,r,Math.PI,0);x.lineTo(W/2+r,floor);x.lineTo(W/2-r,floor);x.fill()})}
 if(st===5)for(let i=0;i<7;i++){const a=i*260-500;poly([[a,0],[a+90,0],[a+800,H],[a+650,H]],hi)}
 if(st===6)for(let i=1;i<60;i++)dot(Math.abs(n(i))*W,Math.abs(n(i+70))*H,12+Math.abs(n(i+9))*55,c.t+'18');
 if(st===7)for(let a=0;a<W;a+=135){const v=x.createLinearGradient(a,0,a+135,0);v.addColorStop(0,lo);v.addColorStop(.5,hi);v.addColorStop(1,lo);x.fillStyle=v;x.fillRect(a,0,135,H)}
 if(st===8)for(let i=1;i<45;i++){const a=Math.abs(n(i))*W,b=Math.abs(n(i+50))*H,r=8+Math.abs(n(i+3))*22,q=r*.2;poly([[a,b-r],[a+q,b-q],[a+r,b],[a+q,b+q],[a,b+r],[a-q,b+q],[a-r,b],[a-q,b-q]],c.t+'88')}
 if(st===9)for(let r=200;r<1400;r+=130){x.strokeStyle=c.t+'2a';x.lineWidth=3;x.beginPath();x.arc(W/2,H*.4,r,0,7);x.stroke()}
}
async function draw(cv,o){
 const {size,s,rate,photo,design,day:occ,full,rates}=o,[W,H]=SIZES[size];cv.width=W;cv.height=H;const x=cv.getContext('2d');await document.fonts.ready;
 const st=Math.floor(design/30),base=COLORS[design%30],tall=H>1600,pic=photo&&await load(photo),cover=full&&pic;
 const c=cover?{...base,t:base.light?'#fff3cf':base.t,b:'#000000',light:false}:base;
 const top=tall?120:45,bottom=H-(tall?150:45),footer=210,rh=rates?(tall?420:190):0,ry=bottom-footer-rh,lh=tall?280:H>1200?230:170;
 if(cover){const k=Math.max(W/pic.width,H/pic.height);x.drawImage(pic,(W-pic.width*k)/2,(H-pic.height*k)/2,pic.width*k,pic.height*k);
  [[0,H*.3],[H,ry-220]].forEach(([a,b])=>{const g=x.createLinearGradient(0,a,0,b);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,Math.min(a,b),W,Math.abs(b-a))})}
 else scene(x,W,H,st,c,ry-90);
 x.strokeStyle=c.t;x.lineWidth=3;x.strokeRect(28,28,W-56,H-56);
 const text=(t,y,px,cx=W/2,max=W-120,font="'Cormorant Garamond',serif")=>{x.fillStyle=c.t;x.textAlign='center';x.shadowColor=c.light?'#ffffffaa':'#000000aa';x.shadowBlur=10;x.font=`700 ${px}px ${font}`;x.fillText(t,cx,y,max);x.shadowColor='transparent'};
 const fit=(img,bx,by,bw,bh)=>{const k=Math.min(bw/img.width,bh/img.height);x.drawImage(img,bx+(bw-img.width*k)/2,by+(bh-img.height*k)/2,img.width*k,img.height*k)};
 const box=(bx,by,bw,bh)=>{x.fillStyle=c.light?'rgba(255,255,255,.6)':'rgba(0,0,0,.45)';x.beginPath();x.roundRect?x.roundRect(bx,by,bw,bh,28):x.rect(bx,by,bw,bh);x.fill();x.strokeStyle=c.t+'aa';x.stroke()};
 if(c.light){x.fillStyle='#2b1435';x.fillRect(W/2-lh*.6,top,lh*1.2,lh)}
 fit(await load(s.logo||'logo.png'),W/2-lh*.6,top+8,lh*1.2,lh-16);
 const hy=top+lh+(tall?100:72);text(DAYS[occ]||occ,hy,tall?86:62);
 const now=new Date(),tz={timeZone:'Asia/Dubai'};text(now.toLocaleDateString('en-GB',{...tz,weekday:'long',day:'numeric',month:'long',year:'numeric'})+'  |  '+now.toLocaleTimeString('en-US',{...tz,hour:'numeric',minute:'2-digit'}),hy+48,32,W/2,W-120,'Jost,sans-serif');
 const y0=hy+70,h=ry-y0-(st===3?120:30);
 if(!cover){if(pic){x.shadowColor='#0008';x.shadowBlur=40;fit(pic,80,y0,W-160,h);x.shadowColor='transparent'}else text(s.tag,y0+h/2,56)}
 if(rates){K.forEach((k,i)=>{const bw=tall?465:232,bh=tall?180:135,bx=tall?65+(i%2)*485:58+i*244,by=ry+(tall?Math.floor(i/2)*195:0);box(bx,by,bw,bh);text(k+'K',by+(tall?52:40),tall?46:36,bx+bw/2);text(rate.p[k].toFixed(2),by+(tall?144:108),tall?88:54,bx+bw/2,bw-20,'Jost,sans-serif')});
  text('AED per gram  |  '+rate.date,ry+rh-6,28,W/2,W-120,'Jost,sans-serif')}
 const fy=bottom-footer;text(s.tag,fy+50,42);text(s.name,fy+95,38);text([s.phone,s.insta].filter(Boolean).join('   '),fy+135,34,W/2,W-120,'Jost,sans-serif');text(s.address,fy+168,28,W/2,W-120,'Jost,sans-serif');if(s.hours)text('Open: '+s.hours,fy+206,30,W/2,W-120,'Jost,sans-serif');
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
 const [size,setSize]=S(Object.keys(SIZES)[0]),[pid,setPid]=S(''),[design,setDesign]=S(0),[occ,setOcc]=S(Object.keys(DAYS)[0]),[own,setOwn]=S(''),[full,setFull]=S(false),[rates,setRates]=S(true),ref=R(),seq=R(Promise.resolve());
 const photo=by('photo').find(p=>p.id===pid)?.img,showRates=rates&&!!rate;
 const paint=()=>seq.current=seq.current.then(()=>draw(ref.current,{size,s,rate,photo,design,day:own||occ,full,rates:showRates})).catch(()=>setMsg('Poster could not be drawn'));
 F(()=>{paint()},[size,pid,design,occ,own,full,showRates,JSON.stringify(rate),JSON.stringify(s)]);
 const out=async share=>{await paint();const url=ref.current.toDataURL('image/png'),name='alzeen-'+Date.now()+'.png';
  if(share){const bin=atob(url.split(',')[1]),f=new File([Uint8Array.from(bin,ch=>ch.charCodeAt(0))],name,{type:'image/png'});
   if(!navigator.canShare?.({files:[f]}))return setMsg('Sharing is not supported here. Use Download.');
   try{await navigator.share({files:[f]})}catch{return}}else await save(url,name);
  await write('poster-'+Date.now(),'poster',{size,date:day()},{img:url})};
 const pick=d=>setDesign((d+300)%300), st=Math.floor(design/30), col=design%30;
 const sel=(l,v,set,opts)=>h`<label>${l}<select value=${v} onChange=${e=>set(e.target.value)}>${opts.map(([k,n])=>h`<option key=${k} value=${k}>${n}</option>`)}</select></label>`;
 return h`<div>${showRates&&rate.date!==day()&&h`<p class="note">This poster uses the rate of ${rate.date}. Refresh on Home for today.</p>`}
  ${sel('Special day',occ,setOcc,Object.keys(DAYS).map(k=>[k,k]))}<label>Or type your own heading<input value=${own} onInput=${e=>setOwn(e.target.value)}/></label>
  ${sel('Jewellery photo (upload in Gallery)',pid,setPid,[['','No photo'],...by('photo').map(p=>[p.id,p.data.name])])}
  <button class="alt" onClick=${()=>setFull(!full)}>${full?'Photo: full screen':'Photo: on design'}</button><button class="alt" onClick=${()=>setRates(!rates)}>${rates?'Gold rate: shown':'Gold rate: hidden'}</button>
  ${sel('Design style',st,v=>pick(+v*30+col),STYLES.map((n,i)=>[i,n]))}${sel('Colour',col,v=>pick(st*30+ +v),COLORS.map((c,i)=>[i,c.n]))}
  <button class="alt" onClick=${()=>pick(design-1)}>Previous</button><button class="alt" onClick=${()=>pick(design+1)}>Next</button> Design ${design+1} of 300
  ${sel('Size',size,setSize,Object.keys(SIZES).map(k=>[k,k]))}
  <canvas ref=${ref}></canvas><button onClick=${()=>out(true)}>Share</button><button onClick=${()=>out(false)}>Download</button>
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
 return h`<div class="box"><h2>Shop settings</h2>${inp('name','Shop name')}${inp('tag','Tagline')}${inp('phone','Phone')}${inp('address','Address')}${inp('insta','Instagram')}${inp('hours','Shop opening time (example: 9 AM to 10 PM)')}${inp('fx','AED for 1 USD','number')}
  <h2>Add AED per gram</h2>${K.map(k=>h`<label key=${k}>${k}K adjustment<input type="number" step="any" value=${f.adj[k]} onInput=${e=>set('adj',{...f.adj,[k]:e.target.value})}/></label>`)}
  <label>Replace logo<input type="file" accept="image/*" onChange=${async e=>e.target.files[0]&&set('logo',await fileImg(e.target.files[0],700))}/></label>
  <button onClick=${async()=>{if(!(+f.fx>0))return setMsg('Enter a valid USD to AED rate');await write('settings','settings',{...f,fx:+f.fx});setMsg('Settings saved')}}>Save settings</button>
  ${sb?h`<button class="alt" onClick=${()=>sb.auth.signOut()}>Sign out</button>`:h`<p class="note">Cloud is not set up: data stays on this device only, with no sign in.</p>`}</div>`;
}
ReactDOM.createRoot(document.getElementById('root')).render(h`<${App}/>`);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
