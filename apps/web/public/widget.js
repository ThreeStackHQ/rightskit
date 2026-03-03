"use strict";(()=>{(function(){"use strict";let p=document.querySelectorAll("script[data-key]"),c=p[p.length-1];if(!c)return;let b=c.getAttribute("data-key")||"";if(!b.startsWith("rk_live_"))return;let d="https://rightskit.threestack.io";if(window.RIGHTSKIT_API_URL)d=window.RIGHTSKIT_API_URL;else{let e=c.src;if(e)try{d=new URL(e).origin}catch(o){}}let h=`
    .rk-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:99998;display:flex;align-items:center;justify-content:center}
    .rk-modal{background:#fff;border-radius:12px;padding:24px;width:100%;max-width:420px;box-shadow:0 20px 60px rgba(0,0,0,0.3);position:relative;z-index:99999}
    .rk-modal h3{margin:0 0 8px;font-size:18px;font-weight:700;color:#111}
    .rk-modal p{margin:0 0 16px;font-size:14px;color:#666}
    .rk-types{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px}
    .rk-type-btn{padding:10px;border:2px solid #e5e7eb;border-radius:8px;background:#fff;cursor:pointer;font-size:13px;font-weight:500;color:#374151;text-align:center;transition:all 0.15s}
    .rk-type-btn:hover,.rk-type-btn.active{border-color:#16a34a;background:#f0fdf4;color:#15803d}
    .rk-input{width:100%;box-sizing:border-box;padding:10px 12px;border:2px solid #e5e7eb;border-radius:8px;font-size:14px;outline:none;transition:border-color 0.15s}
    .rk-input:focus{border-color:#16a34a}
    .rk-submit{width:100%;padding:12px;background:#16a34a;color:#fff;border:none;border-radius:8px;font-size:15px;font-weight:600;cursor:pointer;margin-top:12px;transition:background 0.15s}
    .rk-submit:hover{background:#15803d}
    .rk-submit:disabled{background:#9ca3af;cursor:not-allowed}
    .rk-close{position:absolute;top:12px;right:12px;background:none;border:none;font-size:20px;cursor:pointer;color:#9ca3af;line-height:1;padding:4px}
    .rk-close:hover{color:#374151}
    .rk-success{text-align:center;padding:20px 0}
    .rk-success .rk-checkmark{font-size:48px;margin-bottom:12px}
    .rk-success h3{color:#16a34a}
    .rk-error{color:#dc2626;font-size:13px;margin-top:8px}
    .rk-btn{padding:10px 20px;background:#16a34a;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.15s}
    .rk-btn:hover{background:#15803d}
    .rk-float{position:fixed;bottom:20px;right:20px;z-index:9999}
  `,k=document.createElement("style");k.textContent=h,document.head.appendChild(k);let i="",s=!1,a=null;function m(e){e.key==="Escape"&&l()}function v(){let e=document.createElement("div");e.className="rk-overlay",e.innerHTML=`
      <div class="rk-modal" role="dialog" aria-modal="true">
        <button class="rk-close" aria-label="Close">&times;</button>
        <h3>Manage My Data</h3>
        <p>Select what you would like to do with your personal data:</p>
        <div class="rk-types">
          <button class="rk-type-btn" data-type="access">Access My Data</button>
          <button class="rk-type-btn" data-type="delete">Delete My Data</button>
          <button class="rk-type-btn" data-type="export">Export My Data</button>
          <button class="rk-type-btn" data-type="correct">Correct My Data</button>
        </div>
        <input class="rk-input" type="email" placeholder="Your email address" autocomplete="email" />
        <div class="rk-error" style="display:none"></div>
        <button class="rk-submit" disabled>Submit Request</button>
        <p style="font-size:11px;color:#9ca3af;text-align:center;margin:8px 0 0">Powered by RightsKit</p>
      </div>
    `;let o=e.querySelector(".rk-input");function n(){let t=e.querySelector(".rk-submit"),r=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.value);t.disabled=!(i&&r)}return e.querySelectorAll(".rk-type-btn").forEach(t=>{t.addEventListener("click",()=>{e.querySelectorAll(".rk-type-btn").forEach(r=>r.classList.remove("active")),t.classList.add("active"),i=t.dataset.type||"",n()})}),o.addEventListener("input",n),e.querySelector(".rk-submit").addEventListener("click",async()=>{let t=e.querySelector(".rk-submit"),r=e.querySelector(".rk-error"),g=o.value;t.disabled=!0,t.textContent="Submitting...",r.style.display="none";try{let u=await fetch(d+"/api/widget/submit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({apiKey:b,email:g,type:i})}),w=await u.json();if(!u.ok){r.textContent=w.error||"Something went wrong. Please try again.",r.style.display="block",t.disabled=!1,t.textContent="Submit Request";return}let x=e.querySelector(".rk-modal");x.innerHTML=`
          <button class="rk-close" aria-label="Close">&times;</button>
          <div class="rk-success">
            <div class="rk-checkmark">&#9993;</div>
            <h3>Check Your Email</h3>
            <p>We sent a verification link to <strong>${g}</strong>.</p>
            <p style="font-size:13px;color:#666">Please verify your email to confirm your data request. You will receive a response within 30 days.</p>
          </div>
        `,x.querySelector(".rk-close").addEventListener("click",l)}catch(u){r.textContent="Network error. Please try again.",r.style.display="block",t.disabled=!1,t.textContent="Submit Request"}}),e.querySelector(".rk-close").addEventListener("click",l),e.addEventListener("click",t=>{t.target===e&&l()}),document.addEventListener("keydown",m),e}function y(){s||(s=!0,i="",a=v(),document.body.appendChild(a),document.body.style.overflow="hidden")}function l(){!s||!a||(s=!1,document.body.removeChild(a),a=null,document.body.style.overflow="",document.removeEventListener("keydown",m))}function f(){let e=document.querySelector("[data-rightskit]");if(e)e.addEventListener("click",y);else{let o=document.createElement("div");o.className="rk-float";let n=document.createElement("button");n.className="rk-btn",n.textContent="Manage My Data",n.addEventListener("click",y),o.appendChild(n),document.body.appendChild(o)}}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",f):f()})();})();
