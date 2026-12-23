/* iRepair Crack Mobile — private preview PIN gate (client-side preview lock for static hosting).
   Scope "demo" covers all public pages; scope "admin" covers /admin/ only. Each scope has its own sessionStorage key.
   Loaded synchronously in <head> so locked content never paints before the gate. */
(function () {
  'use strict';
  var script = document.currentScript;
  var scope = (script && script.getAttribute('data-pin-scope')) === 'admin' ? 'admin' : 'demo';
  var KEY = scope === 'admin' ? 'irepair_admin_pin_unlocked' : 'irepair_demo_pin_unlocked';
  var HASH = 'a1fb4e703a9ef1fa4936801721ff285a97ac85330856674412e054892afe6972';
  var root = document.documentElement;
  var BASE = '';
  try { BASE = script.src.replace(/[^\/]*$/, ''); } catch (e) {}

  function isUnlocked() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function setUnlocked(v) { try { if (v) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch (e) {} }

  /* Minimal SHA-256 (works on http, https and every browser, unlike relying on crypto.subtle alone). */
  function sha256(ascii) {
    function rr(n, x) { return (x >>> n) | (x << (32 - n)); }
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var bytes = [], i;
    for (i = 0; i < ascii.length; i++) { var c = ascii.charCodeAt(i); if (c < 128) bytes.push(c); else { var u = unescape(encodeURIComponent(ascii.charAt(i))); for (var j = 0; j < u.length; j++) bytes.push(u.charCodeAt(j)); } }
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (i = 7; i >= 0; i--) bytes.push(Math.floor(bitLen / Math.pow(2, i * 8)) & 0xff);
    var W = new Array(64);
    for (var off = 0; off < bytes.length; off += 64) {
      for (i = 0; i < 16; i++) W[i] = (bytes[off + i*4] << 24) | (bytes[off + i*4 + 1] << 16) | (bytes[off + i*4 + 2] << 8) | bytes[off + i*4 + 3];
      for (i = 16; i < 64; i++) {
        var s0 = rr(7, W[i-15]) ^ rr(18, W[i-15]) ^ (W[i-15] >>> 3);
        var s1 = rr(17, W[i-2]) ^ rr(19, W[i-2]) ^ (W[i-2] >>> 10);
        W[i] = (W[i-16] + s0 + W[i-7] + s1) | 0;
      }
      var a = H[0], b = H[1], c2 = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = rr(6, e) ^ rr(11, e) ^ rr(25, e);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[i] + W[i]) | 0;
        var S0 = rr(2, a) ^ rr(13, a) ^ rr(22, a);
        var maj = (a & b) ^ (a & c2) ^ (b & c2);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c2; c2 = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c2) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }

  window.IRPin = {
    scope: scope,
    isUnlocked: isUnlocked,
    /* Used by Admin "Sign out": forget the admin PIN so re-entering asks again. */
    lock: function () { setUnlocked(false); }
  };

  var style = null, gate = null, locked = false;

  function injectStyle() {
    if (style) return;
    style = document.createElement('style');
    style.id = 'ir-pin-style';
    style.textContent = [
      'html.ir-locked{background:#f5f5f7!important;overflow:hidden!important}',
      'html.ir-locked body{visibility:hidden!important;overflow:hidden!important}',
      'html.ir-locked #ir-pin-gate{visibility:visible!important}',
      '#ir-pin-gate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px 20px;box-sizing:border-box;overflow:auto;background:radial-gradient(700px 420px at 50% -8%,#ffffff 0%,rgba(255,255,255,0) 70%),#f5f5f7;color:#1d1d1f;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Segoe UI",Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}',
      '#ir-pin-gate *{box-sizing:border-box}',
      '#ir-pin-gate .ir-pin-card{width:min(380px,100%);background:#fff;border-radius:28px;padding:36px 28px 30px;text-align:center;box-shadow:0 1px 2px rgba(0,0,0,.04),0 18px 50px rgba(0,0,0,.08);border:1px solid rgba(0,0,0,.04);animation:irPinIn .35s cubic-bezier(.2,.8,.2,1) both}',
      '#ir-pin-gate .ir-pin-logo{width:72px;height:72px;object-fit:contain;display:block;margin:0 auto 14px}',
      '#ir-pin-gate .ir-pin-brand{font-size:20px;font-weight:700;letter-spacing:-.02em;margin:0 0 10px}',
      '#ir-pin-gate .ir-pin-lock{width:44px;height:44px;border-radius:50%;background:#f5f5f7;display:grid;place-items:center;margin:0 auto 12px;color:#1d1d1f}',
      '#ir-pin-gate .ir-pin-lock svg{width:22px;height:22px}',
      '#ir-pin-gate .ir-pin-sub{margin:0 0 22px;color:#6e6e73;font-size:15px;line-height:1.4}',
      '#ir-pin-gate form{display:flex;flex-direction:column;gap:12px;margin:0}',
      '#ir-pin-gate input{width:100%;height:54px;border:1px solid #d2d2d7;border-radius:14px;background:#fbfbfd;text-align:center;font-size:26px;letter-spacing:.5em;text-indent:.5em;color:#1d1d1f;outline:none;font-family:inherit;-webkit-appearance:none;appearance:none;transition:border-color .15s,box-shadow .15s}',
      '#ir-pin-gate input:focus{border-color:#0071e3;box-shadow:0 0 0 4px rgba(0,113,227,.18);background:#fff}',
      '#ir-pin-gate button{height:50px;min-height:44px;border:0;border-radius:980px;background:#0071e3;color:#fff;font-size:17px;font-weight:600;cursor:pointer;font-family:inherit;transition:background .15s,transform .1s}',
      '#ir-pin-gate button:hover{background:#0077ed}',
      '#ir-pin-gate button:active{transform:scale(.98)}',
      '#ir-pin-gate .ir-pin-err{min-height:20px;margin:2px 0 0;color:#d7262e;font-size:14px;font-weight:500}',
      '#ir-pin-gate .ir-pin-foot{margin:18px 0 0;color:#86868b;font-size:12px}',
      '#ir-pin-gate.ir-shake .ir-pin-card{animation:irPinShake .4s ease}',
      '@keyframes irPinIn{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}',
      '@keyframes irPinShake{20%{transform:translateX(-8px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(3px)}}',
      '@media (prefers-reduced-motion:reduce){#ir-pin-gate .ir-pin-card{animation:none}}'
    ].join('');
    (document.head || root).appendChild(style);
  }

  function mount() {
    if (gate || !locked) return;
    gate = document.createElement('div');
    gate.id = 'ir-pin-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'ir-pin-brand');
    var sub = scope === 'admin' ? 'Owner Admin — enter your access PIN to continue' : 'Private preview — enter your access PIN to continue';
    gate.innerHTML =
      '<div class="ir-pin-card">' +
      '<img class="ir-pin-logo" src="' + BASE + 'img/logo.png" alt="iRepair Crack Mobile logo" width="72" height="72">' +
      '<div class="ir-pin-brand" id="ir-pin-brand">iRepair Crack Mobile</div>' +
      '<div class="ir-pin-lock" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor"/></svg></div>' +
      '<p class="ir-pin-sub">' + sub + '</p>' +
      '<form novalidate>' +
      '<input id="ir-pin-input" name="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="one-time-code" aria-label="Access PIN" enterkeyhint="go">' +
      '<button type="submit">Unlock</button>' +
      '<div class="ir-pin-err" id="ir-pin-err" role="alert" aria-live="polite"></div>' +
      '</form>' +
      '<p class="ir-pin-foot">Preview by TOP Consulting</p>' +
      '</div>';
    /* Append to <html>, outside <body>, so hiding body content never hides the gate. */
    root.appendChild(gate);
    var input = gate.querySelector('#ir-pin-input');
    var err = gate.querySelector('#ir-pin-err');
    input.addEventListener('input', function () { input.value = input.value.replace(/\D/g, '').slice(0, 4); if (err.textContent) err.textContent = ''; });
    gate.querySelector('form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = (input.value || '').trim();
      if (v && sha256(v) === HASH) { unlock(); return; }
      err.textContent = 'Incorrect PIN. Please try again.';
      input.value = '';
      gate.classList.remove('ir-shake'); void gate.offsetWidth; gate.classList.add('ir-shake');
      try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
    });
    if (window.innerWidth > 760) setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 50);
  }

  function unlock() {
    setUnlocked(true);
    locked = false;
    root.classList.remove('ir-locked');
    if (gate) { gate.remove(); gate = null; }
    if (style) { style.remove(); style = null; }
    try { window.dispatchEvent(new CustomEvent('ir:pin-unlocked', { detail: { scope: scope } })); } catch (e) {}
  }

  function lock() {
    if (isUnlocked()) return;
    locked = true;
    injectStyle();
    root.classList.add('ir-locked');
    if (document.body || document.readyState !== 'loading') mount();
    if (!gate) document.addEventListener('DOMContentLoaded', mount);
    /* If the gate is somehow removed while still locked, put it back. */
  }

  lock();

  /* Back/forward cache restore: re-check the session state. */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    if (isUnlocked()) { if (locked) { locked = false; root.classList.remove('ir-locked'); if (gate) { gate.remove(); gate = null; } } }
    else if (!locked) { location.reload(); }
  });
})();
