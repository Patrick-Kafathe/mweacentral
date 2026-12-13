// Sends admin changes to the live website: through api.php (Truehost) or the GitHub API (GitHub Pages).
window.Store=(()=>{
const err=(code,message)=>Object.assign(new Error(message),{code});
let mode='local',password='';
const cfg=()=>{try{return JSON.parse(localStorage.getItem('mwea-gh'))}catch(e){return null}};
const setCfg=c=>{try{c?localStorage.setItem('mwea-gh',JSON.stringify(c)):localStorage.removeItem('mwea-gh')}catch(e){}mode=c?'github':'local'};
async function detect(){
 if(/claude/.test(location.hostname))return mode='preview';
 if(location.protocol.startsWith('http')){try{const r=await fetch('api.php?ping='+Date.now(),{cache:'no-store'}),j=await r.json();if(j.app==='mwea')return mode='server'}catch(e){}}
 return mode=cfg()?'github':'local'}
async function php(action,extra={}){
 let r,j;try{r=await fetch('api.php',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,password,...extra})});j=await r.json()}
 catch(e){throw err('network','Could not reach the website. Check your internet.')}
 if(!j.ok)throw err(j.error,j.message);return j}

/* ---------- GitHub ---------- */
async function gh(c,path,opt={},accept='application/vnd.github+json'){
 let r;try{r=await fetch(`https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}${path}`,{...opt,cache:'no-store',headers:{Accept:accept,Authorization:'Bearer '+c.token}})}
 catch(e){throw err('network','Could not reach GitHub. Check your internet.')}
 if(r.ok)return r;
 if(r.status===401)throw err('token','The GitHub token is wrong or has expired. Make a new one and connect again.');
 if(r.status===409)throw err('conflict','The website was changed from another device.');
 if(r.status===422)throw err('exists','GitHub did not accept the file.');
 if(r.status===403||r.status===404)throw err('access','GitHub refused. Check the username, repository and branch, and that the token has "Contents: Read and write".');
 throw err('github','GitHub error '+r.status+'. Try again in a minute.')}
const file=(c,name)=>'/contents/'+[c.folder,name].filter(Boolean).join('/').split('/').filter(Boolean).map(encodeURIComponent).join('/');
const b64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)};
const sha=async c=>(await(await gh(c,file(c,'content.js')+'?ref='+encodeURIComponent(c.branch),{},'application/vnd.github.object+json')).json()).sha;
const put=(c,name,content,message,old)=>gh(c,file(c,name),{method:'PUT',body:JSON.stringify({message,content,branch:c.branch,...(old?{sha:old}:{})})});

return{
 get mode(){return mode},cfg,setCfg,detect,
 setPassword:p=>password=p,
 login:()=>php('login'),
 changePassword:async next=>{await php('changepw',{next});password=next},
 async load(){
  if(mode==='server')return php('get');
  const c=cfg(),rev=await sha(c),text=await(await gh(c,file(c,'content.js')+'?ref='+encodeURIComponent(c.branch),{},'application/vnd.github.raw+json')).text();
  return{rev,data:JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1))}},
 async upload(dataUrl){
  if(mode==='server')return(await php('upload',{image:dataUrl})).path;
  const c=cfg(),body=dataUrl.slice(dataUrl.indexOf(',')+1),bytes=Uint8Array.from(atob(body),x=>x.charCodeAt(0));
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
  const path=`images/uploads/${h}.${dataUrl.startsWith('data:image/png')?'png':'jpg'}`;
  try{await put(c,path,body,'Add website photo')}catch(e){if(e.code!=='exists')throw e} // same photo already there
  return path},
 async save(data,rev,force){
  if(mode==='server')return(await php('save',{data,rev,force})).rev;
  const c=cfg(),now=await sha(c);
  if(!force&&rev&&now!==rev)throw err('conflict','The website was changed from another device.');
  const text='// All website text, pictures and contacts. Saved by the admin panel.\nwindow.CONTENT = '+JSON.stringify(data,null,1)+';\n';
  const r=await put(c,'content.js',b64(new TextEncoder().encode(text)),'Update website content',now);
  return(await r.json()).content.sha}
}})();
