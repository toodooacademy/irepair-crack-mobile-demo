(function(){
'use strict';
var S='ircm_admin_session_v1';
var esc=IR.esc, money=IR.money;
var tab=(location.hash||'#overview').slice(1);
var filter='All', open={}, priceModel=null, priceQ='', ordTab='estimates';
function toast(m){var t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on')},2000)}
function signedIn(){try{return !!sessionStorage.getItem(S)}catch(e){return false}}
function signIn(){try{sessionStorage.setItem(S,'1')}catch(e){}show()}
function show(){var on=signedIn();document.getElementById('login').hidden=on;document.getElementById('shell').hidden=!on;if(on)render()}
document.getElementById('loginForm').addEventListener('submit',function(e){e.preventDefault();signIn()});
document.getElementById('previewBtn').addEventListener('click',signIn);
document.getElementById('logout').addEventListener('click',function(e){e.preventDefault();try{sessionStorage.removeItem(S)}catch(x){}document.getElementById('side').classList.remove('open');show()});
document.getElementById('menuBtn').addEventListener('click',function(){document.getElementById('side').classList.toggle('open')});
document.getElementById('side').addEventListener('click',function(e){var b=e.target.closest('[data-tab]');if(!b)return;tab=b.getAttribute('data-tab');location.hash=tab;document.getElementById('side').classList.remove('open');render();window.scrollTo(0,0)});
window.addEventListener('hashchange',function(){tab=(location.hash||'#overview').slice(1);render()});
window.addEventListener('storage',function(){if(signedIn())render()});

function appts(){return IR.get(IR.K.appts,[])}
function saveAppts(a){IR.set(IR.K.appts,a)}
function fmtDate(iso){if(!iso)return '';var d=new Date(iso+'T12:00:00');return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}
function fmtT(t){return new Date(t).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}
function estLabel(a){return a.estTotal>0?money(a.estTotal)+(a.estUnknown?' + quote':''):'Free quote'}

var TITLES={overview:'Overview',appts:'Appointments',orders:'Orders & Inventory',customers:'Customers',pricing:'Repair Pricing',promos:'Promotions',settings:'Site Settings'};

function overview(){
 var a=appts(),leads=IR.get(IR.K.leads,[]),today=new Date().toISOString().slice(0,10);
 var nw=a.filter(function(x){return x.status==='New'}).length;
 var up=a.filter(function(x){return x.date>=today&&x.status!=='Cancelled'&&x.status!=='Completed'}).length;
 var bag=IR.bag().length;
 return '<div class="stats"><div class="stat"><b>'+nw+'</b><span>New appointments</span></div><div class="stat"><b>'+up+'</b><span>Upcoming</span></div><div class="stat"><b>'+a.filter(function(x){return x.status==='Completed'}).length+'</b><span>Completed</span></div><div class="stat"><b>'+leads.length+'</b><span>Promo email leads</span></div></div>'+
 '<div class="card"><h2>Latest appointments</h2>'+(a.length?apptList(a.slice(0,5)):'<div class="empty">No appointments yet. Bookings from the website appear here instantly.</div>')+'</div>';
}
function apptCard(a){
 var o=!!open[a.id];
 var dev=(a.items||[]).map(function(i){return i.modelName}).join(', ');
 var reps=(a.items||[]).map(function(i){return (i.repairs||[]).join(', ')}).join(' · ');
 var h='<div class="item" data-id="'+esc(a.id)+'"><div class="hd">'+(a.items&&a.items[0]?'<img class="dev" src="'+IR.img(a.items[0].img)+'" alt="">':'')+'<div class="grow"><b>'+esc(a.name)+' · '+esc(dev)+'</b><span>'+esc(fmtDate(a.date))+' · '+esc(a.time)+' · '+esc(reps)+'</span></div><span class="pill '+esc(a.status)+'">'+esc(a.status)+'</span><button class="btn btn-s btn-sm" data-open="'+esc(a.id)+'">'+(o?'Hide':'Details')+'</button></div>';
 if(o){
  h+='<div class="det"><div><h4>Customer</h4><div class="kv"><span>Phone</span><span><a href="tel:'+esc(a.phone)+'">'+esc(a.phone)+'</a></span></div><div class="kv"><span>Email</span><span>'+esc(a.email||'—')+'</span></div><div class="kv"><span>Visit</span><span>'+(a.mode==='walkin'?'Walk-in':'Drop-off')+'</span></div><div class="kv"><span>Booked</span><span>'+fmtT(a.created)+'</span></div><div class="kv"><span>Ref</span><span>'+esc(a.id)+'</span></div>'+(a.promo?'<div class="kv"><span>Promo</span><span>'+esc(a.promo)+'</span></div>':'')+'</div>';
  h+='<div><h4>Self-Assessment</h4>'+(a.items||[]).map(function(it){
    var s='<div class="kv"><span><b>'+esc(it.modelName)+'</b></span><span>'+esc((it.repairs||[]).join(', '))+'</span></div>';
    s+=(it.assessSummary||[]).map(function(x){return '<div class="kv"><span>'+esc(x[0])+'</span><span>'+esc(x[1])+'</span></div>'}).join('');
    if(!(it.assessSummary||[]).length)s+='<div class="kv"><span>Answers</span><span>None given</span></div>';
    if(it.notes)s+='<div class="kv"><span>Damage notes</span><span>'+esc(it.notes)+'</span></div>';
    s+='<div class="kv"><span>Parts</span><span>'+(it.tier==='standard'?'Standard':'Premium')+'</span></div>';
    (it.estimate&&it.estimate.lines||[]).forEach(function(l){s+='<div class="kv"><span>'+esc(l.name)+'</span><span>'+esc(l.label)+'</span></div>'});
    if(it.photo)s+='<img src="'+it.photo+'" alt="Customer damage photo" style="width:110px;border-radius:12px;margin-top:6px;border:1px solid #e5e5ea">';
    return s}).join('')+'<div class="kv" style="border-top:1px solid #f0f0f3;margin-top:6px;padding-top:6px"><span>Estimated range</span><span>'+esc(estLabel(a))+'</span></div>'+(a.finalQuote!=null?'<div class="kv"><span>Final quote</span><span>'+money(a.finalQuote)+'</span></div>':'')+'</div></div>';
  h+='<div class="acts"><div class="row-in"><input type="number" min="0" step="1" placeholder="Final quote $" id="fq-'+esc(a.id)+'" value="'+(a.finalQuote!=null?a.finalQuote:'')+'" style="width:130px"><button class="btn btn-s btn-sm" data-fq="'+esc(a.id)+'">Save final quote</button></div></div>';
  h+='<div class="acts">'+(a.status!=='Confirmed'?'<button class="btn btn-p btn-sm" data-st="Confirmed" data-id="'+esc(a.id)+'">Confirm</button>':'')+(a.status!=='Completed'?'<button class="btn btn-s btn-sm" data-st="Completed" data-id="'+esc(a.id)+'">Mark completed</button>':'')+'<button class="btn btn-s btn-sm" data-resched="'+esc(a.id)+'">Reschedule</button>'+(a.status!=='Cancelled'?'<button class="btn btn-dng btn-sm" data-st="Cancelled" data-id="'+esc(a.id)+'">Cancel</button>':'')+'<button class="btn btn-s btn-sm" data-del="'+esc(a.id)+'">Delete</button></div>';
  if(open[a.id]==='resched'){h+='<div class="acts row-in"><input type="date" id="rd-'+esc(a.id)+'" value="'+esc(a.date)+'"><input type="text" id="rt-'+esc(a.id)+'" value="'+esc(a.time)+'" style="width:110px"><button class="btn btn-p btn-sm" data-saveresched="'+esc(a.id)+'">Save new time</button></div>'}
 }
 return h+'</div>';
}
function apptList(list){return '<div class="list">'+list.map(apptCard).join('')+'</div>'}
function apptsTab(){
 var a=appts();var sts=['All','New','Confirmed','Rescheduled','Completed','Cancelled'];
 var list=filter==='All'?a:a.filter(function(x){return x.status===filter});
 return '<div class="chips">'+sts.map(function(s){return '<button class="chip'+(filter===s?' on':'')+'" data-filter="'+s+'">'+s+' <span style="opacity:.6">'+(s==='All'?a.length:a.filter(function(x){return x.status===s}).length)+'</span></button>'}).join('')+'</div>'+(list.length?apptList(list):'<div class="empty">No '+esc(filter.toLowerCase())+' appointments.</div>');
}
function ordersTab(){
 var bag=IR.bag();
 var leads=[];
 var h='<div class="chips"><button class="chip'+(ordTab==='estimates'?' on':'')+'" data-ord="estimates">Repair estimate bags</button><button class="chip'+(ordTab==='devices'?' on':'')+'" data-ord="devices">Devices for sale</button><button class="chip'+(ordTab==='accessories'?' on':'')+'" data-ord="accessories">Accessories</button></div>';
 if(ordTab==='estimates'){
  h+='<div class="card"><h2>Saved repair estimates (this browser)</h2>'+(bag.length?'<div class="list">'+bag.map(function(it){return '<div class="item"><div class="hd"><img class="dev" src="'+IR.img(it.img)+'" alt=""><div class="grow"><b>'+esc(it.modelName)+'</b><span>'+esc((it.repairs||[]).join(', '))+'</span></div><b>'+esc(it.estimate&&it.estimate.label||'')+'</b></div></div>'}).join('')+'</div>':'<div class="empty">No open estimate bags. Booked estimates appear under Appointments with the full self-assessment.</div>')+'</div>';
  var booked=appts();
  h+='<div class="card"><h2>Booked repair estimates</h2>'+(booked.length?'<div class="tbl-wrap"><table><tr><th>Ref</th><th>Customer</th><th>Device</th><th>Estimate</th><th>Final</th><th>Status</th></tr>'+booked.map(function(a){return '<tr><td>'+esc(a.id)+'</td><td>'+esc(a.name)+'</td><td>'+esc((a.items||[]).map(function(i){return i.modelName}).join(', '))+'</td><td>'+esc(estLabel(a))+'</td><td>'+(a.finalQuote!=null?money(a.finalQuote):'—')+'</td><td><span class="pill '+esc(a.status)+'">'+esc(a.status)+'</span></td></tr>'}).join('')+'</table></div>':'<div class="empty">No booked estimates yet.</div>')+'</div>';
 } else {
  var inv=IR.get('ircm_inventory_v1',{devices:[],accessories:[]});
  var arr=inv[ordTab]||[];
  h+='<div class="card"><h2>'+(ordTab==='devices'?'Used &amp; refurbished devices':'Accessories')+'</h2><p style="color:var(--sub);margin:-6px 0 12px">Add the items currently in stock so they can be shown on the website.</p><div class="row-in" style="margin-bottom:12px"><input id="invName" placeholder="Item name"><input id="invPrice" type="number" placeholder="Price $" style="width:110px"><input id="invQty" type="number" placeholder="Qty" style="width:80px"><button class="btn btn-p btn-sm" id="invAdd">Add item</button></div>'+
   (arr.length?'<div class="tbl-wrap"><table><tr><th>Item</th><th>Price</th><th>Qty</th><th></th></tr>'+arr.map(function(x,i){return '<tr><td>'+esc(x.name)+'</td><td>'+(x.price!=null&&x.price!==''?money(+x.price):'Call')+'</td><td>'+esc(x.qty||'')+'</td><td><button class="btn btn-s btn-sm" data-invdel="'+i+'">Remove</button></td></tr>'}).join('')+'</table></div>':'<div class="empty">No items added yet.</div>')+'</div>';
 }
 return h;
}
function customersTab(){
 var c=IR.get(IR.K.customers,[]);var leads=IR.get(IR.K.leads,[]);
 var h='<div class="card"><h2>Customers</h2>'+(c.length?'<div class="tbl-wrap"><table><tr><th>Name</th><th>Phone</th><th>Email</th><th>Bookings</th><th>Last</th></tr>'+c.map(function(x){return '<tr><td>'+esc(x.name)+'</td><td>'+esc(x.phone)+'</td><td>'+esc(x.email||'—')+'</td><td>'+(x.visits||1)+'</td><td>'+fmtT(x.last||x.first)+'</td></tr>'}).join('')+'</table></div>':'<div class="empty">No customers yet.</div>')+'</div>';
 h+='<div class="card"><h2>Email leads</h2>'+(leads.length?'<div class="tbl-wrap"><table><tr><th>Email</th><th>Source</th><th>Code</th><th>When</th></tr>'+leads.map(function(l){return '<tr><td>'+esc(l.email)+'</td><td>'+esc(l.source)+'</td><td>'+esc(l.code)+'</td><td>'+fmtT(l.t)+'</td></tr>'}).join('')+'</table></div>':'<div class="empty">No email leads yet.</div>')+'</div>';
 return h;
}
function pricingTab(){
 var c=window.CAT;if(!c)return '<div class="empty">Loading catalog…</div>';
 var p=IR.pricing();
 var h='<div class="grid2"><div class="card"><h2>Self-Assessment rules</h2>'+
  '<div class="toggle"><div><b>Standard parts option</b><div style="color:var(--sub);font-size:.84rem">Lets customers choose Standard instead of Premium</div></div><button class="sw'+(p.stdEnabled?' on':'')+'" data-sw="stdEnabled" aria-label="Standard parts option"></button></div>'+
  '<div class="fld" style="margin-top:10px"><label>Standard parts discount (%)</label><input type="number" id="stdDisc" min="0" max="90" value="'+(p.standardDiscount||0)+'"></div>'+
  '<div class="toggle"><div><b>Bundle discount</b><div style="color:var(--sub);font-size:.84rem">Applies when 2+ repairs are selected</div></div><button class="sw'+(p.bundleEnabled?' on':'')+'" data-sw="bundleEnabled" aria-label="Bundle discount"></button></div>'+
  '<div class="fld" style="margin-top:10px"><label>Bundle discount (%)</label><input type="number" id="bunDisc" min="0" max="90" value="'+(p.bundleDiscount||0)+'"></div>'+
  '<button class="btn btn-p" id="saveRules">Save rules</button></div>';
 var q=priceQ.toLowerCase();
 var ms=c.models.filter(function(m){return !q||(m.name+' '+m.brand).toLowerCase().indexOf(q)>=0}).slice(0,60);
 if(!priceModel)priceModel=c.models[0].id;
 var m=IR.model(priceModel)||c.models[0];
 var ov=(p.overrides&&p.overrides[m.id])||{};
 h+='<div class="card"><h2>Prices by model</h2><input id="priceQ" placeholder="Search model" value="'+esc(priceQ)+'" style="width:100%;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px"><select id="priceModel" size="6" style="width:100%;border:1px solid var(--line);border-radius:12px;padding:6px">'+ms.map(function(x){return '<option value="'+esc(x.id)+'"'+(x.id===m.id?' selected':'')+'>'+esc(x.name)+'</option>'}).join('')+'</select></div></div>';
 h+='<div class="card"><h2>'+esc(m.name)+'</h2><div class="tbl-wrap"><table><tr><th>Repair</th><th>Listed price</th><th>Your price</th></tr>'+m.repairs.map(function(r){var v=Object.prototype.hasOwnProperty.call(ov,r.name)?ov[r.name]:'';return '<tr><td>'+esc(r.name)+'</td><td>'+(r.price!=null?money(r.price):'Free quote')+'</td><td><input type="number" min="0" step="1" data-price="'+esc(r.name)+'" value="'+(v===null?'':v)+'" placeholder="'+(r.price!=null?r.price:'quote')+'"></td></tr>'}).join('')+'</table></div><div class="acts"><button class="btn btn-p" id="savePrices">Save prices</button><button class="btn btn-s" id="resetPrices">Reset to listed</button></div></div>';
 return h;
}
function promosTab(){
 var p=IR.promo(),leads=IR.get(IR.K.leads,[]);
 return '<div class="grid2"><div class="card"><h2>Front page 10% off popup</h2>'+
 '<div class="toggle"><div><b>Show popup</b></div><button class="sw'+(p.enabled?' on':'')+'" data-sw="promoEnabled" aria-label="Show popup"></button></div>'+
 '<div class="fld" style="margin-top:10px"><label>Headline</label><input id="pHead" value="'+esc(p.headline)+'"></div>'+
 '<div class="fld"><label>Message</label><input id="pText" value="'+esc(p.text)+'"></div>'+
 '<div class="grid2"><div class="fld"><label>Code</label><input id="pCode" value="'+esc(p.code)+'"></div><div class="fld"><label>Percent off</label><input id="pPct" type="number" min="1" max="90" value="'+esc(p.percent)+'"></div></div>'+
 '<div class="fld"><label>Delay before showing (seconds)</label><input id="pDelay" type="number" min="0" step="0.5" value="'+esc(p.delay)+'"></div>'+
 '<button class="btn btn-p" id="savePromo">Save promotion</button> <button class="btn btn-s" id="resetPromoViews">Reset popup views</button></div>'+
 '<div class="card"><h2>Email leads ('+leads.length+')</h2>'+(leads.length?'<div class="tbl-wrap"><table><tr><th>Email</th><th>Code</th><th>When</th></tr>'+leads.map(function(l,i){return '<tr><td>'+esc(l.email)+'</td><td>'+esc(l.code)+'</td><td>'+fmtT(l.t)+'</td></tr>'}).join('')+'</table></div><div class="acts"><button class="btn btn-s btn-sm" id="exportLeads">Export CSV</button></div>':'<div class="empty">No email leads yet.</div>')+'</div></div>';
}
function settingsTab(){
 var s=IR.settings();
 return '<div class="grid2"><div class="card"><h2>Business</h2><div class="kv"><span>Name</span><span>iRepair Crack Mobile</span></div><div class="kv"><span>Phone</span><span>'+IR.BIZ.phone+'</span></div><div class="kv"><span>Email</span><span>'+IR.BIZ.email+'</span></div><div class="kv"><span>Address</span><span>'+IR.BIZ.addr1+', Torrance</span></div><div class="kv"><span>Hours</span><span>Mon–Sat 10–7, Sun closed</span></div></div>'+
 '<div class="card"><h2>Website</h2><div class="fld"><label>Announcement bar (optional)</label><input id="sAnn" value="'+esc(s.announce||'')+'" placeholder="e.g. Holiday hours"></div><button class="btn btn-p" id="saveSettings">Save settings</button><div class="acts"><a class="btn btn-s" href="../" target="_blank">Open website</a><a class="btn btn-s" href="../book/" target="_blank">Open booking</a></div></div></div>';
}
function render(){
 if(!TITLES[tab])tab='overview';
 document.querySelectorAll('.side .tab').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-tab')===tab)});
 document.getElementById('topTitle').textContent=TITLES[tab];
 var body={overview:overview,appts:apptsTab,orders:ordersTab,customers:customersTab,pricing:pricingTab,promos:promosTab,settings:settingsTab}[tab]();
 document.getElementById('main').innerHTML='<div class="ph"><div><h1>'+TITLES[tab]+'</h1><p>'+(tab==='appts'?'Each booking includes the customer’s self-assessment, notes, and estimate.':'')+'</p></div></div>'+body+'<p class="acredit"><span class="tc-mark" aria-hidden="true"></span>Website by TOP Consulting</p>';
 if(window.TCWire)window.TCWire();
}
function setStatus(id,st){var a=appts();a.forEach(function(x){if(x.id===id)x.status=st});saveAppts(a);render();toast('Marked '+st.toLowerCase())}
document.getElementById('main').addEventListener('click',function(e){
 var t;
 if((t=e.target.closest('[data-open]'))){var id=t.getAttribute('data-open');open[id]=open[id]?false:true;render();return}
 if((t=e.target.closest('[data-filter]'))){filter=t.getAttribute('data-filter');render();return}
 if((t=e.target.closest('[data-st]'))){setStatus(t.getAttribute('data-id'),t.getAttribute('data-st'));return}
 if((t=e.target.closest('[data-del]'))){var d=t.getAttribute('data-del');saveAppts(appts().filter(function(x){return x.id!==d}));render();toast('Deleted');return}
 if((t=e.target.closest('[data-resched]'))){var r=t.getAttribute('data-resched');open[r]=open[r]==='resched'?true:'resched';render();return}
 if((t=e.target.closest('[data-saveresched]'))){var i=t.getAttribute('data-saveresched');var a=appts();a.forEach(function(x){if(x.id===i){x.date=document.getElementById('rd-'+i).value||x.date;x.time=document.getElementById('rt-'+i).value||x.time;x.status='Rescheduled'}});saveAppts(a);open[i]=true;render();toast('Rescheduled');return}
 if((t=e.target.closest('[data-fq]'))){var f=t.getAttribute('data-fq');var v=document.getElementById('fq-'+f).value;var a2=appts();a2.forEach(function(x){if(x.id===f)x.finalQuote=v===''?null:+v});saveAppts(a2);render();toast('Final quote saved');return}
 if((t=e.target.closest('[data-ord]'))){ordTab=t.getAttribute('data-ord');render();return}
 if(e.target.id==='invAdd'){var inv=IR.get('ircm_inventory_v1',{devices:[],accessories:[]});var n=document.getElementById('invName').value.trim();if(!n)return;inv[ordTab]=inv[ordTab]||[];inv[ordTab].push({name:n,price:document.getElementById('invPrice').value,qty:document.getElementById('invQty').value});IR.set('ircm_inventory_v1',inv);render();return}
 if((t=e.target.closest('[data-invdel]'))){var inv2=IR.get('ircm_inventory_v1',{devices:[],accessories:[]});inv2[ordTab].splice(+t.getAttribute('data-invdel'),1);IR.set('ircm_inventory_v1',inv2);render();return}
 if((t=e.target.closest('[data-sw]'))){var k=t.getAttribute('data-sw');if(k==='promoEnabled'){var pr=IR.promo();pr.enabled=!pr.enabled;IR.set(IR.K.promo,pr)}else{var pp=IR.get(IR.K.pricing,{});pp[k]=!IR.pricing()[k];IR.set(IR.K.pricing,pp)}render();return}
 if(e.target.id==='saveRules'){var pr2=IR.get(IR.K.pricing,{});pr2.standardDiscount=+document.getElementById('stdDisc').value||0;pr2.bundleDiscount=+document.getElementById('bunDisc').value||0;IR.set(IR.K.pricing,pr2);toast('Rules saved');return}
 if(e.target.id==='savePrices'){var pr3=IR.get(IR.K.pricing,{});pr3.overrides=pr3.overrides||{};var o={};document.querySelectorAll('[data-price]').forEach(function(inp){if(inp.value!=='')o[inp.getAttribute('data-price')]=+inp.value});pr3.overrides[priceModel]=o;IR.set(IR.K.pricing,pr3);toast('Prices saved');return}
 if(e.target.id==='resetPrices'){var pr4=IR.get(IR.K.pricing,{});if(pr4.overrides)delete pr4.overrides[priceModel];IR.set(IR.K.pricing,pr4);render();toast('Reset');return}
 if(e.target.id==='savePromo'){var p=IR.promo();p.headline=document.getElementById('pHead').value;p.text=document.getElementById('pText').value;p.code=document.getElementById('pCode').value.trim().toUpperCase()||'WELCOME10';p.percent=+document.getElementById('pPct').value||10;p.delay=+document.getElementById('pDelay').value||1.8;IR.set(IR.K.promo,p);toast('Promotion saved');return}
 if(e.target.id==='resetPromoViews'){try{localStorage.removeItem(IR.K.promoSeen)}catch(x){}toast('Popup will show again on the front page');return}
 if(e.target.id==='exportLeads'){var L=IR.get(IR.K.leads,[]);var csv='email,source,code,date\n'+L.map(function(l){return [l.email,l.source,l.code,new Date(l.t).toISOString()].join(',')}).join('\n');var a=document.createElement('a');a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);a.download='email-leads.csv';a.click();return}
 if(e.target.id==='saveSettings'){IR.set(IR.K.settings,{announce:document.getElementById('sAnn').value});toast('Settings saved');return}
});
document.getElementById('main').addEventListener('change',function(e){if(e.target.id==='priceModel'){priceModel=e.target.value;render()}});
document.getElementById('main').addEventListener('input',function(e){if(e.target.id==='priceQ'){priceQ=e.target.value;var pos=e.target.selectionStart;render();var n=document.getElementById('priceQ');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}}});
IR.loadCatalog().then(function(c){window.CAT=c;show()});
show();
})();
/* Mobile sidebar drawer scroll lock: freeze the page behind the open drawer and restore its scroll position on close. */
(function(){
  var side=document.getElementById('side'); if(!side||!('MutationObserver' in window))return;
  var mq=window.matchMedia('(max-width:899px)'), locked=false, y=0, bd=null;
  function backdrop(on){
    if(on&&!bd){bd=document.createElement('div');bd.id='sideBackdrop';bd.setAttribute('aria-hidden','true');document.body.appendChild(bd);
      bd.addEventListener('click',function(){side.classList.remove('open')});
      bd.addEventListener('touchmove',function(e){e.preventDefault()},{passive:false});}
    if(bd)bd.hidden=!on;
  }
  function lock(){
    if(locked)return;
    y=window.scrollY||window.pageYOffset||0;
    var s=document.body.style;s.position='fixed';s.top=(-y)+'px';s.left='0';s.right='0';s.width='100%';
    document.body.classList.add('side-locked');backdrop(true);locked=true;
  }
  function unlock(){
    if(!locked)return;
    var s=document.body.style;s.position='';s.top='';s.left='';s.right='';s.width='';
    document.body.classList.remove('side-locked');backdrop(false);locked=false;
    window.scrollTo(0,y);
  }
  function sync(){ if(side.classList.contains('open')&&mq.matches)lock(); else unlock(); }
  new MutationObserver(sync).observe(side,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',sync);
  if(mq.addEventListener)mq.addEventListener('change',sync); else if(mq.addListener)mq.addListener(sync);
  sync();
})();
