import {randomBytes,timingSafeEqual} from 'node:crypto';
const hex=()=>randomBytes(32).toString('hex');
const valid=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const equal=(a,b)=>valid(a)&&valid(b)&&timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'));
export function createSessionAuthority({now=()=>Date.now(),claimLifetime=10*60_000,sessionLifetime=24*60*60_000}={}){
  const cookieName='daw_session_'+randomBytes(8).toString('hex');
  let challenge=null,session=null;
  return {
    issue(){challenge={token:hex(),deadline:now()+claimLifetime};return challenge.token},
    claim(nonce){
      if(!challenge||now()>=challenge.deadline||!equal(nonce,challenge.token))return null;
      challenge=null;session={token:hex(),deadline:now()+sessionLifetime};
      return cookieName+'='+session.token+'; HttpOnly; SameSite=Strict; Path=/';
    },
    authorized(headers){
      if(!session||now()>=session.deadline)return false;
      const cookies=(headers.get('cookie')||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(cookieName+'='));
      return cookies.length===1&&equal(cookies[0].slice(cookieName.length+1),session.token);
    },
    clear(){challenge=null;session=null}
  };
}
export const entryHtml='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dots Agent Workspace</title><main><h1>Dots Agent Workspace</h1><p id="status">Connecting to your local workspace…</p></main><script src="/session-entry.js"></script></html>';
export const entryJs=`'use strict';(async()=>{const s=document.getElementById('status'),nonce=location.hash.slice(1);history.replaceState(null,'','/session-entry');if(!/^[a-f0-9]{64}$/.test(nonce)){s.textContent='Open the one-time link from your local launcher, or restart the application.';return;}try{const r=await fetch('/session/claim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nonce})});if(!r.ok)throw Error();location.replace('/');}catch{s.textContent='Local session expired or could not start. Restart the application and try again.';}})();`;
