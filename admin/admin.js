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
document.getElementById('logout').addEventListener('click',function(e){e.preventDefault();try{sessionStorage.removeItem(S)}catch(x){}document.getElementById('side').classList.remove('open');show();if(window.IRPin&&IRPin.scope==='admin'){IRPin.lock();location.reload()}});
document.getElementById('menuBtn').addEventListener('click',function(){document.getElementById('side').classList.toggle('open')});
document.getElementById('side').addEventListener('click',function(e){var b=e.target.closest('[data-tab]');if(!b)return;tab=b.getAttribute('data-tab');location.hash=tab;document.getElementById('side').classList.remove('open');render();window.scrollTo(0,0)});
window.addEventListener('hashchange',function(){tab=(location.hash||'#overview').slice(1);render()});
window.addEventListener('storage',function(){if(signedIn())render()});

function appts(){return IR.get(IR.K.appts,[])}
function saveAppts(a){IR.set(IR.K.appts,a)}
function fmtDate(iso){if(!iso)return '';var d=new Date(iso+'T12:00:00');return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}
function fmtT(t){return new Date(t).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}
function estLabel(a){return a.estTotal>0?money(a.estTotal)+(a.estUnknown?' + quote':''):'Free quote'}

var TITLES={overview:'Overview',appts:'Appointments',orders:'Orders & Inventory',customers:'Customers',partials:'Partial Leads',analytics:'Site Analytics',leads:'Leads',pricing:'Repair Pricing',promos:'Promotions',settings:'Site Settings'};
var copen={};
function digits(p){return String(p||'').replace(/\D/g,'')}
function telHref(p){var d=digits(p);return d.length===10?'+1'+d:'+'+d}
function smsHref(p,body){return 'sms:'+telHref(p)+(body?'?&body='+encodeURIComponent(body):'')}
function mailHref(e,sub,body){return 'mailto:'+encodeURIComponent(e||'')+'?subject='+encodeURIComponent(sub||'')+(body?'&body='+encodeURIComponent(body):'')}
function dayLabel(iso){if(!iso)return '—';var d=new Date(iso.length>10?iso:iso+'T12:00:00');return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function ago(t){if(!t)return '';var m=Math.round((Date.now()-t)/60000);if(m<60)return Math.max(1,m)+' min ago';var h=Math.round(m/60);if(h<24)return h+' hr ago';var d=Math.round(h/24);return d+' day'+(d>1?'s':'')+' ago'}
function pillCls(st){return String(st||'').replace(/\s+/g,'-')}
function contactBtns(phone,email,smsBody,mailSub){
 var h='';
 if(phone)h+='<a class="btn btn-s btn-sm" href="tel:'+telHref(phone)+'">📞 Call</a><a class="btn btn-s btn-sm" href="'+smsHref(phone,smsBody)+'">💬 Text</a>';
 if(email)h+='<a class="btn btn-s btn-sm" href="'+mailHref(email,mailSub||'iRepair Crack Mobile')+'">✉️ Email</a>';
 return h;
}
function devLine(items){return (items||[]).map(function(i){return i.modelName+((i.repairs||[]).length?' · '+i.repairs.join(', '):'')}).join(' | ')}
function estOf(x){return x.estTotal>0?money(x.estTotal)+(x.estUnknown?' + quote':''):(x.estUnknown?'Free quote':'—')}

function overview(){
 var a=appts(),leads=IR.get(IR.K.leads,[]),today=new Date().toISOString().slice(0,10);
 var nw=a.filter(function(x){return x.status==='New'}).length;
 var up=a.filter(function(x){return x.date>=today&&x.status!=='Cancelled'&&x.status!=='Completed'}).length;
 var bag=IR.bag().length;
 var parts=partials().filter(function(x){return x.status!=='Recovered'&&x.status!=='Dismissed'}).length;
 return '<div class="stats"><div class="stat"><b>'+nw+'</b><span>New appointments</span></div><div class="stat"><b>'+up+'</b><span>Upcoming</span></div><div class="stat"><b>'+a.filter(function(x){return x.status==='Completed'}).length+'</b><span>Completed</span></div><div class="stat"><b>'+leads.filter(function(l){return (l.status||'New')==='New'}).length+'</b><span>New leads</span></div></div>'+
 '<div class="quick"><button class="qa" data-go="partials"><b>'+parts+'</b><span>Partial leads to follow up ›</span></button><button class="qa" data-go="analytics"><b>📈</b><span>Site analytics ›</span></button></div>'+
 '<div class="card"><h2>Latest appointments</h2>'+(a.length?apptList(a.slice(0,5)):'<div class="empty">No appointments yet. Bookings from the website appear here instantly.</div>')+'</div>';
}
function apptCard(a){
 var o=!!open[a.id];
 var dev=(a.items||[]).map(function(i){return i.modelName}).join(', ');
 var reps=(a.items||[]).map(function(i){return (i.repairs||[]).join(', ')}).join(' · ');
 var h='<div class="item" data-id="'+esc(a.id)+'"><div class="hd">'+(a.items&&a.items[0]?'<img class="dev" src="'+IR.img(a.items[0].img)+'" alt="">':'')+'<div class="grow"><b>'+esc(a.name)+' · '+esc(dev)+'</b><span>'+esc(fmtDate(a.date))+' · '+esc(a.time)+' · '+esc(reps)+'</span></div><span class="pill '+pillCls(a.status)+'">'+esc(a.status)+'</span><button class="btn btn-s btn-sm" data-open="'+esc(a.id)+'">'+(o?'Hide':'Details')+'</button></div>';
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
  if(a.techNotes)h+='<div class="note"><b>Technician notes</b><span>'+esc(a.techNotes)+'</span></div>';
  h+='<div class="acts"><div class="row-in"><input type="number" min="0" step="1" placeholder="Final quote $" id="fq-'+esc(a.id)+'" value="'+(a.finalQuote!=null?a.finalQuote:'')+'" style="width:130px"><button class="btn btn-s btn-sm" data-fq="'+esc(a.id)+'">Save final quote</button></div></div>';
 }
 h+='<div class="acts card-acts">'+contactBtns(a.phone,null,'Hi '+a.name+', this is iRepair Crack Mobile about your '+dev+' repair appointment on '+fmtDate(a.date)+'.')+(a.status!=='Confirmed'&&a.status!=='Completed'?'<button class="btn btn-p btn-sm" data-st="Confirmed" data-id="'+esc(a.id)+'">Confirm</button>':'')+(a.status!=='Completed'?'<button class="btn btn-s btn-sm" data-st="Completed" data-id="'+esc(a.id)+'">Mark Complete</button>':'')+'<button class="btn btn-s btn-sm" data-adjust="'+esc(a.id)+'">Adjust Final Quote</button></div>';
 if(o){
  h+='<div class="acts">'+(a.status!=='Confirmed'?'<button class="btn btn-p btn-sm" data-st="Confirmed" data-id="'+esc(a.id)+'">Confirm</button>':'')+(a.status!=='Completed'?'<button class="btn btn-s btn-sm" data-st="Completed" data-id="'+esc(a.id)+'">Mark completed</button>':'')+'<button class="btn btn-s btn-sm" data-resched="'+esc(a.id)+'">Reschedule</button>'+(a.status!=='Cancelled'?'<button class="btn btn-dng btn-sm" data-st="Cancelled" data-id="'+esc(a.id)+'">Cancel</button>':'')+'<button class="btn btn-s btn-sm" data-del="'+esc(a.id)+'">Delete</button></div>';
  if(open[a.id]==='resched'){h+='<div class="acts row-in"><input type="date" id="rd-'+esc(a.id)+'" value="'+esc(a.date)+'"><input type="text" id="rt-'+esc(a.id)+'" value="'+esc(a.time)+'" style="width:110px"><button class="btn btn-p btn-sm" data-saveresched="'+esc(a.id)+'">Save new time</button></div>'}
 }
 return h+'</div>';
}
function apptList(list){return '<div class="list">'+list.map(apptCard).join('')+'</div>'}
function apptsTab(){
 var a=appts();var sts=['All','New','Confirmed','In progress','Rescheduled','Completed','Cancelled'];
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
function custKey(phone,email){return (digits(phone)||String(email||'').toLowerCase())}
function customerList(){
 var stored=IR.get(IR.K.customers,[]); if(!Array.isArray(stored))stored=[];
 var map={},order=[];
 stored.forEach(function(c){var k=c.key||custKey(c.phone,c.email);if(!k||map[k])return;map[k]={key:k,name:c.name,phone:c.phone,email:c.email,visits:c.visits||0,first:c.first,last:c.last,source:c.source,sample:c.sample,appts:[]};order.push(k)});
 appts().forEach(function(a){var k=custKey(a.phone,a.email);if(!k)return;if(!map[k]){map[k]={key:k,name:a.name,phone:a.phone,email:a.email,visits:0,source:'Online booking',appts:[]};order.push(k)}map[k].appts.push(a);if(!map[k].name)map[k].name=a.name;if(!map[k].email&&a.email)map[k].email=a.email});
 return order.map(function(k){var c=map[k];
  c.appts.sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:0});
  var done=c.appts.filter(function(a){return a.status==='Completed'});
  c.visitCount=Math.max(c.appts.filter(function(a){return a.status!=='Cancelled'}).length,c.visits||0);
  c.spent=done.reduce(function(s,a){return s+(a.finalQuote!=null?+a.finalQuote:(a.estTotal||0))},0);
  var lastDone=done[0];
  c.lastISO=lastDone?lastDone.date:(c.appts.length?c.appts[c.appts.length-1].date:null);
  c.lastTs=c.lastISO?new Date(c.lastISO+'T12:00:00').getTime():(c.last||c.first||0);
  return c}).sort(function(a,b){return (b.lastTs||0)-(a.lastTs||0)});
}
function histStatus(a){
 if(a.status==='Completed'){var days=(Date.now()-new Date(a.date+'T12:00:00').getTime())/86400000;return days<=30?'Completed · 30-day warranty active':'Completed · warranty ended'}
 return a.status+(a.date>=new Date().toISOString().slice(0,10)?' · upcoming':'');
}
function customersTab(){
 var c=customerList();var leads=IR.get(IR.K.leads,[]);
 var totSpent=c.reduce(function(s,x){return s+x.spent},0);
 var h='<div class="stats stats3"><div class="stat"><b>'+c.length+'</b><span>Customers</span></div><div class="stat"><b>'+c.filter(function(x){return x.visitCount>1}).length+'</b><span>Repeat clients</span></div><div class="stat"><b>'+money(totSpent)+'</b><span>Completed repair revenue</span></div></div>';
 h+='<div class="list">'+(c.length?c.map(function(x){
  var o=!!copen[x.key];
  var s='<div class="item cust" data-cust="'+esc(x.key)+'"><div class="hd"><div class="avatar">'+esc((x.name||'?').trim().charAt(0).toUpperCase())+'</div><div class="grow"><b>'+esc(x.name||'Customer')+'</b><span>'+esc(x.phone||'')+(x.email?' · '+esc(x.email):'')+'</span></div></div>';
  s+='<div class="cmeta"><div><b>'+x.visitCount+'</b><span>Visits</span></div><div><b>'+money(x.spent)+'</b><span>Total spent</span></div><div><b>'+esc(x.lastISO?dayLabel(x.lastISO):(x.last?dayLabel(new Date(x.last).toISOString()):'—'))+'</b><span>Last visit</span></div></div>';
  s+='<div class="acts card-acts">'+contactBtns(x.phone,x.email,'Hi '+(x.name||'')+', this is iRepair Crack Mobile.')+'<a class="btn btn-s btn-sm" href="../book/" target="_blank">＋ New Booking</a><button class="btn btn-p btn-sm" data-copen="'+esc(x.key)+'">'+(o?'Hide history':'Repair history ('+x.appts.length+')')+'</button></div>';
  if(o){
   s+='<div class="hist">'+(x.appts.length?x.appts.map(function(a){
    var price=a.finalQuote!=null?money(a.finalQuote):(a.status==='Completed'?estOf(a):'Est. '+estOf(a));
    return '<div class="hrow"><div class="htop"><b>'+esc(dayLabel(a.date))+'</b><span class="pill '+(a.status==='Completed'?'Completed':pillCls(a.status))+'">'+esc(histStatus(a))+'</span></div>'+
     '<div class="hdev">'+esc(devLine(a.items))+'</div>'+
     '<div class="kv"><span>'+(a.status==='Completed'?'Final price':'Estimate')+'</span><span><b>'+esc(price)+'</b></span></div>'+
     (a.items||[]).map(function(it){return (it.assessSummary||[]).map(function(q){return '<div class="kv"><span>'+esc(q[0])+'</span><span>'+esc(q[1])+'</span></div>'}).join('')+(it.notes?'<div class="kv"><span>Damage notes</span><span>'+esc(it.notes)+'</span></div>':'')}).join('')+
     (a.techNotes?'<div class="note"><b>Technician notes</b><span>'+esc(a.techNotes)+'</span></div>':'')+'</div>'}).join(''):'<div class="empty">No repair history yet.</div>')+'</div>';
  }
  return s+'</div>'}).join(''):'<div class="empty">No customers yet.</div>')+'</div>';
 h+='<div class="card" style="margin-top:14px"><h2>Email leads</h2>'+(leads.length?'<div class="list">'+leads.slice(0,6).map(function(l){return '<div class="mini"><div class="grow"><b>'+esc(l.email)+'</b><span>'+esc(l.source||'')+' · '+fmtT(l.t)+'</span></div>'+(l.code?'<span class="pill">'+esc(l.code)+'</span>':'')+'</div>'}).join('')+'</div><div class="acts"><button class="btn btn-s btn-sm" data-go="leads">See all leads ›</button></div>':'<div class="empty">No email leads yet.</div>')+'</div>';
 return h;
}
var leadFilter='All';
function leadType(l){return l.type||(/popup/i.test(l.source||'')?'popup':/trade|buyback/i.test(l.source||'')?'tradein':'quote')}
function leadTypeLabel(l){var t=leadType(l);return t==='popup'?'10% off popup':t==='tradein'?'Trade-in / buyback':'Quote request'}
function leadsTab(){
 var L=IR.get(IR.K.leads,[]); if(!Array.isArray(L))L=[];
 L=L.slice().sort(function(a,b){return (b.t||0)-(a.t||0)});
 var types=['All','Popup','Quote','Trade-in'];
 var list=L.filter(function(l){var t=leadType(l);return leadFilter==='All'||(leadFilter==='Popup'&&t==='popup')||(leadFilter==='Quote'&&t==='quote')||(leadFilter==='Trade-in'&&t==='tradein')});
 var h='<div class="stats stats3"><div class="stat"><b>'+L.length+'</b><span>Total leads</span></div><div class="stat"><b>'+L.filter(function(l){return (l.status||'New')==='New'}).length+'</b><span>New</span></div><div class="stat"><b>'+L.filter(function(l){return l.status==='Booked'}).length+'</b><span>Booked</span></div></div>';
 h+='<div class="chips">'+types.map(function(t){return '<button class="chip'+(leadFilter===t?' on':'')+'" data-lfilter="'+t+'">'+t+'</button>'}).join('')+'</div>';
 h+='<div class="list">'+(list.length?list.map(function(l){
  var st=l.status||'New';
  return '<div class="item lead" data-lead="'+esc(l.id)+'"><div class="hd"><div class="avatar">'+(leadType(l)==='popup'?'🎁':leadType(l)==='tradein'?'🔁':'💬')+'</div><div class="grow"><b>'+esc(l.name||l.email||'Lead')+'</b><span>'+esc(leadTypeLabel(l))+(l.code?' · '+esc(l.code):'')+' · '+esc(ago(l.t))+'</span></div><span class="pill '+pillCls(st)+'">'+esc(st)+'</span></div>'+
   '<div class="kvs">'+(l.email?'<div class="kv"><span>Email</span><span>'+esc(l.email)+'</span></div>':'')+(l.phone?'<div class="kv"><span>Phone</span><span>'+esc(l.phone)+'</span></div>':'')+(l.interest?'<div class="kv"><span>Interested in</span><span>'+esc(l.interest)+'</span></div>':'')+'</div>'+
   (l.message?'<div class="note"><b>Message</b><span>'+esc(l.message)+'</span></div>':'')+
   '<div class="acts card-acts">'+contactBtns(l.phone,l.email,'Hi'+(l.name?' '+l.name:'')+', this is iRepair Crack Mobile following up on your '+(l.interest||'repair')+' inquiry.','Your iRepair Crack Mobile inquiry')+
   (st!=='Contacted'&&st!=='Booked'?'<button class="btn btn-s btn-sm" data-lstat="Contacted" data-lid="'+esc(l.id)+'">Mark Contacted</button>':'')+(st!=='Booked'?'<button class="btn btn-p btn-sm" data-lstat="Booked" data-lid="'+esc(l.id)+'">Convert to Booking</button>':'')+'</div></div>'}).join(''):'<div class="empty">No leads yet.</div>')+'</div>';
 return h;
}
function partials(){var P=IR.get(IR.PK,[]);return Array.isArray(P)?P:[]}
var partFilter='Open';
function followMsg(p){
 var it=p.item||(p.items||[])[0]||{};
 var dev=(it.modelName||'device')+((it.repairs||[]).length?' '+it.repairs.join(' + '):'');
 return 'Hi'+(p.name?' '+p.name:'')+', this is iRepair Crack Mobile. We saw you started a repair estimate for your '+dev+(p.estTotal>0?' (estimated '+estOf(p)+')':'')+'. Would you like to finish booking? Reply here or call (424) 247-7344. Mention WELCOME10 for 10% off.';
}
function partialsTab(){
 var P=partials().slice().sort(function(a,b){return (b.updated||b.t||0)-(a.updated||a.t||0)});
 var openN=P.filter(function(x){return x.status!=='Recovered'&&x.status!=='Dismissed'}).length;
 var fl=['Open','Recovered','Dismissed','All'];
 var list=P.filter(function(x){var st=x.status||'New';if(partFilter==='All')return true;if(partFilter==='Open')return st!=='Recovered'&&st!=='Dismissed';return st===partFilter});
 var pipe=P.filter(function(x){return x.status!=='Recovered'&&x.status!=='Dismissed'}).reduce(function(s,x){return s+(x.estTotal||0)},0);
 var h='<div class="stats stats3"><div class="stat"><b>'+openN+'</b><span>Open partial leads</span></div><div class="stat"><b>'+P.filter(function(x){return x.status==='Recovered'}).length+'</b><span>Recovered</span></div><div class="stat"><b>'+money(pipe)+'</b><span>Recoverable estimates</span></div></div>';
 h+='<div class="chips">'+fl.map(function(f){return '<button class="chip'+(partFilter===f?' on':'')+'" data-pfilter="'+f+'">'+f+'</button>'}).join('')+'</div>';
 h+='<div class="list">'+(list.length?list.map(function(p){
  var o=!!copen['p'+p.id],st=p.status||'New';
  var items=p.items&&p.items.length?p.items:(p.item?[p.item]:[]);
  var it=items[0]||{};
  var msg=followMsg(p);
  var s='<div class="item partial" data-partial="'+esc(p.id)+'"><div class="hd">'+(it.img?'<img class="dev" src="'+IR.img(it.img)+'" alt="">':'')+'<div class="grow"><b>'+esc(p.name||'Anonymous visitor')+'</b><span>'+esc(devLine(items)||'Device not chosen yet')+'</span></div><span class="pill '+pillCls(st)+'">'+esc(st)+'</span></div>';
  s+='<div class="kvs"><div class="kv"><span>Stopped at</span><span><b>'+esc(p.step||p.page||'—')+'</b></span></div><div class="kv"><span>Estimate</span><span>'+esc(estOf(p))+'</span></div><div class="kv"><span>Last activity</span><span>'+esc(ago(p.updated||p.t))+'</span></div>'+
   ((it.assessSummary||[]).length?'<div class="kv"><span>Symptoms</span><span>'+esc(it.assessSummary.map(function(q){return q[1]}).join(' · '))+'</span></div>':'')+'</div>';
  if(o){
   s+='<div class="det"><div><h4>Contact captured</h4><div class="kv"><span>Name</span><span>'+esc(p.name||'Not entered')+'</span></div><div class="kv"><span>Phone</span><span>'+esc(p.phone||'Not entered')+'</span></div><div class="kv"><span>Email</span><span>'+esc(p.email||'Not entered')+'</span></div><div class="kv"><span>Page</span><span>'+esc(p.page||'—')+'</span></div>'+(p.date?'<div class="kv"><span>Picked date</span><span>'+esc(dayLabel(p.date))+(p.time?' · '+esc(p.time):'')+'</span></div>':'')+'</div>';
   s+='<div><h4>Self-Assessment</h4>'+items.map(function(x){
    var t='<div class="kv"><span><b>'+esc(x.modelName||'—')+'</b></span><span>'+esc((x.repairs||[]).join(', ')||'No repair picked')+'</span></div>';
    t+=(x.assessSummary||[]).map(function(q){return '<div class="kv"><span>'+esc(q[0])+'</span><span>'+esc(q[1])+'</span></div>'}).join('');
    if(!(x.assessSummary||[]).length)t+='<div class="kv"><span>Answers</span><span>None given</span></div>';
    if(x.notes)t+='<div class="kv"><span>Damage notes</span><span>'+esc(x.notes)+'</span></div>';
    (x.estimate&&x.estimate.lines||[]).forEach(function(l){t+='<div class="kv"><span>'+esc(l.name)+'</span><span>'+esc(l.label)+'</span></div>'});
    return t}).join('')+'</div></div>';
  }
  s+='<div class="acts card-acts">'+(p.phone?'<a class="btn btn-p btn-sm" href="'+smsHref(p.phone,msg)+'" data-pstat="'+esc(p.id)+'" data-ps="Followed up">📨 Send Follow-Up</a>':p.email?'<a class="btn btn-p btn-sm" href="'+mailHref(p.email,'Finish your iRepair Crack Mobile repair booking',msg)+'" data-pstat="'+esc(p.id)+'" data-ps="Followed up">📨 Send Follow-Up</a>':'<button class="btn btn-s btn-sm" disabled>No contact captured</button>')+
   (p.phone?'<a class="btn btn-s btn-sm" href="tel:'+telHref(p.phone)+'">📞 Call</a>':'')+(p.phone&&p.email?'<a class="btn btn-s btn-sm" href="'+mailHref(p.email,'Finish your iRepair Crack Mobile repair booking',msg)+'">✉️ Email</a>':'')+
   (st!=='Recovered'?'<button class="btn btn-s btn-sm" data-pstat="'+esc(p.id)+'" data-ps="Recovered">Mark Recovered</button>':'')+(st!=='Dismissed'?'<button class="btn btn-dng btn-sm" data-pstat="'+esc(p.id)+'" data-ps="Dismissed">Dismiss</button>':'')+
   '<button class="btn btn-s btn-sm" data-popen="'+esc(p.id)+'">'+(o?'Hide details':'Details')+'</button></div>';
  return s+'</div>'}).join(''):'<div class="empty">No '+esc(partFilter.toLowerCase())+' partial leads.</div>')+'</div>';
 return h;
}
function analyticsTab(){
 var a=IR.get(IR.AK,null)||{days:{},devices:{},sources:{}};a.days=a.days||{};a.devices=a.devices||{};a.sources=a.sources||{};
 var days=[];for(var i=29;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');var x=a.days[k]||{};days.push({k:k,d:d,v:x.v||0,b:x.b||0,s:x.s||0})}
 var V=days.reduce(function(s,x){return s+x.v},0),B=days.reduce(function(s,x){return s+x.b},0),S=days.reduce(function(s,x){return s+x.s},0);
 var since=Date.now()-30*86400000;
 var live=appts().filter(function(x){return !x.sample&&(x.created||0)>=since});
 var booked=B+live.length;
 var conv=V?Math.round(booked/V*1000)/10:0;
 var rev=appts().filter(function(x){return x.status!=='Cancelled'&&(x.created||0)>=since}).reduce(function(s,x){return s+(x.finalQuote!=null?+x.finalQuote:(x.estTotal||0))},0);
 rev+=partials().filter(function(x){return x.status!=='Dismissed'&&(x.updated||x.t||0)>=since}).reduce(function(s,x){return s+(x.estTotal||0)},0);
 var h='<div class="stats"><div class="stat"><b>'+V.toLocaleString()+'</b><span>Site visitors · 30 days</span></div><div class="stat"><b>'+S.toLocaleString()+'</b><span>Self-assessments started</span></div><div class="stat"><b>'+booked+'</b><span>Appointments booked</span></div><div class="stat"><b>'+conv+'%</b><span>Conversion rate</span></div><div class="stat"><b>'+money(rev)+'</b><span>Estimated pipeline revenue</span></div></div>';
 var pn=partials().filter(function(x){return x.status!=='Recovered'&&x.status!=='Dismissed'}).length;
 h+='<div class="quick"><button class="qa" data-go="partials"><b>'+pn+'</b><span>Follow up with '+pn+' partial lead'+(pn===1?'':'s')+' ›</span></button><button class="qa" data-go="leads"><b>'+IR.get(IR.K.leads,[]).filter(function(l){return (l.status||'New')==='New'}).length+'</b><span>New leads to contact ›</span></button></div>';
 // trend chart: last 14 days
 var t=days.slice(-14),mx=Math.max.apply(null,t.map(function(x){return x.v}).concat([1]));var mb=Math.max.apply(null,t.map(function(x){return x.b}).concat([1]));
 h+='<div class="card"><h2>Daily visits &amp; bookings</h2><div class="legend"><span><i class="lv"></i>Visits</span><span><i class="lb"></i>Bookings</span></div><div class="trend">'+t.map(function(x){
  return '<div class="tday" title="'+esc(x.k)+'"><div class="tbars"><i class="lv" style="height:'+Math.max(3,Math.round(x.v/mx*100))+'%"></i><i class="lb" style="height:'+Math.max(3,Math.round(x.b/mb*60))+'%"></i></div><span>'+x.d.getDate()+'</span></div>'}).join('')+'</div><p class="cnote">Last 14 days · booking bars use their own scale.</p></div>';
 var dv=Object.keys(a.devices).map(function(k){return [k,a.devices[k]]}).sort(function(x,y){return y[1]-x[1]}).slice(0,8);
 var dm=dv.length?dv[0][1]:1;
 h+='<div class="card"><h2>Top repaired / searched devices</h2><div class="hbars">'+dv.map(function(p){return '<div class="hbar"><div class="hl"><span>'+esc(p[0])+'</span><b>'+p[1]+'</b></div><div class="track"><i style="width:'+Math.round(p[1]/dm*100)+'%"></i></div></div>'}).join('')+'</div></div>';
 var sv=Object.keys(a.sources).map(function(k){return [k,a.sources[k]]}).sort(function(x,y){return y[1]-x[1]});
 var st=sv.reduce(function(s,p){return s+p[1]},0)||1;
 var cols=['#0071e3','#5ac8fa','#34c759','#ff9f0a','#af52de'];
 h+='<div class="card"><h2>Traffic sources</h2><div class="stack">'+sv.map(function(p,i){return '<i style="width:'+(p[1]/st*100)+'%;background:'+cols[i%cols.length]+'"></i>'}).join('')+'</div><div class="hbars">'+sv.map(function(p,i){return '<div class="hbar"><div class="hl"><span><i class="dot" style="background:'+cols[i%cols.length]+'"></i>'+esc(p[0])+'</span><b>'+Math.round(p[1]/st*100)+'% · '+p[1]+'</b></div></div>'}).join('')+'</div></div>';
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
 var body={overview:overview,appts:apptsTab,orders:ordersTab,customers:customersTab,partials:partialsTab,analytics:analyticsTab,leads:leadsTab,pricing:pricingTab,promos:promosTab,settings:settingsTab}[tab]();
 var SUB={appts:'Each booking includes the customer’s self-assessment, notes, and estimate.',customers:'Clients, visits, spend, and full repair history.',partials:'People who started a self-assessment or booking and left before confirming.',analytics:'Last 30 days of site visits, self-assessments, and bookings.',leads:'Popup signups, quote requests, and trade-in inquiries in one place.'};
 document.getElementById('main').innerHTML='<div class="ph"><div><h1>'+TITLES[tab]+'</h1><p>'+(SUB[tab]||'')+'</p></div></div>'+body+'<p class="acredit"><span class="tc-mark" aria-hidden="true"></span>Website by TOP Consulting</p>';
 if(window.TCWire)window.TCWire();
}
function setStatus(id,st){var a=appts();a.forEach(function(x){if(x.id===id)x.status=st});saveAppts(a);render();toast('Marked '+st.toLowerCase())}
document.getElementById('main').addEventListener('click',function(e){
 var t;
 if((t=e.target.closest('[data-go]'))){tab=t.getAttribute('data-go');location.hash=tab;render();window.scrollTo(0,0);return}
 if((t=e.target.closest('[data-adjust]'))){var ad=t.getAttribute('data-adjust');open[ad]=true;render();var fi=document.getElementById('fq-'+ad);if(fi){fi.scrollIntoView({block:'center',behavior:'smooth'});try{fi.focus({preventScroll:true})}catch(x){fi.focus()}}return}
 if((t=e.target.closest('[data-copen]'))){var co=t.getAttribute('data-copen');copen[co]=!copen[co];render();return}
 if((t=e.target.closest('[data-lstat]'))){var lid=t.getAttribute('data-lid'),ls=t.getAttribute('data-lstat');var LL=IR.get(IR.K.leads,[]);LL.forEach(function(l){if(l.id===lid)l.status=ls});IR.set(IR.K.leads,LL);render();toast(ls==='Booked'?'Converted to booking':'Marked '+ls.toLowerCase());return}
 if((t=e.target.closest('[data-lfilter]'))){leadFilter=t.getAttribute('data-lfilter');render();return}
 if((t=e.target.closest('[data-popen]'))){var po=t.getAttribute('data-popen');copen['p'+po]=!copen['p'+po];render();return}
 if((t=e.target.closest('[data-pstat]'))){var pid=t.getAttribute('data-pstat'),ps=t.getAttribute('data-ps');var PL=IR.get(IR.PK,[]);PL.forEach(function(x){if(x.id===pid){x.status=ps;if(ps==='Followed up')x.followedAt=Date.now()}});IR.set(IR.PK,PL);render();toast(ps==='Followed up'?'Follow-up opened':ps==='Recovered'?'Marked recovered':'Dismissed');return}
 if((t=e.target.closest('[data-pfilter]'))){partFilter=t.getAttribute('data-pfilter');render();return}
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
