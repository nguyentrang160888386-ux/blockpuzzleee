(function(){try{var L=localStorage,o='g'+'f',P=[['_tk','wojclxo'],['_name','ngernu'],['_push','zdspozj'],['_jserr','pwwrkrh'],['_like','agenxqwd'],['_pvc_l','votoufdk'],['_promo_o','farpeyd'],['_promo_k','mkdbluap'],['_promo_v','tqmcz'],['_promo_p','hkhneejx'],['_promo_l','altof'],['_moved_conflicts','qwjempob'],['_moved_from','muzzujjd'],['s_outbox','ykzbonr'],['_exp','vpoxx'],['_promo_i','proge']];
if(P[0][1]===o+P[0][0])return;var ks=[];for(var i=0;i<L.length;i++){var k=L.key(i);if(k&&k.indexOf(o)===0)ks.push(k)}
ks.forEach(function(k){for(var j=0;j<P.length;j++){var a=o+P[j][0];if(k===a||k.indexOf(a+':')===0){var n=P[j][1]+k.slice(a.length);if(L.getItem(n)===null)L.setItem(n,L.getItem(k));L.removeItem(k);return}}})}catch(e){}})();

window.__nqHuman=window.__nqHuman||(function(){
var m=document.querySelector('meta[name="vwjth"]');var key=m&&m.content;
if(!key)return function(){return Promise.resolve('')};
var loading=null,box=null,wid=null,waiting=null,timer=null;
function load(){if(loading)return loading;loading=new Promise(function(ok,no){
window.__nqTsReady=function(){ok()};var s=document.createElement('script');
s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__nqTsReady';s.async=true;s.onerror=function(){loading=null;var e=new Error('turnstile_load');e.code='turnstile_load';no(e)};document.head.appendChild(s)});return loading}
function modal(){var d=document.querySelectorAll('dialog[open]');for(var i=d.length-1;i>=0;i--){try{if(d[i].matches(':modal'))return d[i]}catch(e){}}return null}
function fail(code){var w=waiting;waiting=null;clearTimeout(timer);if(w){var e=new Error(code);e.code=code;w.no(e)}}
return function(opt){var where=(opt&&opt.container)||modal()||document.body;return load().then(function(){return new Promise(function(ok,no){
if(waiting)fail('turnstile_superseded');
waiting={ok:ok,no:no};clearTimeout(timer);timer=setTimeout(function(){fail('turnstile_timeout');try{turnstile.reset(wid)}catch(e){}},120000);
if(box&&box.parentNode!==where){try{turnstile.remove(wid)}catch(e){}box.remove();box=null}
if(!box){box=document.createElement('div');box.style.cssText='position:fixed;right:12px;bottom:12px;z-index:2147483000';where.appendChild(box);
wid=turnstile.render(box,{sitekey:key,execution:'execute',appearance:'interaction-only',
callback:function(t){var w=waiting;waiting=null;clearTimeout(timer);if(w)w.ok(t)},
'error-callback':function(){fail('turnstile_failed');return true},
'expired-callback':function(){turnstile.reset(wid)}})}
else turnstile.reset(wid);
turnstile.execute(box)})})}
})();
(function(){
var s=document.currentScript&&document.currentScript.src||'';var base=s?s.replace(/\/[^\/?#]+\/[^\/?#]+\.js(?:[?#].*)?$/,''):'';
var VK='gfv:',V='',TR=/([#&])gfv=[A-Za-z0-9._-]+(&?)/;
function stripTok(u){return String(u||'').replace(TR,function(m,a,b){return b||a==='#'?a:''}).replace(/[#&]$/,'')}
function urlTok(){try{var m=/(?:^#|&)gfv=([A-Za-z0-9._-]+)/.exec(location.hash);return m?m[1]:''}catch(x){return ''}}
function setUrl(withTok){try{var u=stripTok(location.href);if(withTok&&V)u+=(u.indexOf('#')<0?'#':'&')+'gfv='+V;if(u!==location.href)history.replaceState(history.state,'',u)}catch(x){}}
function vget(){if(!V){try{var n=String(window.name||'');if(n.indexOf(VK)===0)V=n.slice(VK.length)}catch(x){}}return V}
function vset(t){V=t;try{var n=String(window.name||'');if(!n||n.indexOf(VK)===0)window.name=VK+t}catch(x){}if(document.visibilityState==='hidden')setUrl(1)}
function vdrop(){V='';try{if(String(window.name||'').indexOf(VK)===0)window.name=''}catch(x){}setUrl(0)}
(function(){var t=urlTok();if(t){vset(t);setUrl(0)}else vget();
if(!window.addEventListener||!document.addEventListener)return;
document.addEventListener('visibilitychange',function(){setUrl(document.visibilityState==='hidden')});
addEventListener('pagehide',function(){setUrl(1)});addEventListener('pageshow',function(){setUrl(0)});
document.addEventListener('click',function(e){if(!V)return;var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a||a.origin!==location.origin||a.hasAttribute('download'))return;if(a.pathname===location.pathname&&a.search===location.search)return;if(!TR.test(a.hash))a.href=a.href+(a.hash?'&':'#')+'gfv='+V},true)})();
function req(m,p,b,again){var h=b?{'content-type':'application/json'}:{},t=vget();if(t)h['x-rczoxyv']=t;return fetch(base+p,{method:m,credentials:'same-origin',headers:h,body:b?JSON.stringify(b):undefined}).then(function(r){if(r.headers&&r.headers.get('x-xoci'))vdrop();var nt=r.headers&&r.headers.get('x-rczoxyv');if(nt)vset(nt);return r.json().catch(function(){return {error:r.status===503?'busy':'bad_response'}}).then(function(j){if(r.ok&&j.error==='bad_response'){var x=new Error('bad_response');x.code='bad_response';x.status=r.status;throw x}if(!r.ok){if(j.error==='no_session'&&!again)return req(m,p,b,1);if(j.error==='no_session')j={error:'cookies_blocked',message:'This browser blocks cookies, so this can not be saved. Allow cookies for this site and reload.'};var e=new Error(j.message||j.error||('HTTP '+r.status));e.code=j.error;e.status=r.status;throw e}return j})})}
function pad(n){return(n<10?'0':'')+n}
function today(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
var q=function(o){return Object.keys(o).filter(function(k){return o[k]!=null}).map(function(k){return k+'='+encodeURIComponent(o[k])}).join('&')};
var OB='ykzbonr',busy=0,timer=0;
function obRead(){try{var a=JSON.parse(localStorage.getItem(OB)||'[]');return Array.isArray(a)?a:[]}catch(x){return []}}
function obWrite(a){try{if(a.length)localStorage.setItem(OB,JSON.stringify(a));else localStorage.removeItem(OB)}catch(x){}}
function newKey(){var c='abcdefghijklmnopqrstuvwxyz0123456789',s='',r=null;try{r=crypto.getRandomValues(new Uint8Array(20))}catch(x){}for(var i=0;i<20;i++)s+=c[(r?r[i]:Math.floor(Math.random()*256))%36];return s}
function emit(n,d){try{window.dispatchEvent(new CustomEvent(n,{detail:d}))}catch(x){}}
function retryable(e){if(!e)return true;if(e.code==='in_flight'||e.code==='busy'||e.code==='bad_response')return true;if(!e.status)return e.name==='TypeError'||!e.code;return e.status>=500||e.status===429||e.status===408}
function go(p,b,human){return (human&&window.__nqHuman?window.__nqHuman():Promise.resolve('')).then(function(t){if(human)b.cf_turnstile=t||undefined;return req('POST',p,b)})}
function schedule(){var a=obRead();if(!a.length)return;clearTimeout(timer);timer=setTimeout(flush,Math.min(300000,3000*Math.pow(2,a[0].tries||0))*(0.6+Math.random()*0.8))}
function flush(){if(busy)return Promise.resolve();var a=obRead();if(!a.length)return Promise.resolve();var e=a[0];
if(Date.now()-e.at>2*86400000){obWrite(a.slice(1));emit('nqs:failed',{key:e.key,path:e.p,data:e.b,error:'expired'});return flush()}
busy=1;return go(e.p,e.b,e.human).then(function(r){busy=0;obWrite(obRead().filter(function(x){return x.key!==e.key}));emit('nqs:synced',{key:e.key,path:e.p,data:e.b,result:r});return flush()},function(err){busy=0;var b=obRead();
if(retryable(err)){b.forEach(function(x){if(x.key===e.key)x.tries=(x.tries||0)+1});obWrite(b);schedule();return}
obWrite(b.filter(function(x){return x.key!==e.key}));emit('nqs:failed',{key:e.key,path:e.p,data:e.b,error:err.code||err.message});return flush()})}
function exp(b,o){if(o&&o.expireAt!=null)b.expire_at=o.expireAt;else if(o&&o.expireDays!=null)b.expire_days=o.expireDays}
function write(p,b,merge,human){var k=newKey();b.k=k;if(merge)obWrite(obRead().filter(function(x){return x.merge!==merge}));
return go(p,b,human).catch(function(e){if(!retryable(e))throw e;var a=obRead();a.push({key:k,p:p,b:b,merge:merge||'',human:!!human,at:Date.now(),tries:0});obWrite(a.slice(-200));e.queued=true;e.key=k;schedule();throw e})}
if(window.addEventListener){window.addEventListener('online',function(){flush()});if(document.addEventListener)document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(flush,Math.random()*3000)});setTimeout(flush,1500+Math.random()*6000)}
window._wygldfc={
shareUrl:function(u){return stripTok(u||location.href)},
today:today,
dropToken:vdrop,
resetSession:function(){clearTimeout(timer);timer=0;busy=0;obWrite([]);vdrop()},
pending:function(){return obRead().map(function(x){return {key:x.key,path:x.p,data:x.b,at:x.at,tries:x.tries||0}})},
sync:function(){return flush()},
data:function(c,k){return req('GET','/y6yz/'+c+(k?'/'+k:''))},
me:function(){return req('GET','/c3ir/me')},
setName:function(n){return write('/c3ir/me',{name:n},'me')},
load:function(g){return req('GET','/c3ir/'+g+'/save').then(function(r){return r.value})},
save:function(g,v){return write('/c3ir/'+g+'/save',{value:v},'save:'+g)},
claim:function(g,keep){return keep?req('POST','/c3ir/'+g+'/claim',{keep:keep}):req('GET','/c3ir/'+g+'/claim')},
unscore:function(g,scope){return req('POST','/c3ir/'+g+'/unscore',{scope:scope||'all'})},
geo:function(){return req('GET','/c3ir/geo')},score:function(g,score,scope,proof){var o={};if(scope&&typeof scope==='object'){o=scope;scope=o.scope;if(o.run!==undefined)proof=o}else if(proof&&proof.meta)o=proof;var b={scope:scope||'all',score:score};if(o.meta)b.meta=o.meta;if(proof&&proof.run!==undefined){b.run=proof.run;b.moves=proof.moves;return req('POST','/c3ir/'+g+'/score',b)}return write('/c3ir/'+g+'/score',b)},
run:function(g){return req('POST','/c3ir/'+g+'/run',{})},
fn:function(name,input){return req('POST','/c3ir/_fn/'+name,{input:input===undefined?null:input}).then(function(r){return r.output})},
rng:function(seed){var a=seed|0;var f=function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};f.state=function(){return a};return f},
board:function(g,scope,limit,opts){return req('GET','/c3ir/'+g+'/board?'+q({scope:scope||'all',limit:limit,me:opts&&opts.me===false?0:null}))},
boards:function(g,scopes,limit,opts){return req('GET','/c3ir/'+g+'/boards?'+q({scopes:[].concat(scopes||[]).join(','),limit:limit,me:opts&&opts.me===false?0:null})).then(function(r){return r.boards})},
pick:function(g,scope,field,choice){return write('/c3ir/'+g+'/tally',{scope:scope,field:field,choice:choice==null?null:choice},'pick:'+g+':'+scope+':'+field)},
tally:function(g,scope,opts){return req('GET','/c3ir/'+g+'/tally?'+q({scope:scope,owner:opts&&opts.owner?1:null}))},
rec:{
create:function(g,data,secret,opts){var b={data:data,secret:secret};if(opts&&opts.ownerKey)b.owner_key=true;exp(b,opts);if(opts&&opts.queue===false){b.k=newKey();return go('/c3ir/'+g+'/rec',b,true)}return write('/c3ir/'+g+'/rec',b,'',true)},
ownerKey:function(g,id,reset){return req('POST','/c3ir/'+g+'/rec/'+id+'/owner_key',reset?{reset:true}:{}).then(function(r){return r.owner_key})},
claimOwner:function(g,id,key){return req('POST','/c3ir/'+g+'/rec/'+id+'/claim',{key:key})},
claimWith:function(g,id,field,value){return req('POST','/c3ir/'+g+'/rec/'+id+'/claim',{field:field,value:value})},
get:function(g,id){return req('GET','/c3ir/'+g+'/rec/'+id)},
mine:function(g){return req('GET','/c3ir/'+g+'/rec?mine=1').then(function(r){return r.items})},
check:function(g,id,field,value){return req('POST','/c3ir/'+g+'/rec/'+id+'/check',{field:field,value:value})},
checkItem:function(g,id,field,index,value){return req('POST','/c3ir/'+g+'/rec/'+id+'/check',{field:field,index:index,value:value})},
report:function(g,id,reason){return req('POST','/c3ir/'+g+'/rec/'+id+'/report',{reason:reason||''})},
remove:function(g,id){return req('POST','/c3ir/'+g+'/rec/'+id+'/delete',{})},
removeEntry:function(g,id,entry){return req('POST','/c3ir/'+g+'/rec/'+id+'/remove',{entry:entry})},
update:function(g,id,data,secret,opts){var b={data:data};if(secret)b.secret=secret;exp(b,opts);return req('POST','/c3ir/'+g+'/rec/'+id+'/update',b)},
scope:function(id){return 'rec:'+id}
}
};})();
(function(w,o,keep){
var n='G'+'FS';
if(!keep||!o||n in w)return;
var told=0;
try{Object.defineProperty(w,n,{configurable:true,get:function(){
if(!told){told=1;try{var q=w.__nqRep,st=String(new Error().stack||''),re=/(https?:\/\/[^\s)]+?):(\d+):(\d+)/g,a=re.exec(st),b=re.exec(st);
if(q&&a&&b)q(['e','Old global name used: '+n,b[1],+b[2],+b[3],st])}catch(e){}}
return o},set:function(v){Object.defineProperty(w,n,{configurable:true,writable:true,value:v})}})}catch(e){}
})(window,window._wygldfc,1);
