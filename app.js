const {useState:S,useEffect:F,useRef:R}=React, h=htm.bind(React.createElement);
const sb=CONFIG.url&&window.supabase?supabase.createClient(CONFIG.url,CONFIG.anonKey):null;
const K=[24,22,21,18];
const DEF={name:'AL ZEEN Gold & Diamond Jewellery',tag:'Shine Brighter… With Al Zeen.',phone:'',address:'',insta:'',fb:'',snap:'',tiktok:'',wa:'',hours:'',fx:3.6725,adj:{24:0,22:0,21:0,18:0},logo:''};
/* shop formula: 24ct = dollar x 13.7628 / 116.64; other carats are a share of 24ct */
const PURITY={24:1,22:.920,21:.875,18:.750};
const calc=(usd,fx,adj)=>Object.fromEntries(K.map(k=>[k,Math.round((usd*13.7628/116.64*PURITY[k]+(+adj[k]||0)+1e-9)*100)/100]));
const day=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Dubai'});
/* live gold price (USD per ounce): main source, then backup */
const SOURCES=[['https://api.gold-api.com/price/XAU',j=>j.price],
 ['https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument/XAU/USD',j=>j[0].spreadProfilePrices[0].bid]];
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
const SIZES={'WhatsApp / Story / TikTok / Snapchat':[1080,1920],'Poster 2:3':[1080,1620],'Instagram / Facebook post':[1080,1350],Square:[1080,1080]};
const STYLES=['Silk','Layers','Fold','Podium','Arch','Sun light','Bokeh','Curtain','Sparkle','Rings'];
/* name, centre, edge, font colour */
const COLORS=`Royal purple,5b2591,1c0836,fbe7ad;Plum,6e1f5c,260a20,ffd9a0;Navy,14386b,040b1d,f6dc9a;Midnight blue,233a5e,0b1424,ffffff;Emerald,11605a,02211f,f7e3a6;Olive,65743f,1d2410,fff3cf;Forest,2f6b3c,0a2110,f4e7b0;Teal,16808a,05282d,ffffff;Wine,7d1831,24050e,ffdf9e;Ruby,a3162f,3a0610,fff0c2;Maroon,6b2320,1f0807,f3d18b;Coffee,7a4330,26120b,ffe6bd;Terracotta,b0613f,3d1b10,fff4e0;Bronze,8a6a2c,2a1d07,fff6d5;Black gold,3a3226,080706,e8c16a;Charcoal,4a4a52,111114,ffffff;Slate,4d6075,151d27,f4f7ff;Indigo,39348c,0f0d30,ffe39b;Violet,7b3fb5,2a0d47,ffffff;Magenta,a8246f,35061f,ffe8f1;Peacock,0d5f86,031c2b,ffe9a8;Aubergine,4a2545,170a16,f;Deep rose,8a3b55,2a0d18,f;Chocolate,5c3524,1a0d07,f;Petrol,0f4c5c,03161c,f;Bottle green,0c4a32,02170f,f;Cocoa,4f3b33,17100d,f;Sapphire,1b2a7a,070b26,f;Mulberry,5a1a55,1b0519,f;Graphite,34383f,0c0d10,f`.split(';').map(c=>{const [n,a,b,t]=c.split(',');return{n,a:'#'+a,b:'#'+b,t:'#'+t,light:false}});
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
const TINTS={'Classic gold':['#fbe3a2','#e9b957'],'White and gold':['#ffffff','#ebc978'],'Cream':['#fff2d2','#fff2d2'],'White':['#ffffff','#ffffff'],'Rose gold':['#f8cbb9','#e9a68f']};
const PHOTOS=[[.40,.79],[.18,.73],[.07,.63],[.17,.53],[.26,.61],[.68,.84],[.36,.63]];
/* font for each special day */
const FONTS={'Eid Al Fitr':'Amiri','Eid Al Adha':'Amiri','Ramadan':'Amiri','UAE National Day':'Cinzel','New Year':'Cinzel Decorative','Christmas':'Mountains of Christmas','Onam':'Berkshire Swash','Vishu':'Berkshire Swash','Diwali':'Cinzel Decorative','Akshaya Tritiya':'Cinzel Decorative','Valentine’s Day':'Great Vibes','Mother’s Day':'Great Vibes','Wedding season':'Great Vibes','New arrivals':'Oswald','Special offer':'Oswald'};
const shade=(hex,n)=>{const k=[.55,.65,.75,.87,1,1.08,1.16,1.24,1.32,1.4][n];return'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k)).toString(16).padStart(2,'0')).join('')};
/* social IDs: filled ones only, two on each line */
const pairs=list=>{const t=list.filter(l=>l[1]).map(([n,v])=>n+': '+v),out=[];for(let i=0;i<t.length;i+=2)out.push(t.slice(i,i+2).join('   |   '));return out};
async function draw(cv,o){
 const {size,s,rate,photo,bg,design,tone,day:occ,own,full,rates,q,tint,whole,extra,old}=o,[W,H]=SIZES[size];cv.width=W*q;cv.height=H*q;
 const x=cv.getContext('2d');x.scale(q,q);x.imageSmoothingQuality='high';
 const head=own||DAYS[occ],font=own?'Cormorant Garamond':FONTS[occ]||'Cormorant Garamond';
 try{await document.fonts.load(`700 60px "${font}"`,head||'A');await document.fonts.ready}catch{}
 const m=Math.min(1,H/1920),tall=H>1600,[main,acc]=TINTS[tint]||TINTS['Classic gold'],SERIF="'Times New Roman',Tinos,serif",TITLE="'Cormorant Garamond',serif";
 const lines=[['','📍 Address: ',s.address],['','📞 Contact Number: ',s.phone],['','💬 WhatsApp: ',s.wa||s.phone]].filter(l=>l[2]).concat(extra.filter(Boolean).map(t=>['','',t]));
 const lh=52*m,bottom=H-(tall?80:45*m),cy=bottom-lines.length*lh,boxTop=rates?cy-360*m:cy-40*m,titleY=boxTop-(rates?80*m:20);
 const top=tall?80:30*m,logoH=330*m,y0=top+logoH+(head?95*m:15),zone=titleY-70*m-y0;
 const pic=photo&&await load(photo),back=bg&&!(full&&pic)&&await load('bg'+bg+'.jpg'),base=COLORS[design%30];
 const c={...base,a:shade(base.a,tone),b:shade(base.b,tone)};
 const fade=(y1,y2,a)=>{const g=x.createLinearGradient(0,y1,0,y2);g.addColorStop(0,`rgba(8,4,8,${a})`);g.addColorStop(1,'rgba(8,4,8,0)');x.fillStyle=g;x.fillRect(0,Math.min(y1,y2),W,Math.abs(y2-y1))};
 const fit=(img,bx,by,bw,bh)=>{const k=Math.min(bw/img.width,bh/img.height);x.drawImage(img,bx+(bw-img.width*k)/2,by+(bh-img.height*k)/2,img.width*k,img.height*k)};
 if(full&&pic){const k=Math.max(W/pic.width,H/pic.height);x.drawImage(pic,(W-pic.width*k)/2,(H-pic.height*k)/2,pic.width*k,pic.height*k)}
 else if(back){const [a,b]=PHOTOS[bg-1],k=Math.min(W/back.width,zone/((b-a)*back.height)),w=back.width*k,h=back.height*k,l=(W-w)/2,t=y0+zone/2-(a+b)/2*h;
  x.fillStyle='#0d0812';x.fillRect(0,0,W,H);x.drawImage(back,l,t,w,h);
  [[t,t+120],[t+h,t+h-120]].forEach(([p,n])=>{const g=x.createLinearGradient(0,p,0,n);g.addColorStop(0,'#0d0812');g.addColorStop(1,'rgba(13,8,18,0)');x.fillStyle=g;x.fillRect(0,Math.min(p,n),W,120)});
  if(l>1)[[l,l+90],[l+w,l+w-90]].forEach(([p,n])=>{const g=x.createLinearGradient(p,0,n,0);g.addColorStop(0,'#0d0812');g.addColorStop(1,'rgba(13,8,18,0)');x.fillStyle=g;x.fillRect(Math.min(p,n),0,90,H)})}
 else scene(x,W,H,Math.floor(design/30),c,titleY-130*m);
 fade(0,y0+60,.6);fade(H,titleY-200*m,.88);
 const txt=(t,tx,y,px,col=main,f=SERIF,max=W-110,al='center')=>{x.fillStyle=col;x.textAlign=al;x.shadowColor='#000c';x.shadowBlur=5*q;x.font=`700 ${px}px ${f}`;x.fillText(t,tx,y,max);x.shadowColor='transparent'};
 fit(await load(s.logo||'logo.png'),W/2-280,top,560,logoH);
 if(head)txt(head,W/2,top+logoH+70*m,(font==='Great Vibes'?84:64)*m,acc,`"${font}",serif`);
 if(pic&&!full)fit(pic,80,y0,W-160,zone);
 const rule=y=>{x.strokeStyle=acc;x.lineWidth=2;x.beginPath();x.moveTo(230,y);x.lineTo(W/2-28,y);x.moveTo(W/2+28,y);x.lineTo(W-230,y);x.stroke();x.fillStyle=acc;x.beginPath();[[0,-16],[5,-5],[18,0],[5,5],[0,16],[-5,5],[-18,0],[-5,-5]].forEach(([a,b],i)=>i?x.lineTo(W/2+a,y+b):x.moveTo(W/2+a,y+b));x.fill()};
 if(rates){
  const when=old?new Date(rate.at):new Date(),tz={timeZone:'Asia/Dubai'};
  txt(old?'GOLD RATE':'GOLD RATE - As of Now',W/2,titleY,68*m,main,TITLE);
  txt(when.toLocaleDateString('en-GB',{...tz,day:'numeric',month:'long',year:'numeric'}).toUpperCase()+'  |  '+when.toLocaleTimeString('en-US',{...tz,hour:'numeric',minute:'2-digit'}),W/2,titleY+48*m,36*m);
  const frame=(a,b,w,h)=>{const n=18;x.beginPath();x.moveTo(a+n,b);x.lineTo(a+w-n,b);x.quadraticCurveTo(a+w-n,b+n,a+w,b+n);x.lineTo(a+w,b+h-n);x.quadraticCurveTo(a+w-n,b+h-n,a+w-n,b+h);x.lineTo(a+n,b+h);x.quadraticCurveTo(a+n,b+h-n,a,b+h-n);x.lineTo(a,b+n);x.quadraticCurveTo(a+n,b+n,a+n,b);x.closePath()};
  K.forEach((k,i)=>{const bw=455,bh=140*m,bx=60+(i%2)*505,by=boxTop+Math.floor(i/2)*165*m;
   frame(bx,by,bw,bh);x.fillStyle='rgba(10,6,8,.55)';x.fill();x.strokeStyle=acc;x.lineWidth=2.5;x.stroke();frame(bx+8,by+8,bw-16,bh-16);x.lineWidth=1;x.stroke();
   const v=whole?Math.round(rate.p[k]):+rate.p[k].toFixed(2);
   txt(`${k} CT - ${v} Dhm`,bx+bw/2,by+66*m,52*m,main,SERIF,bw-36);txt('/ 1 Gram',bx+bw/2,by+114*m,40*m)});
  rule(cy-22*m)}
 lines.forEach(([ic,label,v],i)=>{const y=cy+(i+.75)*lh,a=115,b=y-11*m;x.save();x.fillStyle=x.strokeStyle=acc;x.lineWidth=3.5;x.beginPath();
  if(ic==='pin'){x.arc(a,b-6,12,Math.PI*.8,Math.PI*.2);x.lineTo(a,b+18);x.closePath();x.stroke()}
  if(ic==='tel'){x.strokeRect(a-10,b-17,20,34);x.fillRect(a-4,b+9,8,3)}
  if(ic==='wa'){x.arc(a,b,16,0,7);x.stroke();x.beginPath();x.moveTo(a-14,b+8);x.lineTo(a-18,b+19);x.lineTo(a-6,b+15);x.fill();x.beginPath();x.arc(a+4,b-4,10,Math.PI*.5,Math.PI);x.lineWidth=5;x.stroke()}
  x.restore();txt(label+(v||''),ic?150:W/2,y,34*m,main,SERIF,ic?W-210:W-110,ic?'left':'center')});
 x.strokeStyle=acc+'88';x.lineWidth=2;x.strokeRect(20,20,W-40,H-40);
}
function App(){
 const [rows,setRows]=S([]),[tab,setTab]=S('Poster'),[msg,setMsg]=S(''),[user,setUser]=S(!sb),[live,setLive]=S(false);
 const reload=async()=>setRows(await all());
 const run=async()=>{try{await sync()}catch(e){setMsg('Sync failed: '+e.message)}reload()};
 const write=async(id,kind,data,extra={})=>{await put({id,kind,data,updated:Date.now(),dirty:true,...extra});await reload();run()};
 const live_=rows.filter(r=>!r.deleted), by=k=>live_.filter(r=>r.kind===k).sort((a,b)=>b.updated-a.updated);
 const s={...DEF,...by('settings')[0]?.data};
 const hist=by('rate').sort((a,b)=>b.data.date.localeCompare(a.data.date)), cur=hist[0]?.data;
 const rate=cur&&{...cur,p:calc(cur.usd,s.fx,s.adj)};
 const record=async(usd,source)=>{if(source==='manual')localStorage.manual=day();const d=day();await write('rate-'+d,'rate',{date:d,at:new Date().toISOString(),usd,source,p:calc(usd,s.fx,s.adj)})};
 const [spot,setSpot]=S(null);
 const fetchLive=async(force)=>{if(force)delete localStorage.manual;let price,why='';
  for(const [url,read] of SOURCES){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);
   try{const r=await fetch(url,{cache:'no-store',signal:c.signal});if(!r.ok)throw Error('HTTP '+r.status);const v=+read(await r.json());if(!(v>0))throw Error('no price');price=v}
   catch(e){why=e.name==='AbortError'?'timeout':e.message}finally{clearTimeout(t)}
   if(price)break}
  if(!price){setLive(false);setMsg('Live price unavailable ('+why+'). Check internet, or enter the dollar rate manually.');return}
  setSpot({price,at:new Date()});setMsg('');
  if(localStorage.manual===day())return;
  try{const fresh=(await all()).find(x=>x.kind==='settings')?.data;Object.assign(s,fresh);await record(price,'live');setLive(true)}catch(e){setMsg('Rate could not be saved: '+e.message)}};
 F(()=>{if(sb){sb.auth.getSession().then(r=>setUser(!!r.data.session||(!navigator.onLine&&!!localStorage.owner)));sb.auth.onAuthStateChange((e,se)=>{if(se){localStorage.owner=1;setUser(true)}if(e==='SIGNED_OUT'){delete localStorage.owner;setUser(false)}})}addEventListener('online',run)},[]);
 F(()=>{if(user)(async()=>{await run();await fetchLive()})()},[user]);
 const fl=R();fl.current=fetchLive;
 F(()=>{if(!user)return;const f=()=>{if(!document.hidden)fl.current()},t=setInterval(f,300000);document.addEventListener('visibilitychange',f);return()=>{clearInterval(t);document.removeEventListener('visibilitychange',f)}},[user]);
 if(!user)return h`<main><header><img src="logo.png"/></header><form class="box" onSubmit=${async e=>{e.preventDefault();const f=e.target;const {error}=await sb.auth.signInWithPassword({email:f.email.value,password:f.pw.value});setMsg(error?error.message:'')}}><h2>Owner sign in</h2><label>Email<input name="email" type="email" required/></label><label>Password<input name="pw" type="password" required/></label><button>Sign in</button><p class="note">${msg}</p></form></main>`;
 const P={s,rate,by,write,setMsg,hist,live,record,fetchLive,spot};
 const stale=rate&&(rate.date!==day()||(rate.source==='live'&&!live));
 return h`<main><header><img src=${s.logo||'logo.png'} alt="AL ZEEN"/><p>${s.tag}</p></header><p class="note">${msg}</p>
 ${tab==='Home'&&h`<div>${rate?h`<div class="rates">${K.map(k=>h`<div class="box" key=${k}>${k}K gold<b>${rate.p[k].toFixed(2)}</b>AED / gram</div>`)}</div><p>International spot: USD ${rate.usd.toFixed(2)} per ounce (${rate.source}), ${new Date(rate.at).toLocaleString()}</p>${stale&&h`<p class="note">This is a saved rate, not a current live price.</p>`}`:h`<div class="box">No rate yet. Refresh the live price or enter one below.</div>`}
  <button onClick=${()=>fetchLive(true)}>Refresh live price</button>
  <div class="box"><h2>Add AED per gram</h2><div class="rates">${K.map(k=>h`<label key=${k+':'+s.adj[k]}>${k}K + AED<input type="number" step="any" defaultValue=${s.adj[k]} onBlur=${e=>+e.target.value!==+s.adj[k]&&write('settings','settings',{...s,adj:{...s.adj,[k]:+e.target.value||0}})}/></label>`)}</div></div><button class="alt" onClick=${()=>setTab('Poster')}>Make today’s poster</button>
  <form class="box" onSubmit=${e=>{e.preventDefault();const v=+e.target.v.value,u=e.target.u.value;if(!(v>0))return;setLive(false);record(u==='oz'?v:v*116.64/13.7628,'manual');setMsg('Manual rate saved')}}><h2>Manual price</h2><label>Price<input name="v" type="number" step="any" min="0" required/></label><label>Unit<select name="u"><option value="oz">USD per ounce</option><option value="g">AED per gram, 24K (before adjustment)</option></select></label><button>Save rate</button></form>
  ${by('photo')[0]&&h`<div class="grid"><img src=${by('photo')[0].img}/></div>`}</div>`}
 ${tab==='Poster'&&h`<${Poster} ...${P}/>`}
 ${tab==='Gallery'&&h`<${Gallery} ...${P}/>`}
 ${tab==='History'&&h`<${History} ...${P}/>`}
 ${tab==='Settings'&&h`<${Settings} key=${by('settings')[0]?.updated||0} ...${P}/>`}
 <nav>${['Poster','Home','Gallery','History','Settings'].map(t=>h`<button key=${t} class=${tab===t?'on':''} onClick=${()=>{setTab(t);setMsg('')}}>${t==='Poster'?'Share':t==='Home'?'Rates':t}</button>`)}</nav></main>`;
}
function Poster({s,rate,by,write,setMsg,live,record,fetchLive,spot}){
 const saved=(()=>{try{return JSON.parse(localStorage.look2)||{}}catch{return {}}})();
 const [o,setO]=S({size:Object.keys(SIZES)[0],bg:2,design:0,tone:4,occ:Object.keys(DAYS)[0],own:'',pid:'',full:false,rates:true,q:2,tint:'Classic gold',whole:false,other:'',insta:'',oldHead:'',oldLine:'',...saved}),[ready,setReady]=S(false),[tick,setTick]=S(0),[usd,setUsd]=S('');
 const ref=R(),seq=R(Promise.resolve()),file=R(),ver=R(0),set=(k,v)=>setO(p=>({...p,[k]:v}));
 const photo=by('photo').find(p=>p.id===o.pid)?.img,rates=o.rates&&!!rate,old=!!rate&&(rate.date!==day()||(rate.source==='live'&&!live));
 F(()=>{const t=setInterval(()=>setTick(n=>n+1),60000);return()=>clearInterval(t)},[]);
 F(()=>{const v=++ver.current;setReady(false);try{localStorage.look2=JSON.stringify(o)}catch{}
  seq.current=seq.current.then(async()=>{if(v!==ver.current)return;await draw(ref.current,{...o,s,rate,photo,day:o.occ,rates,old,extra:[o.oldHead,o.oldLine,o.other,...pairs([['📸 Instagram',s.insta||o.insta],['📘 Facebook',s.fb],['👻 Snapchat',s.snap],['🎵 TikTok',s.tiktok]]),s.hours&&'🕒 Open: '+s.hours]});
   const b=await new Promise(r=>ref.current.toBlob(r,'image/jpeg',.95));if(v!==ver.current)return;file.current=new File([b],'alzeen-gold-rate.jpg',{type:'image/jpeg'});setReady(true)}).catch(()=>setMsg('Poster could not be drawn'))},[o,tick,old,!!photo,JSON.stringify(rate),JSON.stringify(s)]);
 const keep=()=>{const c=document.createElement('canvas');c.width=1080;c.height=1080*ref.current.height/ref.current.width;c.getContext('2d').drawImage(ref.current,0,0,c.width,c.height);return write('poster-'+Date.now(),'poster',{size:o.size,date:day()},{img:c.toDataURL('image/jpeg',.9)})};
 const share=async()=>{const f=file.current;if(!navigator.canShare?.({files:[f]}))return setMsg('Sharing is not supported here. Use Download.');try{await navigator.share({files:[f]})}catch{return}await keep()};
 const down=async()=>{const a=document.createElement('a');a.href=URL.createObjectURL(file.current);a.download=file.current.name;a.click();await keep()};
 const sel=(l,k,opts,num)=>h`<label>${l}<select value=${o[k]} onChange=${e=>set(k,num?+e.target.value:e.target.value)}>${opts.map(([v,n])=>h`<option key=${v} value=${v}>${n}</option>`)}</select></label>`;
 const names=a=>a.map(k=>[k,k]);
 return h`<div>
  <div class="box"><p class="note">${spot?`Live dollar rate: ${spot.price.toFixed(2)} (${spot.at.toLocaleTimeString()})`:'Live dollar rate: not received yet'}${rate?.source==='manual'?' — poster is using your manual rate. Press "Use live price".':''}</p><label>Dollar rate (USD per ounce)<input type="number" inputMode="decimal" step="any" placeholder=${rate?rate.usd.toFixed(2):''} value=${usd} onInput=${e=>setUsd(e.target.value)}/></label>
  <button onClick=${()=>{if(+usd>0){record(+usd,'manual');setUsd('')}}}>Set rate</button><button class="alt" onClick=${()=>fetchLive(true)}>Use live price</button>
  ${(+usd>0||rate)&&h`<div class="rates">${K.map(k=>h`<div class="box" key=${k}>${k} CT<b>${calc(+usd>0?+usd:rate.usd,0,s.adj)[k].toFixed(2)}</b>Dhm / gram</div>`)}</div>`}${+usd>0&&h`<p class="note">Press Set rate to put these on the poster.</p>`}${old&&h`<p class="note">Old rate from ${rate.date}. Refresh before sharing.</p>`}</div>
  <button style=${{width:'100%',fontSize:22,padding:16}} disabled=${!ready} onClick=${share}>${ready?'Share to status / story':'Preparing…'}</button>
  <canvas ref=${ref}></canvas><button disabled=${!ready} onClick=${down}>Download</button>
  <h2>Background</h2><div style=${{display:'flex',gap:8,overflowX:'auto'}}>${[2,4,6,1,3,5,7,0].map(n=>h`<button key=${n} class="alt" style=${{flex:'none',padding:2,borderRadius:10,borderWidth:o.bg===n?4:1}} onClick=${()=>set('bg',n)}>${n?h`<img src=${'bg'+n+'.jpg'} style=${{width:64,height:96,objectFit:'cover',display:'block',borderRadius:8}}/>`:h`<span style=${{display:'block',width:64,lineHeight:'30px'}}>Colour designs</span>`}</button>`)}</div>
  <div class="box">
  <label>Colour (30)<select value=${o.design%30} onChange=${e=>setO(p=>({...p,bg:0,design:Math.floor(p.design/30)*30+ +e.target.value}))}>${COLORS.map((c,i)=>h`<option key=${i} value=${i}>${c.n}</option>`)}</select></label>
  <label>Shade<select value=${o.tone} onChange=${e=>setO(p=>({...p,bg:0,tone:+e.target.value}))}>${[0,1,2,3,4,5,6,7,8,9].map(i=>h`<option key=${i} value=${i}>${i+1}</option>`)}</select></label>
  <label>Pattern<select value=${Math.floor(o.design/30)} onChange=${e=>setO(p=>({...p,bg:0,design:+e.target.value*30+p.design%30}))}>${STYLES.map((n,i)=>h`<option key=${i} value=${i}>${n}</option>`)}</select></label>
  ${sel('Special day','occ',names(Object.keys(DAYS)))}<label>Own heading or offer<input value=${o.own} onInput=${e=>set('own',e.target.value)}/></label>
  ${sel('Font colour','tint',names(Object.keys(TINTS)))}
  <label>Rate style<select value=${o.whole?1:0} onChange=${e=>set('whole',e.target.value==='1')}><option value="0">With decimals</option><option value="1">Whole number</option></select></label>
  ${sel('Size','size',names(Object.keys(SIZES)))}${sel('Quality','q',[[1,'HD'],[2,'4K']],true)}
  <h2>Shop details (bottom of poster)</h2>
  ${[['address','📍 Address'],['phone','📞 Contact number'],['wa','💬 WhatsApp number'],['insta','📸 Instagram ID'],['fb','📘 Facebook ID'],['snap','👻 Snapchat ID'],['tiktok','🎵 TikTok ID'],['hours','🕒 Shop opening time']].map(([k,l])=>h`<label key=${k+s[k]}>${l}<input defaultValue=${s[k]} onBlur=${e=>e.target.value!==s[k]&&write('settings','settings',{...s,[k]:e.target.value})}/></label>`)}
  ${[['oldHead','Old gold heading'],['oldLine','Old gold line'],['other','Any other line']].map(([k,l])=>h`<label key=${k}>${l}<input value=${o[k]} onInput=${e=>set(k,e.target.value)}/></label>`)}
  ${sel('My jewellery photo (add in Gallery)','pid',[['','No photo'],...by('photo').map(p=>[p.id,p.data.name])])}
  <button class="alt" onClick=${()=>set('full',!o.full)}>${o.full?'My photo: full screen':'My photo: on background'}</button><button class="alt" onClick=${()=>set('rates',!o.rates)}>${o.rates?'Gold rate: shown':'Gold rate: hidden'}</button></div>
  <h2>Previous posters</h2><${Grid} items=${by('poster')} write=${write}/></div>`;
}
/* share the app link: AirDrop on iPhone, WhatsApp / Quick Share on Android */
async function shareApp(setMsg){
 const url=new URL('./',location.href).href;
 try{if(navigator.share)await navigator.share({title:'AL ZEEN GOLD STUDIO',url});else{await navigator.clipboard.writeText(url);setMsg('App link copied: '+url)}}
 catch(e){if(e.name!=='AbortError')setMsg('Copy this link and send it: '+url)}
}
function Grid({items,write}){
 const [ask,setAsk]=S('');
 return h`<div class="grid">${items.length?items.map(p=>h`<div key=${p.id}><img src=${p.img}/><small>${p.data.name||p.data.date+' '+p.data.size}</small><br/><button class="alt" onClick=${()=>save(p.img,p.id+'.jpg')}>Save</button><button class="alt" onClick=${()=>ask===p.id?write(p.id,p.kind,p.data,{deleted:true}):setAsk(p.id)}>${ask===p.id?'Confirm delete':'Delete'}</button></div>`):'Nothing here yet.'}</div>`;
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
 return h`<div class="box"><button style=${{width:'100%'}} onClick=${()=>shareApp(setMsg)}>Share App (AirDrop / WhatsApp)</button>
  <p class="note">iPhone: open the link in Safari → Share → Add to Home Screen.<br/>Android: open the link in Chrome → ⋮ → Install app (or Add to Home screen).</p><h2>Shop settings</h2>${inp('name','Shop name')}${inp('tag','Tagline')}${inp('phone','📞 Phone')}${inp('address','📍 Address')}${inp('wa','💬 WhatsApp number')}${inp('insta','📸 Instagram ID')}${inp('fb','📘 Facebook ID')}${inp('snap','👻 Snapchat ID')}${inp('tiktok','🎵 TikTok ID')}${inp('hours','Shop opening time (example: 9 AM to 10 PM)')}
  <h2>Add AED per gram</h2>${K.map(k=>h`<label key=${k}>${k}K adjustment<input type="number" step="any" value=${f.adj[k]} onInput=${e=>set('adj',{...f.adj,[k]:e.target.value})}/></label>`)}
  <label>Replace logo<input type="file" accept="image/*" onChange=${async e=>e.target.files[0]&&set('logo',await fileImg(e.target.files[0],700))}/></label>
  <button onClick=${async()=>{if(!(+f.fx>0))return setMsg('Enter a valid USD to AED rate');await write('settings','settings',{...f,fx:+f.fx});setMsg('Settings saved')}}>Save settings</button>
  ${sb?h`<button class="alt" onClick=${()=>sb.auth.signOut()}>Sign out</button>`:h`<p class="note">Cloud is not set up: data stays on this device only, with no sign in.</p>`}</div>`;
}
ReactDOM.createRoot(document.getElementById('root')).render(h`<${App}/>`);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
