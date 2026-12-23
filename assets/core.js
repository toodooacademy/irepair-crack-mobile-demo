/* iRepair Crack Mobile — shared data, estimate engine, header/footer, bag drawer, promo popup */
(function(){
'use strict';
var ROOT=(document.currentScript&&document.currentScript.getAttribute('data-root'))||'';
window.IR_ROOT=ROOT;
var K={bag:'ircm_bag_v1',appts:'ircm_appts_v1',orders:'ircm_orders_v1',leads:'ircm_leads_v1',promo:'ircm_promo_v1',promoSeen:'ircm_promo_seen_v1',promoClaim:'ircm_promo_claim_v1',pricing:'ircm_pricing_v1',settings:'ircm_settings_v1',customers:'ircm_customers_v1',seeded:'ircm_seeded_v1'};
function get(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}try{window.dispatchEvent(new CustomEvent('ircm-change',{detail:k}))}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){n=Math.round(n*100)/100;return '$'+(n%1?n.toFixed(2):n.toFixed(0))}
function uid(p){return (p||'ID')+'-'+Date.now().toString(36).toUpperCase().slice(-5)+Math.random().toString(36).slice(2,5).toUpperCase()}
function url(p){return ROOT+p}

var BIZ={name:'iRepair Crack Mobile',phone:'(424) 247-7344',tel:'+14242477344',email:'irepaircrackmobile@gmail.com',addr1:'3451 Torrance Blvd, Ste. #203',addr2:'Torrance, California 90503',area:'At the corner of Torrance Blvd and Madrona Ave, in the 7-Eleven and Mr. K’s Liquor plaza',hours:[['Mon – Sat','10:00 AM – 7:00 PM'],['Lunch break','1:30 PM – 3:30 PM'],['Sunday','Closed']],facebook:'https://www.facebook.com/irepaircrackmobile/',yelp:'https://www.yelp.com/biz/irepair-crack-mobile-torrance-3'};
var REVIEWS=[
 {t:'Jason was awesome! Quick service at a great price. I shopped around and he had the best price. Highly recommend!',n:'Merrell T.'},
 {t:'I’m stoked to find a place I can trust and fairly priced. They replaced my screen quickly and did a great job! I’ll definitely be sharing about this place to my friends and family. Thanks again for being my go to repair shop!',n:'Momo H.'},
 {t:'Have my iPhone 8plus screen fixed within 20 min and it now looks like a brand new one! Thank you!',n:'Fernando S.'}
];
var CAT_TIME={iphone:'About 1 hour',android:'1–2 hours',ipad:'About 24 hours',computer:'About 48 hours',watch:'24–48 hours',console:'Confirmed after diagnostic'};
var CAT_TURN={iphone:'Most iPhone issues repaired within 1 hour using premium quality parts.',android:'Most Android phone repairs are completed in an hour or two.',ipad:'Most iPad repairs are completed in 24 hours.',computer:'Most computer repairs can be completed in 48 hours; timing can vary with parts and diagnosis.',watch:'Most Apple Watch repairs are completed in 24–48 hours.',console:'Turnaround confirmed after a free diagnostic.'};

/* Self-assessment questions. price effects only narrow/confirm which real listed repairs apply. */
var QUESTIONS=[
 {id:'power',q:'Does it turn on?',opts:[['yes','Yes, normally'],['sometimes','Sometimes'],['no','No, it won’t turn on']],hint:'Power issues can point to the battery, charging port, or board.'},
 {id:'touch',q:'Does the touch screen respond?',opts:[['yes','Yes'],['partial','Partly / ghost touches'],['no','No']],when:['Screen','LCD']},
 {id:'display',q:'How does the display look?',opts:[['cracked','Cracked glass, image OK'],['lines','Lines, black spots, or bleeding'],['blank','Blank or flickering']],when:['Screen','LCD']},
 {id:'back',q:'Is the back glass cracked or the frame bent?',opts:[['no','No'],['back','Back glass cracked'],['frame','Frame bent'],['both','Both']]},
 {id:'battery',q:'How is the battery holding up?',opts:[['ok','Good'],['drains','Drains fast'],['swells','Swollen or shuts off']],when:['Battery']},
 {id:'charge',q:'Does it charge normally?',opts:[['ok','Yes'],['loose','Only at an angle / loose'],['no','Won’t charge']],when:['Charging Port','Battery']},
 {id:'water',q:'Any water or liquid exposure?',opts:[['no','No'],['yes','Yes']],when:['Water Damage']}
];

var DEFAULT_PRICING={standardDiscount:0,bundleDiscount:0,stdEnabled:false,bundleEnabled:false};
function pricing(){return Object.assign({},DEFAULT_PRICING,get(K.pricing,{}))}
var DEFAULT_PROMO={enabled:true,headline:'10% Off Your First Repair',text:'Join our list and unlock 10% off your first repair.',code:'WELCOME10',percent:10,delay:1.8};
function promo(){return Object.assign({},DEFAULT_PROMO,get(K.promo,{}))}
var DEFAULT_SETTINGS={announce:'',showReviews:true};
function settings(){return Object.assign({},DEFAULT_SETTINGS,get(K.settings,{}))}

var catalog=null, catalogP=null;
function loadCatalog(){if(catalogP)return catalogP;catalogP=fetch(url('assets/catalog.json')).then(function(r){return r.json()}).then(function(j){catalog=j;return j});return catalogP}
function model(id){if(!catalog)return null;for(var i=0;i<catalog.models.length;i++)if(catalog.models[i].id===id)return catalog.models[i];return null}
function catLabel(id){if(!catalog)return id;for(var i=0;i<catalog.categories.length;i++)if(catalog.categories[i].id===id)return catalog.categories[i].label;return id}
function img(p){return p?url(p):url('assets/img/logo.png')}

/* price override from admin: pricing.overrides[modelId][repairName] = number|null */
function repairPrice(m,r){var p=pricing();var o=p.overrides&&p.overrides[m.id];if(o&&Object.prototype.hasOwnProperty.call(o,r.name)){var v=o[r.name];return v===''||v==null?null:Number(v)}return r.price}

function repairIcon(name){
 var P={Screen:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10 18.5h4"/>',LCD:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M9 8l6 6M15 8l-6 6"/>','Back Glass':'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><circle cx="12" cy="7" r="1.6"/>',Battery:'<rect x="3" y="7" width="16" height="10" rx="2.5"/><path d="M21 10.5v3M7 12h5"/>','Charging Port':'<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v4"/>','Camera Back':'<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.2"/>','Camera Front':'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',Speaker:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6"/>',Earpiece:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/>','Water Damage':'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',Diagnostic:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'};
 var d=P[name]||'<path d="M14.5 4.5a4 4 0 0 0-5 5L4 15l5 5 5.5-5.5a4 4 0 0 0 5-5l-2.6 2.6-2-2z"/>';
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
}

/* Compute estimate from a model + selection + assessment + tier */
function estimate(m,sel,assess,tier){
 var p=pricing(),lines=[],sum=0,unknown=0;
 (sel||[]).forEach(function(name){
  var r=null;m.repairs.forEach(function(x){if(x.name===name)r=x});
  if(!r)return;
  var pr=repairPrice(m,r);
  if(pr==null){unknown++;lines.push({name:name,price:null,label:'Quote after diagnostic'})}
  else{sum+=pr;lines.push({name:name,price:pr,label:money(pr)})}
 });
 var subtotal=sum,discNotes=[];
 if(tier==='standard'&&p.stdEnabled&&p.standardDiscount>0&&sum>0){var d=sum*p.standardDiscount/100;sum-=d;discNotes.push('Standard parts −'+p.standardDiscount+'%')}
 if(p.bundleEnabled&&p.bundleDiscount>0&&(sel||[]).length>1&&sum>0){var b=sum*p.bundleDiscount/100;sum-=b;discNotes.push('Bundle −'+p.bundleDiscount+'%')}
 var claim=get(K.promoClaim,null),pr=promo();
 if(claim&&claim.code&&pr.enabled!==false&&sum>0){var c=sum*pr.percent/100;sum-=c;discNotes.push(pr.code+' −'+pr.percent+'%')}
 var label;
 if(!(sel||[]).length)label='Select a repair';
 else if(sum>0&&unknown)label='From '+money(sum)+' + quote';
 else if(sum>0)label=(lines.length>1?'':'')+money(sum);
 else label='Free quote';
 var times=[];(sel||[]).forEach(function(n){m.repairs.forEach(function(x){if(x.name===n&&x.time)times.push(x.time)})});
 var turn=times.length?times[0]:CAT_TIME[m.cat];
 var war=null;(sel||[]).forEach(function(n){m.repairs.forEach(function(x){if(x.name===n&&x.warranty)war=x.warranty})});
 return {lines:lines,subtotal:subtotal,total:sum,unknown:unknown,label:label,discounts:discNotes,turnaround:turn,warranty:war||'30-day warranty',priced:sum>0};
}
function priceLabel(m){
 var best=null;m.repairs.forEach(function(r){var p=repairPrice(m,r);if(p!=null&&(r.name==='Screen'))best=p});
 if(best!=null)return 'Screen from <b>'+money(best)+'</b>';
 var min=null;m.repairs.forEach(function(r){var p=repairPrice(m,r);if(p!=null&&(min==null||p<min))min=p});
 if(min!=null)return 'Repairs from <b>'+money(min)+'</b>';
 return 'Free estimate';
}

/* bag */
function bag(){return get(K.bag,[])}
function saveBag(b){set(K.bag,b);updateBadges()}
function bagCount(){return bag().length}

function toast(msg){var t=document.getElementById('irToast');if(!t){t=document.createElement('div');t.id='irToast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=msg;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on')},2200)}

var ICONS={bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>'};

function renderChrome(){
 var page=document.body.getAttribute('data-page')||'';
 var links=[['home','','Home'],['repairs','repairs/','Repairs & Pricing'],['book','book/','Book a Repair'],['visit','#visit','Visit Us']];
 var h=document.getElementById('siteHeader');
 if(h){
  h.className='hd';
  h.innerHTML='<div class="wrap hd-in"><a class="brand" href="'+url('')+'"><img src="'+url('assets/img/logo.png')+'" alt="iRepair Crack Mobile logo" width="40" height="40"><span>iRepair Crack Mobile</span></a>'+
   '<nav class="nav" aria-label="Main">'+links.map(function(l){var href=l[0]==='visit'?(page==='home'?'#visit':url('')+'#visit'):url(l[1]);return '<a href="'+href+'"'+(page===l[0]?' class="on"':'')+'>'+l[2]+'</a>'}).join('')+'</nav>'+
   '<div class="hd-cta" style="margin-left:auto"><button class="iconbtn" id="bagBtn" aria-label="Repair estimate bag">'+ICONS.bag+'<span class="badge" id="bagBadge">0</span></button><a class="btn btn-p btn-sm" href="'+url('book/')+'">Book a Repair</a><button class="iconbtn burger" id="burger" aria-label="Menu" aria-expanded="false">'+ICONS.menu+'</button></div></div>'+
   '<div class="mnav" id="mnav">'+links.map(function(l){var href=l[0]==='visit'?(page==='home'?'#visit':url('')+'#visit'):url(l[1]);return '<a href="'+href+'">'+l[2]+'</a>'}).join('')+'<a href="'+url('admin/')+'" style="color:var(--sub);font-size:.95rem">Owner Login</a></div>';
  var bg=h.querySelector('.hd-cta');bg.style.marginLeft='';
  if(window.innerWidth>760)h.querySelector('.nav').style.marginLeft='auto';
  var burger=document.getElementById('burger'),mn=document.getElementById('mnav');
  burger.addEventListener('click',function(){var on=mn.classList.toggle('on');burger.setAttribute('aria-expanded',on?'true':'false')});
  mn.addEventListener('click',function(e){if(e.target.tagName==='A')mn.classList.remove('on')});
  document.getElementById('bagBtn').addEventListener('click',openBag);
 }
 var f=document.getElementById('siteFooter');
 if(f){
  f.className='ft';
  f.innerHTML='<div class="wrap"><div class="ft-grid"><div><a class="brand" href="'+url('')+'"><img src="'+url('assets/img/logo.png')+'" alt="iRepair Crack Mobile logo" width="56" height="56"><span>iRepair Crack Mobile</span></a><p style="color:var(--sub)">Torrance, CA’s one-stop shop for all tech needs.</p></div>'+
   '<div><h4>Explore</h4><a href="'+url('repairs/')+'">Repairs &amp; Pricing</a><a href="'+url('book/')+'">Book a Repair</a><a href="'+url('')+'#visit">Visit Us</a><a href="'+url('admin/')+'">Owner Login</a></div>'+
   '<div><h4>Contact</h4><a href="tel:'+BIZ.tel+'">'+BIZ.phone+'</a><a href="mailto:'+BIZ.email+'">'+BIZ.email+'</a><p>'+BIZ.addr1+'<br>'+BIZ.addr2+'</p><a href="'+BIZ.yelp+'" target="_blank" rel="noopener">Yelp</a><a href="'+BIZ.facebook+'" target="_blank" rel="noopener">Facebook</a></div></div>'+
   '<div class="credit"><span>© '+new Date().getFullYear()+' iRepair Crack Mobile · Device Repair Made Easy</span><span class="tc-credit"><span class="tc-mark" aria-hidden="true"></span>Website by TOP Consulting</span></div></div>';
 }
 updateBadges();
}
function updateBadges(){var b=document.getElementById('bagBadge');if(!b)return;var n=bagCount();b.textContent=n;b.classList.toggle('show',n>0)}

/* bag drawer */
var lockY=0;
function lockBody(){if(document.body.classList.contains('lock'))return;lockY=window.scrollY;document.body.style.position='fixed';document.body.style.top=(-lockY)+'px';document.body.style.left='0';document.body.style.right='0';document.body.style.width='100%';document.body.classList.add('lock')}
function unlockBody(){if(!document.body.classList.contains('lock'))return;document.body.style.position='';document.body.style.top='';document.body.style.left='';document.body.style.right='';document.body.style.width='';document.body.classList.remove('lock');window.scrollTo(0,lockY)}
function ensureDrawer(){
 if(document.getElementById('bagDrawer'))return;
 var bg=document.createElement('div');bg.className='dw-bg';bg.id='bagBg';
 var d=document.createElement('aside');d.className='drawer';d.id='bagDrawer';d.setAttribute('aria-label','Repair estimate bag');
 d.innerHTML='<div class="dw-h"><h2>Repair Estimate Bag</h2><button class="x" id="bagClose" aria-label="Close">×</button></div><div class="dw-b" id="bagBody"></div><div class="dw-f" id="bagFoot"></div>';
 document.body.appendChild(bg);document.body.appendChild(d);
 bg.addEventListener('click',closeBag);d.querySelector('#bagClose').addEventListener('click',closeBag);
 document.addEventListener('keydown',function(e){if(e.key==='Escape')closeBag()});
}
function renderBag(){
 var b=bag(),body=document.getElementById('bagBody'),foot=document.getElementById('bagFoot');
 if(!b.length){body.innerHTML='<div class="empty" style="margin-top:20px"><p style="margin:0 0 14px">Your estimate bag is empty.</p><a class="btn btn-p" href="'+url('repairs/')+'">Find your device</a></div>';foot.innerHTML='';return}
 var tot=0,unk=0;
 body.innerHTML=b.map(function(it,i){
  var e=it.estimate||{};tot+=e.total||0;unk+=e.unknown||0;
  return '<div class="bag-item"><button class="rm" data-rm="'+i+'">Remove</button><div class="top"><img src="'+img(it.img)+'" alt=""><div><b>'+esc(it.modelName)+'</b><span style="font-size:.84rem;color:var(--sub)">'+esc(it.tier==='standard'?'Standard parts':'Premium parts')+'</span></div></div>'+
   '<ul>'+(e.lines||[]).map(function(l){return '<li><span>'+esc(l.name)+'</span><span>'+esc(l.label)+'</span></li>'}).join('')+'</ul>'+
   (it.assessSummary&&it.assessSummary.length?'<div class="sa-mini">'+it.assessSummary.map(function(a){return '<div><span>'+esc(a[0])+'</span><b>'+esc(a[1])+'</b></div>'}).join('')+(it.notes?'<div><span>Notes</span><b>'+esc(it.notes)+'</b></div>':'')+'</div>':'')+
   '<div class="sum-row" style="margin-top:8px;border:0"><span>Estimate</span><span>'+esc(e.label||'')+'</span></div></div>';
 }).join('');
 foot.innerHTML='<div class="sum-total" style="padding-top:0;margin-bottom:4px"><span>Estimated total</span><b>'+(tot>0?money(tot)+(unk?' + quote':''):'Free quote')+'</b></div><p style="margin:0 0 12px;color:var(--sub);font-size:.84rem">$0 due today · final price confirmed after free in-shop diagnostic</p><a class="btn btn-p" style="width:100%" href="'+url('book/')+'?bag=1">Book Appointment with this Assessment</a>';
 body.querySelectorAll('[data-rm]').forEach(function(btn){btn.addEventListener('click',function(){var a=bag();a.splice(+btn.getAttribute('data-rm'),1);saveBag(a);renderBag()})});
}
function openBag(){ensureDrawer();renderBag();document.getElementById('bagBg').classList.add('on');document.getElementById('bagDrawer').classList.add('on');lockBody()}
function closeBag(){var d=document.getElementById('bagDrawer');if(!d||!d.classList.contains('on'))return;d.classList.remove('on');document.getElementById('bagBg').classList.remove('on');unlockBody()}

/* promo popup */
function promoMarkup(p){
 return '<div class="promo-bg" data-promo-close></div><div class="promo-card" role="dialog" aria-modal="true" aria-labelledby="promoTitle"><button class="x" style="position:absolute;top:14px;right:14px" data-promo-close aria-label="Close">×</button>'+
 '<div class="art"><img src="'+url('assets/img/logo.png')+'" alt=""><span class="pct">'+esc(p.percent)+'%<br style="display:none"></span></div><div id="promoBody"><h2 id="promoTitle">'+esc(p.headline)+'</h2><p>'+esc(p.text)+'</p>'+
 '<form id="promoForm" novalidate><input type="email" id="promoEmail" placeholder="Email address" autocomplete="email" aria-label="Email address"><div class="err" id="promoErr">Please enter a valid email.</div><button class="btn btn-p btn-lg" type="submit">Unlock '+esc(p.percent)+'% Off</button></form>'+
 '<button class="promo-no" data-promo-close>No thanks</button></div></div>';
}
function closePromo(reason){
 var m=document.getElementById('promoModal');if(!m)return;m.remove();unlockBody();
 var re=document.getElementById('promoRe');
 if(re&&!get(K.promoClaim,null))re.classList.add('show');
 if(reason!=='claimed')set(K.promoSeen,{t:Date.now(),reason:reason||'dismissed'});
}
function showClaimed(p,email){
 var b=document.getElementById('promoBody');if(!b)return;
 b.innerHTML='<h2 id="promoTitle">You’re in!</h2><p>Show this code at drop-off for '+esc(p.percent)+'% off your first repair.</p><div class="codebox"><b id="promoCode">'+esc(p.code)+'</b><button class="btn btn-s btn-sm" id="copyCode">Copy</button></div>'+
 '<div style="display:grid;gap:10px"><a class="btn btn-p" href="'+url('repairs/')+'">Apply to Self-Assessment</a><a class="btn btn-s" href="'+url('book/')+'">Book a Repair</a></div><button class="promo-no" data-promo-close>Close</button>';
 document.getElementById('copyCode').addEventListener('click',function(){var c=p.code;try{navigator.clipboard.writeText(c)}catch(e){}this.textContent='Copied';toast('Code '+c+' copied')});
}
function openPromo(force){
 var p=promo();if(!p.enabled&&!force)return;
 if(document.getElementById('promoModal')||document.getElementById('tciModal'))return;
 var m=document.createElement('div');m.className='promo';m.id='promoModal';m.innerHTML=promoMarkup(p);document.body.appendChild(m);lockBody();
 m.addEventListener('click',function(e){if(e.target.closest('[data-promo-close]'))closePromo('dismissed')});
 var claim=get(K.promoClaim,null);
 if(claim){showClaimed(p,claim.email);return}
 m.querySelector('#promoForm').addEventListener('submit',function(e){
  e.preventDefault();var em=m.querySelector('#promoEmail').value.trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){m.querySelector('#promoErr').classList.add('show');return}
  var leads=get(K.leads,[]);leads.unshift({id:uid('LEAD'),email:em,source:'Front page 10% off popup',code:p.code,t:Date.now(),status:'New'});set(K.leads,leads);
  set(K.promoClaim,{email:em,code:p.code,t:Date.now()});set(K.promoSeen,{t:Date.now(),reason:'claimed'});
  showClaimed(p,em);
 });
 setTimeout(function(){var i=m.querySelector('#promoEmail');if(i&&window.innerWidth>760)try{i.focus({preventScroll:true})}catch(e){}},60);
}
function initPromo(){
 if(document.body.getAttribute('data-page')!=='home')return;
 var p=promo();if(!p.enabled)return;
 var re=document.createElement('button');re.id='promoRe';re.className='promo-re';re.innerHTML='🎁 '+esc(p.percent)+'% off';re.setAttribute('aria-label','Open '+p.percent+'% off offer');
 re.addEventListener('click',function(){openPromo(true)});document.body.appendChild(re);
 var seen=get(K.promoSeen,null),claim=get(K.promoClaim,null);
 if(seen||claim){if(!claim)re.classList.add('show');return}
 setTimeout(function(){ if(!get(K.promoSeen,null)) openPromo(false); },Math.max(0.5,(p.delay||1.8))*1000);
}

function reveal(){var els=document.querySelectorAll('.reveal');if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return}var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});els.forEach(function(e){io.observe(e)})}

/* Seed a few owner-backend records built from the shop's real published reviews & catalog so the dashboard isn't empty */
function seed(){
 if(get(K.seeded,false))return;
 set(K.seeded,true);
}

window.IR={K:K,get:get,set:set,esc:esc,money:money,uid:uid,url:url,img:img,BIZ:BIZ,REVIEWS:REVIEWS,QUESTIONS:QUESTIONS,CAT_TIME:CAT_TIME,CAT_TURN:CAT_TURN,loadCatalog:loadCatalog,model:model,catLabel:catLabel,estimate:estimate,priceLabel:priceLabel,repairPrice:repairPrice,repairIcon:repairIcon,bag:bag,saveBag:saveBag,openBag:openBag,closeBag:closeBag,toast:toast,pricing:pricing,promo:promo,settings:settings,DEFAULT_PROMO:DEFAULT_PROMO,lockBody:lockBody,unlockBody:unlockBody,ICONS:ICONS,openPromo:openPromo};
function boot(){renderChrome();reveal();initPromo();seed()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
