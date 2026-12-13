(()=>{
let C=window.CONTENT;
const isPreview=location.search.includes('preview')||window.name==='mwea-preview';
if(isPreview){try{const d=JSON.parse(localStorage.getItem('mwea-draft'));if(d)C={...C,...d,settings:{...C.settings,...d.settings}}}catch(e){}}
const S=C.settings;
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const url=u=>/^\s*(javascript|data|vbscript):/i.test(u||'')?'#':esc(u||'#');
const bg=i=>i?`style="background-image:url('${esc(String(i).replace(/['"()\\\s]/g,c=>'%'+c.charCodeAt(0).toString(16).padStart(2,'0')))}')"`:'';
const lines=v=>String(v||'').split('\n').map(x=>x.trim()).filter(Boolean);
const pairs=v=>lines(v).map(x=>{const i=x.indexOf('|');return i<0?[x,'']:[x.slice(0,i),x.slice(i+1)]});
const on=n=>(C[n]||[]).filter(x=>x.active!==false);
const yes=k=>String(S[k])==='1';
const tel=v=>String(v).replace(/[^0-9+]/g,'');
const waNum=String(S.whatsapp||'').replace(/\D/g,'');
const wa=t=>`https://wa.me/${waNum}?text=${encodeURIComponent(t)}`;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const P=on('programs'),N=on('news'),B=on('banners'),G=on('gallery'),F=on('faqs'),A=on('activities'),EV=on('events'),NT=on('notices'),FE=on('fees'),DL=on('downloads'),ST=on('staff'),TT=on('timetable'),U=on('uniforms'),TM=on('testimonials'),W=on('why');
const head=(e,t,p='')=>`<div class="head rv"><span class="eyebrow">${esc(e)}</span><h2>${esc(t)}</h2>${p?`<p>${esc(p)}</p>`:''}</div>`;
const link=(t,h,cls)=>t?`<a class="btn ${cls}" href="${url(h)}">${esc(t)}</a>`:'';
const sec=(id,cls,inner)=>`<section class="section ${cls}" id="${id}"><div class="wrap">${inner}</div></section>`;
const brand=`<a class="brand" href="#top"><img src="logo.png" alt=""><span><b>MWEA CENTRAL</b><strong>ACADEMY</strong><small>${esc(S.motto)}</small></span></a>`.replace('MWEA CENTRAL</b><strong>ACADEMY',(()=>{const w=String(S.school).toUpperCase().split(' ');const last=w.length>1?w.pop():'';return esc(w.join(' '))+'</b><strong>'+esc(last)})());

/* section banners: five designs */
const promo=place=>{const list=on('promos').filter(x=>x.place===place);if(!list.length)return'';
 const one=x=>{const d=x.design||'diagonal',txt=`<div class="pm-text"><span>${esc(x.badge)}</span><h3>${esc(x.title)}</h3><p>${esc(x.caption)}</p>${link(x.btn_text,x.btn_link,d==='ribbon'?'btn-dark':'btn-accent')}</div>`;
  return`<div class="pm pm-${esc(d)}">${d==='circles'?`<div class="pm-orbs"><i ${bg(x.image)}></i><i ${bg(x.image)}></i><i ${bg(x.image)}></i></div>`:`<div class="pm-img" ${bg(x.image)}></div>`}${txt}</div>`};
 return`<aside class="banner-zone rv"><div class="wrap"><div class="slider" data-secs="${yes('banner_autoplay')?Math.max(3,+S.banner_seconds||6):0}"><div class="track">${list.map(one).join('')}</div>${list.length>1?'<div class="sdots"></div>':''}</div></div></aside>`};

const nav=[['about','About','info'],['programmes','Programmes','book'],['activities','Activities','ball'],['admissions','Admissions','cap'],['gallery','Gallery','image'],['news','News','news'],['parents','Parents','family'],['contact','Contact','phone']]
 .filter(([k])=>(k!=='activities'||A.length)&&(k!=='gallery'||G.length)&&(k!=='news'||N.length)&&(k!=='programmes'||P.length));

let h='';
if(yes('splash')&&!isPreview)h+=`<div class="splash"><div><div class="ring"><img src="logo.png" alt=""></div><b>${esc(S.school)}</b><small>${esc(S.motto)}</small></div></div>`;
const ann=String(S.announcement||'').split('|').map(x=>x.trim()).filter(Boolean);
h+=`<span id="top"></span><div class="topbar"><div class="wrap"><div class="tb-info">${S.phone?`<a href="tel:${tel(S.phone)}">${ic('phone')}${esc(S.phone)}</a>`:''}${S.email?`<a href="mailto:${esc(S.email)}">${ic('mail')}${esc(S.email)}</a>`:''}<span>${ic('pin')}${esc(S.location)}</span></div>
${ann.length?`<div class="ticker">${ic('bell')}<span id="ticker">${esc(ann[0])}</span></div>`:''}</div></div>
<header class="header"><div class="wrap">${brand}<nav class="nav">${nav.map(([k,l])=>`<a href="#${k}">${l}</a>`).join('')}</nav>
<div class="head-btns"><button type="button" class="icon-btn" id="open-search" aria-label="Search">${ic('search')}</button><a class="btn btn-primary head-apply" href="#admissions">Apply</a>
<button type="button" class="icon-btn burger" aria-label="Menu" aria-expanded="false">${ic('menu')}</button></div></div>
<div class="drawer" hidden><div class="wrap">${nav.map(([k,l,i])=>`<a href="#${k}">${ic(i)}<span>${l}</span></a>`).join('')}</div></div><i class="progress"></i></header><main>`;

if(B.length)h+=`<section class="hero fx-${esc(S.hero_fx||'zoom')}" aria-label="Highlights">${B.map((b,i)=>{const d=b.design||'left';return`<div class="slide s-${esc(d)} ${i?'':'on'}">
 ${d==='split'?`<div class="split-bg"></div><div class="split-photo" ${bg(b.image)}></div>`:d==='card'?`<div class="split-bg"></div><div class="framed" style="--img:url('${esc(encodeURI(b.image||''))}')"><img src="${esc(b.image)}" alt=""></div>`:`<div class="slide-img" ${bg(b.image)}></div>`}
 <div class="wrap"><div class="slide-text"><span class="tag">${esc(b.badge)}</span><h1>${esc(b.title)}</h1><p>${esc(b.caption)}</p><div class="actions">${link(b.btn_text,b.btn_link,'btn-accent')}${link(b.btn2_text,b.btn2_link,'btn-ghost')}</div></div></div></div>`}).join('')}
 <button type="button" class="arrow prev" aria-label="Previous slide">‹</button><button type="button" class="arrow next" aria-label="Next slide">›</button><div class="dots"></div></section>`;

h+=`<div class="wrap"><div class="quick">${[['#admissions','cap','Admissions','Join our school'],['#parents','calendar','Book a visit','Come and see us'],['#uniform','shirt','Uniform guide','What to wear'],['#contact','phone','Contact us','Talk to the office']].map(q=>`<a href="${q[0]}"><span class="qi">${ic(q[1])}</span><span><b>${q[2]}</b><small>${q[3]}</small></span></a>`).join('')}</div></div>`;

if(NT.length)h+=sec('notices','tight',`<div class="notices">${NT.map(n=>`<div class="notice rv">${ic('bell')}<div><b>${esc(n.title)}</b><p>${esc(n.text)}</p></div></div>`).join('')}</div>`);

h+=sec('welcome','',`<div class="welcome"><div class="frame rv"><div class="photo" ${bg(S.welcome_image)}></div><img src="logo.png" alt=""></div>
<div class="rv"><span class="eyebrow">A warm welcome</span><h2>${esc(S.welcome_title)}</h2>${lines(S.welcome_text).map(x=>`<p>${esc(x)}</p>`).join('')}<p class="sign">${esc(S.welcome_sign)}</p><a class="btn btn-primary" href="#about">More about us</a></div></div>`);
h+=promo('after-welcome');

h+=sec('about','soft',`<div class="about"><div class="rv"><span class="eyebrow">About us</span><h2>${esc(S.about_title)}</h2>${lines(S.about_text).map(x=>`<p>${esc(x)}</p>`).join('')}
<div class="mv"><div>${ic('star')}<h3>Our mission</h3><p>${esc(S.mission)}</p></div><div>${ic('eye')}<h3>Our vision</h3><p>${esc(S.vision)}</p></div></div></div>
<div class="stack rv"><div ${bg(S.about_image)}></div><div ${bg(S.about_image2)}></div></div></div>
<div class="values">${pairs(S.values).map(([t,d],i)=>`<div class="rv"><i>${ic(['star','shield','check','family','layers'][i%5])}</i><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>`);

if(P.length)h+=sec('programmes','',head('Academics','Our programmes','A clear path from the early years through primary school.')+`<div class="cards">${P.map(p=>`<article class="card rv"><div class="card-img" ${bg(p.image)}><span>${esc(p.levels)}</span></div><div class="card-body"><i>${ic(p.icon)}</i><h3>${esc(p.name)}</h3><p>${esc(p.summary)}</p><ul>${lines(p.features).map(x=>`<li>${ic('check')}${esc(x)}</li>`).join('')}</ul></div></article>`).join('')}</div>`);
if(W.length)h+=sec('why','green',head('Why choose us','What your child gets here')+`<div class="why">${W.map(w=>`<div class="rv"><i>${ic(w.icon)}</i><div><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p></div></div>`).join('')}</div>`);
h+=promo('after-programmes');

if(A.length)h+=sec('activities','',head('Co-curricular','Life beyond the classroom')+`<div class="mosaic">${A.map(a=>`<figure class="rv" ${bg(a.image)}><figcaption><i>${ic(a.icon)}</i><b>${esc(a.name)}</b><span>${esc(a.text)}</span></figcaption></figure>`).join('')}</div>`);
if(TT.length)h+=sec('school-day','soft',head('Routine','A day at school')+`<ol class="timeline">${TT.map(t=>`<li class="rv"><time>${esc(t.time)}</time><div><b>${esc(t.title)}</b><p>${esc(t.text)}</p></div></li>`).join('')}</ol>`);
h+=promo('after-activities');

const form=(title,fields,btn='Send')=>`<form class="form" data-send="${esc(title)}" novalidate>${fields}<div class="send">${waNum||!S.email?`<button class="btn btn-wa" value="wa">${ic('chat')}${btn} on WhatsApp</button>`:''}${S.email?`<button class="btn btn-primary" value="mail">${ic('mail')}${btn} by email</button>`:''}</div><div class="form-out" role="status"></div></form>`;
const inp=(n,l,type='text',req=true)=>`<label>${l}<input name="${n}" type="${type}" ${req?'required':''}></label>`;
const area=(n,l)=>`<label>${l}<textarea name="${n}" rows="2"></textarea></label>`;
const classes=()=>{const c=['PP1','PP2','Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Not sure'];return c.map(x=>`<option>${x}</option>`).join('')};

h+=sec('admissions','soft',head('Admissions','Join Mwea Central Academy',S.admission_intro)+`<ol class="steps">${pairs(S.admission_steps).map(([t,d],i)=>`<li class="rv"><span>${i+1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
<div class="two-col"><div class="panel rv"><h3>${ic('check')}What to bring</h3><p class="hint">Tick as you collect each item.</p><div class="checks">${lines(S.admission_docs).map(x=>`<label><input type="checkbox">${esc(x)}</label>`).join('')}</div></div>
<div class="panel rv"><h3>${ic('send')}Admission enquiry</h3>${form('Admission enquiry',`<div class="two">${inp('Parent name','Parent or guardian')}${inp('Phone','Phone','tel')}${inp('Child name',"Child's name")}<label>Class applying for<select name="Class">${classes()}</select></label></div>${area('Message','Message')}`)}</div></div>`);

h+=sec('fees','',head('Fees','Fee information',S.fees_note)+(FE.length?`<div class="scroll rv"><table><tr><th>Class</th><th>Item</th><th>Amount (KES)</th><th>Per</th></tr>${FE.map(f=>`<tr><td>${esc(f.level)}</td><td>${esc(f.item)}</td><td>${esc(f.amount)}</td><td>${esc(f.period)}</td></tr>`).join('')}</table></div>`:`<p class="center rv"><a class="btn btn-primary" href="#contact">${ic('money')}Ask for the fee structure</a></p>`)+(S.payment_info?`<div class="pay rv">${ic('money')}<div><b>How to pay</b>${lines(S.payment_info).map(x=>`<p>${esc(x)}</p>`).join('')}</div></div>`:''));
h+=promo('after-admissions');

if(U.length)h+=sec('uniform','soft',head('Dress code','Uniform guide')+`<div class="uniforms">${U.map(u=>`<div class="rv"><div ${bg(u.image)}></div><h3>${ic('shirt')}${esc(u.name)}</h3><p>${esc(u.text)}</p></div>`).join('')}</div>`);

if(EV.length){const today=new Date().toISOString().slice(0,10),list=[...EV].sort((a,b)=>String(a.date).localeCompare(b.date)),next=list.find(e=>e.date>=today);
 h+=sec('calendar','',head('Calendar','Term dates and events')+(next?`<div class="countdown rv">${ic('clock')}<span><b>${Math.round((new Date(next.date)-new Date(today))/864e5)}</b> days to ${esc(next.title)}</span></div>`:'')+`<div class="events">${list.map(e=>{const d=new Date(e.date+'T00:00');const ok=!isNaN(d);return`<div class="event rv ${e.date<today?'past':''}"><time><b>${ok?d.getDate():'–'}</b>${ok?d.toLocaleString('en',{month:'short'}):''}</time><div><h3>${esc(e.title)}</h3><p>${esc(e.text)}</p></div></div>`}).join('')}</div>`)}
if(ST.length)h+=sec('staff','soft',head('Our team','Meet our teachers')+`<div class="staff">${ST.map(t=>`<div class="rv"><div ${bg(t.image||'logo.png')}></div><h3>${esc(t.name)}</h3><p>${esc(t.role)}</p></div>`).join('')}</div>`);

if(G.length){const cats=[...new Set(G.map(g=>g.category).filter(Boolean))];
 h+=sec('gallery','',head('Gallery','Moments at our school')+`<div class="chips rv"><button type="button" class="on" data-cat="">All</button>${cats.map(c=>`<button type="button" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
 <div class="gallery">${G.map((g,i)=>`<button type="button" class="rv" data-i="${i}" data-cat="${esc(g.category)}" ${bg(g.image)} aria-label="${esc(g.caption)}"><span>${esc(g.caption)}</span></button>`).join('')}</div>`)}
if(N.length)h+=sec('news','soft',head('News','School stories')+`<div class="news">${N.map(n=>`<a class="post rv" href="#news-${esc(n.id)}"><div ${bg(n.image)}></div><span><small>${esc(n.tag)}${n.date?' · '+esc(n.date):''}</small><b>${esc(n.title)}</b><em>${esc(n.summary)}</em></span></a>`).join('')}</div>`);
if(TM.length)h+=sec('voices','',head('Parents say','From our school community')+`<div class="quotes">${TM.map(t=>`<blockquote class="rv"><p>“${esc(t.quote)}”</p><b>${esc(t.name)}</b> <small>${esc(t.role)}</small></blockquote>`).join('')}</div>`);

h+=sec('parents','',head('Parents’ corner','How can we help you today?')+`<div class="tabs rv" role="tablist">${[['visit','calendar','Book a visit'],['absent','clock','Report absence'],['meet','teacher','Meet a teacher'],['idea','chat','Feedback']].map((t,i)=>`<button type="button" role="tab" class="${i?'':'on'}" data-tab="${t[0]}">${ic(t[1])}<span>${t[2]}</span></button>`).join('')}</div>
<div class="panel narrow rv"><div data-pane="visit">${form('School visit request',`<div class="two">${inp('Name','Your name')}${inp('Phone','Phone','tel')}${inp('Date','Preferred date','date')}${inp('Visitors','Number of visitors','number',false)}</div>`)}</div>
<div data-pane="absent" hidden>${form('Absence report',`<div class="two">${inp('Child name',"Child's name")}<label>Class<select name="Class">${classes()}</select></label>${inp('Date','Date absent','date')}${inp('Parent name','Your name')}</div>${area('Reason','Reason')}`)}</div>
<div data-pane="meet" hidden>${form('Teacher meeting request',`<div class="two">${inp('Name','Your name')}${inp('Phone','Phone','tel')}${inp('Child name',"Child's name")}${inp('Date','Preferred date','date')}</div>${area('Topic','What would you like to discuss?')}`)}</div>
<div data-pane="idea" hidden>${form('Parent feedback',`${inp('Name','Your name (optional)','text',false)}${area('Feedback','Your feedback or concern')}`)}</div></div>`+
(DL.length?`<div class="downloads">${DL.map(d=>`<a class="rv" href="${url(d.link)}" target="_blank" rel="noopener">${ic('download')}<span><b>${esc(d.title)}</b><small>${esc(d.note)}</small></span></a>`).join('')}</div>`:''));

if(F.length)h+=sec('faqs','soft',head('FAQs','Common questions')+`<div class="faqs">${F.map(f=>`<details class="rv"><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`).join('')}</div>`);
h+=promo('before-contact');

const mapq=encodeURIComponent(S.map_query||S.address);
const embed=!/claude/.test(location.hostname);
h+=sec('contact','',head('Contact us','We would love to hear from you')+`<div class="two-col"><div class="rv"><div class="ctiles">
<div>${ic('phone')}<b>Call</b>${S.phone?`<a href="tel:${tel(S.phone)}">${esc(S.phone)}</a>`:'<span>Number coming soon</span>'}${S.phone2?`<a href="tel:${tel(S.phone2)}">${esc(S.phone2)}</a>`:''}</div>
<div>${ic('chat')}<b>WhatsApp</b>${waNum?`<a href="${wa('Hello '+S.school+', I have a question.')}" target="_blank" rel="noopener">Chat with us</a>`:'<span>Coming soon</span>'}</div>
<div>${ic('mail')}<b>Email</b>${S.email?`<a href="mailto:${esc(S.email)}">${esc(S.email)}</a>`:'<span>Coming soon</span>'}</div>
<div>${ic('pin')}<b>Visit</b><span>${esc(S.address)}</span></div></div>
${S.hours?`<p>${ic('clock')} ${esc(S.hours)}</p>`:''}
<div class="mapbox">${embed?`<iframe title="Map" loading="lazy" src="https://maps.google.com/maps?q=${mapq}&output=embed"></iframe>`:''}<a class="btn btn-line" href="https://www.google.com/maps/search/?api=1&query=${mapq}" target="_blank" rel="noopener">${ic('pin')}Open in Google Maps</a></div></div>
<div class="panel rv"><h3>Send us a message</h3>${form('Website message',`<div class="two">${inp('Name','Name')}${inp('Phone','Phone','tel')}</div>${area('Message','Message')}`)}</div></div>`);

const social=['facebook','instagram','youtube','tiktok','twitter'].filter(k=>S[k]).map(k=>`<a href="${url(S[k])}" target="_blank" rel="noopener">${k==='twitter'?'X':k[0].toUpperCase()+k.slice(1)}</a>`).join('');
h+=`</main><footer class="footer"><div class="wrap foot"><div><div class="foot-logo"><img src="logo.png" alt=""><b>${esc(S.school)}</b></div><p>${esc(S.motto)}. ${esc(S.location)}.</p><div class="social">${social}</div></div>
<div><h4>School</h4>${nav.slice(0,4).map(([k,l])=>`<a href="#${k}">${l}</a>`).join('')}</div>
<div><h4>Parents</h4><a href="#parents">Parents’ corner</a><a href="#uniform">Uniform guide</a><a href="#fees">Fees</a><a href="#faqs">FAQs</a></div>
<div><h4>More</h4><a href="#gallery">Gallery</a><a href="#news">News</a><a href="#legal-privacy">Privacy</a><a href="admin.html">Admin</a></div></div>
<div class="wrap copy"><span>© ${new Date().getFullYear()} ${esc(S.school)}</span><span>Website by <a href="https://www.kafathe.com" target="_blank" rel="noopener">Kafathe</a></span></div></footer>
<a class="to-top" href="#top" aria-label="Back to top">${ic('up')}</a>
<nav class="bar" aria-label="Quick actions"><a href="#top">${ic('home')}Home</a><a href="#admissions">${ic('cap')}Apply</a>${S.phone?`<a href="tel:${tel(S.phone)}">${ic('phone')}Call</a>`:`<a href="#gallery">${ic('image')}Gallery</a>`}<a href="${waNum?wa('Hello '+S.school):'#contact'}" ${waNum?'target="_blank" rel="noopener"':''}>${ic('chat')}Chat</a></nav>
<div class="modal" hidden><div class="sheet" role="dialog" aria-modal="true"><button type="button" class="close" aria-label="Close">×</button><div class="sheet-body"></div></div></div>`;
$('#app').innerHTML=h;
/* phones and tablets show each photo whole: give photo boxes a real <img> (hidden on desktop) */
const wholePhotos=root=>$$('.slide-img,.split-photo,.welcome .photo,.stack div,.card-img,.pm-img,.pm-orbs i:nth-child(2),.mosaic figure,.uniforms>div>div,.gallery button,.post>div,.sheet-top',root).forEach(el=>{
 const m=el.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/);if(!m)return;const img=new Image();img.className='ph';img.alt='';img.src=m[1];el.prepend(img);el.classList.add('has-ph')});
wholePhotos($('#app'));
for(const k of['primary','secondary','accent','dark']){const v=S['color_'+k];if(/^#[0-9a-f]{6}$/i.test(v||''))document.documentElement.style.setProperty('--'+k,v)}

const splash=$('.splash');if(splash)setTimeout(()=>splash.classList.add('hide'),1300);
if(ann.length>1){let i=0;const t=$('#ticker');setInterval(()=>{t.classList.remove('in');i=(i+1)%ann.length;t.textContent=ann[i];void t.offsetWidth;t.classList.add('in')},4000)}
const drawer=$('.drawer'),burger=$('.burger');
const menu=o=>{drawer.hidden=!o;burger.setAttribute('aria-expanded',o)};
burger.onclick=()=>menu(drawer.hidden);
const links=$$('.nav a'),bar=$('.progress'),top_=$('.to-top');
const onScroll=()=>{const m=document.documentElement.scrollHeight-innerHeight;bar.style.width=(m>0?scrollY/m*100:0)+'%';top_.classList.toggle('show',scrollY>600);
 let cur='';for(const a of links){const s=$(a.getAttribute('href'));if(s&&s.getBoundingClientRect().top<140)cur=a.getAttribute('href')}links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')===cur))};
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* reveal on scroll: only hides items that start below the screen */
if('IntersectionObserver'in window&&!calm&&innerWidth>1024){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');io.unobserve(e.target)}}),{rootMargin:'0px 0px -40px'});
 $$('.rv').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('wait');io.observe(el)}})}

function swipe(box,fn){let x=0;box.addEventListener('touchstart',e=>x=e.touches[0].clientX,{passive:true});box.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-x;if(Math.abs(d)>45)fn(d<0?1:-1)},{passive:true})}
const slides=$$('.slide');
if(slides.length){let i=0,t;const dots=$('.dots'),hero=$('.hero');
 const go=n=>{const k=(n+slides.length)%slides.length;slides.forEach((s,j)=>{s.classList.toggle('out',j===i&&k!==i);s.classList.toggle('on',j===k);s.inert=j!==k;dots.children[j].classList.toggle('on',j===k)});i=k;clearTimeout(t);if(yes('hero_autoplay')&&!calm&&slides.length>1)t=setTimeout(()=>go(i+1),Math.max(3,+S.hero_seconds||6)*1000)};
 slides.forEach((_,n)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Slide '+(n+1));b.onclick=()=>go(n);dots.append(b)});
 hero.style.setProperty('--secs',Math.max(3,+S.hero_seconds||6)+'s');go(0);
 $('.prev').onclick=()=>go(i-1);$('.next').onclick=()=>go(i+1);swipe(hero,d=>go(i+d))}
$$('.slider').forEach(box=>{const track=$('.track',box),n=track.children.length,dots=$('.sdots',box);if(n<2)return;let i=0,held=false;
 const go=k=>{i=(k+n)%n;track.style.transform=`translateX(-${i*100}%)`;[...dots.children].forEach((d,j)=>d.classList.toggle('on',j===i));[...track.children].forEach((c,j)=>c.inert=j!==i)};
 for(let j=0;j<n;j++){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Banner '+(j+1));b.onclick=()=>go(j);dots.append(b)}go(0);swipe(box,d=>go(i+d));
 box.onmouseenter=()=>held=true;box.onmouseleave=()=>held=false;
 const s=+box.dataset.secs;if(s&&!calm)setInterval(()=>{if(!held&&!document.hidden)go(i+1)},s*1000)});

$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.classList.toggle('on',x===b));$$('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==b.dataset.tab)});
$$('.chips button').forEach(b=>b.onclick=()=>{$$('.chips button').forEach(x=>x.classList.toggle('on',x===b));$$('.gallery button').forEach(g=>{g.hidden=!!b.dataset.cat&&g.dataset.cat!==b.dataset.cat;g.classList.remove('wait')})});

/* Forms open WhatsApp or email with the message filled in. Nothing is stored. */
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-send]');if(!f)return;e.preventDefault();
 const out=$('.form-out',f);if(!f.checkValidity()){out.textContent='Please fill in the highlighted fields.';f.classList.add('tried');return}
 const text=f.dataset.send+' - '+S.school+'\n'+[...new FormData(f)].filter(([,v])=>v).map(([k,v])=>`${k}: ${v}`).join('\n');
 const mail=e.submitter&&e.submitter.value==='mail';
 if(!mail&&!waNum){out.textContent='The school has not added its WhatsApp number yet. Please visit the school office.';return}
 const href=mail?`mailto:${S.email}?subject=${encodeURIComponent(f.dataset.send)}&body=${encodeURIComponent(text)}`:wa(text);
 out.innerHTML=`Your message is ready. <a href="${esc(href)}" target="_blank" rel="noopener">Open ${mail?'email':'WhatsApp'}</a> and press send.`;
 if(!mail)window.open(href,'_blank','noopener');else location.href=href});

const modal=$('.modal'),body=$('.sheet-body');let photo=-1;
const show=html=>{body.innerHTML=html;wholePhotos(body);modal.hidden=false;document.body.classList.add('lock');$('.sheet').scrollTop=0};
const close=()=>{modal.hidden=true;photo=-1;document.body.classList.remove('lock');if(/^#(news|legal)-/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)};
const visible=()=>$$('.gallery button').filter(g=>!g.hidden).map(g=>+g.dataset.i);
const viewPhoto=i=>{photo=i;const g=G[i];show(`<div class="lightbox"><img src="${esc(g.image)}" alt="${esc(g.caption)}"><div><button type="button" data-step="-1" aria-label="Previous">‹</button><b>${esc(g.caption)}</b><button type="button" data-step="1" aria-label="Next">›</button></div></div>`)};
const step=d=>{const v=visible();viewPhoto(v[(v.indexOf(photo)+d+v.length)%v.length])};
$$('.gallery button').forEach(g=>g.onclick=()=>viewPhoto(+g.dataset.i));
body.addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b)step(+b.dataset.step)});
function route(){const m=location.hash.match(/^#(news|legal)-(.+)$/);menu(false);if(!m)return;
 if(m[1]==='news'){const n=N.find(x=>x.id===m[2]);if(n)show(`<div class="sheet-top" ${bg(n.image)}></div><div class="pad"><small>${esc(n.tag)}</small><h2>${esc(n.title)}</h2>${lines(n.body).map(x=>`<p>${esc(x)}</p>`).join('')}</div>`)}
 else show(`<div class="pad"><h2>Privacy</h2>${lines(S.privacy).map(x=>`<p>${esc(x)}</p>`).join('')}</div>`)}
addEventListener('hashchange',route);route();
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;menu(false);const to=a.getAttribute('href');if(!/^#(news|legal)-/.test(to)){if(!modal.hidden)close()}else if(to===location.hash)route()});
$('.close').onclick=close;modal.onclick=e=>{if(e.target===modal)close()};
addEventListener('keydown',e=>{if(e.key==='Escape'){close();menu(false)}if(photo>=0&&e.key==='ArrowRight')step(1);if(photo>=0&&e.key==='ArrowLeft')step(-1)});
$('#open-search').onclick=()=>{menu(false);const all=[...nav.map(([k,l])=>['#'+k,l,'Page','']),...P.map(p=>['#programmes',p.name,'Programme',p.levels+' '+p.summary]),...A.map(a=>['#activities',a.name,'Activity',a.text]),...N.map(n=>['#news-'+n.id,n.title,'News',n.summary]),...F.map(f=>['#faqs',f.question,'FAQ',f.answer]),['#uniform','Uniform guide','Page',''],['#fees','Fees','Page','payment']];
 show(`<div class="pad"><h3>Search the school website</h3><input type="search" id="q" placeholder="Admissions, uniform, fees…" aria-label="Search"><div class="results">${all.map(([u,t,k,x])=>`<a href="${esc(u)}" data-s="${esc((t+' '+x).toLowerCase())}"><b>${esc(t)}</b><small>${k}</small></a>`).join('')}</div></div>`);
 const q=$('#q');q.oninput=()=>$$('.results a').forEach(a=>a.hidden=!a.dataset.s.includes(q.value.trim().toLowerCase()));q.focus()};
const t=location.hash&&!/^#(news|legal)-/.test(location.hash)&&document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView();
})();
