/* TOP Consulting footer credit: clicking the TOP Consulting mark or "Website by TOP Consulting"
   opens a light inquiry popup (Website Development / App Development, Name, Phone number, Email). */
(function(){
'use strict';
var RELAY='https://monarch-astoria-mail.toodoo-stories-app.workers.dev/send';
var LEAD_TO='kimngon895@gmail.com'; // TOP Consulting inbox for website & app inquiries
var STORE='ma_top_inquiries_v1';
var SEL='.tc-credit, .acredit';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

var CSS=''+
'.tc-credit,.acredit{cursor:pointer;-webkit-tap-highlight-color:transparent;transition:color .2s,opacity .2s}'+
'.tc-credit:hover,.acredit:hover{opacity:1;color:#7a6a55}'+
'.tc-credit:focus-visible,.acredit:focus-visible{outline:2px solid #c9a25a;outline-offset:3px;border-radius:6px}'+
'body.tci-open{overflow:hidden}'+
'body.tci-open .bookbar{display:none!important}'+
'.tci-modal{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Almarai","Segoe UI",Helvetica,Arial,sans-serif;color:#1d1d1f;text-align:left;line-height:1.4}'+
'.tci-bg{position:absolute;inset:0;background:rgba(245,245,247,.72);backdrop-filter:blur(14px) saturate(140%);-webkit-backdrop-filter:blur(14px) saturate(140%)}'+
'.tci-sheet{position:relative;z-index:1;width:min(420px,100%);max-height:90dvh;overflow-y:auto;background:#fff;border:1px solid rgba(0,0,0,.06);border-radius:28px;padding:28px 24px 22px;box-shadow:0 30px 80px rgba(0,0,0,.14),0 2px 8px rgba(0,0,0,.04);animation:tciUp .28s cubic-bezier(.2,.8,.2,1);box-sizing:border-box}'+
'@keyframes tciUp{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}'+
'.tci-x{position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:50%;border:0;background:#f2f2f4;color:#515154;font-size:1.25rem;line-height:1;cursor:pointer;display:grid;place-items:center}'+
'.tci-brand{display:flex;align-items:center;gap:12px;padding-right:36px;margin-bottom:18px}'+
'.tci-logo{flex:none;width:46px;height:46px;border-radius:13px;background:linear-gradient(145deg,#ffffff,#f0f0f3);border:1px solid #e5e5ea;display:grid;place-items:center;color:#1d1d1f;font-weight:800;font-size:1.05rem;letter-spacing:.02em;box-shadow:0 6px 16px rgba(0,0,0,.16)}'+
'.tci-brand small{display:block;font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;color:#86868b;font-weight:700}'+
'.tci-brand h2{margin:2px 0 0;font-size:1.35rem;line-height:1.2;font-weight:700;letter-spacing:-.01em;color:#1d1d1f;font-family:inherit}'+
'.tci-sub{margin:-8px 0 16px;color:#6e6e73;font-size:.92rem}'+
'.tci-opts{display:grid;gap:10px;margin:0 0 16px;border:0;padding:0}'+
'.tci-opt{display:flex;align-items:center;gap:12px;padding:13px 14px;border:1px solid #e5e5ea;border-radius:16px;cursor:pointer;background:#fbfbfd;transition:border-color .2s,background .2s,box-shadow .2s;font-size:.98rem;font-weight:600;color:#1d1d1f}'+
'.tci-opt input{position:absolute;opacity:0;width:1px;height:1px}'+
'.tci-box{flex:none;width:24px;height:24px;border-radius:8px;border:1.5px solid #c7c7cc;background:#fff;display:grid;place-items:center;transition:background .2s,border-color .2s}'+
'.tci-box svg{width:14px;height:14px;opacity:0;transform:scale(.6);transition:opacity .15s,transform .15s}'+
'.tci-opt.on{border-color:#1d1d1f;background:#fff;box-shadow:0 0 0 3px rgba(29,29,31,.06)}'+
'.tci-opt.on .tci-box{background:#1d1d1f;border-color:#1d1d1f}'+
'.tci-opt.on .tci-box svg{opacity:1;transform:none}'+
'.tci-opt input:focus-visible+.tci-box{box-shadow:0 0 0 4px rgba(0,113,227,.25)}'+
'.tci-f{display:grid;gap:6px;margin-bottom:12px}'+
'.tci-f label{font-size:.8rem;font-weight:600;color:#515154}'+
'.tci-f input{width:100%;box-sizing:border-box;border:1px solid #e5e5ea;border-radius:14px;padding:13px 14px;font:inherit;font-size:16px;background:#fbfbfd;color:#1d1d1f;outline:none;transition:border-color .2s,box-shadow .2s;-webkit-appearance:none;appearance:none}'+
'.tci-f input:focus{border-color:#1d1d1f;box-shadow:0 0 0 4px rgba(29,29,31,.07);background:#fff}'+
'.tci-err{display:none;margin:2px 0 10px;color:#c0392b;font-size:.84rem;font-weight:600}'+
'.tci-err.show{display:block}'+
'.tci-send{width:100%;border:0;border-radius:980px;padding:15px 18px;background:#0071e3;color:#fff;font:inherit;font-size:1rem;font-weight:600;cursor:pointer;transition:transform .15s,background .2s}'+
'.tci-send:hover{background:#0077ed}'+
'.tci-send:active{transform:scale(.98)}'+
'.tci-send[disabled]{opacity:.6;cursor:default}'+
'.tci-done{text-align:center;padding:10px 4px 4px}'+
'.tci-done .tci-ck{width:64px;height:64px;border-radius:50%;margin:0 auto 14px;display:grid;place-items:center;background:#eaf7ee;color:#248a3d}'+
'.tci-done .tci-ck svg{width:32px;height:32px}'+
'.tci-done h3{margin:0 0 6px;font-size:1.3rem;color:#1d1d1f;font-family:inherit}'+
'.tci-done p{margin:0 0 18px;color:#6e6e73;font-size:.94rem}'+
'@media(max-width:540px){.tci-modal{align-items:flex-end;padding:10px}.tci-sheet{border-radius:26px 26px 20px 20px;padding:24px 18px 18px}}';

function injectCss(){if(document.getElementById('tciCss'))return;var s=document.createElement('style');s.id='tciCss';s.textContent=CSS;document.head.appendChild(s)}

var modal=null, lastFocus=null;
function close(){if(!modal)return;modal.remove();modal=null;document.body.classList.remove('tci-open');document.removeEventListener('keydown',onKey);if(lastFocus){try{lastFocus.focus({preventScroll:true})}catch(e){}}}
function onKey(e){if(e.key==='Escape')close()}

var CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function opt(id,label){return '<label class="tci-opt"><input type="checkbox" name="interest" value="'+esc(label)+'" id="'+id+'"><span class="tci-box" aria-hidden="true">'+CHECK+'</span><span>'+esc(label)+'</span></label>'}

function open(from){
  injectCss();close();lastFocus=from||document.activeElement;
  modal=document.createElement('div');modal.className='tci-modal';modal.id='tciModal';
  modal.innerHTML='<div class="tci-bg" data-tci-close></div>'+
    '<div class="tci-sheet" role="dialog" aria-modal="true" aria-labelledby="tciTitle">'+
      '<button type="button" class="tci-x" data-tci-close aria-label="Close">×</button>'+
      '<div class="tci-brand"><span class="tci-logo" aria-hidden="true">T</span><div><small>TOP Consulting</small><h2 id="tciTitle">Let’s build something great</h2></div></div>'+
      '<p class="tci-sub">Tell us what you need and how to reach you.</p>'+
      '<form id="tciForm" novalidate>'+
        '<div class="tci-opts" role="group" aria-label="I’m interested in">'+opt('tciWeb','Website Development')+opt('tciApp','App Development')+'</div>'+
        '<div class="tci-f"><label for="tciName">Name</label><input id="tciName" name="name" autocomplete="name" placeholder="Your name"></div>'+
        '<div class="tci-f"><label for="tciPhone">Phone number</label><input id="tciPhone" name="phone" type="tel" autocomplete="tel" placeholder="(555) 555-5555"></div>'+
        '<div class="tci-f"><label for="tciEmail">Email</label><input id="tciEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com"></div>'+
        '<div class="tci-err" id="tciErr" role="alert"></div>'+
        '<button type="submit" class="tci-send">Send Inquiry</button>'+
      '</form>'+
    '</div>';
  document.body.appendChild(modal);
  document.body.classList.add('tci-open');
  document.addEventListener('keydown',onKey);
  modal.addEventListener('click',function(e){if(e.target.closest('[data-tci-close]'))close()});
  modal.querySelectorAll('.tci-opt input').forEach(function(i){i.addEventListener('change',function(){i.closest('.tci-opt').classList.toggle('on',i.checked)})});
  modal.querySelector('#tciForm').addEventListener('submit',submit);
  setTimeout(function(){var x=modal&&modal.querySelector('.tci-x');if(x)try{x.focus({preventScroll:true})}catch(e){}},30);
}

function saveLocal(lead){try{var a=JSON.parse(localStorage.getItem(STORE)||'[]');if(!Array.isArray(a))a=[];a.unshift(lead);localStorage.setItem(STORE,JSON.stringify(a.slice(0,50)))}catch(e){}}

function deliver(lead){
  var interests=lead.interests.length?lead.interests.join(', '):'Not specified';
  var msg='New TOP Consulting inquiry from the iRepair Crack Mobile site ('+lead.page+'). Interested in: '+interests+'. Name: '+lead.name+'. Phone: '+lead.phone+'. Email: '+lead.email+'.';
  return fetch(RELAY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    type:'reminder',to:LEAD_TO,subject:'TOP Consulting inquiry — '+lead.name+' ('+interests+')',
    payload:{name:lead.name,message:msg,email:lead.email}
  })}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){return !!(r.ok&&j.ok===true)})}).catch(function(){return false});
}

function submit(e){
  e.preventDefault();
  var f=e.target,err=f.querySelector('#tciErr');
  var interests=[].slice.call(f.querySelectorAll('input[name=interest]:checked')).map(function(i){return i.value});
  var name=f.name.value.trim(),phone=f.phone.value.trim(),email=f.email.value.trim();
  var problem='';
  if(!interests.length)problem='Please check Website Development, App Development, or both.';
  else if(!name)problem='Please enter your name.';
  else if(phone.replace(/\D/g,'').length<7)problem='Please enter a valid phone number.';
  else if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))problem='Please enter a valid email.';
  if(problem){err.textContent=problem;err.classList.add('show');return}
  err.classList.remove('show');
  var btn=f.querySelector('.tci-send');btn.disabled=true;btn.textContent='Sending…';
  var lead={interests:interests,name:name,phone:phone,email:email,page:location.pathname,t:Date.now(),delivered:false};
  saveLocal(lead);
  deliver(lead).then(function(ok){
    lead.delivered=ok;
    try{var a=JSON.parse(localStorage.getItem(STORE)||'[]');if(a[0]&&a[0].t===lead.t){a[0].delivered=ok;localStorage.setItem(STORE,JSON.stringify(a))}}catch(x){}
    if(!modal)return;
    var sheet=modal.querySelector('.tci-sheet');
    sheet.innerHTML='<button type="button" class="tci-x" data-tci-close aria-label="Close">×</button>'+
      '<div class="tci-done" role="status" aria-live="polite"><div class="tci-ck" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>'+
      '<h3>Thank you, '+esc(name.split(' ')[0])+'!</h3><p>Your inquiry about '+esc(interests.join(' and ').toLowerCase())+' was sent to TOP Consulting. We’ll be in touch soon.</p>'+
      '<button type="button" class="tci-send" data-tci-close>Done</button></div>';
  });
}

function wire(){
  injectCss();
  document.querySelectorAll(SEL).forEach(function(el){
    if(el.dataset.tciWired)return;el.dataset.tciWired='1';
    el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-haspopup','dialog');
    el.setAttribute('aria-label','Website by TOP Consulting — send an inquiry');
    el.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();open(el)});
    el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(el)}});
  });
}
window.TCWire=wire;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
if('MutationObserver' in window){new MutationObserver(function(){wire()}).observe(document.documentElement,{childList:true,subtree:true})}
})();
