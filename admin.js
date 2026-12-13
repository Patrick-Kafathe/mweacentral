(()=>{
const KEY='mwea-draft',DEFAULT_HASH='957ce7bedf39501e20e1ce28e76b7497f576c5316917c74fe4fab3bd2061711d';
const copy=o=>JSON.parse(JSON.stringify(o));
const published=window.CONTENT;
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const merge=d=>({...copy(published),...d,settings:{...published.settings,...d.settings}});
let C=copy(published),draft=false,rev=null,linked=false,saving=false,again=false,syncError='';
try{const d=JSON.parse(ls.get(KEY));if(d){C=merge(d);draft=true}}catch(e){}
const ready=Store.detect();
const online=()=>Store.mode==='server'||Store.mode==='github';
const seen={},uploaded={}; // new photos stay visible while the website rebuilds
const $=id=>document.getElementById(id);
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids.filter(x=>x!=null&&x!==false));return e};
const icon=n=>{const s=el('span',{style:'display:contents'});s.innerHTML=ic(n);return s};
const btn=(text,fn,cls='',i)=>{const b=el('button',{type:'button',className:'btn '+cls,onclick:fn},i&&icon(i),text);if(!text)b.ariaLabel=b.title=i;return b};
const cssUrl=v=>'url("'+String(seen[v]||v||'').replace(/["\\\n]/g,encodeURIComponent)+'")';

/* ---------- sign in ---------- */
async function hash(pw){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode('mwea-admin'),iterations:150000},k,256);
 return[...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('')}
const wanted=()=>C.settings.admin_hash||published.settings.admin_hash||DEFAULT_HASH;
async function enter(){$('login').hidden=true;$('app').hidden=false;go('home');if(online())await connect();else status()}
$('login').querySelector('form').onsubmit=async e=>{e.preventDefault();const pw=$('pw').value,fail=m=>$('err').textContent=m;fail('');
 try{await ready;
  if(Store.mode==='server'){Store.setPassword(pw);const r=await Store.login();try{sessionStorage.setItem('mwea-pw',pw)}catch(x){}$('pw').value='';await enter();if(r.mustChange){go('account');toast('Change the starting password to turn on automatic saving.',true)}return}
  if(await hash(pw)!==wanted())return fail('Wrong password. Please try again.');
  try{sessionStorage.setItem('mwea-in',wanted())}catch(x){}$('pw').value='';await enter()}
 catch(x){fail(x.code?x.message:'Sign in needs a secure (https) address or the file opened on your computer.')}};
$('out').onclick=()=>{try{sessionStorage.removeItem('mwea-in');sessionStorage.removeItem('mwea-pw')}catch(x){}location.reload()};

/* ---------- automatic saving ---------- */
function status(state){
 const t=$('sync');$('download').hidden=online();
 if(state!==undefined)syncError=state&&state.error||'';
 const busy=saving||state==='busy';
 t.className='sync '+(!online()?'off':syncError?'bad':busy?'busy':'ok');
 t.textContent=!online()?'Auto-save off':syncError?'Not saved online. Tap to retry':busy?'Saving to website…':'Saved on website';
 t.title=syncError}
async function connect(){
 linked=false;status('busy');
 try{const r=await Store.load(),pending=ls.get('mwea-pending')==='1';
  if(pending){rev=ls.get('mwea-rev')||r.rev}else{C=merge(r.data);rev=r.rev;ls.set(KEY,JSON.stringify(C));draft=false}
  linked=true;status('');if(view==='home')render();if(pending)await publish()}
 catch(e){status({error:e.message});toast(e.message,true)}}
async function publish(force){
 if(!online())return;if(!linked)return connect();
 if(saving){again=true;return}
 saving=true;status('');
 try{do{again=false;
   for(const url of new Set(JSON.stringify(C).match(/data:image\/[a-z]+;base64,[A-Za-z0-9+\/=]+/g)||[])){
    const path=uploaded[url]||(uploaded[url]=await Store.upload(url));seen[path]=url;
    const swap=o=>{for(const k in o){if(o[k]===url)o[k]=path;else if(o[k]&&typeof o[k]==='object')swap(o[k])}};swap(C)}
   const data=copy(C);if(Store.mode==='server')delete data.settings.admin_hash;
   rev=await Store.save(data,rev,force);ls.set('mwea-rev',rev)}while(again);
  saving=false;draft=false;ls.del('mwea-pending');ls.set(KEY,JSON.stringify(C));status('');
  toast(Store.mode==='github'?'Saved. The website updates in about a minute.':'Saved. Your website is updated.')}
 catch(e){saving=false;status({error:e.message});
  if(e.code==='conflict'){if(await ask('The website was changed from another device. Replace it with what is on this device? Choose Cancel to load the website version instead.'))return publish(true);ls.del('mwea-pending');await connect();render();return}
  toast(e.message,true);if(e.code==='change-password')go('account')}}
$('sync').onclick=()=>online()?publish():go('connect');
addEventListener('beforeunload',e=>{if(saving)e.preventDefault()});

/* ---------- what can be edited: "key:Label:type" ---------- */
const f=a=>a.map(x=>{const[k,l,t]=x.split(':');return{k,l,t}});
// [menu label, icon, item name, title field, fields, group]
const lists={
 banners:['Main slide banners','image','slide','title',f(['title:Headline','badge:Small label','caption:Message:area','design:Slide design:slideDesign','image:Picture:image','btn_text:Button 1 text','btn_link:Button 1 link:link','btn2_text:Button 2 text','btn2_link:Button 2 link:link']),'Banners'],
 promos:['Section banners','layers','banner','title',f(['title:Headline','badge:Small label','caption:Message:area','place:Where it shows (two in one place will slide):place','design:Banner design:promoDesign','image:Picture:image','btn_text:Button text','btn_link:Button link:link']),'Banners'],
 notices:['Notice board','bell','notice','title',f(['title:Notice title','text:Message:area']),'School'],
 events:['Calendar & term dates','calendar','date','title',f(['title:Event or term date','date:Date:date','text:Details:area']),'School'],
 news:['News & stories','news','story','title',f(['title:Title','tag:Label','date:Date:date','summary:Summary:area','body:Full story:area','image:Picture:image']),'School'],
 gallery:['Gallery','image','picture','caption',f(['caption:Caption','category:Category (e.g. Graduation)','image:Picture:image']),'School'],
 programs:['Programmes','book','programme','name',f(['name:Name','levels:Classes','icon:Icon:icon','summary:Summary:area','features:Learning areas (one per line):area','image:Picture:image']),'School'],
 activities:['Activities & clubs','ball','activity','name',f(['name:Name','icon:Icon:icon','text:Description:area','image:Picture:image']),'School'],
 timetable:['A day at school','clock','time slot','title',f(['time:Time (e.g. 8:00 AM)','title:What happens','text:Details:area']),'School'],
 why:['Why choose us','star','reason','title',f(['title:Title','icon:Icon:icon','text:Text:area']),'School'],
 uniforms:['Uniform guide','shirt','uniform','name',f(['name:Name','text:Description:area','image:Picture:image']),'Parents'],
 fees:['Fee structure','money','fee line','item',f(['level:Class','item:Item','amount:Amount (KES)','period:Per (term, year…)']),'Parents'],
 downloads:['Downloads','download','document','title',f(['title:Title (e.g. Newsletter)','note:Short note','link:Link to the file (e.g. Google Drive share link or files/newsletter.pdf)']),'Parents'],
 faqs:['FAQs','help','question','question',f(['question:Question','answer:Answer:area']),'Parents'],
 staff:['Teachers & staff','teacher','staff member','name',f(['name:Name','role:Role','image:Photo:image']),'Parents'],
 testimonials:['Parent testimonials','chat','testimonial','name',f(['name:Parent name','role:Relationship','quote:What they said (real feedback, with permission):area']),'Parents']};
const groups={
 company:['School details & contacts','phone',f(['school:School name','motto:Motto','location:Location (top bar)','address:Postal or physical address','phone:Main phone','phone2:Second phone','whatsapp:WhatsApp number (e.g. 254712345678)','email:Email','hours:Office hours','map_query:Google Maps search text','facebook:Facebook page link','instagram:Instagram link','youtube:YouTube link','tiktok:TikTok link','twitter:X link'])],
 pages:['Page text & pictures','edit',f(['announcement:Top announcements (separate with | ):area','welcome_title:Welcome heading','welcome_sign:Signed by','welcome_text:Welcome message:area','welcome_image:Welcome photo:image','about_title:About heading','about_text:About text:area','about_image:About picture 1:image','about_image2:About picture 2:image','mission:Mission:area','vision:Vision:area','values:Values (Title|Description, one per line):area','admission_intro:Admissions introduction:area','admission_steps:Admission steps (Title|Description, one per line):area','admission_docs:Admission checklist (one per line):area','fees_note:Fees note:area','payment_info:How to pay, e.g. Paybill and account (one line each):area','privacy:Privacy notice:area'])],
 design:['Colours & movement','palette',f(['color_primary:Green (main):color','color_secondary:Blue (second):color','color_accent:Highlight:color','color_dark:Dark:color','splash:Loading screen with logo:yn','hero_autoplay:Main slides change by themselves:yn','hero_seconds:Seconds per main slide','hero_fx:Main slide transition:fx','banner_autoplay:Section banners slide by themselves:yn','banner_seconds:Seconds per section banner'])]};
const choices={yn:()=>[['1','Yes'],['0','No']],
 slideDesign:()=>[['left','Text on the left'],['center','Centred text'],['split','Green panel with photo'],['card','Framed photo on the right']],
 promoDesign:()=>[['diagonal','Slanted photo, green'],['photo','Full photo, centred text'],['circles','Floating circles, blue'],['ribbon','Yellow ribbon with tilted photo'],['split','White with half photo']],
 place:()=>[['after-welcome','After the welcome'],['after-programmes','After programmes'],['after-activities','After activities'],['after-admissions','After admissions and fees'],['before-contact','Before contact']],
 fx:()=>[['zoom','Slow zoom and fade'],['slide','Slide sideways'],['wipe','Circle reveal'],['fade','Simple fade']],
 icon:()=>['book','cap','blocks','teacher','family','shield','star','ball','bus','flag','music','shirt','calendar','check','clock','money'].map(x=>[x,x]),
 link:()=>[['','No link'],['#about','About'],['#programmes','Programmes'],['#activities','Activities'],['#admissions','Admissions'],['#fees','Fees'],['#uniform','Uniform guide'],['#gallery','Gallery'],['#news','News'],['#parents','Parents’ corner'],['#contact','Contact']]};

/* ---------- saving ---------- */
let timer;
function toast(text,warn){const t=$('toast');t.textContent=text;t.className='show'+(warn?' warn':'');clearTimeout(timer);timer=setTimeout(()=>t.className='',4000)}
function persist(){
 const kept=ls.set(KEY,JSON.stringify(C));draft=true;
 if(online()){ls.set('mwea-pending','1');if(rev)ls.set('mwea-rev',rev);publish();return true}
 if(!kept)toast('Browser storage is full. Press Publish file now, or use fewer uploaded photos.',true);return kept}
const saved=()=>{if(persist()&&!online())toast('Saved on this device')};
let answer;const ask=text=>new Promise(r=>{$('ask-text').textContent=text;$('ask').hidden=false;answer=r;$('ask-no').focus()});
const reply=v=>{$('ask').hidden=true;answer(v)};$('ask-yes').onclick=()=>reply(true);$('ask-no').onclick=()=>reply(false);

const library=()=>{const set=new Set(['campus','campus-field','classrooms','office','assembly','team-fun','team-line','bench-friends','bench-proud','graduate-girl','graduate-boy','thiba-dam','scouts','welcome'].map(n=>'images/'+n+'.jpg'));
 (JSON.stringify([published,C]).match(/images\/[\w.-]+/g)||[]).forEach(x=>set.add(x));return[...set]};

function field(obj,{k,l,t}){
 if(choices[t]){const s=el('select');choices[t]().forEach(([v,n])=>s.add(new Option(n,v)));const v=obj[k]??s.options[0].value;if(![...s.options].some(o=>o.value===v))s.add(new Option(v,v));s.value=v;obj[k]=v;s.onchange=()=>obj[k]=s.value;return el('label',{},l,s)}
 if(t==='image'){const thumb=el('div',{className:'thumb'}),lib=el('div',{className:'library',hidden:true});
  const set=v=>{obj[k]=v;thumb.style.backgroundImage=v?cssUrl(v):'';[...lib.children].forEach(b=>b.classList.toggle('on',b.dataset.v===v))};
  library().forEach(v=>{const b=el('button',{type:'button',ariaLabel:v,onclick:()=>set(v)});b.dataset.v=v;b.style.backgroundImage=cssUrl(v);lib.append(b)});
  const file=el('input',{type:'file',accept:'image/*'});file.setAttribute('aria-label','Upload '+l);
  file.onchange=()=>{if(!file.files[0])return;const pic=new Image(),src=URL.createObjectURL(file.files[0]);
   pic.onload=()=>{const r=Math.min(1,1200/Math.max(pic.width,pic.height)),c=el('canvas',{width:Math.round(pic.width*r),height:Math.round(pic.height*r)}),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(pic,0,0,c.width,c.height);URL.revokeObjectURL(src);set(c.toDataURL('image/jpeg',.75));toast('Photo added. Press Save.')};
   pic.onerror=()=>toast('That file is not a picture.',true);pic.src=src};
  set(obj[k]||'');
  return el('div',{className:'field wide'},l,el('div',{className:'pic'},thumb,el('div',{},file,el('div',{className:'row',style:'margin-top:6px'},btn('Choose school photo',()=>lib.hidden=!lib.hidden,'light small','image'),btn('Remove',()=>{set('');file.value=''},'light small')))),lib)}
 const i=el(t==='area'?'textarea':'input');if(t==='area')i.rows=4;if(t==='color'||t==='date')i.type=t;i.value=obj[k]??'';i.oninput=()=>obj[k]=i.value;
 return el('label',{className:t==='area'?'wide':''},l,i)}

/* ---------- screens ---------- */
let view='home';
function go(v){view=v;$('side').classList.remove('open');render();scrollTo(0,0)}
function menu(){const b=(k,l,i)=>el('button',{type:'button',className:k===view?'on':'',onclick:()=>go(k)},icon(i),l),h=t=>el('h4',{textContent:t});
 const list=g=>Object.entries(lists).filter(([,x])=>x[5]===g).map(([k,x])=>b(k,x[0],x[1]));
 $('nav').replaceChildren(b('home','Dashboard','home'),b('preview','Live preview','eye'),h('Banners'),...list('Banners'),h('School'),...list('School'),h('Parents'),...list('Parents'),h('Settings'),...Object.entries(groups).map(([k,x])=>b(k,x[0],x[1])),b('connect','Auto-save setup','send'),b('account','Password & backup','user'))}
function download(name,text,type){const u=URL.createObjectURL(new Blob([text],{type}));const a=el('a',{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
const contentFile=()=>'// All website text, pictures and contacts. Edit with admin.html, then replace this file.\nwindow.CONTENT = '+JSON.stringify(C,null,1)+';\n';
$('download').onclick=()=>{if(/claude/.test(location.hostname))return toast('Downloads are off in this preview. Use the admin page from the zip or your live website.',true);download('content.js',contentFile(),'text/javascript');toast('content.js created. Upload it to your website to publish.')};
$('menu').append(icon('menu'));$('menu').onclick=()=>$('side').classList.add('open');$('shade').onclick=()=>$('side').classList.remove('open');

function render(){
 menu();const box=$('view');box.replaceChildren();
 $('title').textContent=view==='home'?'Dashboard':view==='preview'?'Live preview':view==='account'?'Password & backup':view==='connect'?'Auto-save setup':(lists[view]||groups[view])[0];
 if(view==='home'){
  const count=k=>(C[k]||[]).filter(x=>x.active!==false).length;
  box.append(el('div',{className:'box hello'},el('img',{src:'logo.png',alt:''}),el('div',{},el('h2',{textContent:'Welcome, '+C.settings.school}),el('p',{textContent:online()?'Every change you save goes straight to the website.':draft?'You have changes saved on this device only.':'Everything on the website can be changed from the menu.'}))),
   el('div',{className:'tiles'},...['banners','promos','gallery','news','events','notices','programs','activities','staff','faqs'].map(k=>el('button',{type:'button',onclick:()=>go(k)},el('i',{},icon(lists[k][1])),el('strong',{textContent:count(k)}),lists[k][0]))));
  const todo=[];if(!C.settings.phone)todo.push(['Add the school phone number','company']);if(!C.settings.whatsapp)todo.push(['Add the WhatsApp number so enquiry forms can reach you','company']);if(!C.settings.email)todo.push(['Add the school email','company']);
  if(!count('events'))todo.push(['Add term dates','events']);if(!count('fees'))todo.push(['Add the fee structure (optional)','fees']);if(!count('staff'))todo.push(['Introduce your teachers','staff']);if(!count('timetable'))todo.push(['Describe a day at school','timetable']);if(!C.settings.admin_hash)todo.push(['Change the starting password','account']);
  if(todo.length)box.append(el('div',{className:'box todo'},el('h2',{textContent:'Finish setting up'}),el('ul',{},...todo.map(([t,v])=>el('li',{},el('span',{textContent:t}),btn('Open',()=>go(v),'light small'))))));
  box.append(el('div',{className:'box'},el('h2',{textContent:'How changes go live'}),el('p',{textContent:online()?'Edit and press Save. The website updates by itself. Hide and Delete also save straight away.':'Automatic saving is not connected yet.'}),online()?null:el('div',{style:'margin-top:10px'},btn('Set up automatic saving',()=>go('connect'),'gold','send'))));
 }else if(view==='connect'){
  connectScreen(box);
 }else if(view==='preview'){
  const fr=el('iframe',{className:'frame',name:'mwea-preview',title:'Website preview',src:'index.html?preview'});
  box.append(el('div',{className:'row',style:'margin-bottom:10px'},btn('Desktop',()=>fr.classList.remove('phone'),'light'),btn('Phone',()=>fr.classList.add('phone'),'light')),fr);
 }else if(lists[view]){
  const name=view,[,,one,main,fields]=lists[name],rows=C[name]||(C[name]=[]),pic=fields.some(x=>x.t==='image');
  box.append(btn('Add '+one,()=>edit(name),'','plus'));
  if(!rows.length)box.append(el('div',{className:'box',style:'margin-top:10px'},el('p',{textContent:'Nothing here yet. This part stays off the website until you add the first '+one+'.'})));
  const swap=(a,b)=>{[rows[a],rows[b]]=[rows[b],rows[a]];persist();render()};
  rows.forEach((r,n)=>{const t=pic?el('div',{className:'thumb'}):null;if(t&&r.image)t.style.backgroundImage=cssUrl(r.image);
   const up=btn('',()=>swap(n,n-1),'light small','up'),dn=btn('',()=>swap(n,n+1),'light small','down');up.disabled=!n;dn.disabled=n===rows.length-1;
   box.append(el('div',{className:'item'+(r.active===false?' off':'')},t,el('div',{className:'txt'},el('b',{textContent:r[main]||'(no title)'}),el('small',{textContent:r.active===false?'Hidden':'Showing on website'})),
    el('div',{className:'row'},up,dn,btn('Edit',()=>edit(name,n),'small','edit'),btn(r.active===false?'Show':'Hide',()=>{r.active=r.active===false;persist();render()},'small light'),
     btn('',async()=>{if(await ask('Delete this '+one+'?')){rows.splice(n,1);persist();render();if(!online())toast('Deleted')}},'small danger','trash'))))});
 }else if(groups[view]){
  const work=copy(C.settings),keys=groups[view][2],form=el('form',{className:'box grid'},...keys.map(d=>field(work,d)),el('div',{className:'wide'},el('button',{className:'btn',textContent:'Save changes'})));
  form.onsubmit=e=>{e.preventDefault();keys.forEach(({k})=>C.settings[k]=work[k]??'');saved()};box.append(form);
 }else{
  const pw=(auto,min)=>el('input',{type:'password',required:true,autocomplete:auto,...(min?{minLength:min}:{})});
  const c=pw('current-password'),a=pw('new-password',8),b=pw('new-password');
  const form=el('form',{className:'box grid'},el('h2',{className:'wide',textContent:'Change password'}),el('label',{className:'wide'},'Current password',c),el('label',{},'New password (8+ characters)',a),el('label',{},'Repeat new password',b),el('div',{className:'wide'},el('button',{className:'btn',textContent:'Change password'})));
  form.onsubmit=async e=>{e.preventDefault();if(a.value!==b.value)return toast('The new passwords do not match.',true);
   if(Store.mode==='server'){try{Store.setPassword(c.value);await Store.changePassword(a.value);try{sessionStorage.setItem('mwea-pw',a.value)}catch(x){}form.reset();toast('Password changed. Automatic saving is on.');if(ls.get('mwea-pending'))publish()}catch(x){try{Store.setPassword(sessionStorage.getItem('mwea-pw'))}catch(y){}toast(x.message,true)}return}
   if(await hash(c.value)!==wanted())return toast('Current password is wrong.',true);
   C.settings.admin_hash=await hash(a.value);if(persist()){form.reset();try{sessionStorage.setItem('mwea-in',wanted())}catch(x){}if(!online())toast('Password changed. Publish file to apply it online.')}};
  const restore=el('input',{type:'file',accept:'.json,.js'});restore.setAttribute('aria-label','Restore a backup');
  restore.onchange=async()=>{try{const t=await restore.files[0].text(),d=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));if(!d.settings||!Array.isArray(d.banners))throw 0;if(await ask('Replace everything on this device with this backup?')){C=merge(d);persist();go('home');toast('Backup restored')}}catch(e){toast('That is not a website backup file.',true)}restore.value=''};
  box.append(form,el('div',{className:'box'},el('h2',{textContent:'Backup'}),el('p',{textContent:'Keep a copy of all your words and uploaded photos.'}),el('div',{className:'row',style:'margin:10px 0'},btn('Download backup',()=>download('mwea-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(C),'application/json'),'','download')),el('label',{},'Restore from a backup',restore)),
   el('div',{className:'box'},el('h2',{textContent:'Start again'}),el('p',{textContent:'Throw away changes saved on this device and go back to the published website.'}),btn('Discard my changes',async()=>{if(await ask('Discard all changes saved on this device?')){ls.del(KEY);ls.del('mwea-pending');location.reload()}},'danger')));
 }
}
function connectScreen(box){
 const card=(title,text,...more)=>el('div',{className:'box'},el('h2',{textContent:title}),el('p',{textContent:text}),...more);
 if(Store.mode==='server')return box.append(card('Automatic saving is on','This website is on hosting that runs PHP, such as Truehost. Every change saves straight to the website. You only need to change the starting password once.'));
 if(Store.mode==='preview')return box.append(card('Works on your live website','This is a private preview, so saving online is switched off here. Upload the website to GitHub or Truehost and open admin.html there.'));
 if(Store.mode==='github'){const c=Store.cfg();return box.append(card('Connected to GitHub',`Changes save to ${c.owner}/${c.repo} (${c.branch}) and appear on the website in about a minute.`,el('div',{className:'row',style:'margin-top:10px'},btn('Test the connection',async()=>{await connect();if(linked)toast('Connection is working')},'light'),btn('Disconnect this device',async()=>{if(await ask('Remove the GitHub token from this device?')){Store.setCfg(null);linked=false;status('');render()}},'danger'))))}
 const host=location.hostname.match(/^([\w-]+)\.github\.io$/),parts=location.pathname.split('/').filter(Boolean).filter(p=>!p.endsWith('.html'));
 const inp=(label,value,extra={})=>{const i=el('input',{value,...extra});return[el('label',{},label,i),i]};
 const[lo,owner]=inp('GitHub username',host?host[1]:'',{required:true});
 const[lr,repo]=inp('Repository name',host?(parts[0]||location.hostname):'',{required:true});
 const[lb,branch]=inp('Branch','main',{required:true});
 const[lf,folder]=inp('Folder inside the repository (usually empty)','');
 const[lt,token]=inp('Access token','',{type:'password',required:true,autocomplete:'off'});lt.className='wide';
 const form=el('form',{className:'box grid'},el('h2',{className:'wide',textContent:'Connect to GitHub'}),lo,lr,lb,lf,lt,el('div',{className:'wide'},el('button',{className:'btn',textContent:'Connect'})));
 form.onsubmit=async e=>{e.preventDefault();const hadChanges=draft;
  Store.setCfg({owner:owner.value.trim(),repo:repo.value.trim(),branch:branch.value.trim(),folder:folder.value.trim(),token:token.value.trim()});
  try{const r=await Store.load();rev=r.rev;linked=true;
   if(hadChanges&&await ask('You have changes saved only on this device. Put them on the website now? Cancel loads the website version instead.')){ls.set('mwea-pending','1');await publish()}
   else{C=merge(r.data);draft=false;ls.del('mwea-pending');ls.set(KEY,JSON.stringify(C))}
   status('');render();toast('Connected. Changes now save to your website.')}
  catch(x){Store.setCfg(null);status('');toast(x.message,true)}};
 const steps=['On github.com open your profile picture, then Settings, Developer settings, Personal access tokens, Fine-grained tokens.','Press "Generate new token". Name it Website and choose the longest expiry offered.','Under "Repository access" choose "Only select repositories" and pick this website’s repository.','Under "Permissions" add "Contents" and set it to "Read and write".','Generate, copy the token and paste it below. You do this once on each phone or computer you edit from.'];
 box.append(el('div',{className:'box'},el('h2',{textContent:'Get your token (about 2 minutes)'}),el('ol',{className:'how'},...steps.map(t=>el('li',{textContent:t}))),el('p',{textContent:'Keep the token private. It stays on this device only. Do not connect on a shared computer.'})),form,
  card('Using Truehost instead?','No token is needed. Upload all files, including api.php, to public_html and sign in to admin.html there.'))}
function edit(name,n){
 const[,,one,,fields]=lists[name],rows=C[name]||(C[name]=[]),isNew=n===undefined;
 const row=isNew?{id:'n'+Date.now().toString(36),active:true}:copy(rows[n]);
 const form=el('form',{className:'box grid'},el('h2',{className:'wide',textContent:(isNew?'New ':'Edit ')+one}),...fields.map(d=>field(row,d)),
  el('div',{className:'wide row'},el('button',{className:'btn',textContent:'Save '+one}),btn('Cancel',()=>go(name),'light')));
 form.onsubmit=e=>{e.preventDefault();if(isNew)rows.push(row);else rows[n]=row;const ok=persist();go(name);if(ok&&!online())toast('Saved on this device')};
 $('view').replaceChildren(form);scrollTo(0,0)}
ready.then(async()=>{status();try{
 if(Store.mode==='server'){const pw=sessionStorage.getItem('mwea-pw');if(pw){Store.setPassword(pw);await Store.login();enter()}}
 else if(sessionStorage.getItem('mwea-in')===wanted())enter()}catch(e){}});
})();
